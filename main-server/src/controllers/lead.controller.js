import Lead from '../models/lead.model.js';
import Business from '../models/business.model.js';
import { successResponse, errorResponse, createdResponse } from '../utils/response.js';
import { HTTP_STATUS } from '../config/constants.js';
import { asyncHandler } from '../middlewares/error.middleware.js';

/**
 * @desc    Create a lead (enquiry)
 * @route   POST /api/v1/businesses/:businessId/leads
 * @access  Public
 */
export const createLead = asyncHandler(async (req, res) => {
  const { businessId } = req.params;

  // Check if business exists
  const business = await Business.findById(businessId);
  if (!business) {
    return errorResponse(res, HTTP_STATUS.NOT_FOUND, 'Business not found');
  }

  // Add business ID and user ID (if logged in)
  req.body.businessId = businessId;
  if (req.user) {
    req.body.userId = req.user.id;
  }

  // Add IP and user agent for tracking
  req.body.ipAddress = req.ip;
  req.body.userAgent = req.get('user-agent');

  const lead = await Lead.create(req.body);

  return createdResponse(res, { lead }, 'Enquiry submitted successfully');
});

/**
 * @desc    Get all leads for business owner
 * @route   GET /api/v1/dashboard/leads
 * @access  Private (Business owner)
 */
export const getMyLeads = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 10 } = req.query;

  // Find user's business
  const business = await Business.findOne({ ownerId: req.user.id });

  if (!business) {
    return errorResponse(res, HTTP_STATUS.NOT_FOUND, 'No business found for this user');
  }

  // Build query
  const query = { businessId: business._id };
  if (status) query.status = status;

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const total = await Lead.countDocuments(query);

  const leads = await Lead.find(query)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(parseInt(limit))
    .populate('userId', 'name email');

  return successResponse(
    res,
    {
      leads,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit)),
      },
    },
    'Leads fetched successfully'
  );
});

/**
 * @desc    Get single lead
 * @route   GET /api/v1/leads/:id
 * @access  Private (Business owner)
 */
export const getLead = asyncHandler(async (req, res) => {
  const lead = await Lead.findById(req.params.id)
    .populate('businessId', 'name category')
    .populate('userId', 'name email phone');

  if (!lead) {
    return errorResponse(res, HTTP_STATUS.NOT_FOUND, 'Lead not found');
  }

  // Check if user owns the business
  if (lead.businessId.ownerId.toString() !== req.user.id && req.user.role !== 'admin') {
    return errorResponse(
      res,
      HTTP_STATUS.FORBIDDEN,
      'Not authorized to view this lead'
    );
  }

  return successResponse(res, { lead }, 'Lead fetched successfully');
});

/**
 * @desc    Update lead status
 * @route   PUT /api/v1/leads/:id/status
 * @access  Private (Business owner)
 */
export const updateLeadStatus = asyncHandler(async (req, res) => {
  const { status, note } = req.body;

  let lead = await Lead.findById(req.params.id).populate('businessId');

  if (!lead) {
    return errorResponse(res, HTTP_STATUS.NOT_FOUND, 'Lead not found');
  }

  // Check if user owns the business
  if (lead.businessId.ownerId.toString() !== req.user.id && req.user.role !== 'admin') {
    return errorResponse(
      res,
      HTTP_STATUS.FORBIDDEN,
      'Not authorized to update this lead'
    );
  }

  // Update status
  lead.status = status;

  // Add note if provided
  if (note) {
    lead.notes.push({
      text: note,
      addedBy: req.user.id,
      addedAt: new Date(),
    });
  }

  await lead.save();

  return successResponse(res, { lead }, 'Lead status updated successfully');
});

/**
 * @desc    Delete lead
 * @route   DELETE /api/v1/leads/:id
 * @access  Private (Business owner/Admin)
 */
export const deleteLead = asyncHandler(async (req, res) => {
  const lead = await Lead.findById(req.params.id).populate('businessId');

  if (!lead) {
    return errorResponse(res, HTTP_STATUS.NOT_FOUND, 'Lead not found');
  }

  // Check if user owns the business or is admin
  if (lead.businessId.ownerId.toString() !== req.user.id && req.user.role !== 'admin') {
    return errorResponse(
      res,
      HTTP_STATUS.FORBIDDEN,
      'Not authorized to delete this lead'
    );
  }

  await lead.deleteOne();

  return successResponse(res, null, 'Lead deleted successfully');
});

/**
 * @desc    Get lead statistics
 * @route   GET /api/v1/dashboard/leads/stats
 * @access  Private (Business owner)
 */
export const getLeadStats = asyncHandler(async (req, res) => {
  // Find user's business
  const business = await Business.findOne({ ownerId: req.user.id });

  if (!business) {
    return errorResponse(res, HTTP_STATUS.NOT_FOUND, 'No business found for this user');
  }

  // Get stats
  const totalLeads = await Lead.countDocuments({ businessId: business._id });
  const newLeads = await Lead.countDocuments({ businessId: business._id, status: 'new' });
  const contactedLeads = await Lead.countDocuments({ businessId: business._id, status: 'contacted' });
  const closedLeads = await Lead.countDocuments({ businessId: business._id, status: 'closed' });

  return successResponse(
    res,
    {
      stats: {
        total: totalLeads,
        new: newLeads,
        contacted: contactedLeads,
        closed: closedLeads,
      },
    },
    'Lead statistics fetched successfully'
  );
});
