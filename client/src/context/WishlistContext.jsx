import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { wishlistApi } from '../api/services.js';
import { useAuth } from './AuthContext.jsx';
import { useToast } from './ToastContext.jsx';

const WishlistContext = createContext(null);
const GUEST_WISHLIST_KEY = 'adkart_guest_wishlist';

function readGuestWishlist() {
  try {
    const raw = localStorage.getItem(GUEST_WISHLIST_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function WishlistProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const [products, setProducts] = useState(() => readGuestWishlist());

  const syncWishlist = useCallback(async () => {
    if (!isAuthenticated) {
      setProducts(readGuestWishlist());
      return;
    }
    try {
      const guest = readGuestWishlist();
      if (guest.length > 0) {
        for (const prod of guest) {
          if (prod?._id) await wishlistApi.add(prod._id).catch(() => {});
        }
        localStorage.removeItem(GUEST_WISHLIST_KEY);
      }
      const data = await wishlistApi.get();
      setProducts(data.products || []);
    } catch {
      // ignore when backend offline
    }
  }, [isAuthenticated]);

  useEffect(() => {
    syncWishlist();
  }, [syncWishlist]);

  const isWishlisted = (productId) => products.some((p) => p._id === productId);

  const toggleWishlist = async (product) => {
    if (!product?._id) return;
    const exists = isWishlisted(product._id);

    if (!isAuthenticated) {
      const current = readGuestWishlist();
      const next = exists
        ? current.filter((p) => p._id !== product._id)
        : [product, ...current];
      localStorage.setItem(GUEST_WISHLIST_KEY, JSON.stringify(next));
      setProducts(next);
      showToast(exists ? 'Removed from Wishlist' : 'Saved to Wishlist', exists ? 'info' : 'success');
      return;
    }

    try {
      const data = exists
        ? await wishlistApi.remove(product._id)
        : await wishlistApi.add(product._id);
      setProducts(data.products || []);
      showToast(exists ? 'Removed from Wishlist' : 'Saved to Wishlist', exists ? 'info' : 'success');
    } catch (error) {
      showToast(error.response?.data?.message || 'Wishlist update failed.', 'error');
    }
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlistProducts: products,
        wishlistCount: products.length,
        isWishlisted,
        toggleWishlist,
        syncWishlist
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  return useContext(WishlistContext);
}
