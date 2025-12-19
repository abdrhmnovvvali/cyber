const express = require('express');
const { getAllReports, markReportReviewed, getAllMessages } = require('../controllers/adminController');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication and admin role
router.use(authenticate);
router.use(authorize('ADMIN'));

// Routes
router.get('/reports', getAllReports);
router.patch('/reports/:id/review', markReportReviewed);
router.get('/messages', getAllMessages);

module.exports = router;

