const express = require('express');
const cors = require('cors');
require('dotenv').config();

// Import logging middleware
const { apiLogger, errorLogger } = require('./middleware/apiLogger');

const app = express();

// CORS configuration
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS ? process.env.ALLOWED_ORIGINS.split(',') : '*',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// API Request/Response Logging (only for API routes)
app.use('/api', apiLogger);

// Root endpoint for basic health check
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Medical Survey System API is running',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// Health check endpoint (before API logging middleware)
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Medical Survey System API is running',
    timestamp: new Date().toISOString()
  });
});

// Import routes
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const physicianRoutes = require('./routes/physicians');
const hospitalRoutes = require('./routes/hospitals');
const surveyFormRoutes = require('./routes/surveyForms');
const surveyWorkflowRoutes = require('./routes/surveyWorkflow');

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/physicians', physicianRoutes);
app.use('/api/hospitals', hospitalRoutes);
app.use('/api/surveyForms', surveyFormRoutes);
app.use('/api/survey-workflow', surveyWorkflowRoutes);

// Import error handling utilities
const { globalErrorHandler, handleNotFound } = require('./utils/errorHandler');

// 404 handler for undefined routes
app.use(handleNotFound);

// Error logging middleware (before global error handler)
app.use(errorLogger);

// Global error handling middleware
app.use(globalErrorHandler);

module.exports = app;