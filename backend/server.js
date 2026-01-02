const express = require("express");
const fs = require("fs");
const path = require("path");
const cors = require("cors");
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-key';

app.use(cors());
app.use(express.json());

const DATA_DIR = __dirname;
const studentsFile = path.join(DATA_DIR, "students.json");
const usersFile = path.join(DATA_DIR, "users.json");
const attendanceFile = path.join(DATA_DIR, "attendance.json");
const alertsFile = path.join(DATA_DIR, "alerts.json");

// Ensure storage files exist
function ensureFile(filePath, initialContent) {
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify(initialContent, null, 2));
  }
}

ensureFile(studentsFile, []);
ensureFile(usersFile, []);
ensureFile(attendanceFile, {});
ensureFile(alertsFile, []);

// Serve frontend static files (parent folder)
app.use(express.static(path.join(__dirname, "..")));

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "Student Performance Predictor Backend is Running" });
});

// Students: list
app.get("/api/students", (req, res) => {
  const students = JSON.parse(fs.readFileSync(studentsFile));
  res.json(students);
});

// Students: add (basic validation)
app.post("/api/students", (req, res) => {
  const newStudent = req.body || {};
  if (!newStudent.name || !newStudent.usn) return res.status(400).json({ error: 'name and usn required' });
  newStudent.attendance = Number(newStudent.attendance) || 75;
  newStudent.marks = Number(newStudent.marks) || 0;

  const students = JSON.parse(fs.readFileSync(studentsFile));
  students.push(newStudent);
  fs.writeFileSync(studentsFile, JSON.stringify(students, null, 2));
  res.json({ success: true, message: "Student saved" });
});

// User registration (hash password)
app.post("/api/register", async (req, res) => {
  const { email, password, role } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: "email and password required" });

  const users = JSON.parse(fs.readFileSync(usersFile));
  if (users.find(u => u.email === email)) {
    return res.status(409).json({ error: "User already exists" });
  }

  const hashed = await bcrypt.hash(password, 10);
  const user = { email, password: hashed, role: role || 'Student' };
  users.push(user);
  fs.writeFileSync(usersFile, JSON.stringify(users, null, 2));
  res.json({ success: true, user: { email: user.email, role: user.role } });
});

// User login -> returns JWT
app.post("/api/login", async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: "email and password required" });

  const users = JSON.parse(fs.readFileSync(usersFile));
  const user = users.find(u => u.email === email);
  if (!user) return res.status(401).json({ error: "Invalid credentials" });

  const match = await bcrypt.compare(password, user.password);
  if (!match) return res.status(401).json({ error: "Invalid credentials" });

  const token = jwt.sign({ email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '8h' });
  res.json({ success: true, user: { email: user.email, role: user.role }, token });
});

// Attendance: get by id
app.get("/api/attendance/:id", (req, res) => {
  const id = req.params.id;
  const attendance = JSON.parse(fs.readFileSync(attendanceFile));
  res.json({ id, percentage: attendance[id] ?? 75 });
});

// Attendance: update
app.post("/api/attendance", (req, res) => {
  const { id, percentage } = req.body || {};
  if (!id || typeof percentage === 'undefined') return res.status(400).json({ error: 'id and percentage required' });
  const attendance = JSON.parse(fs.readFileSync(attendanceFile));
  attendance[id] = percentage;
  fs.writeFileSync(attendanceFile, JSON.stringify(attendance, null, 2));
  res.json({ success: true });
});

// Alerts: create and list
app.post('/api/alerts', (req, res) => {
  const { id, usn, message } = req.body || {};
  if (!usn || !message) return res.status(400).json({ error: 'usn and message required' });
  const alerts = JSON.parse(fs.readFileSync(alertsFile));
  const alert = { id: id || Date.now().toString(), usn, message, timestamp: new Date().toISOString() };
  alerts.push(alert);
  fs.writeFileSync(alertsFile, JSON.stringify(alerts, null, 2));
  res.json({ success: true, alert });
});

app.get('/api/alerts/:usn', (req, res) => {
  const usn = req.params.usn;
  const alerts = JSON.parse(fs.readFileSync(alertsFile));
  res.json(alerts.filter(a => a.usn === usn));
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});