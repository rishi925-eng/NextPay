const transactionService = require('../services/transactionService');
const { setIdempotency } = require('../services/idempotencyService');
const emailService = require('../services/emailService');
const { triggerWebhooks } = require('../services/webhookService');

const transfer = async (req, res, next) => {
  try {
    const { toEmail, amount, description, pin } = req.body;
    const { idempotencyKey } = req;

    const result = await transactionService.transfer(req.user.userId, toEmail, amount, idempotencyKey, description, pin);

    if (!result.alreadyProcessed) {
      const io = req.app.get('io');
      io.to(result.fromUserId).emit('balanceUpdate', { balance: result.fromBalance });
      io.to(result.toUserId).emit('balanceUpdate', { balance: result.toBalance });
      io.to(result.toUserId).emit('notification', { 
        message: `You received ₹${amount} from ${req.user.name || 'someone'}`,
        transactionId: result.transaction.id
      });
      await setIdempotency(idempotencyKey, { success: true, data: result });

      // Email notification to recipient
      emailService.sendTransferNotification(toEmail, req.user.email || 'NextPay User', amount);

      // Webhook trigger
      triggerWebhooks('transfer.success', {
        transactionId: result.transaction.id,
        fromEmail: req.user.email,
        toEmail,
        amount,
        description,
        status: 'success'
      });
    }

    res.status(200).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

const getTransactions = async (req, res, next) => {
  try {
    const { page, limit, type } = req.query;
    const result = await transactionService.getTransactions(req.user.userId, { page, limit, type });
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

const getTransaction = async (req, res, next) => {
  try {
    const result = await transactionService.getTransactionById(req.user.userId, req.params.id);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

module.exports = { transfer, getTransactions, getTransaction };
