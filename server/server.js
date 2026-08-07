const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Import Routes
const authRoutes = require('./src/routes/authRoutes');
const surveyRoutes = require('./src/routes/surveyRoutes');
const questionRoutes = require('./src/routes/questionRoutes');
const participantRoutes = require('./src/routes/participantRoutes');
const analyticsRoutes = require('./src/routes/analyticsRoutes');
const professorRoutes = require('./src/routes/professorRoutes');
const questionBankRoutes = require('./src/routes/questionBankRoutes');
const adminRoutes = require('./src/routes/adminRoutes');

// API Endpoints Mapping
app.use('/api/auth', authRoutes);
app.use('/api/survey', surveyRoutes);
app.use('/api/question', questionRoutes);
app.use('/api/participant', participantRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/professor', professorRoutes);
app.use('/api/question-bank', questionBankRoutes);
app.use('/api/admin', adminRoutes);

// Health Check
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', message: 'Survey Portal API is running successfully' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 Survey Portal Server running on port ${PORT}`);
});