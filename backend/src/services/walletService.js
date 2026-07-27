const { prisma } = require('../config/db');

const getBalance = async (userId) => {
  const wallet = await prisma.wallet.findUnique({ where: { userId } });
  if (!wallet) {
    const error = new Error('Wallet not found');
    error.statusCode = 404;
    throw error;
  }
  return wallet;
};

const topUp = async (userId, amount, idempotencyKey) => {
  const existing = await prisma.transaction.findUnique({ where: { idempotencyKey } });
  if (existing) {
    return { transaction: existing, alreadyProcessed: true };
  }

  const txOptions = process.env.DATABASE_URL?.startsWith('file:') ? {} : { isolationLevel: 'Serializable' };

  const result = await prisma.$transaction(async (tx) => {
    const wallet = await tx.wallet.findUnique({ where: { userId } });
    if (!wallet) {
      const error = new Error('Wallet not found');
      error.statusCode = 404;
      throw error;
    }

    const updatedWallet = await tx.wallet.update({
      where: { id: wallet.id, version: wallet.version },
      data: {
        balance: { increment: amount },
        version: { increment: 1 }
      }
    });

    const transaction = await tx.transaction.create({
      data: {
        toWalletId: wallet.id,
        amount,
        type: 'topup',
        status: 'success',
        description: 'Wallet Top Up',
        idempotencyKey
      }
    });

    await tx.ledgerEntry.create({
      data: {
        transactionId: transaction.id,
        walletId: wallet.id,
        entryType: 'credit',
        amount,
        balanceAfter: updatedWallet.balance
      }
    });

    return { transaction, wallet: updatedWallet };
  }, txOptions);

  return result;
};

const withdraw = async (userId, amount, idempotencyKey, pin) => {
  const existing = await prisma.transaction.findUnique({ where: { idempotencyKey } });
  if (existing) {
    return { transaction: existing, alreadyProcessed: true };
  }

  // Step 2.5: Verify 4-Digit Security PIN if user has configured one
  const bcrypt = require('bcryptjs');
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (user && user.transactionPin) {
    if (!pin) {
      const error = new Error('Transaction Security PIN is required');
      error.statusCode = 400;
      throw error;
    }
    const isValidPin = await bcrypt.compare(String(pin), user.transactionPin);
    if (!isValidPin) {
      const error = new Error('Invalid 4-digit Security PIN. Access denied.');
      error.statusCode = 400;
      throw error;
    }
  }

  const txOptions = process.env.DATABASE_URL?.startsWith('file:') ? {} : { isolationLevel: 'Serializable' };

  const result = await prisma.$transaction(async (tx) => {
    const wallet = await tx.wallet.findUnique({ where: { userId } });
    if (!wallet) {
      const error = new Error('Wallet not found');
      error.statusCode = 404;
      throw error;
    }

    if (wallet.balance.lessThan(amount)) {
      const error = new Error('Insufficient balance');
      error.statusCode = 400;
      throw error;
    }

    const updatedWallet = await tx.wallet.update({
      where: { id: wallet.id, version: wallet.version },
      data: {
        balance: { decrement: amount },
        version: { increment: 1 }
      }
    });

    const transaction = await tx.transaction.create({
      data: {
        fromWalletId: wallet.id,
        amount,
        type: 'withdrawal',
        status: 'success',
        description: 'Wallet Withdrawal',
        idempotencyKey
      }
    });

    await tx.ledgerEntry.create({
      data: {
        transactionId: transaction.id,
        walletId: wallet.id,
        entryType: 'debit',
        amount,
        balanceAfter: updatedWallet.balance
      }
    });

    return { transaction, wallet: updatedWallet };
  }, txOptions);

  return result;
};

module.exports = { getBalance, topUp, withdraw };
