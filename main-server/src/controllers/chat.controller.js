import Message from '../models/message.model.js';
import Business from '../models/business.model.js';
import { successResponse, errorResponse, paginatedResponse } from '../utils/response.js';
import { HTTP_STATUS } from '../config/constants.js';
import { asyncHandler } from '../middlewares/error.middleware.js';
import { getSkip, getPagination } from '../utils/helpers.js';

/**
 * @desc    Get conversation messages between two users for a business
 * @route   GET /api/v1/messages/conversation/:businessId/:receiverId
 * @access  Private
 */
export const getConversationMessages = asyncHandler(async (req, res) => {
  const { businessId, receiverId } = req.params;
  const { page = 1, limit = 50 } = req.query;
  const userId = req.user.id;

  // Verify business exists
  const business = await Business.findById(businessId);
  if (!business) {
    return errorResponse(res, HTTP_STATUS.NOT_FOUND, 'Business not found');
  }

  // Build query
  const query = {
    businessId,
    $or: [
      { senderId: userId, receiverId },
      { senderId: receiverId, receiverId: userId },
    ],
    deletedBy: { $nin: [userId] },
  };

  // Count total messages
  const total = await Message.countDocuments(query);

  // Get messages with pagination
  const messages = await Message.find(query)
    .sort({ createdAt: -1 })
    .skip(getSkip(page, limit))
    .limit(parseInt(limit))
    .populate('senderId', 'name avatar phone')
    .populate('receiverId', 'name avatar phone')
    .populate('replyTo');

  // Reverse to show oldest first
  messages.reverse();

  return paginatedResponse(
    res,
    { messages },
    getPagination(page, limit, total),
    'Messages fetched successfully'
  );
});

/**
 * @desc    Send a message
 * @route   POST /api/v1/messages
 * @access  Private
 */
export const sendMessage = asyncHandler(async (req, res) => {
  const { receiverId, businessId, message, messageType = 'text', mediaUrl, replyTo } = req.body;
  const senderId = req.user.id;

  // Verify business exists
  const business = await Business.findById(businessId);
  if (!business) {
    return errorResponse(res, HTTP_STATUS.NOT_FOUND, 'Business not found');
  }

  // Create message
  const newMessage = await Message.create({
    senderId,
    receiverId,
    businessId,
    message,
    messageType,
    mediaUrl,
    replyTo,
  });

  // Populate sender and receiver info
  await newMessage.populate('senderId', 'name avatar phone');
  await newMessage.populate('receiverId', 'name avatar phone');
  if (replyTo) {
    await newMessage.populate('replyTo');
  }

  // Emit socket event (if io is available)
  const io = req.app.get('io');
  if (io) {
    const roomName = `business_${businessId}`;
    io.to(roomName).emit('new-message', newMessage);
    
    // Also emit to receiver's personal room if online
    io.to(receiverId).emit('new-message', newMessage);
  }

  return successResponse(res, { message: newMessage }, 'Message sent successfully', HTTP_STATUS.CREATED);
});

/**
 * @desc    Mark messages as read
 * @route   PATCH /api/v1/messages/mark-read
 * @access  Private
 */
export const markMessagesAsRead = asyncHandler(async (req, res) => {
  const { messageIds } = req.body;
  const userId = req.user.id;

  if (!Array.isArray(messageIds) || messageIds.length === 0) {
    return errorResponse(res, HTTP_STATUS.BAD_REQUEST, 'Message IDs array is required');
  }

  // Update messages where current user is the receiver
  const result = await Message.updateMany(
    {
      _id: { $in: messageIds },
      receiverId: userId,
      isRead: false,
    },
    {
      $set: {
        isRead: true,
        readAt: new Date(),
      },
    }
  );

  // Emit socket event
  const io = req.app.get('io');
  if (io && result.modifiedCount > 0) {
    // Get the messages to find the business context
    const messages = await Message.find({ _id: { $in: messageIds } });
    const businessIds = [...new Set(messages.map(m => m.businessId.toString()))];
    
    businessIds.forEach(businessId => {
      const roomName = `business_${businessId}`;
      io.to(roomName).emit('messages-read', {
        messageIds,
        readBy: userId,
        businessId,
      });
    });
  }

  return successResponse(
    res,
    { markedCount: result.modifiedCount },
    `${result.modifiedCount} message(s) marked as read`
  );
});

/**
 * @desc    Get unread messages count
 * @route   GET /api/v1/messages/unread-count
 * @access  Private
 */
export const getUnreadCount = asyncHandler(async (req, res) => {
  const userId = req.user.id;

  const count = await Message.countDocuments({
    receiverId: userId,
    isRead: false,
    deletedBy: { $nin: [userId] },
  });

  return successResponse(res, { count }, 'Unread count fetched successfully');
});

/**
 * @desc    Get all conversations for a user
 * @route   GET /api/v1/messages/conversations
 * @access  Private
 */
export const getConversations = asyncHandler(async (req, res) => {
  const userId = req.user.id;

  // Aggregate to get latest message from each conversation
  const conversations = await Message.aggregate([
    {
      $match: {
        $or: [{ senderId: userId }, { receiverId: userId }],
        deletedBy: { $nin: [userId] },
      },
    },
    {
      $sort: { createdAt: -1 },
    },
    {
      $group: {
        _id: {
          businessId: '$businessId',
          otherUser: {
            $cond: [
              { $eq: ['$senderId', userId] },
              '$receiverId',
              '$senderId',
            ],
          },
        },
        lastMessage: { $first: '$$ROOT' },
        unreadCount: {
          $sum: {
            $cond: [
              {
                $and: [
                  { $eq: ['$receiverId', userId] },
                  { $eq: ['$isRead', false] },
                ],
              },
              1,
              0,
            ],
          },
        },
      },
    },
    {
      $sort: { 'lastMessage.createdAt': -1 },
    },
  ]);

  // Populate business and user details
  await Message.populate(conversations, [
    {
      path: 'lastMessage.businessId',
      select: 'name category address.city',
    },
    {
      path: 'lastMessage.senderId',
      select: 'name avatar phone',
    },
    {
      path: 'lastMessage.receiverId',
      select: 'name avatar phone',
    },
  ]);

  return successResponse(res, { conversations }, 'Conversations fetched successfully');
});

/**
 * @desc    Delete a message (soft delete)
 * @route   DELETE /api/v1/messages/:id
 * @access  Private
 */
export const deleteMessage = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  const message = await Message.findById(id);

  if (!message) {
    return errorResponse(res, HTTP_STATUS.NOT_FOUND, 'Message not found');
  }

  // Check if user is sender or receiver
  if (message.senderId.toString() !== userId && message.receiverId.toString() !== userId) {
    return errorResponse(res, HTTP_STATUS.FORBIDDEN, 'You cannot delete this message');
  }

  // Add user to deletedBy array
  if (!message.deletedBy.includes(userId)) {
    message.deletedBy.push(userId);
    await message.save();
  }

  // If both users deleted, actually delete the message
  if (message.deletedBy.length >= 2) {
    await message.deleteOne();
  }

  return successResponse(res, null, 'Message deleted successfully');
});

