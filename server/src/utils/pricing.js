export const FREE_SHIPPING_THRESHOLD = 499;
export const STANDARD_SHIPPING_FEE = 49;

/**
 * Computes authoritative cart/order totals solely from live Product documents.
 */
export function calculateCartPricing(cartItems) {
  let mrpTotal = 0;
  let subtotal = 0;
  let totalItems = 0;

  const lineItems = cartItems
    .filter((entry) => entry.product && entry.product.isActive !== false)
    .map((entry) => {
      const product = entry.product;
      const mrp = Number(product.price || 0);
      const discountPercent = Number(product.discountPercent || 0);
      const unitPrice = Math.max(0, Math.round(mrp * (1 - discountPercent / 100)));
      const quantity = Math.max(1, Number(entry.quantity || 1));
      const lineTotal = unitPrice * quantity;

      mrpTotal += mrp * quantity;
      subtotal += lineTotal;
      totalItems += quantity;

      return {
        product: product._id,
        slug: product.slug,
        title: product.title,
        brand: product.brand,
        image: product.images?.[0]?.url || '',
        sku: product.sku,
        mrp,
        discountPercent,
        unitPrice,
        quantity,
        lineTotal,
        stock: product.stock,
        inStock: product.stock >= quantity
      };
    });

  const discountTotal = Math.max(0, mrpTotal - subtotal);
  const shippingFee = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
  const totalAmount = subtotal + shippingFee;

  return {
    items: lineItems,
    summary: {
      totalItems,
      mrpTotal,
      subtotal,
      discountTotal,
      shippingFee,
      totalAmount,
      freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
      amountForFreeShipping: Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal)
    }
  };
}
