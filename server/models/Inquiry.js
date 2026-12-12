import crypto from 'crypto';
import mongoose from 'mongoose';

const inquirySchema = new mongoose.Schema(
  {
    inquiryNumber: {
      type: String,
      unique: true,
      index: true
    },
    type: {
      type: String,
      enum: ['contact', 'quote'],
      required: true,
      index: true
    },
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      maxlength: 150
    },
    companyName: {
      type: String,
      default: '',
      trim: true,
      maxlength: 180
    },
    email: {
      type: String,
      required: [true, 'Business email is required'],
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, 'Please provide a valid email address']
    },
    phone: {
      type: String,
      default: '',
      trim: true,
      maxlength: 40
    },
    subject: {
      type: String,
      default: '',
      trim: true,
      maxlength: 250
    },
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      default: null,
      index: true
    },
    productName: {
      type: String,
      default: '',
      trim: true,
      maxlength: 250
    },
    requiredQuantity: {
      type: String,
      default: '',
      trim: true,
      maxlength: 120
    },
    projectRequirements: {
      type: String,
      default: '',
      trim: true,
      maxlength: 4000
    },
    message: {
      type: String,
      default: '',
      trim: true,
      maxlength: 4000
    },
    attachment: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
      storageKey: { type: String, default: '', select: false },
      filename: { type: String, default: '' },
      mimetype: { type: String, default: '' },
      size: { type: Number, default: 0 }
    },
    language: {
      type: String,
      enum: ['en', 'fr', 'zh'],
      default: 'en'
    }
  },
  { timestamps: true }
);

inquirySchema.pre('save', async function generateInquiryNumber() {
  if (this.inquiryNumber) return;
  const year = new Date().getFullYear();
  const token = crypto.randomBytes(4).toString('hex').toUpperCase();
  this.inquiryNumber = `INQ-${year}-${token}`;
});

inquirySchema.index({ createdAt: -1 });

const Inquiry = mongoose.model('Inquiry', inquirySchema);
export default Inquiry;
