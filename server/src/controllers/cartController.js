import { Cart, Product } from '../models/index.js';
import { calculateCartPricing } from '../utils/pricing.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

async function loadFormattedCart(userId) {
  let cart = await Cart.findOne({ user: userId }).populate({
    path: 'items.product',
    select: 'title slug brand price discountPercent sellingPrice stock images sku isActive'
  });

  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
  }

  return calculateCartPricing(cart.items);
}

export const getCart = asyncHandler(async (req, res) => {
  const data = await loadFormattedCart(req.user._id);
  res.status(200).json({ success: true, ...data });
});

export const addToCart = asyncHandler(async (req, res, next) => {
  const { productId, quantity = 1 } = req.body;
  const qty = Number(quantity);

  const product = await Product.findOne({ _id: productId, isActive: true });
  if (!product) {
    return next(new AppError('Product not found or unavailable.', 404));
  }

  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    cart = new Cart({ user: req.user._id, items: [] });
  }

  const existing = cart.items.find((item) => item.product.toString() === productId);
  const nextQty = (existing ? existing.quantity : 0) + qty;

  if (nextQty > product.stock) {
    return next(new AppError(`Only ${product.stock} unit(s) available in stock.`, 400));
  }
  if (nextQty > 50) {
    return next(new AppError('Maximum 50 units per product allowed in a single order.', 400));
  }

  if (existing) {
    existing.quantity = nextQty;
  } else {
    cart.items.push({ product: product._id, quantity: qty });
  }

  await cart.save();
  const data = await loadFormattedCart(req.user._id);

  res.status(200).json({
    success: true,
    message: 'Added to Kart.',
    ...data
  });
});

export const updateCartItemQuantity = asyncHandler(async (req, res, next) => {
  const { productId } = req.params;
  const qty = Number(req.body.quantity);

  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    return next(new AppError('Cart not found.', 404));
  }

  const idx = cart.items.findIndex((item) => item.product.toString() === productId);
  if (idx === -1) {
    return next(new AppError('Item not found in Kart.', 404));
  }

  if (qty <= 0) {
    cart.items.splice(idx, 1);
  } else {
    const product = await Product.findOne({ _id: productId, isActive: true });
    if (!product) {
      return next(new AppError('Product is no longer available.', 404));
    }
    if (qty > product.stock) {
      return next(new AppError(`Only ${product.stock} unit(s) available in stock.`, 400));
    }
    cart.items[idx].quantity = qty;
  }

  await cart.save();
  const data = await loadFormattedCart(req.user._id);

  res.status(200).json({
    success: true,
    message: 'Kart updated.',
    ...data
  });
});

export const removeFromCart = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const cart = await Cart.findOne({ user: req.user._id });
  if (cart) {
    cart.items = cart.items.filter((item) => item.product.toString() !== productId);
    await cart.save();
  }
  const data = await loadFormattedCart(req.user._id);
  res.status(200).json({
    success: true,
    message: 'Item removed from Kart.',
    ...data
  });
});

export const clearCart = asyncHandler(async (req, res) => {
  await Cart.findOneAndUpdate({ user: req.user._id }, { items: [] }, { upsert: true });
  const data = await loadFormattedCart(req.user._id);
  res.status(200).json({
    success: true,
    message: 'Kart cleared.',
    ...data
  });
});
