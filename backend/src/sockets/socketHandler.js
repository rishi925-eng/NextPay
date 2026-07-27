const jwt = require('jsonwebtoken');
const logger = require('../utils/logger');

const setupSocketHandlers = (io) => {
  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      if (!token) {
        return next(new Error('Authentication error: No token provided'));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.user = decoded;
      next();
    } catch (error) {
      next(new Error('Authentication error: Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    const userId = socket.user.userId;
    logger.info(`Socket connected: User ${userId} (Socket ${socket.id})`);
    
    // Join a room based on the user's ID
    socket.join(userId);

    socket.on('disconnect', () => {
      logger.info(`Socket disconnected: User ${userId} (Socket ${socket.id})`);
    });
  });
};

const emitToUser = (io, userId, event, data) => {
  io.to(userId).emit(event, data);
};

module.exports = { setupSocketHandlers, emitToUser };
