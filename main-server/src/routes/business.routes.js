import express from 'express';
import {
  createBusiness,
  getBusinesses,
  getBusiness,
  updateBusiness,
  deleteBusiness,
  getMyBusinesses,
  getFeaturedBusinesses,
} from '../controllers/business.controller.js';
import { protect, authorize, isBusinessOwner, optionalAuth } from '../middlewares/auth.middleware.js';
import { validate, validateQuery } from '../middlewares/validator.middleware.js';
import {
  createBusinessSchema,
  updateBusinessSchema,
  searchBusinessSchema,
} from '../utils/validation.js';
import { ROLES } from '../config/constants.js';

const router = express.Router();

// Public routes
router.get('/', validateQuery(searchBusinessSchema), getBusinesses);
router.get('/featured/list', getFeaturedBusinesses);
router.get('/:id', optionalAuth, getBusiness);

// Protected routes - require authentication
router.post(
  '/',
  protect,
  authorize(ROLES.BUSINESS, ROLES.ADMIN),
  validate(createBusinessSchema),
  createBusiness
);

router.get('/my/listings', protect, getMyBusinesses);

// Business owner/admin only
router.put(
  '/:id',
  protect,
  isBusinessOwner,
  validate(updateBusinessSchema),
  updateBusiness
);

router.delete(
  '/:id',
  protect,
  isBusinessOwner,
  deleteBusiness
);

export default router;
