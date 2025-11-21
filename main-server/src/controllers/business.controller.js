import Business from '../models/business.model.js';
import { successResponse, errorResponse, createdResponse, paginatedResponse } from '../utils/response.js';
import { HTTP_STATUS, BUSINESS_STATUS } from '../config/constants.js';
import { asyncHandler } from '../middlewares/error.middleware.js';
import { getSkip, getPagination } from '../utils/helpers.js';

/**
 * @desc    Create new business
 * @route   POST /api/v1/businesses
 * @access  Private (Business users)
 */
export const createBusiness = asyncHandler(async (req, res) => {
  // Add owner ID from authenticated user
  req.body.ownerId = req.user.id;

  const business = await Business.create(req.body);

  // Update user's businessId
  const User = (await import('../models/user.model.js')).default;
  await User.findByIdAndUpdate(req.user.id, { businessId: business._id });

  return createdResponse(res, { business }, 'Business created successfully');
});

/**
 * @desc    Get all businesses (with filters)
 * @route   GET /api/v1/businesses
 * @access  Public
 */
export const getBusinesses = asyncHandler(async (req, res) => {
  const {
    search,
    category,
    city,
    state,
    priceRange,
    minRating,
    featured,
    verified,
    status,
    page = 1,
    limit = 10,
    sortBy = 'rating',
    sortOrder = 'desc',
  } = req.query;

  // Build query
  const query = {};
  
  // Only filter by approved status if user is not admin or status is not explicitly requested
  if (!req.user || req.user.role !== 'admin') {
    query.status = BUSINESS_STATUS.APPROVED;
  } else if (status) {
    // Admin can filter by specific status
    query.status = status;
  }
  // If admin and no status filter, show all businesses

  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
      { services: { $in: [new RegExp(search, 'i')] } },
    ];
  }

  if (category) query.category = category;
  if (city) query['address.city'] = new RegExp(city, 'i');
  if (state) query['address.state'] = state;
  if (priceRange) query.priceRange = priceRange;
  if (minRating) query.rating = { $gte: parseFloat(minRating) };
  if (featured === 'true') query.featured = true;
  if (verified === 'true') query.verified = true;

  // Count total
  const total = await Business.countDocuments(query);

  // Execute query with pagination
  const businesses = await Business.find(query)
    .sort({ [sortBy]: sortOrder === 'asc' ? 1 : -1 })
    .skip(getSkip(page, limit))
    .limit(parseInt(limit))
    .select('-__v')
    .populate('ownerId', 'name phone email');

  return paginatedResponse(
    res,
    { businesses },
    getPagination(page, limit, total),
    'Businesses fetched successfully'
  );
});

/**
 * @desc    Get single business by ID
 * @route   GET /api/v1/businesses/:id
 * @access  Public
 */
export const getBusiness = asyncHandler(async (req, res) => {
  const business = await Business.findById(req.params.id)
    .populate('ownerId', 'name phone email')
    .populate({
      path: 'reviews',
      populate: { path: 'userId', select: 'name avatar' },
      options: { sort: { createdAt: -1 }, limit: 10 },
    });

  if (!business) {
    return errorResponse(res, HTTP_STATUS.NOT_FOUND, 'Business not found');
  }

  // Increment views count
  business.viewsCount += 1;
  await business.save();

  return successResponse(res, { business }, 'Business fetched successfully');
});

/**
 * @desc    Update business
 * @route   PUT /api/v1/businesses/:id
 * @access  Private (Owner/Admin)
 */
export const updateBusiness = asyncHandler(async (req, res) => {
  let business = await Business.findById(req.params.id);

  if (!business) {
    return errorResponse(res, HTTP_STATUS.NOT_FOUND, 'Business not found');
  }

  // Don't allow updating owner or status via this route
  delete req.body.ownerId;
  delete req.body.status;

  business = await Business.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  return successResponse(res, { business }, 'Business updated successfully');
});

/**
 * @desc    Delete business
 * @route   DELETE /api/v1/businesses/:id
 * @access  Private (Owner/Admin)
 */
export const deleteBusiness = asyncHandler(async (req, res) => {
  const business = await Business.findById(req.params.id);

  if (!business) {
    return errorResponse(res, HTTP_STATUS.NOT_FOUND, 'Business not found');
  }

  await business.deleteOne();

  return successResponse(res, null, 'Business deleted successfully');
});

/**
 * @desc    Get my businesses
 * @route   GET /api/v1/businesses/my/listings
 * @access  Private
 */
export const getMyBusinesses = asyncHandler(async (req, res) => {
  const businesses = await Business.find({ ownerId: req.user.id }).sort({ createdAt: -1 });

  return successResponse(res, { businesses, count: businesses.length }, 'Your businesses fetched successfully');
});

/**
 * @desc    Update business status (approve/reject)
 * @route   PATCH /api/v1/businesses/:id/status
 * @access  Private (Admin only)
 */
export const updateBusinessStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  
  // Validate status
  if (!Object.values(BUSINESS_STATUS).includes(status)) {
    return errorResponse(res, HTTP_STATUS.BAD_REQUEST, 'Invalid status value');
  }

  const business = await Business.findById(req.params.id);

  if (!business) {
    return errorResponse(res, HTTP_STATUS.NOT_FOUND, 'Business not found');
  }

  business.status = status;
  await business.save();

  return successResponse(res, { business }, `Business status updated to ${status}`);
});

/**
 * @desc    Get featured businesses
 * @route   GET /api/v1/businesses/featured/list
 * @access  Public
 */
export const getFeaturedBusinesses = asyncHandler(async (req, res) => {
  const { limit = 6 } = req.query;

  const businesses = await Business.find({
    featured: true,
    status: BUSINESS_STATUS.APPROVED,
  })
    .sort({ rating: -1 })
    .limit(parseInt(limit))
    .select('-__v');

  return successResponse(res, { businesses }, 'Featured businesses fetched successfully');
});
