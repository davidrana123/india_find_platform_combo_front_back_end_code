import Payment from '../models/payment.model.js';
import Business from '../models/business.model.js';
import { successResponse, errorResponse, createdResponse } from '../utils/response.js';
import { HTTP_STATUS, PAYMENT_STATUS } from '../config/constants.js';
import { asyncHandler } from '../middlewares/error.middleware.js';

/**
 * @desc    Create payment order (Placeholder for Razorpay integration)
 * @route   POST /api/v1/payments/create
 * @access  Private
 */
export const createPaymentOrder = asyncHandler(async (req, res) => {
  const { businessId, plan, duration, amount } = req.body;

  // Verify business exists and user owns it
  const business = await Business.findById(businessId);
  
  if (!business) {
    return errorResponse(res, HTTP_STATUS.NOT_FOUND, 'Business not found');
  }

  if (business.ownerId.toString() !== req.user.id) {
    return errorResponse(
      res,
      HTTP_STATUS.FORBIDDEN,
      'Not authorized to create payment for this business'
    );
  }

  // Create payment record
  const payment = await Payment.create({
    businessId,
    userId: req.user.id,
    amount,
    plan,
    duration,
    status: PAYMENT_STATUS.PENDING,
  });

  // TODO: Integrate with Razorpay to create actual order
  // const razorpayOrder = await razorpay.orders.create({
  //   amount: amount * 100,
  //   currency: 'INR',
  //   receipt: payment.orderId,
  // });

  // Mock response for now
  const mockRazorpayOrder = {
    id: `razorpay_order_${Date.now()}`,
    amount: amount * 100,
    currency: 'INR',
  };

  payment.razorpayOrderId = mockRazorpayOrder.id;
  await payment.save();

  return createdResponse(
    res,
    {
      payment,
      razorpayOrder: mockRazorpayOrder,
      message: 'Payment integration coming soon',
    },
    'Payment order created successfully (Mock)'
  );
});

/**
 * @desc    Verify payment (Placeholder for Razorpay webhook)
 * @route   POST /api/v1/payments/verify
 * @access  Private
 */
export const verifyPayment = asyncHandler(async (req, res) => {
  const { orderId, paymentId, signature } = req.body;

  // Find payment
  const payment = await Payment.findOne({ orderId });

  if (!payment) {
    return errorResponse(res, HTTP_STATUS.NOT_FOUND, 'Payment not found');
  }

  // TODO: Verify Razorpay signature
  // const isValid = verifyRazorpaySignature(orderId, paymentId, signature);

  // Mock verification
  const isValid = true;

  if (!isValid) {
    payment.status = PAYMENT_STATUS.FAILED;
    payment.failureReason = 'Invalid signature';
    await payment.save();
    return errorResponse(res, HTTP_STATUS.BAD_REQUEST, 'Payment verification failed');
  }

  // Update payment status
  payment.status = PAYMENT_STATUS.COMPLETED;
  payment.razorpayPaymentId = paymentId;
  payment.razorpaySignature = signature;
  payment.transactionId = `TXN_${Date.now()}`;
  await payment.save();

  // Update business subscription
  const business = await Business.findById(payment.businessId);
  business.subscription = {
    plan: payment.plan,
    startDate: new Date(),
    endDate: new Date(Date.now() + payment.duration * 24 * 60 * 60 * 1000),
  };
  await business.save();

  return successResponse(
    res,
    { payment, message: 'Payment integration coming soon' },
    'Payment verified successfully (Mock)'
  );
});

/**
 * @desc    Get payment history
 * @route   GET /api/v1/payments/history
 * @access  Private
 */
export const getPaymentHistory = asyncHandler(async (req, res) => {
  const payments = await Payment.find({ userId: req.user.id })
    .populate('businessId', 'name')
    .sort({ createdAt: -1 });

  return successResponse(
    res,
    { payments, count: payments.length },
    'Payment history fetched successfully'
  );
});

/**
 * @desc    Get single payment
 * @route   GET /api/v1/payments/:id
 * @access  Private
 */
export const getPayment = asyncHandler(async (req, res) => {
  const payment = await Payment.findById(req.params.id).populate('businessId', 'name');

  if (!payment) {
    return errorResponse(res, HTTP_STATUS.NOT_FOUND, 'Payment not found');
  }

  // Check if user owns the payment
  if (payment.userId.toString() !== req.user.id && req.user.role !== 'admin') {
    return errorResponse(
      res,
      HTTP_STATUS.FORBIDDEN,
      'Not authorized to view this payment'
    );
  }

  return successResponse(res, { payment }, 'Payment fetched successfully');
});

/**
 * @desc    Request refund (Placeholder)
 * @route   POST /api/v1/payments/:id/refund
 * @access  Private
 */
export const requestRefund = asyncHandler(async (req, res) => {
  const { reason } = req.body;

  const payment = await Payment.findById(req.params.id);

  if (!payment) {
    return errorResponse(res, HTTP_STATUS.NOT_FOUND, 'Payment not found');
  }

  if (payment.userId.toString() !== req.user.id) {
    return errorResponse(
      res,
      HTTP_STATUS.FORBIDDEN,
      'Not authorized to refund this payment'
    );
  }

  if (payment.status !== PAYMENT_STATUS.COMPLETED) {
    return errorResponse(
      res,
      HTTP_STATUS.BAD_REQUEST,
      'Only completed payments can be refunded'
    );
  }

  // TODO: Process refund via Razorpay

  payment.status = PAYMENT_STATUS.REFUNDED;
  payment.refund = {
    refundId: `REFUND_${Date.now()}`,
    amount: payment.amount,
    reason,
    refundedAt: new Date(),
  };
  await payment.save();

  return successResponse(
    res,
    { payment, message: 'Refund integration coming soon' },
    'Refund processed successfully (Mock)'
  );
});
