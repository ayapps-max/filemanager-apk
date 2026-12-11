const express = require("express");
const { execFile } = require("child_process");

const state = {};
function run(cmd, args, cb) {
  if (!args.length) return execFile(cmd, args, { timeout: 4000 }, cb);
  const s = state[cmd] || (state[cmd] = { running: false, next: null });
  if (s.running) {
    if (s.next) s.next.cb(null);
    s.next = { args, cb };
    return;
  }
  s.running = true;
  execFile(cmd, args, { timeout: 4000 }, (e, out) => {
    s.running = false;
    cb(e, out);
    if (s.next) {
      const n = s.next;
      s.next = null;
      run(cmd, n.args, n.cb);
    }
  });
}

module.exports = function (auth) {
  const router = express.Router();
  router.use((req, res, next) => {
    res.on("finish", () => console.log("device:", req.method, req.url, res.statusCode));
    next();
  });
  router.get("/volume", auth, (req, res) => {
    run("termux-volume", [], (e, out) => {
      if (e) return res.status(501).json({ error: "termux-api" });
      try {
        const m = JSON.parse(out).find((s) => s.stream === "music");
        res.json({ volume: m.volume, max: m.max_volume });
      } catch (x) {
        res.status(500).json({ error: "parse" });
      }
    });
  });
  router.post("/volume", auth, express.json(), (req, res) => {
    const v = Math.max(0, Math.min(1, Number(req.body.value)));
    const max = Math.max(1, parseInt(req.body.max, 10) || 15);
    run("termux-volume", ["music", String(Math.round(v * max))], (e) => {
      if (e) console.log("device kosa:", e.message);
      e ? res.status(501).json({ error: "termux-api" }) : res.json({ ok: true });
    });
  });
  router.post("/brightness", auth, express.json(), (req, res) => {
    const v = Math.max(0, Math.min(1, Number(req.body.value)));
    run("termux-brightness", [String(Math.round(v * 255))], (e) => {
      if (e) console.log("device kosa:", e.message);
      e ? res.status(501).json({ error: "termux-api" }) : res.json({ ok: true });
    });
  });
  return router;
};
