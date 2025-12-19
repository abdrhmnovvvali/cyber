const { validationResult } = require('express-validator');
const prisma = require('../config/database');

/**
 * Get all reports (admin only)
 */
const getAllReports = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    const isReviewed = req.query.reviewed === 'true' ? true : req.query.reviewed === 'false' ? false : undefined;

    const where = {};
    if (isReviewed !== undefined) {
      where.isReviewed = isReviewed;
    }

    const [reports, total] = await Promise.all([
      prisma.report.findMany({
        where,
        include: {
          message: {
            include: {
              user: {
                select: {
                  id: true,
                  email: true,
                  name: true
                }
              }
            }
          },
          user: {
            select: {
              id: true,
              email: true,
              name: true
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit
      }),
      prisma.report.count({ where })
    ]);

    res.json({
      reports,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get all reports error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * Mark report as reviewed
 */
const markReportReviewed = async (req, res) => {
  try {
    const { id } = req.params;

    const report = await prisma.report.findUnique({
      where: { id }
    });

    if (!report) {
      return res.status(404).json({ message: 'Report not found' });
    }

    const updatedReport = await prisma.report.update({
      where: { id },
      data: {
        isReviewed: true,
        reviewedBy: req.user.id
      },
      include: {
        message: true
      }
    });

    res.json({
      message: 'Report marked as reviewed',
      report: updatedReport
    });
  } catch (error) {
    console.error('Mark report reviewed error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * Get all messages (admin only)
 */
const getAllMessages = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    const riskLevel = req.query.riskLevel;

    const where = {};
    if (riskLevel) {
      where.riskLevel = riskLevel.toUpperCase();
    }

    const [messages, total] = await Promise.all([
      prisma.message.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              email: true,
              name: true
            }
          },
          analysisResults: true
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit
      }),
      prisma.message.count({ where })
    ]);

    res.json({
      messages,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get all messages error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getAllReports, markReportReviewed, getAllMessages };

