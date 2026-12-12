import mongoose from 'mongoose';

const specificationItemSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true, maxlength: 160 },
    value: { type: String, required: true, trim: true, maxlength: 500 }
  },
  { _id: false }
);

const productTranslationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 220 },
    shortDescription: { type: String, default: '', trim: true, maxlength: 500 },
    description: { type: String, default: '', trim: true, maxlength: 8000 },
    specifications: { type: [specificationItemSchema], default: [] }
  },
  { _id: false }
);

const productImageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, default: '' },
    alt: { type: String, default: '' }
  },
  { _id: false }
);

const productDocumentSchema = new mongoose.Schema(
  {
    url: { type: String, default: '' },
    publicId: { type: String, default: '' },
    filename: { type: String, default: '' }
  },
  { _id: false }
);

export const getDefaultLowStockThreshold = () => {
  const parsed = Number(process.env.LOW_STOCK_THRESHOLD ?? 5);
  return Number.isFinite(parsed) && parsed >= 0 ? Math.floor(parsed) : 5;
};

export const computeStockStatus = (quantity, minStockLevel) => {
  const qty = Number(quantity) || 0;
  const fallback = getDefaultLowStockThreshold();
  const min =
    minStockLevel === undefined || minStockLevel === null || !Number.isFinite(Number(minStockLevel))
      ? fallback
      : Math.max(0, Number(minStockLevel));

  if (qty <= 0) return 'out_of_stock';
  if (qty <= min) return 'low_stock';
  return 'in_stock';
};

const productSchema = new mongoose.Schema(
  {
    sku: {
      type: String,
      required: [true, 'Product SKU is required'],
      unique: true,
      uppercase: true,
      trim: true,
      maxlength: 80
    },
    slug: {
      type: String,
      required: [true, 'Product slug is required'],
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 180
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Product category is required'],
      index: true
    },
    translations: {
      en: { type: productTranslationSchema, required: true },
      fr: { type: productTranslationSchema, required: true },
      zh: { type: productTranslationSchema, required: true }
    },
    casNumber: { type: String, default: '', trim: true, maxlength: 80, index: true },
    molecularFormula: { type: String, default: '', trim: true, maxlength: 120 },
    molecularWeight: { type: String, default: '', trim: true, maxlength: 80 },
    purity: { type: String, default: '', trim: true, maxlength: 120 },
    appearance: { type: String, default: '', trim: true, maxlength: 160 },
    storageCondition: { type: String, default: '', trim: true, maxlength: 200 },
    packSizes: { type: [String], default: ['10 mg', '25 mg', '50 mg', '100 mg'] },
    images: { type: [productImageSchema], default: [] },
    price: { type: Number, min: 0, default: null },
    currency: { type: String, default: 'USD', trim: true, maxlength: 12 },
    showPrice: { type: Boolean, default: false },
    quantity: {
      type: Number,
      required: true,
      min: [0, 'Quantity cannot be negative'],
      default: 0
    },
    minStockLevel: {
      type: Number,
      required: true,
      min: [0, 'Minimum stock level cannot be negative'],
      default: () => getDefaultLowStockThreshold()
    },
    stockStatus: {
      type: String,
      enum: ['in_stock', 'low_stock', 'out_of_stock'],
      default: 'out_of_stock',
      index: true
    },
    technicalDataSheet: { type: productDocumentSchema, default: () => ({}) },
    safetyDataSheet: { type: productDocumentSchema, default: () => ({}) },
    status: {
      type: String,
      enum: ['active', 'draft', 'archived'],
      default: 'draft',
      index: true
    },
    isFeatured: {
      type: Boolean,
      default: false,
      index: true
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
      default: null
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
      default: null
    }
  },
  { timestamps: true }
);

productSchema.pre('save', async function updateStockStatus() {
  this.stockStatus = computeStockStatus(this.quantity, this.minStockLevel);
});

productSchema.index({
  sku: 'text',
  casNumber: 'text',
  'translations.en.name': 'text',
  'translations.fr.name': 'text',
  'translations.zh.name': 'text',
  'translations.en.shortDescription': 'text'
});

const Product = mongoose.model('Product', productSchema);
export default Product;
