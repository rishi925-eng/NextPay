require('dotenv').config();
const http = require('http');
const { Server } = require('socket.io');
const { app } = require('./src/app');
const { setupSocketHandlers } = require('./src/sockets/socketHandler');
const logger = require('./src/utils/logger');

const PORT = process.env.PORT || 3001;

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
    methods: ['GET', 'POST']
  }
});

setupSocketHandlers(io);
app.set('io', io);

server.listen(PORT, () => {
  console.log(`
  ===========================================
    NextPay Backend Server
    Port: ${PORT}
    Environment: ${process.env.NODE_ENV || 'development'}
  ===========================================
  `);
  logger.info(`Server started on port ${PORT}`);

  // Start scheduled payment processor (runs every 60 seconds)
  const { processScheduledPayments } = require('./src/services/scheduledPaymentService');
  setInterval(async () => {
    try {
      await processScheduledPayments();
    } catch (err) {
      logger.error('Scheduled payment processing error', err);
    }
  }, 60000);
  logger.info('Scheduled payment processor started (60s interval)');
});
