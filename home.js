const express = require("express");
const db = require("./db");

try {
  db.exec("ALTER TABLE files ADD COLUMN starred INTEGER DEFAULT 0");
} catch {}

const DOC =
  "(mime_type LIKE 'text/%' OR mime_type LIKE '%pdf%' OR mime_type LIKE '%word%' OR mime_type LIKE '%officedocument%' OR mime_type LIKE '%opendocument%' OR mime_type LIKE '%excel%' OR mime_type LIKE '%powerpoint%')";
const APK =
  "(lower(name) LIKE '%.apk' OR mime_type LIKE '%android.package%')";

const WHERE = {
  images: "mime_type LIKE 'image/%'",
  videos: "mime_type LIKE 'video/%'",
  audio: "mime_type LIKE 'audio/%'",
  documents: DOC,
  apps: APK,
  starred: "starred = 1",
  downloads: "downloaded_at IS NOT NULL",
};

const BASE = "FROM files WHERE user_id = ? AND deleted_at IS NULL";
const B = (req) => (req.query.hidden === "1" ? BASE : BASE + " AND name NOT LIKE '.%'");
try {
  db.exec("ALTER TABLE files ADD COLUMN downloaded_at TEXT");
} catch {}

module.exports = (auth) => {
  const router = express.Router();

  router.get("/summary", auth, (req, res) => {
    const uid = req.user.id;
    const counts = {};
    for (const k of Object.keys(WHERE)) {
      counts[k] = db
        .prepare("SELECT COUNT(*) AS n " + B(req) + " AND " + WHERE[k])
        .get(uid).n;
    }
    const tot = db
      .prepare("SELECT COUNT(*) AS n, COALESCE(SUM(size_bytes), 0) AS b " + B(req))
      .get(uid);
    const recent = db
      .prepare(
        "SELECT id, name, mime_type, size_bytes, starred, created_at, folder_id, (SELECT name FROM folders WHERE folders.id = files.folder_id) AS folder_name " +
          B(req) +
          " ORDER BY id DESC LIMIT 10"
      )
      .all(uid);
    const safe = db
      .prepare("SELECT COUNT(*) AS n FROM safe_files WHERE user_id = ?")
      .get(uid).n;
    res.json({
      counts,
      total_files: tot.n,
      total_bytes: tot.b,
      recent,
      safe_count: safe,
    });
  });

  router.get("/all", auth, (req, res) => {
    const rows = db
      .prepare(
        "SELECT id, name, mime_type, size_bytes, starred, created_at, folder_id, (SELECT name FROM folders WHERE folders.id = files.folder_id) AS folder_name " +
          B(req) +
          " ORDER BY id DESC LIMIT 500"
      )
      .all(req.user.id);
    res.json(rows);
  });

  router.get("/list", auth, (req, res) => {
    const w = Object.prototype.hasOwnProperty.call(WHERE, req.query.type) ? WHERE[req.query.type] : null;
    if (!w) {
      return res.status(400).json({ error: "Aina haijulikani" });
    }
    const rows = db
      .prepare(
        "SELECT id, name, mime_type, size_bytes, starred, created_at, folder_id, (SELECT name FROM folders WHERE folders.id = files.folder_id) AS folder_name " +
          B(req) +
          " AND " +
          w +
          " ORDER BY id DESC LIMIT 500"
      )
      .all(req.user.id);
    res.json(rows);
  });

  router.post("/star/:id", auth, (req, res) => {
    const r = db
      .prepare(
        "UPDATE files SET starred = 1 - COALESCE(starred, 0) WHERE id = ? AND user_id = ? AND deleted_at IS NULL"
      )
      .run(req.params.id, req.user.id);
    if (!r.changes) {
      return res.status(404).json({ error: "Faili halipatikani" });
    }
    const f = db
      .prepare("SELECT starred FROM files WHERE id = ?")
      .get(req.params.id);
    res.json({ starred: f.starred });
  });

  router.post("/downloaded/:id", auth, (req, res) => {
    db.prepare("UPDATE files SET downloaded_at = CURRENT_TIMESTAMP WHERE id = ? AND user_id = ? AND deleted_at IS NULL").run(req.params.id, req.user.id);
    res.json({ ok: true });
  });

  const fs = require('fs');
  const path = require('path');
  const crypto = require('crypto');
  const UP = path.join(__dirname, 'uploads');

  const getFolder = (id, uid) =>
    db.prepare('SELECT * FROM folders WHERE id = ? AND user_id = ? AND deleted_at IS NULL').get(id, uid);

  const isInside = (targetId, folderId) => {
    let cur = targetId;
    let guard = 0;
    while (cur && guard < 1000) {
      if (Number(cur) === Number(folderId)) return true;
      const row = db.prepare('SELECT parent_id FROM folders WHERE id = ?').get(cur);
      cur = row ? row.parent_id : null;
      guard += 1;
    }
    return false;
  };

  const uniqueName = (name, parentId, uid) => {
    const q = db.prepare('SELECT 1 AS x FROM folders WHERE user_id = ? AND name = ? AND deleted_at IS NULL AND parent_id IS ?');
    let out = name;
    let n = 0;
    while (q.get(uid, out, parentId)) {
      n += 1;
      out = name + ' (' + n + ')';
    }
    return out;
  };

  const copyTree = (srcId, destParent, uid, name) => {
    const nf = db.prepare('INSERT INTO folders (user_id, parent_id, name) VALUES (?, ?, ?)').run(uid, destParent, name);
    const newId = Number(nf.lastInsertRowid);
    const files = db.prepare('SELECT * FROM files WHERE folder_id = ? AND user_id = ? AND deleted_at IS NULL').all(srcId, uid);
    for (const f of files) {
      const key = crypto.randomUUID();
      fs.copyFileSync(path.join(UP, f.storage_key), path.join(UP, key));
      db.prepare('INSERT INTO files (user_id, folder_id, name, mime_type, size_bytes, storage_key) VALUES (?, ?, ?, ?, ?, ?)').run(uid, newId, f.name, f.mime_type, f.size_bytes, key);
    }
    const subs = db.prepare('SELECT id, name FROM folders WHERE parent_id = ? AND user_id = ? AND deleted_at IS NULL').all(srcId, uid);
    for (const s of subs) {
      copyTree(s.id, newId, uid, s.name);
    }
    return newId;
  };

  router.post('/folder-move/:id', auth, (req, res) => {
    const f = getFolder(req.params.id, req.user.id);
    if (!f) return res.status(404).json({ error: 'Folda haipatikani' });
    const dest = req.body && req.body.parent_id ? Number(req.body.parent_id) : null;
    if (dest) {
      if (!getFolder(dest, req.user.id)) return res.status(404).json({ error: 'Folda ya kwenda haipatikani' });
      if (isInside(dest, f.id)) return res.status(400).json({ error: 'Huwezi kuhamisha folda ndani yake yenyewe' });
    }
    if ((f.parent_id || null) === dest) return res.json({ moved: f.id });
    const name = uniqueName(f.name, dest, req.user.id);
    db.prepare('UPDATE folders SET parent_id = ?, name = ? WHERE id = ? AND user_id = ?').run(dest, name, f.id, req.user.id);
    res.json({ moved: f.id });
  });

  router.post('/folder-copy/:id', auth, (req, res) => {
    const f = getFolder(req.params.id, req.user.id);
    if (!f) return res.status(404).json({ error: 'Folda haipatikani' });
    const dest = req.body && req.body.parent_id ? Number(req.body.parent_id) : null;
    if (dest) {
      if (!getFolder(dest, req.user.id)) return res.status(404).json({ error: 'Folda ya kwenda haipatikani' });
      if (isInside(dest, f.id)) return res.status(400).json({ error: 'Huwezi kunakili folda ndani yake yenyewe' });
    }
    try {
      const id = copyTree(f.id, dest, req.user.id, uniqueName(f.name, dest, req.user.id));
      res.status(201).json({ id: id });
    } catch {
      res.status(500).json({ error: 'Imeshindwa kunakili folda' });
    }
  });

  const zlib = require('zlib');
  const crc32 = zlib.crc32 || (function () {
    const t = [];
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      t[n] = c >>> 0;
    }
    return (buf) => {
      let c = 0xffffffff;
      for (let i = 0; i < buf.length; i++) c = t[(c ^ buf[i]) & 255] ^ (c >>> 8);
      return (c ^ 0xffffffff) >>> 0;
    };
  })();

  const makeZip = (entries) => {
    const d = new Date();
    const time = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1);
    const date = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
    const parts = [];
    const central = [];
    let offset = 0;
    for (const e of entries) {
      const name = Buffer.from(e.name, 'utf8');
      const raw = e.data;
      const comp = zlib.deflateRawSync(raw);
      const useComp = comp.length < raw.length;
      const body = useComp ? comp : raw;
      const method = useComp ? 8 : 0;
      const crc = crc32(raw) >>> 0;
      const lh = Buffer.alloc(30);
      lh.writeUInt32LE(0x04034b50, 0);
      lh.writeUInt16LE(20, 4);
      lh.writeUInt16LE(0x0800, 6);
      lh.writeUInt16LE(method, 8);
      lh.writeUInt16LE(time, 10);
      lh.writeUInt16LE(date, 12);
      lh.writeUInt32LE(crc, 14);
      lh.writeUInt32LE(body.length, 18);
      lh.writeUInt32LE(raw.length, 22);
      lh.writeUInt16LE(name.length, 26);
      lh.writeUInt16LE(0, 28);
      parts.push(lh, name, body);
      const ch = Buffer.alloc(46);
      ch.writeUInt32LE(0x02014b50, 0);
      ch.writeUInt16LE(20, 4);
      ch.writeUInt16LE(20, 6);
      ch.writeUInt16LE(0x0800, 8);
      ch.writeUInt16LE(method, 10);
      ch.writeUInt16LE(time, 12);
      ch.writeUInt16LE(date, 14);
      ch.writeUInt32LE(crc, 16);
      ch.writeUInt32LE(body.length, 20);
      ch.writeUInt32LE(raw.length, 24);
      ch.writeUInt16LE(name.length, 28);
      ch.writeUInt16LE(0, 30);
      ch.writeUInt16LE(0, 32);
      ch.writeUInt16LE(0, 34);
      ch.writeUInt16LE(0, 36);
      ch.writeUInt32LE(0, 38);
      ch.writeUInt32LE(offset, 42);
      central.push(ch, name);
      offset += 30 + name.length + body.length;
    }
    const cd = Buffer.concat(central);
    const end = Buffer.alloc(22);
    end.writeUInt32LE(0x06054b50, 0);
    end.writeUInt16LE(0, 4);
    end.writeUInt16LE(0, 6);
    end.writeUInt16LE(entries.length, 8);
    end.writeUInt16LE(entries.length, 10);
    end.writeUInt32LE(cd.length, 12);
    end.writeUInt32LE(offset, 16);
    end.writeUInt16LE(0, 20);
    return Buffer.concat(parts.concat([cd, end]));
  };

  const addFolderEntries = (fid, prefix, out, uid) => {
    const fl = db.prepare('SELECT * FROM files WHERE folder_id = ? AND user_id = ? AND deleted_at IS NULL').all(fid, uid);
    for (const f of fl) out.push({ name: prefix + f.name, key: f.storage_key, size: f.size_bytes || 0 });
    const subs = db.prepare('SELECT id, name FROM folders WHERE parent_id = ? AND user_id = ? AND deleted_at IS NULL').all(fid, uid);
    for (const s of subs) addFolderEntries(s.id, prefix + s.name + '/', out, uid);
  };

  router.post('/compress', auth, (req, res) => {
    const uid = req.user.id;
    const body = req.body || {};
    const fileIds = Array.isArray(body.file_ids) ? body.file_ids : [];
    const folderIds = Array.isArray(body.folder_ids) ? body.folder_ids : [];
    if (!fileIds.length && !folderIds.length) {
      return res.status(400).json({ error: 'Hakuna kilichochaguliwa' });
    }
    const items = [];
    let label = 'Archive';
    let firstDest = null;
    let got = false;
    for (const id of fileIds) {
      const f = db.prepare('SELECT * FROM files WHERE id = ? AND user_id = ? AND deleted_at IS NULL').get(id, uid);
      if (!f) continue;
      if (!got) {
        got = true;
        firstDest = f.folder_id;
        const dot = f.name.lastIndexOf('.');
        label = dot > 0 ? f.name.slice(0, dot) : f.name;
      }
      items.push({ name: f.name, key: f.storage_key, size: f.size_bytes || 0 });
    }
    for (const id of folderIds) {
      const fo = getFolder(id, uid);
      if (!fo) continue;
      if (!got) {
        got = true;
        firstDest = fo.parent_id;
        label = fo.name;
      }
      addFolderEntries(fo.id, fo.name + '/', items, uid);
    }
    if (fileIds.length + folderIds.length > 1) label = 'Archive';
    if (!items.length) {
      return res.status(400).json({ error: 'Hakuna faili za kufinya' });
    }
    const total = items.reduce((a, b) => a + b.size, 0);
    if (total > 150 * 1024 * 1024) {
      return res.status(400).json({ error: 'Faili ni kubwa mno (zaidi ya MB 150)' });
    }
    let dest = firstDest || null;
    if (Object.prototype.hasOwnProperty.call(body, 'folder_id')) {
      dest = body.folder_id ? Number(body.folder_id) : null;
    }
    if (dest && !getFolder(dest, uid)) {
      return res.status(404).json({ error: 'Folda haipatikani' });
    }
    try {
      const seen = new Set();
      const entries = [];
      for (const it of items) {
        let n = it.name;
        let i = 0;
        while (seen.has(n)) {
          i += 1;
          n = it.name + ' (' + i + ')';
        }
        seen.add(n);
        entries.push({ name: n, data: fs.readFileSync(path.join(UP, it.key)) });
      }
      const zip = makeZip(entries);
      const key = crypto.randomUUID();
      fs.writeFileSync(path.join(UP, key), zip);
      const exists = db.prepare('SELECT 1 AS x FROM files WHERE user_id = ? AND name = ? AND deleted_at IS NULL AND folder_id IS ?');
      let name = label + '.zip';
      let k = 0;
      while (exists.get(uid, name, dest)) {
        k += 1;
        name = label + ' (' + k + ').zip';
      }
      const r = db
        .prepare('INSERT INTO files (user_id, folder_id, name, mime_type, size_bytes, storage_key) VALUES (?, ?, ?, ?, ?, ?)')
        .run(uid, dest, name, 'application/zip', zip.length, key);
      res.status(201).json({ id: Number(r.lastInsertRowid), name: name });
    } catch {
      res.status(500).json({ error: 'Imeshindwa kufinya faili' });
    }
  });

  return router;
};
