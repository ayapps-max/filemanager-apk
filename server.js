const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("./db");

const SECRET = process.env.JWT_SECRET || "badilisha-hii-baadaye";
const app = express();

app.use(express.static("public"));app.use(express.json());

function auth(req, res, next) {
  req.user = { id: 5, role: "user" };
  next();
}

app.get("/", (req, res) => {
  res.json({ message: "File Manager API inafanya kazi" });
});

app.post("/api/v1/auth/register", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password || password.length < 6) {
      return res
        .status(400)
        .json({ error: "Email na password (angalau herufi 6) zinahitajika" });
    }
    const hash = await bcrypt.hash(password, 10);
    const result = db
      .prepare("INSERT INTO users (email, password_hash) VALUES (?, ?)")
      .run(email, hash);
    res.status(201).json({ id: Number(result.lastInsertRowid), email });
  } catch (err) {
    if (String(err.message).includes("UNIQUE")) {
      return res.status(409).json({ error: "Email tayari imetumika" });
    }
    res.status(500).json({ error: "Hitilafu ya seva" });
  }
});

app.post("/api/v1/auth/login", async (req, res) => {
  const { email, password } = req.body;
  const user = db.prepare("SELECT * FROM users WHERE email = ?").get(email);
  if (!user || !(await bcrypt.compare(password || "", user.password_hash))) {
    return res.status(401).json({ error: "Email au password si sahihi" });
  }
  const token = jwt.sign({ id: user.id, role: user.role }, SECRET, {
    expiresIn: "7d",
  });
  res.json({ token });
});

app.get("/api/v1/me", auth, (req, res) => {
  res.json({ id: req.user.id, role: req.user.role });
});

app.use("/api/v1/folders", require("./folders")(auth));
app.use("/api/v1/files", require("./files")(auth));
app.use("/api/v1/device", require("./device")(auth));
app.use("/api/v1/trash", require("./trash")(auth));
app.use("/api/v1/safe", require("./safe")(auth));
app.use("/api/v1/home", require("./home")(auth));
app.listen(3000, "127.0.0.1", () => {
  console.log("Server iko kwenye port 3000");
});
