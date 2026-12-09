import mongoose from 'mongoose';

const pageViewSchema = new mongoose.Schema(
  {
    visitor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Visitor',
      required: true,
      index: true
    },
    visitorHash: {
      type: String,
      required: true,
      index: true
    },
    sessionId: {
      type: String,
      required: true,
      index: true
    },
    path: {
      type: String,
      required: true,
      trim: true,
      index: true
    },
    pageTitle: {
      type: String,
      default: '',
      trim: true
    },
    language: {
      type: String,
      enum: ['en', 'fr', 'zh'],
      default: 'en'
    },
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      default: null,
      index: true
    },
    referrerHost: {
      type: String,
      default: 'direct',
      trim: true
    },
    trafficSource: {
      type: String,
      enum: ['direct', 'search', 'referral', 'social'],
      default: 'direct',
      index: true
    },
    deviceCategory: {
      type: String,
      enum: ['desktop', 'mobile', 'tablet'],
      default: 'desktop',
      index: true
    },
    viewedAt: {
      type: Date,
      default: Date.now,
      index: true
    }
  },
  { timestamps: true }
);

pageViewSchema.index({ viewedAt: -1 });
pageViewSchema.index({ path: 1, viewedAt: -1 });
pageViewSchema.index({ product: 1, viewedAt: -1 });
pageViewSchema.index({ visitorHash: 1, sessionId: 1, path: 1, viewedAt: -1 });

const PageView = mongoose.model('PageView', pageViewSchema);
export default PageView;
