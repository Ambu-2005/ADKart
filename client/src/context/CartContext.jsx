import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { cartApi } from '../api/services.js';
import { useAuth } from './AuthContext.jsx';
import { useToast } from './ToastContext.jsx';

const CartContext = createContext(null);
const GUEST_CART_KEY = 'adkart_guest_cart';

function computeLocalCart(entries) {
  let mrpTotal = 0;
  let subtotal = 0;
  let totalItems = 0;

  const items = entries.map((entry) => {
    const p = entry.product;
    const mrp = Number(p.price || 0);
    const discountPercent = Number(p.discountPercent || 0);
    const unitPrice = p.sellingPrice ?? Math.max(0, Math.round(mrp * (1 - discountPercent / 100)));
    const quantity = Math.max(1, Number(entry.quantity || 1));
    const lineTotal = unitPrice * quantity;

    mrpTotal += mrp * quantity;
    subtotal += lineTotal;
    totalItems += quantity;

    return {
      product: p._id,
      slug: p.slug,
      title: p.title,
      brand: p.brand,
      image: p.images?.[0]?.url || p.image || '',
      sku: p.sku || '',
      mrp,
      discountPercent,
      unitPrice,
      quantity,
      lineTotal,
      stock: p.stock ?? 10,
      inStock: (p.stock ?? 10) >= quantity
    };
  });

  const discountTotal = Math.max(0, mrpTotal - subtotal);
  const shippingFee = subtotal === 0 || subtotal >= 499 ? 0 : 49;

  return {
    items,
    summary: {
      totalItems,
      mrpTotal,
      subtotal,
      discountTotal,
      shippingFee,
      totalAmount: subtotal + shippingFee,
      freeShippingThreshold: 499,
      amountForFreeShipping: Math.max(0, 499 - subtotal)
    }
  };
}

function readGuestCart() {
  try {
    const raw = localStorage.getItem(GUEST_CART_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const [cart, setCart] = useState(() => computeLocalCart(readGuestCart()));
  const [loading, setLoading] = useState(false);

  const syncCart = useCallback(async () => {
    if (!isAuthenticated) {
      setCart(computeLocalCart(readGuestCart()));
      return;
    }
    setLoading(true);
    try {
      // Merge guest items if any exist upon sign-in
      const guestItems = readGuestCart();
      if (guestItems.length > 0) {
        for (const entry of guestItems) {
          if (entry.product?._id) {
            await cartApi.addItem(entry.product._id, entry.quantity).catch(() => {});
          }
        }
        localStorage.removeItem(GUEST_CART_KEY);
      }
      const data = await cartApi.get();
      setCart({ items: data.items || [], summary: data.summary });
    } catch {
      // Keep current state if backend unavailable
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    syncCart();
  }, [syncCart]);

  const addItem = async (product, quantity = 1) => {
    if (!product?._id) return false;
    if (!isAuthenticated) {
      const current = readGuestCart();
      const idx = current.findIndex((c) => c.product._id === product._id);
      const nextQty = (idx >= 0 ? current[idx].quantity : 0) + quantity;
      if (nextQty > (product.stock ?? 0)) {
        showToast(`Only ${product.stock ?? 0} unit(s) available in stock.`, 'error');
        return false;
      }
      if (idx >= 0) current[idx].quantity = nextQty;
      else current.push({ product, quantity });
      localStorage.setItem(GUEST_CART_KEY, JSON.stringify(current));
      setCart(computeLocalCart(current));
      showToast('Added to Kart');
      return true;
    }

    try {
      const data = await cartApi.addItem(product._id, quantity);
      setCart({ items: data.items, summary: data.summary });
      showToast('Added to Kart');
      return true;
    } catch (error) {
      showToast(error.response?.data?.message || 'Could not add item to Kart.', 'error');
      return false;
    }
  };

  const updateQuantity = async (productId, quantity) => {
    if (!isAuthenticated) {
      const current = readGuestCart();
      const next =
        quantity <= 0
          ? current.filter((c) => c.product._id !== productId)
          : current.map((c) => (c.product._id === productId ? { ...c, quantity } : c));
      localStorage.setItem(GUEST_CART_KEY, JSON.stringify(next));
      setCart(computeLocalCart(next));
      return;
    }

    try {
      const data = await cartApi.updateItem(productId, quantity);
      setCart({ items: data.items, summary: data.summary });
    } catch (error) {
      showToast(error.response?.data?.message || 'Failed to update quantity.', 'error');
    }
  };

  const removeItem = async (productId) => {
    if (!isAuthenticated) {
      const next = readGuestCart().filter((c) => c.product._id !== productId);
      localStorage.setItem(GUEST_CART_KEY, JSON.stringify(next));
      setCart(computeLocalCart(next));
      showToast('Removed from Kart', 'info');
      return;
    }

    try {
      const data = await cartApi.removeItem(productId);
      setCart({ items: data.items, summary: data.summary });
      showToast('Removed from Kart', 'info');
    } catch (error) {
      showToast(error.response?.data?.message || 'Could not remove item.', 'error');
    }
  };

  const clearCartState = () => {
    localStorage.removeItem(GUEST_CART_KEY);
    setCart(computeLocalCart([]));
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        items: cart.items,
        summary: cart.summary,
        itemCount: cart.summary?.totalItems || 0,
        loading,
        addItem,
        updateQuantity,
        removeItem,
        syncCart,
        clearCartState
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
