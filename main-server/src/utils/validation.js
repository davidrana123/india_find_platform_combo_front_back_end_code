import Joi from 'joi';
import { ROLES, BUSINESS_CATEGORIES, PRICE_RANGES, LEAD_STATUS, INDIAN_STATES } from '../config/constants.js';

/**
 * Auth Validation Schemas
 */
export const registerSchema = Joi.object({
  name: Joi.string().min(2).max(50).required().messages({
    'string.empty': 'Name is required',
    'string.min': 'Name must be at least 2 characters',
    'string.max': 'Name cannot exceed 50 characters',
  }),
  email: Joi.string().email().required().messages({
    'string.empty': 'Email is required',
    'string.email': 'Please provide a valid email',
  }),
  phone: Joi.string().pattern(/^[6-9]\d{9}$/).required().messages({
    'string.empty': 'Phone number is required',
    'string.pattern.base': 'Please provide a valid 10-digit Indian phone number',
  }),
  password: Joi.string().min(6).required().messages({
    'string.empty': 'Password is required',
    'string.min': 'Password must be at least 6 characters',
  }),
  role: Joi.string().valid(...Object.values(ROLES)).default(ROLES.USER),
});

export const loginSchema = Joi.object({
  email: Joi.string(), // Accept any string (username or email)
  phone: Joi.string().pattern(/^[6-9]\d{9}$/),
  password: Joi.string().required().messages({
    'string.empty': 'Password is required',
  }),
}).xor('email', 'phone').messages({
  'object.missing': 'Please provide either username/email or phone',
  'object.xor': 'Please provide either username/email or phone, not both',
});

/**
 * Business Validation Schemas
 */
export const createBusinessSchema = Joi.object({
  name: Joi.string().min(3).max(100).required(),
  category: Joi.string().valid(...BUSINESS_CATEGORIES).required(),
  description: Joi.string().min(20).max(1000).required(),
  services: Joi.array().items(Joi.string()).min(1),
  address: Joi.object({
    street: Joi.string(),
    area: Joi.string(),
    city: Joi.string().required(),
    state: Joi.string().valid(...INDIAN_STATES).required(),
    pincode: Joi.string().pattern(/^\d{6}$/),
  }).required(),
  priceRange: Joi.string().valid(...PRICE_RANGES),
  contactInfo: Joi.object({
    phone: Joi.string().pattern(/^[6-9]\d{9}$/).required(),
    email: Joi.string().email(),
    whatsapp: Joi.string().pattern(/^[6-9]\d{9}$/),
    website: Joi.string().uri(),
  }).required(),
});

export const updateBusinessSchema = Joi.object({
  name: Joi.string().min(3).max(100),
  category: Joi.string().valid(...BUSINESS_CATEGORIES),
  description: Joi.string().min(20).max(1000),
  services: Joi.array().items(Joi.string()),
  address: Joi.object({
    street: Joi.string(),
    area: Joi.string(),
    city: Joi.string(),
    state: Joi.string().valid(...INDIAN_STATES),
    pincode: Joi.string().pattern(/^\d{6}$/),
  }),
  priceRange: Joi.string().valid(...PRICE_RANGES),
  contactInfo: Joi.object({
    phone: Joi.string().pattern(/^[6-9]\d{9}$/),
    email: Joi.string().email(),
    whatsapp: Joi.string().pattern(/^[6-9]\d{9}$/),
    website: Joi.string().uri(),
  }),
});

export const searchBusinessSchema = Joi.object({
  search: Joi.string().allow(''),
  category: Joi.string().valid(...BUSINESS_CATEGORIES),
  city: Joi.string(),
  state: Joi.string().valid(...INDIAN_STATES),
  priceRange: Joi.string().valid(...PRICE_RANGES),
  minRating: Joi.number().min(0).max(5),
  featured: Joi.boolean(),
  verified: Joi.boolean(),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
  sortBy: Joi.string().valid('rating', 'reviewsCount', 'createdAt', 'name').default('rating'),
  sortOrder: Joi.string().valid('asc', 'desc').default('desc'),
});

/**
 * Review Validation Schemas
 */
export const createReviewSchema = Joi.object({
  rating: Joi.number().integer().min(1).max(5).required().messages({
    'number.base': 'Rating must be a number',
    'number.min': 'Rating must be at least 1',
    'number.max': 'Rating cannot exceed 5',
    'any.required': 'Rating is required',
  }),
  comment: Joi.string().min(10).max(500).required().messages({
    'string.empty': 'Comment is required',
    'string.min': 'Comment must be at least 10 characters',
    'string.max': 'Comment cannot exceed 500 characters',
  }),
});

export const updateReviewSchema = Joi.object({
  rating: Joi.number().integer().min(1).max(5),
  comment: Joi.string().min(10).max(500),
});

/**
 * Lead Validation Schemas
 */
export const createLeadSchema = Joi.object({
  name: Joi.string().min(2).max(50).required(),
  phone: Joi.string().pattern(/^[6-9]\d{9}$/).required(),
  email: Joi.string().email(),
  message: Joi.string().min(10).max(500).required(),
  eventType: Joi.string(),
  eventDate: Joi.date().min('now'),
  guestCount: Joi.number().integer().min(1),
  budget: Joi.string(),
});

export const updateLeadStatusSchema = Joi.object({
  status: Joi.string().valid(...Object.values(LEAD_STATUS)).required(),
  note: Joi.string().max(500),
});

/**
 * MongoDB ObjectId validation
 */
export const objectIdSchema = Joi.object({
  id: Joi.string().pattern(/^[0-9a-fA-F]{24}$/).required().messages({
    'string.pattern.base': 'Invalid ID format',
  }),
});

/**
 * Message/Chat Validation Schemas
 */
export const sendMessageSchema = Joi.object({
  receiverId: Joi.string().pattern(/^[0-9a-fA-F]{24}$/).required().messages({
    'string.pattern.base': 'Invalid receiver ID format',
    'string.empty': 'Receiver ID is required',
  }),
  businessId: Joi.string().pattern(/^[0-9a-fA-F]{24}$/).required().messages({
    'string.pattern.base': 'Invalid business ID format',
    'string.empty': 'Business ID is required',
  }),
  message: Joi.string().min(1).max(5000).required().messages({
    'string.empty': 'Message cannot be empty',
    'string.max': 'Message cannot exceed 5000 characters',
  }),
  messageType: Joi.string().valid('text', 'image', 'video', 'audio', 'file', 'voice-call', 'video-call', 'system').default('text'),
  mediaUrl: Joi.string().uri(),
  replyTo: Joi.string().pattern(/^[0-9a-fA-F]{24}$/),
});

export const markReadSchema = Joi.object({
  messageIds: Joi.array().items(Joi.string().pattern(/^[0-9a-fA-F]{24}$/)).min(1).required().messages({
    'array.empty': 'Message IDs array cannot be empty',
    'array.min': 'At least one message ID is required',
  }),
});
