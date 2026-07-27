const router = require('express').Router();
const adminController = require('../controllers/adminController');
const authMiddleware = require('../middleware/authMiddleware');
const emailService = require('../services/emailService');

router.get('/stats', authMiddleware, adminController.getStats);
router.get('/flagged', authMiddleware, adminController.getFlaggedTransactions);
router.get('/email-log', authMiddleware, (req, res) => {
  res.status(200).json({ success: true, data: { emails: emailService.getEmailLog() } });
});

module.exports = router;
