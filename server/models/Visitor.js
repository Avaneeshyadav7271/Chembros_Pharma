import mongoose from 'mongoose';

const visitorSchema = new mongoose.Schema(
  {
    visitorHash: {
      type: String,
      required: true,
      unique: true,
      index: true
    },
    firstSeenAt: {
      type: Date,
      default: Date.now,
      index: true
    },
    lastSeenAt: {
      type: Date,
      default: Date.now,
      index: true
    },
    visitCount: {
      type: Number,
      default: 1
    },
    totalPageViews: {
      type: Number,
      default: 1
    },
    deviceCategory: {
      type: String,
      enum: ['desktop', 'mobile', 'tablet'],
      default: 'desktop',
      index: true
    },
    trafficSource: {
      type: String,
      enum: ['direct', 'search', 'referral', 'social'],
      default: 'direct',
      index: true
    }
  },
  { timestamps: true }
);

const Visitor = mongoose.model('Visitor', visitorSchema);
export default Visitor;
