import { io } from 'socket.io-client';

const SOCKET_URL = 'http://localhost:5000';

class SocketService {
  constructor() {
    this.socket = null;
    this.connected = false;
  }

  /**
   * Connect to Socket.IO server
   */
  connect(token) {
    if (this.socket?.connected) {
      console.log('Socket already connected');
      return;
    }

    this.socket = io(SOCKET_URL, {
      auth: {
        token,
      },
      autoConnect: true,
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    this.socket.on('connect', () => {
      console.log('✅ Socket connected:', this.socket.id);
      this.connected = true;
    });

    this.socket.on('disconnect', (reason) => {
      console.log('❌ Socket disconnected:', reason);
      this.connected = false;
    });

    this.socket.on('connect_error', (error) => {
      console.error('Socket connection error:', error);
      this.connected = false;
    });

    return this.socket;
  }

  /**
   * Disconnect from Socket.IO server
   */
  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.connected = false;
      console.log('Socket disconnected manually');
    }
  }

  /**
   * Join a business chat room
   */
  joinBusinessChat(businessId) {
    if (this.socket?.connected) {
      this.socket.emit('join-business-chat', { businessId });
      console.log(`Joined business chat: ${businessId}`);
    }
  }

  /**
   * Leave a business chat room
   */
  leaveBusinessChat(businessId) {
    if (this.socket?.connected) {
      this.socket.emit('leave-business-chat', { businessId });
      console.log(`Left business chat: ${businessId}`);
    }
  }

  /**
   * Send a message (will be broadcasted by backend)
   */
  sendMessage(messageData) {
    if (this.socket?.connected) {
      this.socket.emit('send-message', messageData);
    }
  }

  /**
   * Listen for new messages
   */
  onNewMessage(callback) {
    if (this.socket) {
      this.socket.on('new-message', callback);
    }
  }

  /**
   * Remove new message listener
   */
  offNewMessage(callback) {
    if (this.socket) {
      this.socket.off('new-message', callback);
    }
  }

  /**
   * Start typing indicator
   */
  startTyping(businessId, receiverId) {
    if (this.socket?.connected) {
      this.socket.emit('typing-start', { businessId, receiverId });
    }
  }

  /**
   * Stop typing indicator
   */
  stopTyping(businessId, receiverId) {
    if (this.socket?.connected) {
      this.socket.emit('typing-stop', { businessId, receiverId });
    }
  }

  /**
   * Listen for typing indicators
   */
  onUserTyping(callback) {
    if (this.socket) {
      this.socket.on('user-typing', callback);
    }
  }

  onUserStoppedTyping(callback) {
    if (this.socket) {
      this.socket.on('user-stopped-typing', callback);
    }
  }

  /**
   * Mark messages as read
   */
  markAsRead(messageIds, businessId) {
    if (this.socket?.connected) {
      this.socket.emit('mark-as-read', { messageIds, businessId });
    }
  }

  /**
   * Listen for read receipts
   */
  onMessagesRead(callback) {
    if (this.socket) {
      this.socket.on('messages-read', callback);
    }
  }

  /**
   * User online/offline status
   */
  onUserOnline(callback) {
    if (this.socket) {
      this.socket.on('user-online', callback);
    }
  }

  onUserOffline(callback) {
    if (this.socket) {
      this.socket.on('user-offline', callback);
    }
  }

  /**
   * Voice/Video call methods (for future implementation)
   */
  callUser(receiverId, signalData, callType) {
    if (this.socket?.connected) {
      this.socket.emit('call-user', { receiverId, signalData, callType });
    }
  }

  answerCall(callerId, signalData) {
    if (this.socket?.connected) {
      this.socket.emit('answer-call', { callerId, signalData });
    }
  }

  endCall(receiverId) {
    if (this.socket?.connected) {
      this.socket.emit('end-call', { receiverId });
    }
  }

  rejectCall(callerId) {
    if (this.socket?.connected) {
      this.socket.emit('reject-call', { callerId });
    }
  }

  onIncomingCall(callback) {
    if (this.socket) {
      this.socket.on('incoming-call', callback);
    }
  }

  onCallAnswered(callback) {
    if (this.socket) {
      this.socket.on('call-answered', callback);
    }
  }

  onCallEnded(callback) {
    if (this.socket) {
      this.socket.on('call-ended', callback);
    }
  }

  onCallRejected(callback) {
    if (this.socket) {
      this.socket.on('call-rejected', callback);
    }
  }

  /**
   * Check if socket is connected
   */
  isConnected() {
    return this.connected && this.socket?.connected;
  }

  /**
   * Get socket instance
   */
  getSocket() {
    return this.socket;
  }
}

// Create singleton instance
const socketService = new SocketService();

export default socketService;
