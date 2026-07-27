const { prisma } = require('../config/db');
const emailService = require('./emailService');

async function createSplitBill(creatorId, { title, totalAmount, participants }) {
  const creator = await prisma.user.findUnique({ where: { id: creatorId } });
  if (!creator) throw Object.assign(new Error('User not found'), { statusCode: 404 });

  const splitCount = participants.length + 1; // including creator
  const perPersonAmount = Math.round((totalAmount / splitCount) * 100) / 100;

  const splitBill = await prisma.splitBill.create({
    data: {
      creatorId,
      title,
      totalAmount,
      splitCount,
      perPersonAmount,
      status: 'pending',
      participants: {
        create: participants.map(email => {
          const cleanEmail = email.trim().toLowerCase();
          return { email: cleanEmail };
        })
      }
    },
    include: { participants: true }
  });

  // Resolve participant names and send notifications
  for (const p of splitBill.participants) {
    const pUser = await prisma.user.findFirst({ where: { email: p.email } });
    if (pUser) {
      await prisma.splitBillParticipant.update({
        where: { id: p.id },
        data: { name: pUser.name }
      });
    }
    emailService.sendSplitBillNotification(p.email, creator.name, perPersonAmount, title);
  }

  return splitBill;
}

async function getSplitBills(userId) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw Object.assign(new Error('User not found'), { statusCode: 404 });

  const created = await prisma.splitBill.findMany({
    where: { creatorId: userId },
    include: { participants: true },
    orderBy: { createdAt: 'desc' }
  });

  const participatedIn = await prisma.splitBillParticipant.findMany({
    where: { email: user.email },
    include: { splitBill: { include: { participants: true } } }
  });

  const participatedBills = participatedIn
    .map(p => p.splitBill)
    .filter(b => b.creatorId !== userId);

  // Combine and deduplicate
  const allBills = [...created, ...participatedBills];
  const unique = [...new Map(allBills.map(b => [b.id, b])).values()];
  return unique;
}

async function getSplitBillById(splitBillId) {
  const bill = await prisma.splitBill.findUnique({
    where: { id: splitBillId },
    include: { participants: true }
  });
  if (!bill) throw Object.assign(new Error('Split bill not found'), { statusCode: 404 });
  return bill;
}

async function payShare(userId, splitBillId) {
  const user = await prisma.user.findUnique({ where: { id: userId }, include: { wallet: true } });
  if (!user) throw Object.assign(new Error('User not found'), { statusCode: 404 });

  const bill = await prisma.splitBill.findUnique({
    where: { id: splitBillId },
    include: { participants: true }
  });
  if (!bill) throw Object.assign(new Error('Split bill not found'), { statusCode: 404 });

  const participant = bill.participants.find(p => p.email === user.email);
  if (!participant) throw Object.assign(new Error('You are not a participant in this bill'), { statusCode: 403 });
  if (participant.status === 'paid') throw Object.assign(new Error('You have already paid your share'), { statusCode: 400 });

  const creator = await prisma.user.findUnique({ where: { id: bill.creatorId }, include: { wallet: true } });
  if (!creator || !creator.wallet) throw Object.assign(new Error('Creator wallet not found'), { statusCode: 404 });
  if (!user.wallet) throw Object.assign(new Error('Your wallet not found'), { statusCode: 404 });

  const amount = Number(bill.perPersonAmount);
  if (Number(user.wallet.balance) < amount) {
    throw Object.assign(new Error('Insufficient balance'), { statusCode: 400 });
  }

  // Execute transfer within transaction
  await prisma.$transaction(async (tx) => {
    await tx.wallet.update({
      where: { id: user.wallet.id, version: user.wallet.version },
      data: { balance: { decrement: amount }, version: { increment: 1 } }
    });

    await tx.wallet.update({
      where: { id: creator.wallet.id },
      data: { balance: { increment: amount }, version: { increment: 1 } }
    });

    const idempotencyKey = `split-${splitBillId}-${participant.id}-${Date.now()}`;
    const transaction = await tx.transaction.create({
      data: {
        fromWalletId: user.wallet.id,
        toWalletId: creator.wallet.id,
        amount,
        type: 'transfer',
        status: 'success',
        description: `Split bill: ${bill.title}`,
        idempotencyKey
      }
    });

    const updatedFromWallet = await tx.wallet.findUnique({ where: { id: user.wallet.id } });
    const updatedToWallet = await tx.wallet.findUnique({ where: { id: creator.wallet.id } });

    await tx.ledgerEntry.createMany({
      data: [
        { transactionId: transaction.id, walletId: user.wallet.id, entryType: 'debit', amount, balanceAfter: updatedFromWallet.balance },
        { transactionId: transaction.id, walletId: creator.wallet.id, entryType: 'credit', amount, balanceAfter: updatedToWallet.balance }
      ]
    });

    await tx.splitBillParticipant.update({
      where: { id: participant.id },
      data: { status: 'paid', paidAt: new Date() }
    });
  });

  // Check if all participants paid
  const updatedBill = await prisma.splitBill.findUnique({
    where: { id: splitBillId },
    include: { participants: true }
  });
  const allPaid = updatedBill.participants.every(p => p.status === 'paid');
  if (allPaid) {
    await prisma.splitBill.update({ where: { id: splitBillId }, data: { status: 'completed' } });
  }

  return { message: 'Share paid successfully' };
}

module.exports = { createSplitBill, getSplitBills, getSplitBillById, payShare };
