const router = require('express').Router();
const { z } = require('zod');
const webhookController = require('../controllers/webhookController');
const authMiddleware = require('../middleware/authMiddleware');
const validate = require('../middleware/validateRequest');

const createSchema = z.object({
  url: z.string().url(),
  events: z.array(z.string()).min(1)
});

router.post('/', authMiddleware, validate(createSchema), webhookController.registerWebhook);
router.get('/', authMiddleware, webhookController.getWebhooks);
router.delete('/:id', authMiddleware, webhookController.deleteWebhook);
router.get('/:id/logs', authMiddleware, webhookController.getWebhookLogs);

module.exports = router;
