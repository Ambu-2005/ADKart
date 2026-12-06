import { useState } from 'react';
import { ExternalLink, Heart, ShoppingCart, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext.jsx';
import { useWishlist } from '../../context/WishlistContext.jsx';
import { formatINR, getProductImage, handleProductImageError } from '../../utils/formatters.js';
import { RatingStars } from '../common/RatingStars.jsx';

export function QuickViewModal({ product, onClose }) {
  const { addItem } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const [selectedImage, setSelectedImage] = useState(0);

  if (!product) return null;

  const saved = isWishlisted(product._id);
  const outOfStock = (product.stock ?? 0) <= 0;
  const sellingPrice =
    product.sellingPrice ?? Math.round(product.price * (1 - (product.discountPercent || 0) / 100));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100 sticky top-0 bg-white z-10">
          <span className="text-xs font-bold uppercase tracking-wider text-adkart-orange">
            Quick View • {product.brand}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Quick View"
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-5 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-6">
          <div className="md:col-span-5 space-y-2.5">
            <div className="aspect-square rounded-xl overflow-hidden bg-slate-50 border border-slate-100">
              <img
                src={getProductImage(product, selectedImage)}
                alt={product.title}
                onError={(e) => handleProductImageError(e, product)}
                className="w-full h-full object-cover"
              />
            </div>
            {(product.images || []).length > 1 && (
              <div className="flex gap-2 overflow-x-auto">
                {product.images.map((img, idx) => (
                  <button
                    key={img.url + idx}
                    type="button"
                    onClick={() => setSelectedImage(idx)}
                    className={`w-14 h-14 rounded-lg overflow-hidden border-2 shrink-0 ${
                      selectedImage === idx ? 'border-adkart-orange' : 'border-slate-200'
                    }`}
                  >
                    <img src={img.url} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="md:col-span-7 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              {product.subcategoryName && (
                <span className="inline-block text-[11px] font-semibold bg-slate-100 text-adkart-navy px-2.5 py-0.5 rounded-full">
                  {product.subcategoryName}
                </span>
              )}
              {product.weightGrams > 0 && (
                <span className="inline-block ml-1.5 text-[11px] font-bold bg-purple-50 text-purple-800 border border-purple-200 px-2.5 py-0.5 rounded-full">
                  {product.weightGrams}g
                </span>
              )}
              <h2 className="text-lg sm:text-xl font-extrabold text-adkart-navy leading-snug">
                {product.title}
              </h2>
              <RatingStars rating={product.ratingAverage || 4.4} reviewCount={product.reviewCount} />

              <div className="flex items-baseline gap-2.5 pt-1">
                <span className="text-2xl font-extrabold text-adkart-navy">
                  {formatINR(sellingPrice)}
                </span>
                {product.discountPercent > 0 && (
                  <>
                    <span className="text-sm text-adkart-muted line-through">
                      {formatINR(product.price)}
                    </span>
                    <span className="text-xs font-bold text-adkart-orange bg-orange-50 px-2 py-0.5 rounded">
                      {product.discountPercent}% OFF
                    </span>
                  </>
                )}
              </div>

              <p className={`text-xs font-bold ${outOfStock ? 'text-red-600' : 'text-emerald-700'}`}>
                {outOfStock ? 'Out of Stock' : `In Stock (${product.stock} available)`}
              </p>

              <p className="text-xs sm:text-sm text-adkart-ink line-clamp-3">{product.description}</p>

              {product.highlights?.length > 0 && (
                <ul className="text-xs text-adkart-muted list-disc pl-4 space-y-1">
                  {product.highlights.slice(0, 3).map((h, i) => (
                    <li key={i}>{h}</li>
                  ))}
                </ul>
              )}
            </div>

            <div className="space-y-2.5 pt-3 border-t border-slate-100">
              <div className="flex gap-2.5">
                <button
                  type="button"
                  disabled={outOfStock}
                  onClick={async () => {
                    const ok = await addItem(product, 1);
                    if (ok) onClose();
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-2 bg-adkart-orange hover:bg-adkart-orange-hover text-white font-bold py-2.5 px-4 rounded-xl text-sm disabled:bg-slate-300"
                >
                  <ShoppingCart size={16} />
                  {outOfStock ? 'Out of Stock' : 'Add to Kart'}
                </button>
                <button
                  type="button"
                  onClick={() => toggleWishlist(product)}
                  aria-label="Toggle Wishlist"
                  className={`px-3.5 py-2.5 rounded-xl border transition ${
                    saved
                      ? 'bg-rose-50 border-rose-200 text-rose-600'
                      : 'bg-white border-slate-300 text-slate-600 hover:text-rose-500'
                  }`}
                >
                  <Heart size={18} className={saved ? 'fill-rose-500' : ''} />
                </button>
              </div>

              <Link
                to={`/product/${product.slug}`}
                onClick={onClose}
                className="w-full inline-flex items-center justify-center gap-1.5 text-xs font-bold text-adkart-navy hover:text-adkart-orange py-1.5"
              >
                View Full Product Details <ExternalLink size={13} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
