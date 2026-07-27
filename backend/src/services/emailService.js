const logger = require('../utils/logger');

// In-memory email log (simulated SMTP)
const emailLog = [];
const MAX_LOG = 100;

function addToLog(type, to, subject, body) {
  const entry = { id: require('crypto').randomUUID(), type, to, subject, body, sentAt: new Date().toISOString() };
  emailLog.unshift(entry);
  if (emailLog.length > MAX_LOG) emailLog.pop();
  logger.info(`[EMAIL] To: ${to} | Subject: ${subject}`);
  return entry;
}

const emailService = {
  sendTransferNotification(toEmail, fromName, amount) {
    return addToLog('transfer', toEmail,
      `₹${Number(amount).toLocaleString('en-IN')} received into your NextPay wallet`,
      `Hi! You have received ₹${Number(amount).toLocaleString('en-IN')} from ${fromName} into your NextPay wallet. Log in to check your updated balance.`
    );
  },

  sendTopUpNotification(toEmail, amount) {
    return addToLog('topup', toEmail,
      `₹${Number(amount).toLocaleString('en-IN')} added to your NextPay wallet`,
      `Your NextPay wallet has been topped up with ₹${Number(amount).toLocaleString('en-IN')}. Your new balance is available in the app.`
    );
  },

  sendWithdrawalNotification(toEmail, amount) {
    return addToLog('withdrawal', toEmail,
      `₹${Number(amount).toLocaleString('en-IN')} withdrawn from your NextPay wallet`,
      `₹${Number(amount).toLocaleString('en-IN')} has been withdrawn from your NextPay wallet.`
    );
  },

  sendSplitBillNotification(toEmail, creatorName, amount, title) {
    return addToLog('split_bill', toEmail,
      `${creatorName} wants to split "${title}" with you`,
      `${creatorName} has created a split bill "${title}". Your share is ₹${Number(amount).toLocaleString('en-IN')}. Open NextPay to pay your share.`
    );
  },

  sendScheduledPaymentNotification(toEmail, fromName, amount, description) {
    return addToLog('scheduled', toEmail,
      `Scheduled payment of ₹${Number(amount).toLocaleString('en-IN')} received`,
      `You received a scheduled payment of ₹${Number(amount).toLocaleString('en-IN')} from ${fromName}. ${description || ''}`
    );
  },

  getEmailLog() {
    return emailLog;
  }
};

module.exports = emailService;
