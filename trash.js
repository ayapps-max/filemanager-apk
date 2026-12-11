const express = require("express");
const fs = require("fs");
const path = require("path");
const db = require("./db");

const UPLOAD_DIR = path.join(__dirname, "uploads");

module.exports = (auth) => {
  const router = express.Router();
  router.use(auth);

  router.get("/", (req, res) => {
    const uid = req.user.id;
    const folders = db
      .prepare(
        "SELECT id, name, deleted_at FROM folders WHERE user_id = ? AND deleted_at IS NOT NULL AND (parent_id IS NULL OR parent_id NOT IN (SELECT id FROM folders WHERE user_id = ? AND deleted_at IS NOT NULL)) ORDER BY deleted_at DESC"
      )
      .all(uid, uid);
    const files = db
      .prepare(
        "SELECT id, name, size_bytes, mime_type, deleted_at FROM files WHERE user_id = ? AND deleted_at IS NOT NULL AND (folder_id IS NULL OR folder_id NOT IN (SELECT id FROM folders WHERE user_id = ? AND deleted_at IS NOT NULL)) ORDER BY deleted_at DESC"
      )
      .all(uid, uid);
    res.json({ folders, files });
  });

  router.delete("/", (req, res) => {
    const files = db
      .prepare("SELECT id, storage_key FROM files WHERE user_id = ? AND deleted_at IS NOT NULL")
      .all(req.user.id);
    files.forEach((f) => {
      try {
        fs.unlinkSync(path.join(UPLOAD_DIR, f.storage_key));
      } catch {}
      db.prepare("DELETE FROM files WHERE id = ?").run(f.id);
    });
    const r = db
      .prepare("DELETE FROM folders WHERE user_id = ? AND deleted_at IS NOT NULL")
      .run(req.user.id);
    res.json({ files: files.length, folders: Number(r.changes) });
  });

  return router;
};

const TRASH_DAYS = 30;

function purgeOld() {
  const cutoff = new Date(Date.now() - TRASH_DAYS * 24 * 60 * 60 * 1000).toISOString();
  const files = db
    .prepare("SELECT id, storage_key FROM files WHERE deleted_at IS NOT NULL AND deleted_at < ?")
    .all(cutoff);
  files.forEach((f) => {
    try {
      fs.unlinkSync(path.join(UPLOAD_DIR, f.storage_key));
    } catch {}
    db.prepare("DELETE FROM files WHERE id = ?").run(f.id);
  });
  const r = db
    .prepare("DELETE FROM folders WHERE deleted_at IS NOT NULL AND deleted_at < ?")
    .run(cutoff);
  const n = files.length + Number(r.changes);
  if (n > 0) {
    console.log("Recycle Bin: vitu " + n + " vimefutwa kabisa (zaidi ya siku " + TRASH_DAYS + ")");
  }
}

purgeOld();
setInterval(purgeOld, 6 * 60 * 60 * 1000).unref();
