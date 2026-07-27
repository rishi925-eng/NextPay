const router = require('express').Router();
const { z } = require('zod');
const transactionController = require('../controllers/transactionController');
const authMiddleware = require('../middleware/authMiddleware');
const validate = require('../middleware/validateRequest');
const idempotencyMiddleware = require('../middleware/idempotencyMiddleware');
const { transactionLimiter } = require('../middleware/rateLimiter');

const transferSchema = z.object({
  toEmail: z.string().email(),
  amount: z.number().positive().min(1).max(1000000),
  description: z.string().max(200).optional(),
  pin: z.union([z.string(), z.null()]).optional()
});

router.post('/transfer', authMiddleware, transactionLimiter, idempotencyMiddleware, validate(transferSchema), transactionController.transfer);
router.get('/', authMiddleware, transactionController.getTransactions);
router.get('/:id', authMiddleware, transactionController.getTransaction);

module.exports = router;
