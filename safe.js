const express = require("express");
const multer = require("multer");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const db = require("./db");

const SECRET = process.env.JWT_SECRET || "badilisha-hii-baadaye";
const SAFE_DIR = path.join(__dirname, "uploads", "safe");
fs.mkdirSync(SAFE_DIR, { recursive: true });

const MAX_FAILS = 5;
const LOCKOUT_MS = 5 * 60 * 1000;

const upload = multer({
  storage: multer.diskStorage({
    destination: SAFE_DIR,
    filename: (req, file, cb) => cb(null, crypto.randomUUID()),
  }),
  limits: { fileSize: 20 * 1024 * 1024 },
});

function validLock(type, value) {
  if (type === "pin") return /^\d{4,6}$/.test(String(value));
  if (type === "pattern") {
    const v = String(value);
    if (!/^[1-9](-[1-9]){3,8}$/.test(v)) return false;
    const dots = v.split("-");
    return new Set(dots).size === dots.length;
  }
  return false;
}

async function verifyLock(userId, value) {
  const row = db.prepare("SELECT * FROM safe_lock WHERE user_id = ?").get(userId);
  if (!row) {
    return { code: 404, body: { error: "Safe Folder haijawekwa" } };
  }
  const now = Date.now();
  if (row.locked_until > now) {
    return {
      code: 429,
      body: {
        error: "Majaribio mengi mno. Jaribu tena baadaye",
        retry_seconds: Math.ceil((row.locked_until - now) / 1000),
      },
    };
  }
  const ok = await bcrypt.compare(String(value || ""), row.lock_hash);
  if (!ok) {
    const failed = row.failed + 1;
    if (failed >= MAX_FAILS) {
      db.prepare("UPDATE safe_lock SET failed = 0, locked_until = ? WHERE user_id = ?").run(now + LOCKOUT_MS, userId);
    } else {
      db.prepare("UPDATE safe_lock SET failed = ? WHERE user_id = ?").run(failed, userId);
    }
    return {
      code: 401,
      body: { error: "Kufuli si sahihi", attempts_left: Math.max(0, MAX_FAILS - failed) },
    };
  }
  db.prepare("UPDATE safe_lock SET failed = 0, locked_until = 0 WHERE user_id = ?").run(userId);
  return { code: 200, row };
}

function safeAuth(req, res, next) {
  const t = req.headers["x-safe-token"] || "";
  try {
    const p = jwt.verify(t, SECRET);
    if (p.typ !== "safe" || p.id !== req.user.id) throw new Error("x");
    next();
  } catch {
    res.status(401).json({ error: "Safe Folder imefungwa" });
  }
}

function makeSafeToken(userId) {
  return jwt.sign({ id: userId, typ: "safe" }, SECRET, { expiresIn: "10m" });
}

