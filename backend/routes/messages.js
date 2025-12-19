const express = require('express');
const { body } = require('express-validator');
const { analyzeMessage, getMyMessages, getMessage } = require('../controllers/messageController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Validation rules
const analyzeValidation = [
  body('content')
    .trim()
    .isLength({ min: 1, max: 5000 })
    .withMessage('Content must be between 1 and 5000 characters')
];

// Routes
router.post('/analyze', analyzeValidation, analyzeMessage);
router.get('/my-messages', getMyMessages);
router.get('/:id', getMessage);

module.exports = router;

