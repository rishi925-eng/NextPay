const { prisma } = require('../config/db');

const getStats = async (req, res, next) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ success: false, error: 'Forbidden' });
    }

    const usersCount = await prisma.user.count();
    const transactionsCount = await prisma.transaction.count();
    const volumeAgg = await prisma.transaction.aggregate({
      _sum: { amount: true },
      where: { status: 'success' }
    });

    const transactionsByType = await prisma.transaction.groupBy({
      by: ['type', 'status'],
      _count: { id: true },
      _sum: { amount: true }
    });

    res.status(200).json({
      success: true,
      data: {
        usersCount,
        transactionsCount,
        totalVolume: volumeAgg._sum.amount || 0,
        transactionsByType
      }
    });
  } catch (error) {
    next(error);
  }
};

const getFlaggedTransactions = async (req, res, next) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ success: false, error: 'Forbidden' });
    }

    // Identify rapid activity: > 5 transactions in 5 minutes for a single wallet
    const fiveMinsAgo = new Date(Date.now() - 5 * 60 * 1000);
    
    // Using Prisma grouping to find high frequency wallets
    const flagged = await prisma.transaction.groupBy({
      by: ['fromWalletId'],
      where: {
        createdAt: { gte: fiveMinsAgo },
        fromWalletId: { not: null }
      },
      _count: { id: true },
      having: {
        id: { _count: { gt: 5 } }
      }
    });

    res.status(200).json({ success: true, data: flagged });
  } catch (error) {
    next(error);
  }
};

module.exports = { getStats, getFlaggedTransactions };
