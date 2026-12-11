const express = require("express");
const multer = require("multer");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const db = require("./db");

const UPLOAD_DIR = path.join(__dirname, "uploads");
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const upload = multer({
  storage: multer.diskStorage({
    destination: UPLOAD_DIR,
    filename: (req, file, cb) => cb(null, crypto.randomUUID()),
  }),
  limits: { fileSize: 5120 * 1024 * 1024 },
});

module.exports = (auth) => {
  const router = express.Router();
  router.use(auth);

  router.post("/upload", upload.single("file"), (req, res) => {
    if (!req.file) {
      return res.status(400).json({ error: "Faili linahitajika" });
    }
    const folderId = req.body.folder_id ? Number(req.body.folder_id) : null;
    if (folderId) {
      const folder = db
        .prepare("SELECT id FROM folders WHERE id = ? AND user_id = ? AND deleted_at IS NULL")
        .get(folderId, req.user.id);
      if (!folder) {
        fs.unlinkSync(req.file.path);
        return res.status(404).json({ error: "Folda haipatikani" });
      }
    }
    let finalName = req.file.originalname;
    {
      const dot = finalName.lastIndexOf('.');
      const base = dot > 0 ? finalName.slice(0, dot) : finalName;
      const ext = dot > 0 ? finalName.slice(dot) : '';
      const q = db.prepare('SELECT 1 AS x FROM files WHERE user_id = ? AND name = ? AND deleted_at IS NULL AND folder_id IS ?');
      let i = 0;
      while (q.get(req.user.id, finalName, folderId)) {
        i += 1;
        finalName = base + ' (' + i + ')' + ext;
      }
    }
    const result = db
      .prepare(
        "INSERT INTO files (user_id, folder_id, name, mime_type, size_bytes, storage_key) VALUES (?, ?, ?, ?, ?, ?)"
      )
      .run(
        req.user.id,
        folderId,
        finalName,
        req.file.mimetype,
        req.file.size,
        req.file.filename
      );
    res.status(201).json({
      id: Number(result.lastInsertRowid),
      name: finalName,
      size_bytes: req.file.size,
    });
  });

  router.get("/search", (req, res) => {
    const q = (req.query.q || "").trim();
    if (!q) {
      return res.status(400).json({ error: "Andika neno la kutafuta" });
    }
    const rows = db
      .prepare(
        "SELECT id, name, mime_type, size_bytes, folder_id, starred, created_at FROM files WHERE user_id = ? AND deleted_at IS NULL AND name LIKE ?"
      )
      .all(req.user.id, "%" + q + "%");
    res.json(rows);
  });

  router.get("/", (req, res) => {
    const folder = req.query.folder;
    const rows = folder
      ? db
          .prepare("SELECT id, name, mime_type, size_bytes, folder_id, starred, created_at FROM files WHERE user_id = ? AND folder_id = ? AND deleted_at IS NULL")
          .all(req.user.id, folder)
      : db
          .prepare("SELECT id, name, mime_type, size_bytes, folder_id, starred, created_at FROM files WHERE user_id = ? AND folder_id IS NULL AND deleted_at IS NULL")
          .all(req.user.id);
    res.json(rows);
  });

  router.get("/:id/download", (req, res) => {
    const file = db
      .prepare("SELECT * FROM files WHERE id = ? AND user_id = ? AND deleted_at IS NULL")
      .get(req.params.id, req.user.id);
    if (!file) {
      return res.status(404).json({ error: "Faili halipatikani" });
    }
    res.download(path.join(UPLOAD_DIR, file.storage_key), file.name);
  });

  router.get("/:id/view", (req, res) => {
    const file = db
      .prepare("SELECT * FROM files WHERE id = ? AND user_id = ? AND deleted_at IS NULL")
      .get(req.params.id, req.user.id);
    if (!file) {
      return res.status(404).json({ error: "Faili halipatikani" });
    }
    res.type(path.extname(file.name) || "application/octet-stream");
    res.setHeader("Content-Disposition", "inline");
    res.sendFile(path.resolve(UPLOAD_DIR, file.storage_key));
  });

  router.patch("/:id", (req, res) => {
    const file = db
      .prepare("SELECT * FROM files WHERE id = ? AND user_id = ? AND deleted_at IS NULL")
      .get(req.params.id, req.user.id);
    if (!file) {
      return res.status(404).json({ error: "Faili halipatikani" });
    }
    const name = (req.body.name || "").trim() || file.name;
    let folderId = file.folder_id;
    if ("folder_id" in req.body) {
      folderId = req.body.folder_id;
      if (folderId !== null) {
        const folder = db
          .prepare("SELECT id FROM folders WHERE id = ? AND user_id = ? AND deleted_at IS NULL")
          .get(folderId, req.user.id);
        if (!folder) {
          return res.status(404).json({ error: "Folda haipatikani" });
        }
      }
    }
    db.prepare("UPDATE files SET name = ?, folder_id = ? WHERE id = ?").run(
      name,
      folderId,
      file.id
    );
    res.json({ id: file.id, name, folder_id: folderId });
  });

  router.delete("/:id", (req, res) => {
    const file = db
      .prepare("SELECT id FROM files WHERE id = ? AND user_id = ? AND deleted_at IS NULL")
      .get(req.params.id, req.user.id);
    if (!file) {
      return res.status(404).json({ error: "Faili halipatikani" });
    }
    db.prepare("UPDATE files SET deleted_at = ? WHERE id = ?").run(
      new Date().toISOString(),
      file.id
    );
    res.json({ trashed: file.id });
  });

  router.post("/:id/restore", (req, res) => {
    const file = db
      .prepare("SELECT id, folder_id FROM files WHERE id = ? AND user_id = ? AND deleted_at IS NOT NULL")
      .get(req.params.id, req.user.id);
    if (!file) {
      return res.status(404).json({ error: "Faili halipo kwenye Recycle Bin" });
    }
    let folderId = file.folder_id;
    if (folderId) {
      const f = db
        .prepare("SELECT id FROM folders WHERE id = ? AND user_id = ? AND deleted_at IS NULL")
        .get(folderId, req.user.id);
      if (!f) folderId = null;
    }
    db.prepare("UPDATE files SET deleted_at = NULL, folder_id = ? WHERE id = ?").run(
      folderId,
      file.id
    );
    res.json({ restored: file.id, folder_id: folderId });
  });

  router.delete("/:id/permanent", (req, res) => {
    const file = db
      .prepare("SELECT id, storage_key FROM files WHERE id = ? AND user_id = ? AND deleted_at IS NOT NULL")
      .get(req.params.id, req.user.id);
    if (!file) {
      return res.status(404).json({ error: "Faili halipo kwenye Recycle Bin" });
    }
    try {
      fs.unlinkSync(path.join(UPLOAD_DIR, file.storage_key));
    } catch {}
    db.prepare("DELETE FROM files WHERE id = ?").run(file.id);
    res.json({ deleted: file.id });
  });

  router.post('/:id/copy', (req, res) => {
    const f = db
      .prepare('SELECT * FROM files WHERE id = ? AND user_id = ? AND deleted_at IS NULL')
      .get(req.params.id, req.user.id);
    if (!f) {
      return res.status(404).json({ error: 'Faili halipatikani' });
    }
    const folderId = req.body && req.body.folder_id ? Number(req.body.folder_id) : null;
    if (folderId) {
      const folder = db
        .prepare('SELECT id FROM folders WHERE id = ? AND user_id = ? AND deleted_at IS NULL')
        .get(folderId, req.user.id);
      if (!folder) {
        return res.status(404).json({ error: 'Folda haipatikani' });
      }
    }
    const key = crypto.randomUUID();
    try {
      fs.copyFileSync(path.join(UPLOAD_DIR, f.storage_key), path.join(UPLOAD_DIR, key));
    } catch {
      return res.status(500).json({ error: 'Imeshindwa kunakili faili' });
    }
    let name = f.name;
    const dot = name.lastIndexOf('.');
    const base = dot > 0 ? name.slice(0, dot) : name;
    const ext = dot > 0 ? name.slice(dot) : '';
    const exists = db.prepare('SELECT 1 AS x FROM files WHERE user_id = ? AND name = ? AND deleted_at IS NULL AND folder_id IS ?');
    let n = 0;
    while (exists.get(req.user.id, name, folderId)) {
      n += 1;
      name = base + ' (' + n + ')' + ext;
    }
    const r = db
      .prepare('INSERT INTO files (user_id, folder_id, name, mime_type, size_bytes, storage_key) VALUES (?, ?, ?, ?, ?, ?)')
      .run(req.user.id, folderId, name, f.mime_type, f.size_bytes, key);
    res.status(201).json({ id: Number(r.lastInsertRowid), name: name });
  });

  return router;
};
