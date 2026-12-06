import { Address, Cart, Order, Product } from '../models/index.js';
import { calculateCartPricing } from '../utils/pricing.js';
import { generateOrderNumber } from '../utils/orderNumber.js';
import { AppError } from '../utils/AppError.js';

/**
 * Validates cart & address, computes authoritative totals, and decrements stock atomically.
 */
export async function prepareValidatedCheckout(userId, addressId) {
  const [address, cart] = await Promise.all([
    Address.findOne({ _id: addressId, user: userId }).lean(),
    Cart.findOne({ user: userId }).populate({
      path: 'items.product',
      select: 'title slug brand price discountPercent sellingPrice stock images sku isActive'
    })
  ]);

  if (!address) {
    throw new AppError('Selected delivery address was not found.', 404);
  }
  if (!cart || !cart.items.length) {
    throw new AppError('Your shopping Kart is empty.', 400);
  }

  const pricing = calculateCartPricing(cart.items);
  if (!pricing.items.length) {
    throw new AppError('No active products available in your Kart.', 400);
  }

  const unavailable = pricing.items.find((i) => !i.inStock);
  if (unavailable) {
    throw new AppError(
      `Insufficient stock for "${unavailable.title}". Available: ${unavailable.stock}.`,
      400
    );
  }

  return { address, cart, pricing };
}

export async function createOrderFromValidatedCart({
  userId,
  addressId,
  paymentMethod,
  paymentStatus,
  paymentDetails = {},
  initialOrderStatus = 'Placed',
  statusNote = 'Order placed by customer.'
}) {
  const { address, pricing } = await prepareValidatedCheckout(userId, addressId);

  const decremented = [];
  try {
    for (const item of pricing.items) {
      const updated = await Product.findOneAndUpdate(
        { _id: item.product, isActive: true, stock: { $gte: item.quantity } },
        { $inc: { stock: -item.quantity, soldCount: item.quantity } },
        { new: true }
      );
      if (!updated) {
        throw new AppError(`Insufficient stock for "${item.title}".`, 400);
      }
      decremented.push({ productId: item.product, quantity: item.quantity });
    }

    const orderItems = pricing.items.map((item) => ({
      product: item.product,
      titleSnapshot: item.title,
      imageSnapshot: item.image,
      skuSnapshot: item.sku,
      mrpSnapshot: item.mrp,
      discountPercent: item.discountPercent,
      unitPrice: item.unitPrice,
      quantity: item.quantity,
      lineTotal: item.lineTotal
    }));

    const order = await Order.create({
      orderNumber: generateOrderNumber(),
      user: userId,
      items: orderItems,
      shippingAddress: {
        fullName: address.fullName,
        phone: address.phone,
        pincode: address.pincode,
        addressLine1: address.addressLine1,
        addressLine2: address.addressLine2 || '',
        landmark: address.landmark || '',
        city: address.city,
        state: address.state,
        addressType: address.addressType || 'Home'
      },
      subtotal: pricing.summary.subtotal,
      discountTotal: pricing.summary.discountTotal,
      shippingFee: pricing.summary.shippingFee,
      totalAmount: pricing.summary.totalAmount,
      paymentMethod,
      paymentStatus,
      paymentDetails,
      orderStatus: initialOrderStatus,
      statusHistory: [
        {
          status: initialOrderStatus,
          note: statusNote,
          updatedAt: new Date(),
          updatedBy: userId
        }
      ]
    });

    await Cart.findOneAndUpdate({ user: userId }, { items: [] });
    return order;
  } catch (error) {
    // Rollback stock decrements if order creation fails
    for (const entry of decremented) {
      await Product.findByIdAndUpdate(entry.productId, {
        $inc: { stock: entry.quantity, soldCount: -entry.quantity }
      }).catch(() => {});
    }
    throw error;
  }
}
