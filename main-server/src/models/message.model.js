import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema(
  {
    // Sender (user who sends the message)
    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    
    // Receiver (user who receives the message)
    receiverId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    
    // Business context (which business this chat is about)
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Business',
      required: true,
      index: true,
    },
    
    // Message content
    message: {
      type: String,
      required: true,
      trim: true,
    },
    
    // Message type for future features (text, image, video, audio, file, voice-call, video-call)
    messageType: {
      type: String,
      enum: ['text', 'image', 'video', 'audio', 'file', 'voice-call', 'video-call', 'system'],
      default: 'text',
    },
    
    // Media URL for images, videos, audio files
    mediaUrl: {
      type: String,
    },
    
    // File metadata for future file sharing
    fileMetadata: {
      fileName: String,
      fileSize: Number,
      mimeType: String,
    },
    
    // Call metadata for voice/video calls
    callMetadata: {
      duration: Number, // in seconds
      status: {
        type: String,
        enum: ['initiated', 'ringing', 'ongoing', 'completed', 'missed', 'declined'],
      },
    },
    
    // Read status
    isRead: {
      type: Boolean,
      default: false,
    },
    
    // Timestamp when message was read
    readAt: {
      type: Date,
    },
    
    // Deleted flags (for soft delete)
    deletedBy: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    }],
    
    // Reply to another message (for threading)
    replyTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Message',
    },
  },
  {
    timestamps: true, // Adds createdAt and updatedAt automatically
  }
);

// Indexes for better query performance
messageSchema.index({ senderId: 1, receiverId: 1, createdAt: -1 });
messageSchema.index({ businessId: 1, createdAt: -1 });
messageSchema.index({ isRead: 1 });

// Virtual for conversation ID (sorted user IDs to maintain consistency)
messageSchema.virtual('conversationId').get(function() {
  const ids = [this.senderId.toString(), this.receiverId.toString()].sort();
  return `${ids[0]}_${ids[1]}_${this.businessId}`;
});

// Method to mark message as read
messageSchema.methods.markAsRead = async function() {
  this.isRead = true;
  this.readAt = new Date();
  return await this.save();
};

// Static method to get unread count
messageSchema.statics.getUnreadCount = async function(userId) {
  return await this.countDocuments({
    receiverId: userId,
    isRead: false,
  });
};

// Static method to get conversation messages
messageSchema.statics.getConversation = async function(user1Id, user2Id, businessId, limit = 50) {
  return await this.find({
    businessId,
    $or: [
      { senderId: user1Id, receiverId: user2Id },
      { senderId: user2Id, receiverId: user1Id },
    ],
    deletedBy: { $nin: [user1Id] }, // Don't show messages deleted by current user
  })
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate('senderId', 'name avatar')
    .populate('receiverId', 'name avatar')
    .populate('replyTo');
};

const Message = mongoose.model('Message', messageSchema);

export default Message;
