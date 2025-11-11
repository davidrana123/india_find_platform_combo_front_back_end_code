import express from 'express';
import {
  getReviews,
  createReview,
  updateReview,
  deleteReview,
  getMyReviews,
  addReviewResponse,
} from '../controllers/review.controller.js';
import { protect } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validator.middleware.js';
import { createReviewSchema, updateReviewSchema } from '../utils/validation.js';

const router = express.Router();

// Get all reviews for a business (public)
router.get('/business/:businessId', getReviews);

// Protected routes - require authentication
router.use(protect);

router.post('/business/:businessId', validate(createReviewSchema), createReview);
router.get('/my', getMyReviews);
router.put('/:id', validate(updateReviewSchema), updateReview);
router.delete('/:id', deleteReview);
router.put('/:id/response', addReviewResponse);

export default router;
