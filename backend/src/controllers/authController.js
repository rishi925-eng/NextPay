const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { prisma } = require('../config/db');

const signup = async (req, res, next) => {
  try {
    const { name, password } = req.body;
    const email = req.body.email ? req.body.email.trim().toLowerCase() : '';

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ success: false, error: 'User with this email already exists' });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await prisma.$transaction(async (tx) => {
      const newUser = await tx.user.create({
        data: {
          name,
          email,
          passwordHash,
          wallet: {
            create: {
              balance: 0
            }
          }
        },
        include: { wallet: true }
      });
      return newUser;
    });

    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.status(201).json({
      success: true,
      data: {
        user: { id: user.id, name: user.name, email: user.email, hasPin: false },
        token
      }
    });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { password } = req.body;
    const email = req.body.email ? req.body.email.trim().toLowerCase() : '';

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(401).json({ success: false, error: 'Invalid email or password' });
    }

    const isValidPassword = await bcrypt.compare(password, user.passwordHash);
    if (!isValidPassword) {
      return res.status(401).json({ success: false, error: 'Invalid email or password' });
    }

    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.status(200).json({
      success: true,
      data: {
        user: { id: user.id, name: user.name, email: user.email, hasPin: !!user.transactionPin },
        token
      }
    });
  } catch (error) {
    next(error);
  }
};

const getProfile = async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.userId },
      include: { wallet: true }
    });

    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    const { passwordHash, transactionPin, ...userWithoutPassword } = user;
    res.status(200).json({
      success: true,
      data: {
        user: { ...userWithoutPassword, hasPin: !!transactionPin }
      }
    });
  } catch (error) {
    next(error);
  }
};

const getRecipients = async (req, res, next) => {
  try {
    const users = await prisma.user.findMany({
      where: {
        id: { not: req.user.userId }
      },
      select: {
        id: true,
        name: true,
        email: true
      },
      take: 10
    });

    res.status(200).json({ success: true, data: { recipients: users } });
  } catch (error) {
    next(error);
  }
};

const setPin = async (req, res, next) => {
  try {
    const { pin } = req.body;
    if (!pin || !/^\d{4}$/.test(pin)) {
      return res.status(400).json({ success: false, error: 'PIN must be a 4-digit number' });
    }

    const pinHash = await bcrypt.hash(pin, 10);

    await prisma.user.update({
      where: { id: req.user.userId },
      data: { transactionPin: pinHash }
    });

    res.status(200).json({ success: true, data: { message: 'Transaction PIN set successfully', hasPin: true } });
  } catch (error) {
    next(error);
  }
};

module.exports = { signup, login, getProfile, getRecipients, setPin };
