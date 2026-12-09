import mongoose from 'mongoose';

const categoryTranslationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 140 },
    description: { type: String, default: '', trim: true, maxlength: 1000 }
  },
  { _id: false }
);

const categorySchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      required: [true, 'Category slug is required'],
      unique: true,
      lowercase: true,
      trim: true
    },
    translations: {
      en: { type: categoryTranslationSchema, required: true },
      fr: { type: categoryTranslationSchema, required: true },
      zh: { type: categoryTranslationSchema, required: true }
    },
    image: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' }
    },
    displayOrder: {
      type: Number,
      default: 0
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

categorySchema.index({ isActive: 1, displayOrder: 1 });

const Category = mongoose.model('Category', categorySchema);
export default Category;
