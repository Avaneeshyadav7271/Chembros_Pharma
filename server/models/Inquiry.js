import mongoose from 'mongoose';

const internalNoteSchema = new mongoose.Schema(
  {
    note: { type: String, required: true, trim: true, maxlength: 2000 },
    authorName: { type: String, default: 'Admin' },
    authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', default: null },
    createdAt: { type: Date, default: Date.now }
  },
  { _id: true }
);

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
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address']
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
      filename: { type: String, default: '' },
      mimetype: { type: String, default: '' },
      size: { type: Number, default: 0 }
    },
    status: {
      type: String,
      enum: ['new', 'in_progress', 'responded', 'completed', 'rejected'],
      default: 'new',
      index: true
    },
    internalNotes: {
      type: [internalNoteSchema],
      default: []
    },
    language: {
      type: String,
      enum: ['en', 'fr', 'zh'],
      default: 'en'
    }
  },
  { timestamps: true }
);

inquirySchema.pre('save', async function generateInquiryNumber(next) {
  if (this.inquiryNumber) return next();
  const year = new Date().getFullYear();
  const rand = Math.floor(10000 + Math.random() * 90000);
  this.inquiryNumber = `INQ-${year}-${rand}`;
  next();
});

inquirySchema.index({ createdAt: -1 });
inquirySchema.index({ status: 1, createdAt: -1 });

const Inquiry = mongoose.model('Inquiry', inquirySchema);
export default Inquiry;
