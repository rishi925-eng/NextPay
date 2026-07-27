const router = require('express').Router();
const { z } = require('zod');
const walletController = require('../controllers/walletController');
const authMiddleware = require('../middleware/authMiddleware');
const validate = require('../middleware/validateRequest');
const idempotencyMiddleware = require('../middleware/idempotencyMiddleware');

const topupSchema = z.object({
  amount: z.number().positive().min(1).max(1000000)
});

const withdrawSchema = z.object({
  amount: z.number().positive().min(1).max(1000000),
  pin: z.union([z.string(), z.null()]).optional()
});

router.get('/balance', authMiddleware, walletController.getBalance);
router.get('/dashboard-stats', authMiddleware, walletController.getDashboardStats);
router.post('/topup', authMiddleware, idempotencyMiddleware, validate(topupSchema), walletController.topUp);
router.post('/withdraw', authMiddleware, idempotencyMiddleware, validate(withdrawSchema), walletController.withdraw);

module.exports = router;
