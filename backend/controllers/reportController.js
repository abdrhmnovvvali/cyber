const { validationResult } = require('express-validator');
const prisma = require('../config/database');

/**
 * Create a report
 */
const createReport = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { messageId, reason, isAnonymous } = req.body;
    const userId = isAnonymous ? null : req.user.id;

    // Verify message exists
    const message = await prisma.message.findUnique({
      where: { id: messageId }
    });

    if (!message) {
      return res.status(404).json({ message: 'Message not found' });
    }

    // Create report
    const report = await prisma.report.create({
      data: {
        messageId,
        userId,
        reason,
        isAnonymous: isAnonymous !== false
      },
      include: {
        message: {
          select: {
            id: true,
            content: true,
            toxicityScore: true,
            riskLevel: true
          }
        }
      }
    });

    res.status(201).json({
      message: 'Report submitted successfully',
      report
    });
  } catch (error) {
    console.error('Create report error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * Get user's reports
 */
const getMyReports = async (req, res) => {
  try {
    const userId = req.user.id;

    const reports = await prisma.report.findMany({
      where: { userId },
      include: {
        message: {
          select: {
            id: true,
            content: true,
            toxicityScore: true,
            riskLevel: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json({ reports });
  } catch (error) {
    console.error('Get reports error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { createReport, getMyReports };

