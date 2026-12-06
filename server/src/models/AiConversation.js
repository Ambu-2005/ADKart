import mongoose from 'mongoose';

const productCardSnapshotSchema = new mongoose.Schema(
  {
    _id: { type: String, required: true },
    slug: { type: String, required: true },
    title: { type: String, required: true },
    brand: { type: String, default: '' },
    price: { type: Number, default: 0 },
    sellingPrice: { type: Number, default: 0 },
    discountPercent: { type: Number, default: 0 },
    ratingAverage: { type: Number, default: 0 },
    reviewCount: { type: Number, default: 0 },
    stock: { type: Number, default: 0 },
    inStock: { type: Boolean, default: true },
    image: { type: String, default: '' },
    categoryName: { type: String, default: '' },
    categorySlug: { type: String, default: '' }
  },
  { _id: false }
);

const aiMessageSchema = new mongoose.Schema(
  {
    role: {
      type: String,
      enum: ['user', 'assistant'],
      required: true
    },
    text: {
      type: String,
      required: true,
      maxlength: 4000
    },
    language: {
      type: String,
      default: 'en-IN'
    },
    products: {
      type: [productCardSnapshotSchema],
      default: []
    },
    comparison: {
      type: mongoose.Schema.Types.Mixed,
      default: null
    },
    pendingAction: {
      type: mongoose.Schema.Types.Mixed,
      default: null
    },
    toolsUsed: {
      type: [String],
      default: []
    },
    fallback: {
      type: Boolean,
      default: false
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  },
  { _id: true }
);

const aiConversationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true
    },
    guestSessionId: {
      type: String,
      trim: true,
      default: '',
      index: true
    },
    title: {
      type: String,
      trim: true,
      maxlength: 120,
      default: 'New Shopping Chat'
    },
    language: {
      type: String,
      enum: ['en-IN', 'hi-IN', 'kn-IN', 'te-IN', 'ta-IN', 'ml-IN', 'mr-IN'],
      default: 'en-IN'
    },
    messages: {
      type: [aiMessageSchema],
      default: []
    },
    lastActiveAt: {
      type: Date,
      default: Date.now,
      index: true
    }
  },
  { timestamps: true }
);

aiConversationSchema.index({ user: 1, lastActiveAt: -1 });

export const AiConversation = mongoose.model('AiConversation', aiConversationSchema);
