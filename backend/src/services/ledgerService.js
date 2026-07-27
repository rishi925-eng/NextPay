const { prisma } = require('../config/db');

/**
 * Creates ledger entries for a transaction using the provided transaction object (tx).
 * This ensures the ledger is updated in the same ACID transaction.
 * 
 * @param {object} tx Prisma transaction object
 * @param {string} transactionId The ID of the transaction
 * @param {Array<{walletId: string, entryType: string, amount: Decimal|number, balanceAfter: Decimal|number}>} entries The entries to create
 */
const createLedgerEntries = async (tx, transactionId, entries) => {
  const ledgerData = entries.map(entry => ({
    transactionId,
    walletId: entry.walletId,
    entryType: entry.entryType,
    amount: entry.amount,
    balanceAfter: entry.balanceAfter
  }));

  await tx.ledgerEntry.createMany({
    data: ledgerData
  });
};

/**
 * Reconciles the balance of a wallet by summing all credit and debit entries
 * and comparing it against the wallet's current balance.
 * 
 * @param {string} walletId 
 * @returns {Promise<{isBalanced: boolean, walletBalance: number, ledgerBalance: number}>}
 */
const reconcileBalance = async (walletId) => {
  const wallet = await prisma.wallet.findUnique({ where: { id: walletId } });
  if (!wallet) throw new Error('Wallet not found');

  const result = await prisma.ledgerEntry.groupBy({
    by: ['entryType'],
    where: { walletId },
    _sum: {
      amount: true
    }
  });

  let credits = 0;
  let debits = 0;

  for (const row of result) {
    if (row.entryType === 'credit') credits = Number(row._sum.amount || 0);
    if (row.entryType === 'debit') debits = Number(row._sum.amount || 0);
  }

  const ledgerBalance = credits - debits;
  const walletBalance = Number(wallet.balance);

  // Allow small floating point differences, though Decimal should be exact
  const isBalanced = Math.abs(ledgerBalance - walletBalance) < 0.01;

  return {
    isBalanced,
    walletBalance,
    ledgerBalance
  };
};

module.exports = { createLedgerEntries, reconcileBalance };
