const router = require('express').Router();
const { z } = require('zod');
const scheduledPaymentController = require('../controllers/scheduledPaymentController');
const authMiddleware = require('../middleware/authMiddleware');
const validate = require('../middleware/validateRequest');

const createSchema = z.object({
  toEmail: z.string().email(),
  amount: z.number().positive().min(1),
  description: z.string().max(200).optional(),
  frequency: z.enum(['once', 'daily', 'weekly', 'monthly']),
  startDate: z.string().optional(),
  maxRuns: z.number().int().positive().optional()
});

router.post('/', authMiddleware, validate(createSchema), scheduledPaymentController.createSchedule);
router.get('/', authMiddleware, scheduledPaymentController.getSchedules);
router.post('/:id/cancel', authMiddleware, scheduledPaymentController.cancelSchedule);

module.exports = router;
