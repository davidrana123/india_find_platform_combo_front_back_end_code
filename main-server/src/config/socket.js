import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import logger from './logger.js';

// Store active users: { userId: socketId }
const activeUsers = new Map();

// Store user rooms: { userId: Set of businessIds }
const userRooms = new Map();

/**
 * Initialize Socket.IO server
 * @param {Object} httpServer - HTTP server instance
 * @returns {Object} Socket.IO server instance
 */
export const initializeSocket = (httpServer) => {
  const io = new Server(httpServer, {
    cors: {
      origin: process.env.CLIENT_URL || 'http://localhost:5173',
      credentials: true,
      methods: ['GET', 'POST'],
    },
    pingTimeout: 60000, // 60 seconds
    pingInterval: 25000, // 25 seconds
  });

  // Authentication middleware
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.split(' ')[1];
      
      if (!token) {
        return next(new Error('Authentication error: No token provided'));
      }

      // Verify JWT token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = decoded.id;
      socket.userName = decoded.name;
      
      logger.info(`Socket authenticated for user: ${socket.userId}`);
      next();
    } catch (error) {
      logger.error('Socket authentication error:', error);
      next(new Error('Authentication error: Invalid token'));
    }
  });

  // Connection handler
  io.on('connection', (socket) => {
    const userId = socket.userId;
    logger.info(`User connected: ${userId} (Socket: ${socket.id})`);

    // Store active user
    activeUsers.set(userId, socket.id);
    if (!userRooms.has(userId)) {
      userRooms.set(userId, new Set());
    }

    // Emit user online status to all connected clients
    socket.broadcast.emit('user-online', { userId });

    /**
     * Join a business chat room
     */
    socket.on('join-business-chat', ({ businessId }) => {
      const roomName = `business_${businessId}`;
      socket.join(roomName);
      userRooms.get(userId).add(businessId);
      
      logger.info(`User ${userId} joined business room: ${businessId}`);
      
      // Notify others in the room
      socket.to(roomName).emit('user-joined-room', {
        userId,
        userName: socket.userName,
        businessId,
      });
    });

    /**
     * Leave a business chat room
     */
    socket.on('leave-business-chat', ({ businessId }) => {
      const roomName = `business_${businessId}`;
      socket.leave(roomName);
      userRooms.get(userId)?.delete(businessId);
      
      logger.info(`User ${userId} left business room: ${businessId}`);
      
      // Notify others in the room
      socket.to(roomName).emit('user-left-room', {
        userId,
        userName: socket.userName,
        businessId,
      });
    });

    /**
     * Send a message (handled by controller, socket just broadcasts)
     * Message should be saved to DB via HTTP API, then broadcasted via socket
     */
    socket.on('send-message', (messageData) => {
      const { businessId, receiverId, message, messageType = 'text' } = messageData;
      const roomName = `business_${businessId}`;
      
      // Broadcast to room
      io.to(roomName).emit('new-message', {
        ...messageData,
        senderId: userId,
        senderName: socket.userName,
        timestamp: new Date(),
      });
      
      // Also send directly to receiver if they're online
      const receiverSocketId = activeUsers.get(receiverId);
      if (receiverSocketId) {
        io.to(receiverSocketId).emit('new-message', {
          ...messageData,
          senderId: userId,
          senderName: socket.userName,
          timestamp: new Date(),
        });
      }
      
      logger.info(`Message sent in business ${businessId} from ${userId} to ${receiverId}`);
    });

    /**
     * Typing indicator
     */
    socket.on('typing-start', ({ businessId, receiverId }) => {
      const roomName = `business_${businessId}`;
      socket.to(roomName).emit('user-typing', {
        userId,
        userName: socket.userName,
        businessId,
      });
      
      // Send to specific receiver
      const receiverSocketId = activeUsers.get(receiverId);
      if (receiverSocketId) {
        io.to(receiverSocketId).emit('user-typing', {
          userId,
          userName: socket.userName,
          businessId,
        });
      }
    });

    socket.on('typing-stop', ({ businessId, receiverId }) => {
      const roomName = `business_${businessId}`;
      socket.to(roomName).emit('user-stopped-typing', {
        userId,
        businessId,
      });
      
      // Send to specific receiver
      const receiverSocketId = activeUsers.get(receiverId);
      if (receiverSocketId) {
        io.to(receiverSocketId).emit('user-stopped-typing', {
          userId,
          businessId,
        });
      }
    });

    /**
     * Mark messages as read
     */
    socket.on('mark-as-read', ({ messageIds, businessId }) => {
      const roomName = `business_${businessId}`;
      socket.to(roomName).emit('messages-read', {
        messageIds,
        readBy: userId,
        businessId,
      });
      
      logger.info(`Messages marked as read by ${userId}:`, messageIds);
    });

    /**
     * Voice/Video call signaling (for future implementation)
     */
    socket.on('call-user', ({ receiverId, signalData, callType }) => {
      const receiverSocketId = activeUsers.get(receiverId);
      if (receiverSocketId) {
        io.to(receiverSocketId).emit('incoming-call', {
          from: userId,
          fromName: socket.userName,
          signal: signalData,
          callType, // 'voice' or 'video'
        });
      }
    });

    socket.on('answer-call', ({ callerId, signalData }) => {
      const callerSocketId = activeUsers.get(callerId);
      if (callerSocketId) {
        io.to(callerSocketId).emit('call-answered', {
          signal: signalData,
          from: userId,
        });
      }
    });

    socket.on('end-call', ({ receiverId }) => {
      const receiverSocketId = activeUsers.get(receiverId);
      if (receiverSocketId) {
        io.to(receiverSocketId).emit('call-ended', {
          from: userId,
        });
      }
    });

    socket.on('reject-call', ({ callerId }) => {
      const callerSocketId = activeUsers.get(callerId);
      if (callerSocketId) {
        io.to(callerSocketId).emit('call-rejected', {
          from: userId,
        });
      }
    });

    /**
     * Disconnect handler
     */
    socket.on('disconnect', () => {
      logger.info(`User disconnected: ${userId} (Socket: ${socket.id})`);
      
      // Remove from active users
      activeUsers.delete(userId);
      
      // Leave all rooms
      const rooms = userRooms.get(userId);
      if (rooms) {
        rooms.forEach(businessId => {
          const roomName = `business_${businessId}`;
          socket.to(roomName).emit('user-left-room', {
            userId,
            userName: socket.userName,
            businessId,
          });
        });
      }
      userRooms.delete(userId);
      
      // Broadcast user offline status
      socket.broadcast.emit('user-offline', { userId });
    });
  });

  logger.info('Socket.IO server initialized successfully');
  return io;
};

/**
 * Get active users (for debugging/monitoring)
 */
export const getActiveUsers = () => {
  return Array.from(activeUsers.keys());
};

/**
 * Check if user is online
 */
export const isUserOnline = (userId) => {
  return activeUsers.has(userId);
};

export default initializeSocket;
