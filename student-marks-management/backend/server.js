const express = require('express');
const cors = require('cors');
const { Sequelize, DataTypes, Op } = require('sequelize');
const bcrypt = require('bcryptjs');

const app = express();

app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());

// ==========================================
// 1. DATABASE SETUP
// ==========================================
const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: './database.sqlite',
  logging: false
});

// ==========================================
// 2. TABLE BLUEPRINTS
// ==========================================

const StudentMark = sequelize.define('StudentMark', {
  studentName: { type: DataTypes.STRING, allowNull: false },
  studentId:   { type: DataTypes.STRING, allowNull: false },
  dob:         { type: DataTypes.DATEONLY, allowNull: false },
  semester:    { type: DataTypes.STRING, allowNull: false },
  subject:     { type: DataTypes.STRING, allowNull: false },
  marks:       { type: DataTypes.INTEGER, allowNull: false },
  outOfMarks:  { type: DataTypes.INTEGER, allowNull: false },
  percentage:  { type: DataTypes.FLOAT },
  status:      { type: DataTypes.STRING }
});

const User = sequelize.define('User', {
  fullName: { type: DataTypes.STRING, allowNull: false },
  email:    { type: DataTypes.STRING, allowNull: false, unique: true },
  password: { type: DataTypes.STRING, allowNull: false }
});

// ==========================================
// 3. HEALTH CHECK
// ==========================================
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Server is running' });
});

// ==========================================
// 4. AUTH ROUTES
// ==========================================