module.exports = (auth) => {
  const router = express.Router();
  router.use(auth);

  router.get("/status", (req, res) => {
    const row = db.prepare("SELECT lock_type FROM safe_lock WHERE user_id = ?").get(req.user.id);
    res.json({ configured: !!row, lock_type: row ? row.lock_type : null });
  });

  router.post("/setup", async (req, res) => {
    const { lock_type, lock } = req.body;
    const exists = db.prepare("SELECT user_id FROM safe_lock WHERE user_id = ?").get(req.user.id);
    if (exists) {
      return res.status(409).json({ error: "Safe Folder tayari ina kufuli" });
    }
    if (!validLock(lock_type, lock)) {
      return res.status(400).json({ error: "Kufuli halikubaliki (PIN tarakimu 4 hadi 6, au mchoro wa nukta 4 au zaidi)" });
    }
    const hash = await bcrypt.hash(String(lock), 10);
    db.prepare("INSERT INTO safe_lock (user_id, lock_type, lock_hash) VALUES (?, ?, ?)").run(req.user.id, lock_type, hash);
    res.status(201).json({ safe_token: makeSafeToken(req.user.id) });
  });

  router.post("/unlock", async (req, res) => {
    const r = await verifyLock(req.user.id, req.body.lock);
    if (r.code !== 200) {
      return res.status(r.code).json(r.body);
    }
    res.json({ safe_token: makeSafeToken(req.user.id) });
  });

  router.post("/change-lock", async (req, res) => {
    const { current, lock_type, lock } = req.body;
    if (!validLock(lock_type, lock)) {
      return res.status(400).json({ error: "Kufuli jipya halikubaliki" });
    }
    const r = await verifyLock(req.user.id, current);
    if (r.code !== 200) {
      return res.status(r.code).json(r.body);
    }
    const hash = await bcrypt.hash(String(lock), 10);
    db.prepare("UPDATE safe_lock SET lock_type = ?, lock_hash = ? WHERE user_id = ?").run(lock_type, hash, req.user.id);
    res.json({ changed: true });
  });

  router.post("/reset", async (req, res) => {
    const u = db.prepare("SELECT password_hash FROM users WHERE id = ?").get(req.user.id);
    const ok = u && (await bcrypt.compare(String(req.body.password || ""), u.password_hash));
    if (!ok) {
      return res.status(401).json({ error: "Nenosiri la akaunti si sahihi" });
    }
    const files = db.prepare("SELECT id, storage_key FROM safe_files WHERE user_id = ?").all(req.user.id);
    files.forEach((f) => {
      try {
        fs.unlinkSync(path.join(SAFE_DIR, f.storage_key));
      } catch {}
    });
    db.prepare("DELETE FROM safe_files WHERE user_id = ?").run(req.user.id);
    db.prepare("DELETE FROM safe_lock WHERE user_id = ?").run(req.user.id);
    res.json({ reset: true, files_deleted: files.length });
  });

  router.get("/files", safeAuth, (req, res) => {
    const rows = db
      .prepare("SELECT id, name, mime_type, size_bytes, created_at FROM safe_files WHERE user_id = ? ORDER BY id DESC")
      .all(req.user.id);
    res.json(rows);
  });

  router.post("/upload", safeAuth, upload.single("file"), (req, res) => {
    if (!req.file) {
      return res.status(400).json({ error: "Faili linahitajika" });
    }
    const result = db
      .prepare("INSERT INTO safe_files (user_id, name, mime_type, size_bytes, storage_key) VALUES (?, ?, ?, ?, ?)")
      .run(req.user.id, req.file.originalname, req.file.mimetype, req.file.size, req.file.filename);
    res.status(201).json({
      id: Number(result.lastInsertRowid),
      name: req.file.originalname,
      size_bytes: req.file.size,
    });
  });

  router.get("/files/:id/download", safeAuth, (req, res) => {
    const f = db
      .prepare("SELECT * FROM safe_files WHERE id = ? AND user_id = ?")
      .get(req.params.id, req.user.id);
    if (!f) {
      return res.status(404).json({ error: "Faili halipatikani" });
    }
    res.download(path.join(SAFE_DIR, f.storage_key), f.name);
  });

  router.patch("/files/:id", safeAuth, (req, res) => {
    const name = (req.body.name || "").trim();
    if (name === "") {
      return res.status(400).json({ error: "Jina jipya linahitajika" });
    }
    const f = db
      .prepare("SELECT id FROM safe_files WHERE id = ? AND user_id = ?")
      .get(req.params.id, req.user.id);
    if (!f) {
      return res.status(404).json({ error: "Faili halipatikani" });
    }
    db.prepare("UPDATE safe_files SET name = ? WHERE id = ?").run(name, f.id);
    res.json({ id: f.id, name });
  });

  router.delete("/files/:id", safeAuth, (req, res) => {
    const f = db
      .prepare("SELECT id, storage_key FROM safe_files WHERE id = ? AND user_id = ?")
      .get(req.params.id, req.user.id);
    if (!f) {
      return res.status(404).json({ error: "Faili halipatikani" });
    }
    try {
      fs.unlinkSync(path.join(SAFE_DIR, f.storage_key));
    } catch {}
    db.prepare("DELETE FROM safe_files WHERE id = ?").run(f.id);
    res.json({ deleted: f.id });
  });

  router.get("/candidates", safeAuth, (req, res) => {
    const rows = db
      .prepare("SELECT id, name, size_bytes, folder_id FROM files WHERE user_id = ? AND deleted_at IS NULL ORDER BY id DESC LIMIT 200")
      .all(req.user.id);
    res.json(rows);
  });

  router.post("/move-in/:id", safeAuth, (req, res) => {
    const f = db
      .prepare("SELECT * FROM files WHERE id = ? AND user_id = ? AND deleted_at IS NULL")
      .get(req.params.id, req.user.id);
    if (!f) {
      return res.status(404).json({ error: "Faili halipatikani" });
    }
    try {
      fs.renameSync(path.join(__dirname, "uploads", f.storage_key), path.join(SAFE_DIR, f.storage_key));
    } catch {
      return res.status(500).json({ error: "Imeshindwa kuhamisha faili" });
    }
    db.prepare("INSERT INTO safe_files (user_id, name, mime_type, size_bytes, storage_key) VALUES (?, ?, ?, ?, ?)").run(req.user.id, f.name, f.mime_type, f.size_bytes, f.storage_key);
    db.prepare("DELETE FROM files WHERE id = ?").run(f.id);
    res.json({ moved: f.id });
  });

  router.post("/move-out/:id", safeAuth, (req, res) => {
    const f = db
      .prepare("SELECT * FROM safe_files WHERE id = ? AND user_id = ?")
      .get(req.params.id, req.user.id);
    if (!f) {
      return res.status(404).json({ error: "Faili halipatikani" });
    }
    try {
      fs.renameSync(path.join(SAFE_DIR, f.storage_key), path.join(__dirname, "uploads", f.storage_key));
    } catch {
      return res.status(500).json({ error: "Imeshindwa kuhamisha faili" });
    }
    db.prepare("INSERT INTO files (user_id, folder_id, name, mime_type, size_bytes, storage_key) VALUES (?, NULL, ?, ?, ?, ?)").run(req.user.id, f.name, f.mime_type, f.size_bytes, f.storage_key);
    db.prepare("DELETE FROM safe_files WHERE id = ?").run(f.id);
    res.json({ moved_out: f.id });
  });

  return router;
};
