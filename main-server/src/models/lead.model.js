import mongoose from 'mongoose';
import { LEAD_STATUS } from '../config/constants.js';

const leadSchema = new mongoose.Schema(
  {
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Business',
      required: [true, 'Lead must belong to a business'],
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null, // Can be null for anonymous leads
    },
    name: {
      type: String,
      required: [true, 'Please provide your name'],
      trim: true,
      maxlength: [50, 'Name cannot exceed 50 characters'],
    },
    phone: {
      type: String,
      required: [true, 'Please provide phone number'],
      trim: true,
      match: [/^[6-9]\d{9}$/, 'Please provide valid 10-digit phone number'],
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      match: [
        /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
        'Please provide valid email',
      ],
    },
    message: {
      type: String,
      required: [true, 'Please provide a message'],
      trim: true,
      maxlength: [500, 'Message cannot exceed 500 characters'],
    },
    eventType: {
      type: String,
      default: 'general',
    },
    eventDate: {
      type: Date,
    },
    guestCount: {
      type: Number,
    },
    budget: {
      type: String,
    },
    status: {
      type: String,
      enum: Object.values(LEAD_STATUS),
      default: LEAD_STATUS.NEW,
    },
    notes: [{
      text: String,
      addedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
      addedAt: {
        type: Date,
        default: Date.now,
      },
    }],
    source: {
      type: String,
      enum: ['website', 'mobile', 'whatsapp', 'phone', 'other'],
      default: 'website',
    },
    ipAddress: String,
    userAgent: String,
  },
  {
    timestamps: true,
  }
);

// Indexes for performance
leadSchema.index({ businessId: 1, createdAt: -1 });
leadSchema.index({ status: 1 });
leadSchema.index({ phone: 1 });

// Update business leads count after lead is created
leadSchema.post('save', async function () {
  await mongoose.model('Business').findByIdAndUpdate(this.businessId, {
    $inc: { leadsCount: 1 },
  });
});

const Lead = mongoose.model('Lead', leadSchema);

export default Lead;
