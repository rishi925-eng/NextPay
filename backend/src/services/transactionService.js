const { prisma } = require('../config/db');

async function transfer(fromUserId, toEmail, amount, idempotencyKey, description, pin) {
  const cleanEmail = toEmail ? toEmail.trim().toLowerCase() : '';

  // Step 1: Idempotency check in DB
  const existing = await prisma.transaction.findUnique({ where: { idempotencyKey } });
  if (existing) return { transaction: existing, alreadyProcessed: true };

  // Step 2: Find recipient by email (case-insensitive & trimmed)
  const recipient = await prisma.user.findFirst({ 
    where: { email: cleanEmail }, 
    include: { wallet: true } 
  });
  
  if (!recipient) {
    const error = new Error(`Recipient email "${cleanEmail}" is not registered on NextPay. Please check the email address or choose from registered accounts.`);
    error.statusCode = 404;
    throw error;
  }

  const bcrypt = require('bcryptjs');
  
  if (recipient.id === fromUserId) {
    const error = new Error('Cannot transfer money to your own account.');
    error.statusCode = 400;
    throw error;
  }

  // Step 2.5: Verify 4-Digit Security PIN if sender has configured one
  const senderUser = await prisma.user.findUnique({ where: { id: fromUserId } });
  if (senderUser && senderUser.transactionPin) {
    if (!pin) {
      const error = new Error('Transaction Security PIN is required');
      error.statusCode = 400;
      throw error;
    }
    const isValidPin = await bcrypt.compare(String(pin), senderUser.transactionPin);
    if (!isValidPin) {
      const error = new Error('Invalid 4-digit Security PIN. Access denied.');
      error.statusCode = 400;
      throw error;
    }
  }

  // Step 3: ACID Transaction (Serializable for Postgres, default for SQLite)
  const txOptions = process.env.DATABASE_URL?.startsWith('file:') ? {} : { isolationLevel: 'Serializable' };

  const result = await prisma.$transaction(async (tx) => {
    // Get sender wallet
    const fromWallet = await tx.wallet.findUnique({ where: { userId: fromUserId } });
    const toWallet = await tx.wallet.findUnique({ where: { userId: recipient.id } });

    if (!fromWallet || !toWallet) throw Object.assign(new Error('Wallet not found'), { statusCode: 404 });
    if (fromWallet.balance.lessThan(amount)) throw Object.assign(new Error('Insufficient balance'), { statusCode: 400 });

    // Step 4: Optimistic locking — debit sender
    const updatedFrom = await tx.wallet.update({
      where: { id: fromWallet.id, version: fromWallet.version },
      data: { balance: { decrement: amount }, version: { increment: 1 } }
    });

    // Step 5: Credit receiver
    const updatedTo = await tx.wallet.update({
      where: { id: toWallet.id },
      data: { balance: { increment: amount }, version: { increment: 1 } }
    });

    // Step 6: Create transaction record
    const transaction = await tx.transaction.create({
      data: {
        fromWalletId: fromWallet.id,
        toWalletId: toWallet.id,
        amount,
        type: 'transfer',
        status: 'success',
        description: description || `Transfer to ${recipient.name}`,
        idempotencyKey
      }
    });

    // Step 7: Double-entry ledger
    await tx.ledgerEntry.createMany({
      data: [
        {
          transactionId: transaction.id,
          walletId: fromWallet.id,
          entryType: 'debit',
          amount,
          balanceAfter: updatedFrom.balance
        },
        {
          transactionId: transaction.id,
          walletId: toWallet.id,
          entryType: 'credit',
          amount,
          balanceAfter: updatedTo.balance
        }
      ]
    });

    return {
      transaction,
      fromBalance: updatedFrom.balance,
      toBalance: updatedTo.balance,
      fromUserId,
      toUserId: recipient.id
    };
  }, txOptions);

  return result;
}

async function getTransactions(userId, { page = 1, limit = 10, type = 'all' }) {
  const wallet = await prisma.wallet.findUnique({ where: { userId } });
  if (!wallet) throw Object.assign(new Error('Wallet not found'), { statusCode: 404 });

  const where = {
    OR: [
      { fromWalletId: wallet.id },
      { toWalletId: wallet.id }
    ]
  };

  if (type !== 'all') {
    where.type = type;
  }

  const skip = (page - 1) * limit;

  const [transactions, total] = await Promise.all([
    prisma.transaction.findMany({
      where,
      skip,
      take: Number(limit),
      orderBy: { createdAt: 'desc' },
      include: {
        fromWallet: { include: { user: { select: { name: true, email: true } } } },
        toWallet: { include: { user: { select: { name: true, email: true } } } }
      }
    }),
    prisma.transaction.count({ where })
  ]);

  return {
    transactions,
    total,
    page: Number(page),
    totalPages: Math.ceil(total / limit)
  };
}

async function getTransactionById(userId, transactionId) {
  const wallet = await prisma.wallet.findUnique({ where: { userId } });
  if (!wallet) throw Object.assign(new Error('Wallet not found'), { statusCode: 404 });

  const transaction = await prisma.transaction.findUnique({
    where: { id: transactionId },
    include: {
      ledgerEntries: true,
      fromWallet: { include: { user: { select: { name: true, email: true } } } },
      toWallet: { include: { user: { select: { name: true, email: true } } } }
    }
  });

  if (!transaction) throw Object.assign(new Error('Transaction not found'), { statusCode: 404 });

  if (transaction.fromWalletId !== wallet.id && transaction.toWalletId !== wallet.id) {
    throw Object.assign(new Error('Unauthorized access to transaction'), { statusCode: 403 });
  }

  return transaction;
}

module.exports = { transfer, getTransactions, getTransactionById };
