import express from 'express';
import {
  getConversationMessages,
  sendMessage,
  markMessagesAsRead,
  getUnreadCount,
  getConversations,
  deleteMessage,
} from '../controllers/chat.controller.js';
import { protect } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validator.middleware.js';
import { sendMessageSchema, markReadSchema } from '../utils/validation.js';

const router = express.Router();

// All routes require authentication
router.use(protect);

// Get all conversations for a user
router.get('/conversations', getConversations);

// Get unread messages count
router.get('/unread-count', getUnreadCount);

// Get conversation messages between two users for a specific business
router.get('/conversation/:businessId/:receiverId', getConversationMessages);

// Send a message
router.post('/', validate(sendMessageSchema), sendMessage);

// Mark messages as read
router.patch('/mark-read', validate(markReadSchema), markMessagesAsRead);

// Delete a message
router.delete('/:id', deleteMessage);

export default router;
