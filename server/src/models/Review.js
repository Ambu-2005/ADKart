import mongoose from 'mongoose';
import { Product } from './Product.js';

const reviewSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
      index: true
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    rating: {
      type: Number,
      required: [true, 'Rating is required'],
      min: [1, 'Rating must be between 1 and 5'],
      max: [5, 'Rating must be between 1 and 5']
    },
    title: {
      type: String,
      trim: true,
      maxlength: [120, 'Review title cannot exceed 120 characters'],
      default: ''
    },
    comment: {
      type: String,
      required: [true, 'Review comment is required'],
      trim: true,
      maxlength: [1500, 'Review comment cannot exceed 1500 characters']
    },
    isVerifiedPurchase: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

reviewSchema.index({ product: 1, user: 1 }, { unique: true });

reviewSchema.statics.recalculateProductRating = async function recalculateProductRating(productId) {
  const stats = await this.aggregate([
    { $match: { product: new mongoose.Types.ObjectId(productId) } },
    {
      $group: {
        _id: '$product',
        reviewCount: { $sum: 1 },
        ratingAverage: { $avg: '$rating' }
      }
    }
  ]);

  if (stats.length > 0) {
    await Product.findByIdAndUpdate(productId, {
      reviewCount: stats[0].reviewCount,
      ratingAverage: Math.round(stats[0].ratingAverage * 10) / 10
    });
  } else {
    await Product.findByIdAndUpdate(productId, {
      reviewCount: 0,
      ratingAverage: 0
    });
  }
};

reviewSchema.post('save', function onReviewSaved() {
  this.constructor.recalculateProductRating(this.product).catch(() => {});
});

reviewSchema.post('findOneAndDelete', function onReviewDeleted(doc) {
  if (doc) {
    doc.constructor.recalculateProductRating(doc.product).catch(() => {});
  }
});

export const Review = mongoose.model('Review', reviewSchema);