app.post('/api/register', async (req, res) => {
  try {
    const { fullName, email, password, confirmPassword } = req.body;
    if (!fullName || !email || !password) {
      return res.status(400).json({ message: 'All fields are required.' });
    }
    if (password !== confirmPassword) {
      return res.status(400).json({ message: 'Passwords do not match.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters.' });
    }
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered. Please login.' });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = await User.create({ fullName, email, password: hashedPassword });
    res.status(201).json({
      message: 'User registered successfully!',
      user: { id: newUser.id, fullName: newUser.fullName, email: newUser.email }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }
    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(400).json({ message: 'Invalid email or password.' });
    }
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid email or password.' });
    }
    // Return a simple token (in production, use JWT)
    const token = Buffer.from(`${user.id}:${user.email}:${Date.now()}`).toString('base64');
    res.json({
      message: 'Login successful!',
      token,
      user: { id: user.id, fullName: user.fullName, email: user.email }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ==========================================
// 5. STUDENT ROUTES
// ==========================================

// ── NEW: GET overall stats for dashboard ──
app.get('/api/students/stats', async (req, res) => {
  try {
    const allRecords = await StudentMark.findAll();

    if (allRecords.length === 0) {
      return res.json({
        totalStudents: 0,
        avgOverall: 0,
        passCount: 0,
        failCount: 0,
        passPercentage: 0,
        totalSubjects: 40,
      });
    }

    // Unique students by studentId
    const uniqueStudentIds = [...new Set(allRecords.map(r => r.studentId))];
    const totalStudents = uniqueStudentIds.length;

    // Per-student overall average (avg of their subject percentages)
    const studentAverages = uniqueStudentIds.map(sid => {
      const recs = allRecords.filter(r => r.studentId === sid);
      const avg = recs.reduce((s, r) => s + (r.percentage || 0), 0) / recs.length;
      return { studentId: sid, avg };
    });

    const avgOverall = studentAverages.reduce((s, x) => s + x.avg, 0) / totalStudents;

    // Pass = student whose overall avg >= 40
    const passCount = studentAverages.filter(x => x.avg >= 40).length;
    const failCount = totalStudents - passCount;
    const passPercentage = totalStudents > 0 ? (passCount / totalStudents) * 100 : 0;

    res.json({
      totalStudents,
      avgOverall: parseFloat(avgOverall.toFixed(1)),
      passCount,
      failCount,
      passPercentage: parseFloat(passPercentage.toFixed(1)),
      totalSubjects: 40,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ── NEW: GET average percentage per semester ──
app.get('/api/students/semester-averages', async (req, res) => {
  try {
    const allRecords = await StudentMark.findAll();

    const semesterOrder = ['S1','S2','S3','S4','S5','S6','S7','S8'];

    const result = semesterOrder.map(sem => {
      const semRecords = allRecords.filter(r => r.semester === sem);
      const avg = semRecords.length
        ? semRecords.reduce((s, r) => s + (r.percentage || 0), 0) / semRecords.length
        : 0;
      return { semester: sem, average: parseFloat(avg.toFixed(1)) };
    });

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// CHECK existing student by ID
// NOTE: This route must come BEFORE /api/students/:studentId to avoid conflict
app.get('/api/students/check/:studentId', async (req, res) => {
  try {
    const { studentId } = req.params;
    const records = await StudentMark.findAll({ where: { studentId } });
    if (records.length === 0) {
      return res.json({ exists: false, existingName: null });
    }
    res.json({ exists: true, existingName: records[0].studentName });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// GET all students (full report)
app.get('/api/students', async (req, res) => {
  try {
    const students = await StudentMark.findAll();
    res.json(students);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// GET all marks for a student by ID
app.get('/api/students/:studentId', async (req, res) => {
  try {
    const { studentId } = req.params;
    const students = await StudentMark.findAll({ where: { studentId } });
    res.json(students);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// SAVE a new student mark
app.post('/api/students', async (req, res) => {
  try {
    const { studentName, studentId, dob, semester, subject, marks, outOfMarks } = req.body;

    if (!studentName || !studentId || !dob || !semester || !subject || marks === undefined || outOfMarks === undefined) {
      return res.status(400).json({ message: 'All fields are required.' });
    }

    if (Number(outOfMarks) < Number(marks)) {
      return res.status(400).json({ message: '"Out Of Marks" cannot be less than "Marks"' });
    }

    const existingRecords = await StudentMark.findAll({ where: { studentId } });
    if (existingRecords.length > 0) {
      const existingName = existingRecords[0].studentName;
      if (existingName.toLowerCase() !== studentName.toLowerCase()) {
        return res.status(400).json({
          message: `Student ID "${studentId}" is already registered under name "${existingName}". Please use the correct name.`
        });
      }
    }

    const duplicate = await StudentMark.findOne({
      where: { studentId, semester, subject }
    });

    if (duplicate) {
      return res.status(409).json({
        message: 'Duplicate subject entry for the same semester is not allowed.',
        existing: true
      });
    }

    const percentage = (marks / outOfMarks) * 100;
    const status = percentage >= 40 ? 'Pass' : 'Fail';

    const newStudent = await StudentMark.create({
      studentName, studentId, dob, semester, subject, marks, outOfMarks, percentage, status
    });

    res.json({ message: 'Student saved successfully!', data: newStudent });

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// UPDATE an existing student mark by record ID
app.put('/api/students/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { studentName, studentId, dob, semester, subject, marks, outOfMarks } = req.body;

    const record = await StudentMark.findByPk(id);
    if (!record) {
      return res.status(404).json({ message: 'Record not found.' });
    }

    if (record.studentId.toLowerCase() !== studentId.toLowerCase()) {
      return res.status(400).json({ message: 'Student ID mismatch for this record.' });
    }

    if (Number(outOfMarks) < Number(marks)) {
      return res.status(400).json({ message: '"Out Of Marks" cannot be less than "Marks"' });
    }

    const percentage = (marks / outOfMarks) * 100;
    const status = percentage >= 40 ? 'Pass' : 'Fail';

    await record.update({
      studentName, studentId, dob, semester, subject, marks, outOfMarks, percentage, status
    });

    res.json({ message: 'Record updated successfully!', data: record });

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ==========================================
// 6. START THE SERVER
// ==========================================
sequelize.sync({ alter: true }).then(() => {
  console.log('SQLite Database Connected & Synced!');
  app.listen(5000, () => {
    console.log('Server is running on port 5000');
    console.log('Health Check:      GET  /api/health');
    console.log('Auth:              POST /api/register | POST /api/login');
    console.log('Dashboard Stats:   GET  /api/students/stats');
    console.log('Semester Averages: GET  /api/students/semester-averages');
    console.log('Students:          GET  /api/students | POST /api/students');
    console.log('                   PUT  /api/students/:id');
    console.log('                   GET  /api/students/:studentId');
    console.log('                   GET  /api/students/check/:studentId');
  });
});