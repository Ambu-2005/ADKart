import { useEffect, useState } from 'react';
import { ExternalLink, Heart, ShoppingCart, X, Zap } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext.jsx';
import { useWishlist } from '../../context/WishlistContext.jsx';
import { formatINR } from '../../utils/formatters.js';
import { RatingStars } from '../common/RatingStars.jsx';

const CHOCOLATE_FALLBACK = '/images/chocolates/chocolate-fallback.jpg';

export function ChocolateQuickView({ product, onClose }) {
  const navigate = useNavigate();
  const { addItem } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);

  useEffect(() => {
    setSelectedVariantIdx(0);
  }, [product?._id]);

  if (!product) return null;

  const variants = Array.isArray(product.weightVariants) ? product.weightVariants : [];
  const activeVariant = variants[selectedVariantIdx] || null;

  const displayMrp = activeVariant?.price ?? product.price;
  const displaySelling =
    activeVariant?.sellingPrice ??
    product.sellingPrice ??
    Math.round(product.price * (1 - (product.discountPercent || 0) / 100));
  const displayWeight = activeVariant?.weightGrams ?? product.weightGrams;

  const saved = isWishlisted(product._id);
  const outOfStock = (product.stock ?? 0) <= 0 || product.isActive === false;
  const imgUrl = product.images?.[0]?.url || CHOCOLATE_FALLBACK;

  const handleBuyNow = async () => {
    const ok = await addItem(product, 1);
    if (ok) {
      onClose();
      navigate('/checkout');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4">
      <div className="bg-white rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-[#E7D8C9]">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#F3E8D9] sticky top-0 bg-[#FFFBF5] z-10">
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#B45309]">
            Chocolate Quick View • {product.brand}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Chocolate Quick View"
            className="p-1.5 rounded-lg text-[#5C3A21] hover:bg-amber-100"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-5 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-6">
          <div className="md:col-span-5">
            <div className="aspect-[4/3] rounded-2xl bg-[#FFFBF5] border border-[#E7D8C9] p-3 flex items-center justify-center overflow-hidden">
              <img
                src={imgUrl}
                alt={product.images?.[0]?.alt || product.title}
                onError={(e) => {
                  const img = e.currentTarget;
                  if (img.dataset.fallbackApplied === 'true') return;
                  img.dataset.fallbackApplied = 'true';
                  img.src = CHOCOLATE_FALLBACK;
                }}
                className="w-full h-full object-contain"
              />
            </div>
          </div>

          <div className="md:col-span-7 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                {product.subcategoryName && (
                  <span className="text-[11px] font-bold bg-amber-50 text-[#78350F] border border-amber-200 px-2.5 py-0.5 rounded-full">
                    {product.subcategoryName}
                  </span>
                )}
                {displayWeight > 0 && (
                  <span className="text-[11px] font-bold bg-[#3B190C] text-[#FDE68A] px-2.5 py-0.5 rounded-full">
                    {displayWeight}g
                  </span>
                )}
              </div>

              <h2 className="text-xl font-black text-[#2C150C] leading-snug">{product.title}</h2>
              <RatingStars rating={product.ratingAverage || 4.7} reviewCount={product.reviewCount} />

              <div className="flex items-baseline gap-2.5 pt-1">
                <span className="text-2xl font-black text-[#2C150C]">
                  {formatINR(displaySelling)}
                </span>
                {displayMrp > displaySelling && (
                  <span className="text-sm text-slate-400 line-through">
                    {formatINR(displayMrp)}
                  </span>
                )}
                {product.discountPercent > 0 && (
                  <span className="text-xs font-extrabold text-adkart-orange bg-orange-50 px-2 py-0.5 rounded">
                    {product.discountPercent}% OFF
                  </span>
                )}
              </div>

              {variants.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#5C3A21]">
                    Available Pack Variants
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {variants.map((v, idx) => (
                      <button
                        key={v.label}
                        type="button"
                        onClick={() => setSelectedVariantIdx(idx)}
                        className={`px-3 py-1 rounded-lg text-xs font-bold border transition ${
                          selectedVariantIdx === idx
                            ? 'bg-[#3B190C] text-[#FDE68A] border-[#3B190C]'
                            : 'bg-[#FFFBF5] text-[#3B190C] border-[#E7D8C9] hover:border-[#B45309]'
                        }`}
                      >
                        {v.label} • {formatINR(v.sellingPrice)}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <p className={`text-xs font-bold ${outOfStock ? 'text-red-600' : 'text-emerald-700'}`}>
                {outOfStock ? 'Currently Out of Stock' : `In Stock (${product.stock} available)`}
              </p>

              <p className="text-xs sm:text-sm text-[#4A2E1B] leading-relaxed">
                {product.description}
              </p>

              {product.allergens && (
                <p className="text-[11px] rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-amber-900">
                  <strong>Allergens:</strong> {product.allergens}
                </p>
              )}
            </div>

            <div className="space-y-2.5 pt-3 border-t border-[#F3E8D9]">
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={outOfStock}
                  onClick={async () => {
                    const ok = await addItem(product, 1);
                    if (ok) onClose();
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 bg-[#3B190C] hover:bg-[#5C2A14] text-white font-bold py-2.5 px-4 rounded-xl text-xs sm:text-sm disabled:bg-slate-300"
                >
                  <ShoppingCart size={16} />
                  {outOfStock ? 'Out of Stock' : 'Add to Cart'}
                </button>
                <button
                  type="button"
                  disabled={outOfStock}
                  onClick={handleBuyNow}
                  className="inline-flex items-center justify-center gap-1 bg-adkart-orange hover:bg-adkart-orange-hover text-white font-bold py-2.5 px-4 rounded-xl text-xs sm:text-sm disabled:bg-slate-300"
                >
                  <Zap size={15} />
                  Buy Now
                </button>
                <button
                  type="button"
                  onClick={() => toggleWishlist(product)}
                  aria-label="Toggle Wishlist"
                  className={`px-3.5 rounded-xl border transition ${
                    saved
                      ? 'bg-rose-50 border-rose-200 text-rose-500'
                      : 'border-[#E7D8C9] text-[#5C3A21] hover:border-rose-300'
                  }`}
                >
                  <Heart size={18} className={saved ? 'fill-rose-500' : ''} />
                </button>
              </div>

              <Link
                to={`/product/${product.slug}`}
                onClick={onClose}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#B45309] hover:underline"
              >
                View Full Product Details & Reviews <ExternalLink size={12} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
