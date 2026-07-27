const router = require('express').Router();
const { z } = require('zod');
const authController = require('../controllers/authController');
const validate = require('../middleware/validateRequest');
const authMiddleware = require('../middleware/authMiddleware');

const signupSchema = z.object({
  name: z.string().min(2).max(50),
  email: z.string().email(),
  password: z.string().min(6).max(100)
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});

router.post('/signup', validate(signupSchema), authController.signup);
router.post('/login', validate(loginSchema), authController.login);
router.get('/profile', authMiddleware, authController.getProfile);
router.get('/recipients', authMiddleware, authController.getRecipients);
router.post('/set-pin', authMiddleware, authController.setPin);

module.exports = router;
