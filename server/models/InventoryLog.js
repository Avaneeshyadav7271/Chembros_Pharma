import mongoose from 'mongoose';

const inventoryLogSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
      index: true
    },
    sku: {
      type: String,
      required: true,
      trim: true
    },
    productName: {
      type: String,
      required: true,
      trim: true
    },
    actionType: {
      type: String,
      enum: ['initial', 'increase', 'decrease', 'set', 'threshold_update'],
      required: true
    },
    previousQuantity: {
      type: Number,
      required: true
    },
    newQuantity: {
      type: Number,
      required: true
    },
    changeAmount: {
      type: Number,
      required: true
    },
    previousMinStock: {
      type: Number,
      default: 0
    },
    newMinStock: {
      type: Number,
      default: 0
    },
    stockStatusAfter: {
      type: String,
      enum: ['in_stock', 'low_stock', 'out_of_stock'],
      required: true
    },
    reason: {
      type: String,
      default: '',
      trim: true,
      maxlength: 500
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
      default: null
    }
  },
  { timestamps: true }
);

inventoryLogSchema.index({ product: 1, createdAt: -1 });
inventoryLogSchema.index({ createdAt: -1 });

const InventoryLog = mongoose.model('InventoryLog', inventoryLogSchema);
export default InventoryLog;
