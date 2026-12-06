import { Order, Product } from '../models/index.js';
import { createOrderFromValidatedCart } from '../utils/orderService.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const placeCodOrder = asyncHandler(async (req, res) => {
  const { addressId } = req.body;
  const order = await createOrderFromValidatedCart({
    userId: req.user._id,
    addressId,
    paymentMethod: 'COD',
    paymentStatus: 'pending',
    initialOrderStatus: 'Placed',
    statusNote: 'Cash on Delivery order placed.'
  });

  res.status(201).json({
    success: true,
    message: 'Order placed successfully!',
    order
  });
});

export const listMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 }).lean();
  res.status(200).json({ success: true, orders });
});

export const getOrderById = asyncHandler(async (req, res, next) => {
  const order = await Order.findById(req.params.id).lean();
  if (!order) {
    return next(new AppError('Order not found.', 404));
  }

  if (order.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return next(new AppError('You are not authorized to view this order.', 403));
  }

  res.status(200).json({ success: true, order });
});

export const cancelMyOrder = asyncHandler(async (req, res, next) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    return next(new AppError('Order not found.', 404));
  }

  if (order.user.toString() !== req.user._id.toString()) {
    return next(new AppError('You are not authorized to cancel this order.', 403));
  }

  if (!['Placed', 'Confirmed'].includes(order.orderStatus)) {
    return next(
      new AppError(`Order cannot be cancelled once it is "${order.orderStatus}".`, 400)
    );
  }

  // Restore inventory atomically
  for (const item of order.items) {
    await Product.findByIdAndUpdate(item.product, {
      $inc: { stock: item.quantity, soldCount: -item.quantity }
    });
  }

  order.orderStatus = 'Cancelled';
  if (order.paymentStatus === 'paid') {
    order.paymentStatus = 'refunded';
  }
  order.statusHistory.push({
    status: 'Cancelled',
    note: req.body.reason || 'Cancelled by customer.',
    updatedAt: new Date(),
    updatedBy: req.user._id
  });

  await order.save();

  res.status(200).json({
    success: true,
    message: 'Order cancelled and stock restored.',
    order
  });
});
