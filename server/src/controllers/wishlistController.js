import { Cart, Product, Wishlist } from '../models/index.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

async function getPopulatedWishlist(userId) {
  let wishlist = await Wishlist.findOne({ user: userId }).populate({
    path: 'products',
    match: { isActive: true },
    select: 'title slug brand price discountPercent sellingPrice stock images ratingAverage reviewCount category',
    populate: { path: 'category', select: 'name slug' }
  });

  if (!wishlist) {
    wishlist = await Wishlist.create({ user: userId, products: [] });
  }

  return wishlist.products.filter(Boolean);
}

export const getWishlist = asyncHandler(async (req, res) => {
  const products = await getPopulatedWishlist(req.user._id);
  res.status(200).json({ success: true, products });
});

export const addToWishlist = asyncHandler(async (req, res, next) => {
  const { productId } = req.params;
  const product = await Product.findOne({ _id: productId, isActive: true });
  if (!product) {
    return next(new AppError('Product not found.', 404));
  }

  await Wishlist.findOneAndUpdate(
    { user: req.user._id },
    { $addToSet: { products: product._id } },
    { upsert: true, new: true }
  );

  const products = await getPopulatedWishlist(req.user._id);
  res.status(200).json({
    success: true,
    message: 'Saved to Wishlist.',
    products
  });
});

export const removeFromWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  await Wishlist.findOneAndUpdate(
    { user: req.user._id },
    { $pull: { products: productId } }
  );
  const products = await getPopulatedWishlist(req.user._id);
  res.status(200).json({
    success: true,
    message: 'Removed from Wishlist.',
    products
  });
});

export const moveWishlistToCart = asyncHandler(async (req, res, next) => {
  const { productId } = req.params;
  const product = await Product.findOne({ _id: productId, isActive: true });
  if (!product) {
    return next(new AppError('Product not found.', 404));
  }
  if (product.stock < 1) {
    return next(new AppError('This product is currently out of stock.', 400));
  }

  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) cart = new Cart({ user: req.user._id, items: [] });

  const existing = cart.items.find((i) => i.product.toString() === productId);
  const nextQty = (existing ? existing.quantity : 0) + 1;
  if (nextQty > product.stock) {
    return next(new AppError(`Only ${product.stock} unit(s) available in stock.`, 400));
  }

  if (existing) existing.quantity = nextQty;
  else cart.items.push({ product: product._id, quantity: 1 });
  await cart.save();

  await Wishlist.findOneAndUpdate(
    { user: req.user._id },
    { $pull: { products: productId } }
  );

  const products = await getPopulatedWishlist(req.user._id);
  res.status(200).json({
    success: true,
    message: 'Moved to Kart.',
    products
  });
});
