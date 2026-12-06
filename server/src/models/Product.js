import mongoose from 'mongoose';

const productImageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true, trim: true },
    alt: { type: String, trim: true, default: '' }
  },
  { _id: false }
);

const weightVariantSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    weightGrams: { type: Number, required: true, min: 1 },
    price: { type: Number, required: true, min: 0 },
    sellingPrice: { type: Number, required: true, min: 0 },
    sku: { type: String, trim: true, default: '' }
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Product title is required'],
      trim: true,
      minlength: [2, 'Title must be at least 2 characters'],
      maxlength: [160, 'Title cannot exceed 160 characters']
    },
    slug: {
      type: String,
      required: [true, 'Product slug is required'],
      unique: true,
      lowercase: true,
      trim: true
    },
    description: {
      type: String,
      required: [true, 'Product description is required'],
      trim: true,
      maxlength: [4000, 'Description cannot exceed 4000 characters']
    },
    brand: {
      type: String,
      required: [true, 'Brand is required'],
      trim: true,
      index: true
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Category is required'],
      index: true
    },
    subcategory: {
      type: String,
      trim: true,
      lowercase: true,
      default: '',
      index: true
    },
    subcategoryName: {
      type: String,
      trim: true,
      default: ''
    },
    images: {
      type: [productImageSchema],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'At least one product image is required'
      }
    },
    price: {
      type: Number,
      required: [true, 'MRP price is required'],
      min: [0, 'Price cannot be negative']
    },
    discountPercent: {
      type: Number,
      default: 0,
      min: [0, 'Discount cannot be negative'],
      max: [95, 'Discount cannot exceed 95%']
    },
    sellingPrice: {
      type: Number,
      min: [0, 'Selling price cannot be negative'],
      index: true
    },
    stock: {
      type: Number,
      required: true,
      default: 0,
      min: [0, 'Stock cannot be negative']
    },
    sku: {
      type: String,
      required: [true, 'SKU is required'],
      unique: true,
      uppercase: true,
      trim: true
    },
    highlights: {
      type: [String],
      default: []
    },
    specifications: {
      type: Map,
      of: String,
      default: {}
    },
    weightGrams: {
      type: Number,
      min: [0, 'Weight cannot be negative'],
      default: null,
      index: true
    },
    weightVariants: {
      type: [weightVariantSchema],
      default: []
    },
    ingredients: {
      type: String,
      trim: true,
      default: ''
    },
    allergens: {
      type: String,
      trim: true,
      default: ''
    },
    tags: {
      type: [String],
      default: [],
      index: true
    },
    ratingAverage: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
      index: true
    },
    reviewCount: {
      type: Number,
      default: 0,
      min: 0
    },
    soldCount: {
      type: Number,
      default: 0,
      min: 0
    },
    isFeatured: { type: Boolean, default: false },
    isTrending: { type: Boolean, default: false },
    isBestSeller: { type: Boolean, default: false, index: true },
    isSpecialOffer: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Non-breaking schema field aliases
productSchema.virtual('name').get(function getName() {
  return this.title;
});
productSchema.virtual('originalPrice').get(function getOriginalPrice() {
  return this.price;
});
productSchema.virtual('discount').get(function getDiscount() {
  return this.discountPercent;
});
productSchema.virtual('ratings').get(function getRatings() {
  return this.ratingAverage;
});
productSchema.virtual('featured').get(function getFeatured() {
  return this.isFeatured;
});
productSchema.virtual('bestSeller').get(function getBestSeller() {
  return this.isBestSeller;
});
productSchema.virtual('availabilityStatus').get(function getAvailabilityStatus() {
  if (this.isActive === false) return 'Unavailable';
  return Number(this.stock || 0) > 0 ? 'In Stock' : 'Out of Stock';
});

productSchema.pre('validate', function computeSellingPrice(next) {
  if (typeof this.price === 'number') {
    const discount = Number(this.discountPercent || 0);
    this.sellingPrice = Math.max(0, Math.round(this.price * (1 - discount / 100)));
  }
  next();
});

productSchema.index({ title: 'text', brand: 'text', description: 'text', subcategoryName: 'text' });
productSchema.index({ isActive: 1, category: 1, subcategory: 1, sellingPrice: 1 });
productSchema.index({ isActive: 1, soldCount: -1 });
productSchema.index({ isActive: 1, ratingAverage: -1 });
productSchema.index({ isActive: 1, discountPercent: -1 });
productSchema.index({ isActive: 1, isBestSeller: 1, soldCount: -1 });

export const Product = mongoose.model('Product', productSchema);
