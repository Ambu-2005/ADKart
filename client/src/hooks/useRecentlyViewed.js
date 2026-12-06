import { useCallback } from 'react';

const STORAGE_KEY = 'adkart_recently_viewed';

export function useRecentlyViewed() {
  const getLocalRecentlyViewed = useCallback(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }, []);

  const recordRecentlyViewed = useCallback(
    (product) => {
      if (!product?._id) return;
      const current = getLocalRecentlyViewed().filter((p) => p._id !== product._id);
      const compact = {
        _id: product._id,
        slug: product.slug,
        title: product.title,
        brand: product.brand,
        price: product.price,
        discountPercent: product.discountPercent,
        sellingPrice: product.sellingPrice,
        images: product.images?.slice(0, 1) || [],
        ratingAverage: product.ratingAverage,
        reviewCount: product.reviewCount,
        stock: product.stock
      };
      const next = [compact, ...current].slice(0, 12);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    },
    [getLocalRecentlyViewed]
  );

  return { getLocalRecentlyViewed, recordRecentlyViewed };
}
