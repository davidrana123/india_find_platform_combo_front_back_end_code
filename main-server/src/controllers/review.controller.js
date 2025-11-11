import Review from '../models/review.model.js';
import Business from '../models/business.model.js';
import { successResponse, errorResponse, createdResponse } from '../utils/response.js';
import { HTTP_STATUS } from '../config/constants.js';
import { asyncHandler } from '../middlewares/error.middleware.js';

/**
 * @desc    Get all reviews for a business
 * @route   GET /api/v1/businesses/:businessId/reviews
 * @access  Public
 */
export const getReviews = asyncHandler(async (req, res) => {
  const { businessId } = req.params;

  // Check if business exists
  const business = await Business.findById(businessId);
  if (!business) {
    return errorResponse(res, HTTP_STATUS.NOT_FOUND, 'Business not found');
  }

  const reviews = await Review.find({ businessId })
    .populate('userId', 'name avatar')
    .sort({ createdAt: -1 });

  return successResponse(
    res,
    { reviews, count: reviews.length },
    'Reviews fetched successfully'
  );
});

/**
 * @desc    Create a review
 * @route   POST /api/v1/businesses/:businessId/reviews
 * @access  Private
 */
export const createReview = asyncHandler(async (req, res) => {
  const { businessId } = req.params;
  const { rating, comment } = req.body;

  // Check if business exists
  const business = await Business.findById(businessId);
  if (!business) {
    return errorResponse(res, HTTP_STATUS.NOT_FOUND, 'Business not found');
  }

  // Check if user already reviewed this business
  const existingReview = await Review.findOne({
    businessId,
    userId: req.user.id,
  });

  if (existingReview) {
    return errorResponse(
      res,
      HTTP_STATUS.CONFLICT,
      'You have already reviewed this business'
    );
  }

  // Create review
  const review = await Review.create({
    businessId,
    userId: req.user.id,
    rating,
    comment,
  });

  await review.populate('userId', 'name avatar');

  return createdResponse(res, { review }, 'Review added successfully');
});

/**
 * @desc    Update a review
 * @route   PUT /api/v1/reviews/:id
 * @access  Private (Review owner)
 */
export const updateReview = asyncHandler(async (req, res) => {
  let review = await Review.findById(req.params.id);

  if (!review) {
    return errorResponse(res, HTTP_STATUS.NOT_FOUND, 'Review not found');
  }

  // Check if user owns the review
  if (review.userId.toString() !== req.user.id && req.user.role !== 'admin') {
    return errorResponse(
      res,
      HTTP_STATUS.FORBIDDEN,
      'Not authorized to update this review'
    );
  }

  review = await Review.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  }).populate('userId', 'name avatar');

  // Recalculate business rating
  await Review.calcAverageRating(review.businessId);

  return successResponse(res, { review }, 'Review updated successfully');
});

/**
 * @desc    Delete a review
 * @route   DELETE /api/v1/reviews/:id
 * @access  Private (Review owner/Admin)
 */
export const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);

  if (!review) {
    return errorResponse(res, HTTP_STATUS.NOT_FOUND, 'Review not found');
  }

  // Check if user owns the review or is admin
  if (review.userId.toString() !== req.user.id && req.user.role !== 'admin') {
    return errorResponse(
      res,
      HTTP_STATUS.FORBIDDEN,
      'Not authorized to delete this review'
    );
  }

  const businessId = review.businessId;
  await review.deleteOne();

  // Recalculate business rating
  await Review.calcAverageRating(businessId);

  return successResponse(res, null, 'Review deleted successfully');
});

/**
 * @desc    Get user's reviews
 * @route   GET /api/v1/reviews/my
 * @access  Private
 */
export const getMyReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ userId: req.user.id })
    .populate('businessId', 'name slug category')
    .sort({ createdAt: -1 });

  return successResponse(
    res,
    { reviews, count: reviews.length },
    'Your reviews fetched successfully'
  );
});

/**
 * @desc    Add response to review (Business owner)
 * @route   PUT /api/v1/reviews/:id/response
 * @access  Private (Business owner)
 */
export const addReviewResponse = asyncHandler(async (req, res) => {
  const { text } = req.body;

  const review = await Review.findById(req.params.id).populate('businessId');

  if (!review) {
    return errorResponse(res, HTTP_STATUS.NOT_FOUND, 'Review not found');
  }

  // Check if user is business owner
  if (review.businessId.ownerId.toString() !== req.user.id && req.user.role !== 'admin') {
    return errorResponse(
      res,
      HTTP_STATUS.FORBIDDEN,
      'Only business owner can respond to reviews'
    );
  }

  review.response = {
    text,
    respondedBy: req.user.id,
    respondedAt: new Date(),
  };

  await review.save();
  await review.populate('userId', 'name avatar');

  return successResponse(res, { review }, 'Response added successfully');
});
