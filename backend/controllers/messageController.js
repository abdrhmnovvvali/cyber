const { validationResult } = require('express-validator');
const prisma = require('../config/database');
const { analyzeToxicity, calculateRiskLevel } = require('../services/toxicityService');

/**
 * Analyze a message for toxicity
 */
const analyzeMessage = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { content } = req.body;
    const userId = req.user.id;

    // Analyze toxicity
    const analysis = await analyzeToxicity(content);
    const riskLevel = calculateRiskLevel(analysis.score);

    // Save message and analysis results
    const message = await prisma.message.create({
      data: {
        userId,
        content,
        toxicityScore: analysis.score,
        riskLevel,
        analysisResults: {
          create: Object.entries(analysis.details).map(([attribute, score]) => ({
            attribute: attribute.toUpperCase(),
            score: typeof score === 'number' ? score : 0
          }))
        }
      },
      include: {
        analysisResults: true
      }
    });

    res.status(201).json({
      message: 'Analysis completed',
      data: {
        id: message.id,
        content: message.content,
        toxicityScore: message.toxicityScore,
        riskLevel: message.riskLevel,
        analysisMethod: analysis.method,
        details: analysis.details,
        createdAt: message.createdAt
      }
    });
  } catch (error) {
    console.error('Message analysis error:', error);
    res.status(500).json({ message: 'Server error during analysis' });
  }
};

/**
 * Get user's message history
 */
const getMyMessages = async (req, res) => {
  try {
    const userId = req.user.id;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const [messages, total] = await Promise.all([
      prisma.message.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        select: {
          id: true,
          content: true,
          toxicityScore: true,
          riskLevel: true,
          createdAt: true
        }
      }),
      prisma.message.count({ where: { userId } })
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
    console.error('Get messages error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * Get a specific message by ID
 */
const getMessage = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const message = await prisma.message.findFirst({
      where: {
        id,
        userId // Ensure user can only access their own messages
      },
      include: {
        analysisResults: true
      }
    });

    if (!message) {
      return res.status(404).json({ message: 'Message not found' });
    }

    res.json({ message });
  } catch (error) {
    console.error('Get message error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { analyzeMessage, getMyMessages, getMessage };

