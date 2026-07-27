const router = require('express').Router();
const { z } = require('zod');
const splitBillController = require('../controllers/splitBillController');
const authMiddleware = require('../middleware/authMiddleware');
const validate = require('../middleware/validateRequest');

const createSchema = z.object({
  title: z.string().min(1).max(100),
  totalAmount: z.number().positive().min(1),
  participants: z.array(z.string().email()).min(1).max(20)
});

router.post('/', authMiddleware, validate(createSchema), splitBillController.createSplitBill);
router.get('/', authMiddleware, splitBillController.getSplitBills);
router.get('/:id', authMiddleware, splitBillController.getSplitBillById);
router.post('/:id/pay', authMiddleware, splitBillController.payShare);

module.exports = router;
