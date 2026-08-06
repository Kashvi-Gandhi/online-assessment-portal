const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { poolPromise } = require('./config/db');

const studentRoutes = require('./src/routes/studentRoutes');
const assessmentRoutes = require('./src/routes/assessmentRoutes');
const questionRoutes = require('./src/routes/questionRoutes');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Register API Routes
app.use('/api/student', studentRoutes);
app.use('/api/assessment', assessmentRoutes);
app.use('/api/question', questionRoutes);

// Basic Health-Check Route
app.get('/', async (req, res) => {
  res.send('Online Assessment System API is running...');
});

const PORT = process.env.PORT || 5000;

// Start Server and verify DB connection
app.listen(PORT, async () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  try {
    await poolPromise;
  } catch (err) {
    console.error('Failed to start server due to DB connection error.');
  }
});