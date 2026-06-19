/**
 * socket.js
 * Socket.IO server configuration.
 * Exports `io` instance and `initSocket` function.
 * Handles user authentication via JWT, and manages user room subscriptions.
 */

const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');

let io;

/**
 * Initialize Socket.IO with the HTTP server
 * @param {http.Server} httpServer - The Node.js HTTP server
 * @returns {Server} Configured Socket.IO instance
 */
const initSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: process.env.CLIENT_URL || 'http://localhost:5173',
      methods: ['GET', 'POST'],
      credentials: true,
    },
    pingTimeout: 60000,
    pingInterval: 25000,
  });

  // Middleware: authenticate socket connections via JWT
  io.use((socket, next) => {
    const token =
      socket.handshake.auth?.token ||
      socket.handshake.headers?.authorization?.replace('Bearer ', '');

    if (!token) {
      return next(new Error('Authentication error: No token provided'));
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.user = decoded;
      next();
    } catch (err) {
      return next(new Error('Authentication error: Invalid token'));
    }
  });

  // Connection handler
  io.on('connection', (socket) => {
    const userId = socket.user?.id;

    if (userId) {
      // Each user joins their own private room identified by their userId
      socket.join(`user:${userId}`);
      console.log(`🔌 Socket connected: user ${userId} (socket ${socket.id})`);
    }

    // Allow client to join additional rooms (e.g., project rooms)
    socket.on('join:room', (roomId) => {
      socket.join(roomId);
      console.log(`Socket ${socket.id} joined room ${roomId}`);
    });

    socket.on('leave:room', (roomId) => {
      socket.leave(roomId);
    });

    socket.on('disconnect', (reason) => {
      console.log(`🔌 Socket disconnected: user ${userId} — reason: ${reason}`);
    });
  });

  return io;
};

/**
 * Get the initialized Socket.IO instance
 * @returns {Server} io instance
 */
const getIO = () => {
  if (!io) {
    throw new Error('Socket.IO has not been initialized. Call initSocket() first.');
  }
  return io;
};

module.exports = { initSocket, getIO };
