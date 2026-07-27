const walletService = require('../services/walletService');
const { setIdempotency } = require('../services/idempotencyService');
const emailService = require('../services/emailService');
const { triggerWebhooks } = require('../services/webhookService');
const { prisma } = require('../config/db');

const getBalance = async (req, res, next) => {
  try {
    const wallet = await walletService.getBalance(req.user.userId);
    res.status(200).json({ success: true, data: { wallet } });
  } catch (error) {
    next(error);
  }
};

const getDashboardStats = async (req, res, next) => {
  try {
    const wallet = await prisma.wallet.findUnique({ where: { userId: req.user.userId } });
    if (!wallet) {
      return res.status(404).json({ success: false, error: 'Wallet not found' });
    }

    // Current month boundaries
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

    // All-time aggregates (credit = money coming IN to this wallet)
    const [allCredits, allDebits, totalTxCount] = await Promise.all([
      prisma.ledgerEntry.aggregate({
        _sum: { amount: true },
        _count: { id: true },
        where: { walletId: wallet.id, entryType: 'credit' }
      }),
      prisma.ledgerEntry.aggregate({
        _sum: { amount: true },
        _count: { id: true },
        where: { walletId: wallet.id, entryType: 'debit' }
      }),
      prisma.transaction.count({
        where: {
          OR: [
            { fromWalletId: wallet.id },
            { toWalletId: wallet.id }
          ]
        }
      })
    ]);

    // This month aggregates
    const [monthCredits, monthDebits, monthTxCount] = await Promise.all([
      prisma.ledgerEntry.aggregate({
        _sum: { amount: true },
        _count: { id: true },
        where: { walletId: wallet.id, entryType: 'credit', createdAt: { gte: monthStart, lte: monthEnd } }
      }),
      prisma.ledgerEntry.aggregate({
        _sum: { amount: true },
        _count: { id: true },
        where: { walletId: wallet.id, entryType: 'debit', createdAt: { gte: monthStart, lte: monthEnd } }
      }),
      prisma.transaction.count({
        where: {
          OR: [
            { fromWalletId: wallet.id },
            { toWalletId: wallet.id }
          ],
          createdAt: { gte: monthStart, lte: monthEnd }
        }
      })
    ]);

    // Last 7 days daily breakdown for mini chart
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const recentLedger = await prisma.ledgerEntry.findMany({
      where: {
        walletId: wallet.id,
        createdAt: { gte: sevenDaysAgo }
      },
      select: { entryType: true, amount: true, createdAt: true }
    });

    // Build daily breakdown
    const dailyBreakdown = [];
    for (let i = 0; i < 7; i++) {
      const dayStart = new Date(sevenDaysAgo);
      dayStart.setDate(sevenDaysAgo.getDate() + i);
      const dayEnd = new Date(dayStart);
      dayEnd.setHours(23, 59, 59, 999);
      
      let dayIn = 0, dayOut = 0;
      recentLedger.forEach(entry => {
        const entryDate = new Date(entry.createdAt);
        if (entryDate >= dayStart && entryDate <= dayEnd) {
          if (entry.entryType === 'credit') dayIn += Number(entry.amount);
          else dayOut += Number(entry.amount);
        }
      });

      dailyBreakdown.push({
        date: dayStart.toISOString().split('T')[0],
        label: dayStart.toLocaleDateString('en-IN', { weekday: 'short' }),
        moneyIn: dayIn,
        moneyOut: dayOut
      });
    }

    // Pending split bills count
    const pendingSplits = await prisma.splitBillParticipant.count({
      where: {
        email: req.user.email,
        status: 'pending'
      }
    });

    // Active scheduled payments count
    const activeSchedules = await prisma.scheduledPayment.count({
      where: { userId: req.user.userId, isActive: true }
    });

    res.status(200).json({
      success: true,
      data: {
        balance: wallet.balance,
        allTime: {
          moneyIn: Number(allCredits._sum.amount || 0),
          moneyOut: Number(allDebits._sum.amount || 0),
          creditCount: allCredits._count.id,
          debitCount: allDebits._count.id,
          totalTransactions: totalTxCount
        },
        thisMonth: {
          moneyIn: Number(monthCredits._sum.amount || 0),
          moneyOut: Number(monthDebits._sum.amount || 0),
          creditCount: monthCredits._count.id,
          debitCount: monthDebits._count.id,
          totalTransactions: monthTxCount
        },
        dailyBreakdown,
        pendingSplits,
        activeSchedules
      }
    });
  } catch (error) {
    next(error);
  }
};

const topUp = async (req, res, next) => {
  try {
    const { amount } = req.body;
    const { idempotencyKey } = req;
    
    const result = await walletService.topUp(req.user.userId, amount, idempotencyKey);
    
    if (!result.alreadyProcessed) {
      req.app.get('io').to(req.user.userId).emit('balanceUpdate', { balance: result.wallet.balance });
      await setIdempotency(idempotencyKey, { success: true, data: result });

      // Email notification
      emailService.sendTopUpNotification(req.user.email, amount);

      // Webhook trigger
      triggerWebhooks('topup.success', {
        transactionId: result.transaction.id,
        email: req.user.email,
        amount,
        status: 'success'
      });
    }
    
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

const withdraw = async (req, res, next) => {
  try {
    const { amount, pin } = req.body;
    const { idempotencyKey } = req;
    
    const result = await walletService.withdraw(req.user.userId, amount, idempotencyKey, pin);
    
    if (!result.alreadyProcessed) {
      req.app.get('io').to(req.user.userId).emit('balanceUpdate', { balance: result.wallet.balance });
      await setIdempotency(idempotencyKey, { success: true, data: result });

      // Email notification
      emailService.sendWithdrawalNotification(req.user.email, amount);

      // Webhook trigger
      triggerWebhooks('withdrawal.success', {
        transactionId: result.transaction.id,
        email: req.user.email,
        amount,
        status: 'success'
      });
    }
    
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

module.exports = { getBalance, getDashboardStats, topUp, withdraw };
