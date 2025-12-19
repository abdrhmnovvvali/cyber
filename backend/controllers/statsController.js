const prisma = require('../config/database');

/**
 * Get dashboard statistics
 */
const getDashboardStats = async (req, res) => {
  try {
    const [
      totalMessages,
      totalReports,
      pendingReports,
      riskLevelDistribution,
      topToxicKeywords
    ] = await Promise.all([
      prisma.message.count(),
      prisma.report.count(),
      prisma.report.count({ where: { isReviewed: false } }),
      prisma.message.groupBy({
        by: ['riskLevel'],
        _count: true,
        where: {
          riskLevel: { not: null }
        }
      }),
      getTopToxicKeywords()
    ]);

    res.json({
      overview: {
        totalMessages,
        totalReports,
        pendingReports
      },
      riskLevelDistribution: riskLevelDistribution.map(item => ({
        level: item.riskLevel,
        count: item._count
      })),
      topToxicKeywords
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * Get top toxic keywords from messages
 */
const getTopToxicKeywords = async () => {
  try {
    // Get all high-risk messages
    const highRiskMessages = await prisma.message.findMany({
      where: {
        riskLevel: 'HIGH',
        toxicityScore: { gte: 0.7 }
      },
      select: {
        content: true
      },
      take: 100 // Limit for performance
    });

    // Simple keyword extraction (can be enhanced)
    const keywordCounts = {};
    const commonWords = new Set(['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'is', 'are', 'was', 'were', 'be', 'been', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should']);

    highRiskMessages.forEach(message => {
      const words = message.content.toLowerCase().match(/\b\w+\b/g) || [];
      words.forEach(word => {
        if (word.length > 3 && !commonWords.has(word)) {
          keywordCounts[word] = (keywordCounts[word] || 0) + 1;
        }
      });
    });

    // Sort and return top 10
    return Object.entries(keywordCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 10)
      .map(([keyword, count]) => ({ keyword, count }));
  } catch (error) {
    console.error('Get top toxic keywords error:', error);
    return [];
  }
};

/**
 * Get statistics over time
 */
const getTimeSeriesStats = async (req, res) => {
  try {
    const days = parseInt(req.query.days) || 30;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const messages = await prisma.message.findMany({
      where: {
        createdAt: { gte: startDate }
      },
      select: {
        createdAt: true,
        riskLevel: true,
        toxicityScore: true
      }
    });

    // Group by date
    const dailyStats = {};
    messages.forEach(msg => {
      const date = msg.createdAt.toISOString().split('T')[0];
      if (!dailyStats[date]) {
        dailyStats[date] = { date, total: 0, low: 0, medium: 0, high: 0, avgScore: 0 };
      }
      dailyStats[date].total++;
      if (msg.riskLevel) {
        dailyStats[date][msg.riskLevel.toLowerCase()]++;
      }
      dailyStats[date].avgScore += msg.toxicityScore || 0;
    });

    // Calculate averages
    Object.values(dailyStats).forEach(stat => {
      stat.avgScore = stat.total > 0 ? stat.avgScore / stat.total : 0;
    });

    res.json({
      timeSeries: Object.values(dailyStats).sort((a, b) => a.date.localeCompare(b.date))
    });
  } catch (error) {
    console.error('Get time series stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getDashboardStats, getTimeSeriesStats };

