const { prisma } = require('../config/db');
const logger = require('../utils/logger');

async function createSchedule(userId, { toEmail, amount, description, frequency, startDate, maxRuns }) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw Object.assign(new Error('User not found'), { statusCode: 404 });

  const recipient = await prisma.user.findFirst({ where: { email: toEmail.trim().toLowerCase() } });
  if (!recipient) throw Object.assign(new Error('Recipient email is not registered on NextPay'), { statusCode: 404 });
  if (recipient.id === userId) throw Object.assign(new Error('Cannot schedule payment to yourself'), { statusCode: 400 });

  const nextRunAt = startDate ? new Date(startDate) : new Date();

  const schedule = await prisma.scheduledPayment.create({
    data: {
      userId,
      toEmail: toEmail.trim().toLowerCase(),
      amount,
      description: description || `Scheduled payment to ${recipient.name}`,
      frequency,
      nextRunAt,
      maxRuns: maxRuns || null,
      status: 'active'
    }
  });

  return schedule;
}

async function getSchedules(userId) {
  return prisma.scheduledPayment.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' }
  });
}

async function cancelSchedule(userId, scheduleId) {
  const schedule = await prisma.scheduledPayment.findUnique({ where: { id: scheduleId } });
  if (!schedule) throw Object.assign(new Error('Schedule not found'), { statusCode: 404 });
  if (schedule.userId !== userId) throw Object.assign(new Error('Unauthorized'), { statusCode: 403 });

  await prisma.scheduledPayment.update({
    where: { id: scheduleId },
    data: { 
      isActive: false, 
      status: 'cancelled',
      failureReason: 'Cancelled by user request'
    }
  });

  return { message: 'Scheduled payment cancelled' };
}

function getNextRunDate(frequency, fromDate) {
  const d = new Date(fromDate);
  switch (frequency) {
    case 'daily': d.setDate(d.getDate() + 1); break;
    case 'weekly': d.setDate(d.getDate() + 7); break;
    case 'monthly': d.setMonth(d.getMonth() + 1); break;
    default: return null; // 'once' - no next run
  }
  return d;
}

async function processScheduledPayments() {
  const now = new Date();
  const due = await prisma.scheduledPayment.findMany({
    where: { isActive: true, nextRunAt: { lte: now } }
  });

  if (due.length === 0) return;
  logger.info(`[SCHEDULER] Processing ${due.length} scheduled payments`);

  for (const schedule of due) {
    try {
      const sender = await prisma.user.findUnique({ where: { id: schedule.userId }, include: { wallet: true } });
      const recipient = await prisma.user.findFirst({ where: { email: schedule.toEmail }, include: { wallet: true } });

      if (!sender?.wallet || !recipient?.wallet) {
        await prisma.scheduledPayment.update({
          where: { id: schedule.id },
          data: {
            isActive: false,
            status: 'failed',
            failureReason: 'One or both user wallets could not be located on the platform.'
          }
        });
        logger.warn(`[SCHEDULER] Failed ${schedule.id}: Missing wallet`);
        continue;
      }

      const amount = Number(schedule.amount);
      if (Number(sender.wallet.balance) < amount) {
        await prisma.scheduledPayment.update({
          where: { id: schedule.id },
          data: {
            isActive: false,
            status: 'failed',
            failureReason: `Insufficient wallet balance (Required: ₹${amount.toLocaleString('en-IN')}, Available: ₹${Number(sender.wallet.balance).toLocaleString('en-IN')})`
          }
        });
        logger.warn(`[SCHEDULER] Failed ${schedule.id}: Insufficient balance`);
        continue;
      }

      // Execute transfer inside ACID transaction
      await prisma.$transaction(async (tx) => {
        await tx.wallet.update({
          where: { id: sender.wallet.id, version: sender.wallet.version },
          data: { balance: { decrement: amount }, version: { increment: 1 } }
        });

        await tx.wallet.update({
          where: { id: recipient.wallet.id },
          data: { balance: { increment: amount }, version: { increment: 1 } }
        });

        const idempotencyKey = `sched-${schedule.id}-${Date.now()}`;
        const transaction = await tx.transaction.create({
          data: {
            fromWalletId: sender.wallet.id,
            toWalletId: recipient.wallet.id,
            amount,
            type: 'transfer',
            status: 'success',
            description: schedule.description || 'Scheduled payment',
            idempotencyKey
          }
        });

        const updatedFrom = await tx.wallet.findUnique({ where: { id: sender.wallet.id } });
        const updatedTo = await tx.wallet.findUnique({ where: { id: recipient.wallet.id } });

        await tx.ledgerEntry.createMany({
          data: [
            { transactionId: transaction.id, walletId: sender.wallet.id, entryType: 'debit', amount, balanceAfter: updatedFrom.balance },
            { transactionId: transaction.id, walletId: recipient.wallet.id, entryType: 'credit', amount, balanceAfter: updatedTo.balance }
          ]
        });
      });

      // Update schedule details on success
      const newTotalRuns = schedule.totalRuns + 1;
      const nextRun = getNextRunDate(schedule.frequency, now);
      const shouldDeactivate = schedule.frequency === 'once' || (schedule.maxRuns && newTotalRuns >= schedule.maxRuns);

      await prisma.scheduledPayment.update({
        where: { id: schedule.id },
        data: {
          totalRuns: newTotalRuns,
          lastRunAt: now,
          nextRunAt: nextRun || now,
          isActive: !shouldDeactivate,
          status: shouldDeactivate ? 'completed' : 'active',
          failureReason: null
        }
      });

      logger.info(`[SCHEDULER] Payment ${schedule.id} executed: ₹${amount} to ${schedule.toEmail}`);
    } catch (err) {
      logger.error(`[SCHEDULER] Failed processing ${schedule.id}`, err);
      try {
        await prisma.scheduledPayment.update({
          where: { id: schedule.id },
          data: {
            isActive: false,
            status: 'failed',
            failureReason: err.message || 'Transaction execution failed'
          }
        });
      } catch (e) { /* ignore */ }
    }
  }
}

module.exports = { createSchedule, getSchedules, cancelSchedule, processScheduledPayments };
