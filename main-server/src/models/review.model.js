import mongoose from 'mongoose';
import { RATING } from '../config/constants.js';

const reviewSchema = new mongoose.Schema(
  {
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Business',
      required: [true, 'Review must belong to a business'],
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Review must have an author'],
    },
    rating: {
      type: Number,
      required: [true, 'Please provide a rating'],
      min: [RATING.MIN, `Rating must be at least ${RATING.MIN}`],
      max: [RATING.MAX, `Rating cannot exceed ${RATING.MAX}`],
    },
    comment: {
      type: String,
      required: [true, 'Please provide a comment'],
      trim: true,
      maxlength: [500, 'Comment cannot exceed 500 characters'],
    },
    images: [{
      url: String,
      caption: String,
    }],
    helpful: {
      type: Number,
      default: 0,
    },
    response: {
      text: String,
      respondedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
      respondedAt: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for performance
reviewSchema.index({ businessId: 1, createdAt: -1 });
reviewSchema.index({ userId: 1 });
reviewSchema.index({ rating: -1 });

// Ensure one review per user per business
reviewSchema.index({ businessId: 1, userId: 1 }, { unique: true });

// Update business rating after review is saved
reviewSchema.post('save', async function () {
  await this.constructor.calcAverageRating(this.businessId);
});

// Update business rating after review is deleted
reviewSchema.post('remove', async function () {
  await this.constructor.calcAverageRating(this.businessId);
});

// Calculate average rating for business
reviewSchema.statics.calcAverageRating = async function (businessId) {
  const stats = await this.aggregate([
    {
      $match: { businessId },
    },
    {
      $group: {
        _id: '$businessId',
        averageRating: { $avg: '$rating' },
        reviewsCount: { $sum: 1 },
      },
    },
  ]);

  if (stats.length > 0) {
    await mongoose.model('Business').findByIdAndUpdate(businessId, {
      rating: Math.round(stats[0].averageRating * 10) / 10, // Round to 1 decimal
      reviewsCount: stats[0].reviewsCount,
    });
  } else {
    // No reviews, reset to defaults
    await mongoose.model('Business').findByIdAndUpdate(businessId, {
      rating: 0,
      reviewsCount: 0,
    });
  }
};

const Review = mongoose.model('Review', reviewSchema);

export default Review;
