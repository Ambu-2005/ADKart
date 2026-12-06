import mongoose from 'mongoose';
import { Order, Product, Review } from '../models/index.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getProductReviews = asyncHandler(async (req, res, next) => {
  const { productId } = req.params;
  if (!mongoose.Types.ObjectId.isValid(productId)) {
    return next(new AppError('Invalid product ID.', 400));
  }

  const [reviews, breakdown] = await Promise.all([
    Review.find({ product: productId }).populate('user', 'name').sort({ createdAt: -1 }).lean(),
    Review.aggregate([
      { $match: { product: new mongoose.Types.ObjectId(productId) } },
      { $group: { _id: '$rating', count: { $sum: 1 } } }
    ])
  ]);

  const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  breakdown.forEach((row) => {
    distribution[row._id] = row.count;
  });

  res.status(200).json({
    success: true,
    reviews,
    distribution
  });
});

export const upsertReview = asyncHandler(async (req, res, next) => {
  const { productId } = req.params;
  const { rating, title, comment } = req.body;

  const product = await Product.findOne({ _id: productId, isActive: true });
  if (!product) {
    return next(new AppError('Product not found.', 404));
  }

  const deliveredOrder = await Order.exists({
    user: req.user._id,
    'items.product': product._id,
    orderStatus: { $ne: 'Cancelled' }
  });

  let review = await Review.findOne({ product: product._id, user: req.user._id });
  if (review) {
    review.rating = Number(rating);
    review.title = title || '';
    review.comment = comment;
    review.isVerifiedPurchase = Boolean(deliveredOrder);
    await review.save();
  } else {
    review = await Review.create({
      product: product._id,
      user: req.user._id,
      rating: Number(rating),
      title: title || '',
      comment,
      isVerifiedPurchase: Boolean(deliveredOrder)
    });
  }

  await review.populate('user', 'name');
  const updatedProduct = await Product.findById(product._id).select('ratingAverage reviewCount');

  res.status(201).json({
    success: true,
    message: 'Thank you for reviewing this product.',
    review,
    ratingAverage: updatedProduct.ratingAverage,
    reviewCount: updatedProduct.reviewCount
  });
});

export const deleteReview = asyncHandler(async (req, res, next) => {
  const review = await Review.findById(req.params.id);
  if (!review) {
    return next(new AppError('Review not found.', 404));
  }

  if (review.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return next(new AppError('You are not authorized to delete this review.', 403));
  }

  await Review.findOneAndDelete({ _id: review._id });

  res.status(200).json({
    success: true,
    message: 'Review deleted.'
  });
});
