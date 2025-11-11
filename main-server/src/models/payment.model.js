import mongoose from 'mongoose';
import { PAYMENT_STATUS, SUBSCRIPTION_PLANS } from '../config/constants.js';

const paymentSchema = new mongoose.Schema(
  {
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Business',
      required: [true, 'Payment must belong to a business'],
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Payment must have a user'],
    },
    orderId: {
      type: String,
      unique: true,
      required: [true, 'Order ID is required'],
    },
    transactionId: {
      type: String,
      unique: true,
      sparse: true, // Allow null values
    },
    amount: {
      type: Number,
      required: [true, 'Please provide amount'],
      min: [0, 'Amount cannot be negative'],
    },
    currency: {
      type: String,
      default: 'INR',
      uppercase: true,
    },
    plan: {
      type: String,
      enum: Object.values(SUBSCRIPTION_PLANS),
      required: [true, 'Please select a plan'],
    },
    duration: {
      type: Number, // in days
      required: [true, 'Please provide duration'],
    },
    status: {
      type: String,
      enum: Object.values(PAYMENT_STATUS),
      default: PAYMENT_STATUS.PENDING,
    },
    paymentMethod: {
      type: String,
      enum: ['card', 'upi', 'netbanking', 'wallet', 'other'],
    },
    paymentGateway: {
      type: String,
      default: 'razorpay', // Placeholder for future integration
    },
    razorpayOrderId: String,
    razorpayPaymentId: String,
    razorpaySignature: String,
    failureReason: String,
    metadata: {
      type: Map,
      of: String,
    },
    refund: {
      refundId: String,
      amount: Number,
      reason: String,
      refundedAt: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for performance
paymentSchema.index({ businessId: 1, createdAt: -1 });
paymentSchema.index({ userId: 1 });
paymentSchema.index({ orderId: 1 });
paymentSchema.index({ transactionId: 1 });
paymentSchema.index({ status: 1 });

// Generate unique order ID before saving
paymentSchema.pre('save', async function (next) {
  if (!this.orderId) {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 10000);
    this.orderId = `ORD-${timestamp}-${random}`;
  }
  next();
});

const Payment = mongoose.model('Payment', paymentSchema);

export default Payment;
