export function formatINR(amount) {
  const numeric = Number(amount || 0);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(numeric);
}

export function getEstimatedDeliveryLabel(daysAhead = 2) {
  const target = new Date();
  target.setDate(target.getDate() + daysAhead);
  return target.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short'
  });
}

export function getProductImage(product, index = 0) {
  return (
    product?.images?.[index]?.url ||
    product?.images?.[0]?.url ||
    product?.image ||
    'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80'
  );
}
