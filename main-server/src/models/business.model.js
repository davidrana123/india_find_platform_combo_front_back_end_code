import mongoose from 'mongoose';
import { BUSINESS_STATUS, BUSINESS_CATEGORIES, PRICE_RANGES } from '../config/constants.js';

const businessSchema = new mongoose.Schema(
  {
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Business must have an owner'],
    },
    name: {
      type: String,
      required: [true, 'Please provide business name'],
      trim: true,
      maxlength: [100, 'Business name cannot exceed 100 characters'],
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
    },
    category: {
      type: String,
      required: [true, 'Please select a category'],
      enum: BUSINESS_CATEGORIES,
    },
    description: {
      type: String,
      required: [true, 'Please provide business description'],
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    services: [{
      type: String,
      trim: true,
    }],
    address: {
      street: String,
      area: String,
      city: {
        type: String,
        required: [true, 'Please provide city'],
      },
      state: {
        type: String,
        required: [true, 'Please provide state'],
      },
      pincode: {
        type: String,
        match: [/^\d{6}$/, 'Please provide valid 6-digit pincode'],
      },
    },
    location: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point',
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        default: [0, 0],
      },
    },
    priceRange: {
      type: String,
      enum: PRICE_RANGES,
      default: '₹₹',
    },
    contactInfo: {
      phone: {
        type: String,
        required: [true, 'Please provide contact phone'],
        match: [/^[6-9]\d{9}$/, 'Please provide valid phone number'],
      },
      email: {
        type: String,
        match: [
          /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
          'Please provide valid email',
        ],
      },
      whatsapp: String,
      website: String,
    },
    images: [{
      url: String,
      caption: String,
      isPrimary: {
        type: Boolean,
        default: false,
      },
    }],
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    reviewsCount: {
      type: Number,
      default: 0,
    },
    viewsCount: {
      type: Number,
      default: 0,
    },
    leadsCount: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: Object.values(BUSINESS_STATUS),
      default: BUSINESS_STATUS.PENDING,
    },
    verified: {
      type: Boolean,
      default: false,
    },
    featured: {
      type: Boolean,
      default: false,
    },
    subscription: {
      plan: {
        type: String,
        default: 'free',
      },
      startDate: Date,
      endDate: Date,
    },
    operatingHours: {
      monday: { open: String, close: String },
      tuesday: { open: String, close: String },
      wednesday: { open: String, close: String },
      thursday: { open: String, close: String },
      friday: { open: String, close: String },
      saturday: { open: String, close: String },
      sunday: { open: String, close: String },
    },
    socialMedia: {
      facebook: String,
      instagram: String,
      twitter: String,
      youtube: String,
    },
    metadata: {
      seoTitle: String,
      seoDescription: String,
      keywords: [String],
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Indexes for performance
businessSchema.index({ slug: 1 });
businessSchema.index({ ownerId: 1 });
businessSchema.index({ category: 1, 'address.city': 1 });
businessSchema.index({ 'address.city': 1, 'address.state': 1 });
businessSchema.index({ featured: 1, status: 1 });
businessSchema.index({ rating: -1 });
businessSchema.index({ location: '2dsphere' }); // Geospatial index

// Generate slug before saving
businessSchema.pre('save', async function (next) {
  if (this.isModified('name')) {
    const baseSlug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    
    let slug = baseSlug;
    let counter = 1;

    while (await mongoose.models.Business.findOne({ slug, _id: { $ne: this._id } })) {
      slug = `${baseSlug}-${counter}`;
      counter++;
    }

    this.slug = slug;
  }
  next();
});

// Virtual for reviews
businessSchema.virtual('reviews', {
  ref: 'Review',
  localField: '_id',
  foreignField: 'businessId',
});

const Business = mongoose.model('Business', businessSchema);

export default Business;
