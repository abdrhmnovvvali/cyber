const express = require('express');
const { body } = require('express-validator');
const { createReport, getMyReports } = require('../controllers/reportController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Validation rules
const reportValidation = [
  body('messageId').notEmpty().withMessage('Message ID is required'),
  body('reason').trim().isLength({ min: 5, max: 500 }).withMessage('Reason must be between 5 and 500 characters')
];

// Routes
router.post('/', reportValidation, createReport);
router.get('/my-reports', getMyReports);

module.exports = router;

