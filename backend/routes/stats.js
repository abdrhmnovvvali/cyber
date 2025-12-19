const express = require('express');
const { getDashboardStats, getTimeSeriesStats } = require('../controllers/statsController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Routes
router.get('/dashboard', getDashboardStats);
router.get('/time-series', getTimeSeriesStats);

module.exports = router;

