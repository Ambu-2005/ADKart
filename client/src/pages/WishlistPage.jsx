import { Heart, ShoppingCart, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { useWishlist } from '../context/WishlistContext.jsx';
import { formatINR, getProductImage } from '../utils/formatters.js';

export function WishlistPage() {
  const { wishlistProducts, toggleWishlist } = useWishlist();
  const { addItem } = useCart();

  if (!wishlistProducts.length) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-14">
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-4">
          <div className="w-16 h-16 mx-auto rounded-full bg-rose-50 text-rose-500 flex items-center justify-center">
            <Heart size={30} />
          </div>
          <h1 className="text-2xl font-extrabold text-adkart-navy">Your Wishlist is Empty</h1>
          <p className="text-sm text-adkart-muted max-w-md mx-auto">
            Tap the heart icon on any product to save it here for quick access later.
          </p>
          <Link
            to="/products"
            className="inline-block bg-adkart-orange hover:bg-adkart-orange-hover text-white font-bold px-6 py-3 rounded-xl text-sm transition"
          >
            Discover Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
      <h1 className="text-2xl font-extrabold text-adkart-navy mb-5">
        Your Wishlist ({wishlistProducts.length})
      </h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {wishlistProducts.map((product) => {
          const sellingPrice =
            product.sellingPrice ??
            Math.round(product.price * (1 - (product.discountPercent || 0) / 100));

          return (
            <div
              key={product._id}
              className="bg-white rounded-xl border border-slate-200 overflow-hidden flex flex-col justify-between"
            >
              <Link to={`/product/${product.slug}`} className="aspect-[4/3] bg-slate-100 block overflow-hidden">
                <img
                  src={getProductImage(product)}
                  alt={product.title}
                  className="w-full h-full object-cover hover:scale-105 transition-transform"
                />
              </Link>
              <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                <div>
                  <p className="text-[11px] font-bold uppercase text-adkart-muted">{product.brand}</p>
                  <Link
                    to={`/product/${product.slug}`}
                    className="text-sm font-bold text-adkart-navy hover:text-adkart-orange line-clamp-2 mt-0.5"
                  >
                    {product.title}
                  </Link>
                  <p className="text-lg font-extrabold text-adkart-navy mt-2">
                    {formatINR(sellingPrice)}
                  </p>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={(product.stock ?? 0) <= 0}
                    onClick={async () => {
                      const ok = await addItem(product, 1);
                      if (ok) await toggleWishlist(product);
                    }}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 bg-adkart-orange hover:bg-adkart-orange-hover text-white font-semibold py-2 rounded-lg text-xs disabled:bg-slate-200 disabled:text-slate-500"
                  >
                    <ShoppingCart size={14} /> Move to Kart
                  </button>
                  <button
                    type="button"
                    aria-label="Remove from wishlist"
                    onClick={() => toggleWishlist(product)}
                    className="px-3 py-2 rounded-lg border border-slate-200 text-slate-500 hover:text-red-600 hover:border-red-200"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
