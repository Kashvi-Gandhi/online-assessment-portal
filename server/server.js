const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { poolPromise } = require('./config/db');

const studentRoutes    = require('./src/routes/studentRoutes');
const assessmentRoutes = require('./src/routes/assessmentRoutes');
const questionRoutes   = require('./src/routes/questionRoutes');
const authRoutes       = require('./src/routes/authRoutes');
const adminRoutes      = require('./src/routes/adminRoutes');
const professorRoutes  = require('./src/routes/professorRoutes');
const questionBankRoutes = require('./src/routes/questionBankRoutes');

const app = express();

app.use(cors());
app.use(express.json());

// Public routes (no auth required)
app.use('/api/student',       studentRoutes);
app.use('/api/assessment',    assessmentRoutes);
app.use('/api/question',      questionRoutes);
app.use('/api/question-bank', questionBankRoutes);
app.use('/api/auth',          authRoutes);

// Protected routes (JWT required — middleware applied inside each router)
app.use('/api/admin',      adminRoutes);
app.use('/api/professor',  professorRoutes);

app.get('/', (req, res) => {
  res.send('QuizPulse API is running ✅');
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, async () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  try {
    await poolPromise;
  } catch (err) {
    console.error('Failed to connect to database on startup.');
  }
});
