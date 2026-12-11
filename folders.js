const express = require("express");
const fs = require("fs");
const path = require("path");
const db = require("./db");

const UPLOAD_DIR = path.join(__dirname, "uploads");

function subtreeIds(rootId, userId) {
  const ids = [Number(rootId)];
  for (let i = 0; i < ids.length; i++) {
    const kids = db
      .prepare("SELECT id FROM folders WHERE parent_id = ? AND user_id = ?")
      .all(ids[i], userId);
    kids.forEach((k) => ids.push(k.id));
  }
  return ids;
}

module.exports = (auth) => {
  const router = express.Router();
  router.use(auth);

  router.post("/", (req, res) => {
    const { name, parent_id } = req.body;
    if (!name) {
      return res.status(400).json({ error: "Jina la folda linahitajika" });
    }
    if (parent_id) {
      const parent = db
        .prepare("SELECT id FROM folders WHERE id = ? AND user_id = ? AND deleted_at IS NULL")
        .get(parent_id, req.user.id);
      if (!parent) {
        return res.status(404).json({ error: "Folda mama haipatikani" });
      }
    }
    const result = db
      .prepare("INSERT INTO folders (user_id, parent_id, name) VALUES (?, ?, ?)")
      .run(req.user.id, parent_id || null, name);
    res.status(201).json({
      id: Number(result.lastInsertRowid),
      name,
      parent_id: parent_id || null,
    });
  });

  router.get("/", (req, res) => {
    const parent = req.query.parent;
    const rows = parent
      ? db
          .prepare("SELECT id, name, parent_id FROM folders WHERE user_id = ? AND parent_id = ? AND deleted_at IS NULL")
          .all(req.user.id, parent)
      : db
          .prepare("SELECT id, name, parent_id FROM folders WHERE user_id = ? AND parent_id IS NULL AND deleted_at IS NULL")
          .all(req.user.id);
    res.json(rows);
  });

  router.patch("/:id", (req, res) => {
    const name = (req.body.name || "").trim();
    if (name === "") {
      return res.status(400).json({ error: "Jina jipya linahitajika" });
    }
    const folder = db
      .prepare("SELECT id FROM folders WHERE id = ? AND user_id = ? AND deleted_at IS NULL")
      .get(req.params.id, req.user.id);
    if (!folder) {
      return res.status(404).json({ error: "Folda haipatikani" });
    }
    db.prepare("UPDATE folders SET name = ? WHERE id = ?").run(name, folder.id);
    res.json({ id: folder.id, name });
  });

  router.delete("/:id", (req, res) => {
    const folder = db
      .prepare("SELECT id FROM folders WHERE id = ? AND user_id = ? AND deleted_at IS NULL")
      .get(req.params.id, req.user.id);
    if (!folder) {
      return res.status(404).json({ error: "Folda haipatikani" });
    }
    const ts = new Date().toISOString();
    const ids = subtreeIds(folder.id, req.user.id);
    ids.forEach((id) => {
      db.prepare("UPDATE files SET deleted_at = ? WHERE folder_id = ? AND user_id = ? AND deleted_at IS NULL").run(ts, id, req.user.id);
      db.prepare("UPDATE folders SET deleted_at = ? WHERE id = ? AND deleted_at IS NULL").run(ts, id);
    });
    res.json({ trashed: folder.id, folders: ids.length });
  });

  router.post("/:id/restore", (req, res) => {
    const folder = db
      .prepare("SELECT id, parent_id, deleted_at FROM folders WHERE id = ? AND user_id = ? AND deleted_at IS NOT NULL")
      .get(req.params.id, req.user.id);
    if (!folder) {
      return res.status(404).json({ error: "Folda haipo kwenye Recycle Bin" });
    }
    let parentId = folder.parent_id;
    if (parentId) {
      const p = db
        .prepare("SELECT id FROM folders WHERE id = ? AND user_id = ? AND deleted_at IS NULL")
        .get(parentId, req.user.id);
      if (!p) parentId = null;
    }
    const ids = subtreeIds(folder.id, req.user.id);
    ids.forEach((id) => {
      db.prepare("UPDATE files SET deleted_at = NULL WHERE folder_id = ? AND user_id = ? AND deleted_at = ?").run(id, req.user.id, folder.deleted_at);
      db.prepare("UPDATE folders SET deleted_at = NULL WHERE id = ? AND deleted_at = ?").run(id, folder.deleted_at);
    });
    db.prepare("UPDATE folders SET parent_id = ? WHERE id = ?").run(parentId, folder.id);
    res.json({ restored: folder.id, parent_id: parentId });
  });

  router.delete("/:id/permanent", (req, res) => {
    const folder = db
      .prepare("SELECT id FROM folders WHERE id = ? AND user_id = ? AND deleted_at IS NOT NULL")
      .get(req.params.id, req.user.id);
    if (!folder) {
      return res.status(404).json({ error: "Folda haipo kwenye Recycle Bin" });
    }
    const ids = subtreeIds(folder.id, req.user.id);
    ids.forEach((id) => {
      const files = db
        .prepare("SELECT id, storage_key FROM files WHERE folder_id = ? AND user_id = ?")
        .all(id, req.user.id);
      files.forEach((f) => {
        try {
          fs.unlinkSync(path.join(UPLOAD_DIR, f.storage_key));
        } catch {}
        db.prepare("DELETE FROM files WHERE id = ?").run(f.id);
      });
      db.prepare("DELETE FROM folders WHERE id = ?").run(id);
    });
    res.json({ deleted: folder.id });
  });

  return router;
};
