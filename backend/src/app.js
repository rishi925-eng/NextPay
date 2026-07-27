require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { generalLimiter } = require('./middleware/rateLimiter');
const logger = require('./utils/logger');

const authRoutes = require('./routes/authRoutes');
const walletRoutes = require('./routes/walletRoutes');
const transactionRoutes = require('./routes/transactionRoutes');
const adminRoutes = require('./routes/adminRoutes');
const splitBillRoutes = require('./routes/splitBillRoutes');
const scheduledPaymentRoutes = require('./routes/scheduledPaymentRoutes');
const webhookRoutes = require('./routes/webhookRoutes');

const app = express();

app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}));

app.use(express.json({ limit: '10mb' }));

app.use(generalLimiter);

app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      status: 'ok',
      timestamp: new Date().toISOString()
    }
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/wallet', walletRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/split-bills', splitBillRoutes);
app.use('/api/scheduled-payments', scheduledPaymentRoutes);
app.use('/api/webhooks', webhookRoutes);

const path = require('path');

// Serve static assets in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../../frontend/dist')));
}

app.use((req, res, next) => {
  // If it's an API route, return 404
  if (req.path.startsWith('/api')) {
    return res.status(404).json({ success: false, error: 'Route not found' });
  }
  // Otherwise, in production, serve index.html for React router support
  if (process.env.NODE_ENV === 'production') {
    return res.sendFile(path.join(__dirname, '../../frontend/dist/index.html'));
  }
  res.status(404).json({ success: false, error: 'Route not found' });
});

app.use((err, req, res, next) => {
  logger.error('Unhandled error', err);
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';
  res.status(statusCode).json({ success: false, error: message });
});

module.exports = { app };
