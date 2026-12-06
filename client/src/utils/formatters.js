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

export const CADBURY_FALLBACK_IMAGE = '/images/cadbury/cadbury-fallback.svg';
export const GENERIC_FALLBACK_IMAGE = '/adkart-logo.png';

export function getProductImage(product, index = 0) {
  return (
    product?.images?.[index]?.url ||
    product?.images?.[0]?.url ||
    product?.image ||
    CADBURY_FALLBACK_IMAGE
  );
}

export function handleProductImageError(event, product) {
  const img = event?.currentTarget;
  if (!img || img.dataset.fallbackApplied === 'true') return;
  img.dataset.fallbackApplied = 'true';
  const isCadbury = /cadbury|dairy\s*milk|chocolat/i.test(
    `${product?.brand || ''} ${product?.title || ''} ${product?.subcategory || ''}`
  );
  img.src = isCadbury ? CADBURY_FALLBACK_IMAGE : GENERIC_FALLBACK_IMAGE;
}
