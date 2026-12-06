import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Heart,
  MapPin,
  ShieldCheck,
  ShoppingCart,
  Star,
  Truck,
  Zap
} from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { productApi } from '../api/services.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useLocationContext } from '../context/LocationContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useWishlist } from '../context/WishlistContext.jsx';
import { useRecentlyViewed } from '../hooks/useRecentlyViewed.js';
import { formatINR, getEstimatedDeliveryLabel, getProductImage, handleProductImageError } from '../utils/formatters.js';
import { Loader } from '../components/common/Loader.jsx';
import { RatingStars } from '../components/common/RatingStars.jsx';
import { ProductCard } from '../components/common/ProductCard.jsx';

export function ProductDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { addItem } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { location } = useLocationContext();
  const { showToast } = useToast();
  const { recordRecentlyViewed } = useRecentlyViewed();

  const [loading, setLoading] = useState(true);
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);

  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setSelectedImage(0);
    setSelectedVariantIdx(0);
    setQuantity(1);

    productApi
      .detail(slug)
      .then((res) => {
        if (!active) return;
        setProduct(res.product);
        setReviews(res.reviews || []);
        setRelatedProducts(res.relatedProducts || []);
        recordRecentlyViewed(res.product);
      })
      .catch(() => {
        if (active) setProduct(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug, recordRecentlyViewed]);

  if (loading) return <Loader label="Loading product details..." />;

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-adkart-navy">Product Not Found</h1>
        <p className="text-sm text-adkart-muted mt-2">
          The product you’re looking for may have been removed or moved.
        </p>
        <Link
          to="/products"
          className="inline-block mt-5 bg-adkart-orange text-white font-semibold px-5 py-2.5 rounded-lg text-sm"
        >
          Browse Catalog
        </Link>
      </div>
    );
  }

  const variants = Array.isArray(product.weightVariants) ? product.weightVariants : [];
  const activeVariant = variants[selectedVariantIdx] || null;
  const displayMrp = activeVariant?.price ?? product.price;
  const sellingPrice =
    activeVariant?.sellingPrice ??
    product.sellingPrice ??
    Math.round(product.price * (1 - (product.discountPercent || 0) / 100));
  const displayWeight = activeVariant?.weightGrams ?? product.weightGrams;
  const saved = isWishlisted(product._id);
  const outOfStock = (product.stock ?? 0) <= 0;
  const specEntries = product.specifications ? Object.entries(product.specifications) : [];

  const handleBuyNow = async () => {
    const ok = await addItem(product, quantity);
    if (ok) navigate('/checkout');
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/product/${product.slug}` } });
      return;
    }
    setSubmittingReview(true);
    try {
      const res = await productApi.upsertReview(product._id, reviewForm);
      setReviews((prev) => [
        res.review,
        ...prev.filter((r) => r._id !== res.review._id)
      ]);
      setProduct((prev) => ({
        ...prev,
        ratingAverage: res.ratingAverage,
        reviewCount: res.reviewCount
      }));
      setReviewForm({ rating: 5, title: '', comment: '' });
      showToast('Review submitted!');
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not submit review.', 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-6 space-y-8">
      {/* Breadcrumb */}
      <nav className="text-xs text-adkart-muted flex items-center gap-1.5 flex-wrap">
        <Link to="/" className="hover:text-adkart-orange">Home</Link>
        <span>/</span>
        {product.category && (
          <>
            <Link to={`/products?category=${product.category.slug}`} className="hover:text-adkart-orange">
              {product.category.name}
            </Link>
            <span>/</span>
          </>
        )}
        <span className="text-adkart-ink font-medium truncate max-w-xs">{product.title}</span>
      </nav>

      {/* Main PDP Grid */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Image Gallery */}
        <div className="lg:col-span-5 flex flex-col-reverse sm:flex-row gap-3">
          <div className="flex sm:flex-col gap-2.5 overflow-x-auto sm:overflow-visible">
            {(product.images || []).map((img, idx) => (
              <button
                key={img.url + idx}
                type="button"
                onClick={() => setSelectedImage(idx)}
                className={`w-16 h-16 rounded-lg overflow-hidden border-2 shrink-0 transition ${
                  selectedImage === idx ? 'border-adkart-orange' : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <img src={img.url} alt={img.alt || product.title} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>

          <div className="flex-1 bg-slate-50 rounded-xl overflow-hidden aspect-square border border-slate-100">
            <img
              src={getProductImage(product, selectedImage)}
              alt={product.title}
              onError={(e) => handleProductImageError(e, product)}
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Product Info */}
        <div className="lg:col-span-4 space-y-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-adkart-orange">
              {product.brand}
            </p>
            <h1 className="text-xl sm:text-2xl font-extrabold text-adkart-navy mt-1 leading-snug">
              {product.title}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <RatingStars rating={product.ratingAverage || 4.3} reviewCount={product.reviewCount} size={16} />
              <span className="text-xs text-adkart-muted">SKU: {product.sku}</span>
              {displayWeight > 0 && (
                <span className="text-xs font-bold text-purple-800 bg-purple-50 border border-purple-200 px-2 py-0.5 rounded-full">
                  Net Weight: {displayWeight}g
                </span>
              )}
            </div>
          </div>

          <div className="py-3 border-y border-slate-100 space-y-1">
            <div className="flex items-baseline gap-2.5 flex-wrap">
              {product.discountPercent > 0 && (
                <span className="text-lg font-bold text-adkart-orange">
                  -{product.discountPercent}%
                </span>
              )}
              <span className="text-3xl font-extrabold text-adkart-navy">
                {formatINR(sellingPrice)}
              </span>
            </div>
            {product.discountPercent > 0 && displayMrp > sellingPrice && (
              <p className="text-xs text-adkart-muted">
                M.R.P.: <span className="line-through">{formatINR(displayMrp)}</span> (Inclusive of all taxes)
              </p>
            )}
          </div>

          {variants.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-xs font-bold uppercase tracking-wider text-adkart-navy">
                Pack Size / Weight Variants
              </p>
              <div className="flex flex-wrap gap-2">
                {variants.map((v, idx) => (
                  <button
                    key={v.label}
                    type="button"
                    onClick={() => setSelectedVariantIdx(idx)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                      selectedVariantIdx === idx
                        ? 'bg-adkart-navy text-white border-adkart-navy'
                        : 'bg-slate-50 text-adkart-ink border-slate-200 hover:border-adkart-orange'
                    }`}
                  >
                    {v.label} • {formatINR(v.sellingPrice)}
                  </button>
                ))}
              </div>
            </div>
          )}

          <p className="text-sm text-adkart-ink leading-relaxed">{product.description}</p>

          {product.highlights?.length > 0 && (
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-adkart-navy mb-2">
                About this item
              </h2>
              <ul className="space-y-1.5 text-sm text-adkart-ink list-disc pl-5">
                {product.highlights.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
          )}

          {(product.ingredients || product.allergens || product.tags?.length > 0) && (
            <div className="pt-2 space-y-2.5 text-xs sm:text-sm">
              {product.ingredients && (
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                  <p className="text-xs font-bold uppercase tracking-wider text-adkart-navy">Ingredients</p>
                  <p className="text-xs text-adkart-ink mt-1 leading-relaxed">{product.ingredients}</p>
                </div>
              )}
              {product.allergens && (
                <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-3">
                  <p className="text-xs font-bold uppercase tracking-wider text-amber-900">Allergen Information</p>
                  <p className="text-xs text-amber-900 mt-1 leading-relaxed">{product.allergens}</p>
                </div>
              )}
              {product.tags?.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {product.tags.map((t) => (
                    <span key={t} className="text-[11px] bg-slate-100 text-adkart-muted px-2 py-0.5 rounded-full">
                      #{t}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}

          {specEntries.length > 0 && (
            <div className="pt-2">
              <h2 className="text-xs font-bold uppercase tracking-wider text-adkart-navy mb-2">
                Specifications
              </h2>
              <dl className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden text-xs sm:text-sm">
                {specEntries.map(([k, v]) => (
                  <div key={k} className="grid grid-cols-2 px-3.5 py-2 bg-white odd:bg-slate-50/70">
                    <dt className="font-semibold text-adkart-muted">{k}</dt>
                    <dd className="text-adkart-ink font-medium">{String(v)}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>

        {/* Buy Box */}
        <div className="lg:col-span-3">
          <div className="border border-slate-200 rounded-2xl p-5 space-y-4 bg-slate-50/60 sticky top-28">
            <div className="text-2xl font-extrabold text-adkart-navy">{formatINR(sellingPrice)}</div>

            <div className="text-xs space-y-2 text-adkart-ink">
              <p className="flex items-start gap-2">
                <Truck size={16} className="text-adkart-orange shrink-0 mt-0.5" />
                <span>
                  {sellingPrice >= 499 ? (
                    <strong className="text-emerald-700">FREE Delivery</strong>
                  ) : (
                    <span>₹49 Delivery (Free above ₹499)</span>
                  )}{' '}
                  by <strong>{getEstimatedDeliveryLabel(2)}</strong>
                </span>
              </p>
              <p className="flex items-center gap-2 text-adkart-muted">
                <MapPin size={15} className="text-adkart-navy shrink-0" />
                Delivering to {location.city} ({location.pincode})
              </p>
            </div>

            <p className={`text-sm font-bold ${outOfStock ? 'text-red-600' : 'text-emerald-700'}`}>
              {outOfStock
                ? 'Currently Out of Stock'
                : product.stock <= 5
                ? `Only ${product.stock} left in stock — order soon`
                : 'In Stock & Ready to Ship'}
            </p>

            {!outOfStock && (
              <div>
                <label htmlFor="pdp-qty" className="block text-xs font-semibold text-adkart-muted mb-1">
                  Quantity
                </label>
                <select
                  id="pdp-qty"
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium focus:outline-none focus:border-adkart-orange"
                >
                  {Array.from({ length: Math.min(10, product.stock) }, (_, i) => i + 1).map((n) => (
                    <option key={n} value={n}>
                      Qty: {n}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                disabled={outOfStock}
                onClick={() => addItem(product, quantity)}
                className="w-full flex items-center justify-center gap-2 bg-adkart-orange hover:bg-adkart-orange-hover text-white font-bold py-2.5 rounded-xl text-sm transition disabled:bg-slate-300"
              >
                <ShoppingCart size={16} /> Add to Kart
              </button>

              <button
                type="button"
                disabled={outOfStock}
                onClick={handleBuyNow}
                className="w-full flex items-center justify-center gap-2 bg-adkart-navy hover:bg-adkart-navy-light text-white font-bold py-2.5 rounded-xl text-sm transition disabled:bg-slate-300"
              >
                <Zap size={16} /> Buy Now
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product)}
                className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold border transition ${
                  saved
                    ? 'bg-rose-50 border-rose-200 text-rose-600'
                    : 'bg-white border-slate-300 text-adkart-ink hover:bg-slate-100'
                }`}
              >
                <Heart size={16} className={saved ? 'fill-rose-500' : ''} />
                {saved ? 'Saved in Wishlist' : 'Add to Wishlist'}
              </button>
            </div>

            <div className="pt-3 border-t border-slate-200 text-xs text-adkart-muted flex items-center gap-2">
              <ShieldCheck size={16} className="text-emerald-600 shrink-0" />
              <span>Secure transaction • COD & Razorpay Sandbox supported</span>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-4">
          <h2 className="text-lg font-extrabold text-adkart-navy">Customer Reviews</h2>
          <div className="flex items-center gap-3">
            <span className="text-3xl font-extrabold text-adkart-navy">
              {Number(product.ratingAverage || 0).toFixed(1)}
            </span>
            <div>
              <RatingStars rating={product.ratingAverage || 0} showNumber={false} size={18} />
              <p className="text-xs text-adkart-muted mt-0.5">
                {product.reviewCount || 0} global ratings
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmitReview} className="border-t border-slate-100 pt-4 space-y-3">
            <h3 className="text-sm font-bold text-adkart-navy">Write a Customer Review</h3>
            <div>
              <label className="block text-xs font-semibold text-adkart-muted mb-1">Rating</label>
              <div className="flex gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setReviewForm((prev) => ({ ...prev, rating: star }))}
                    className="p-1"
                    aria-label={`Rate ${star} stars`}
                  >
                    <Star
                      size={20}
                      className={
                        star <= reviewForm.rating
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-slate-300'
                      }
                    />
                  </button>
                ))}
              </div>
            </div>
            <input
              type="text"
              maxLength={120}
              value={reviewForm.title}
              onChange={(e) => setReviewForm((prev) => ({ ...prev, title: e.target.value }))}
              placeholder="Headline (e.g. Great build quality)"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:border-adkart-orange"
            />
            <textarea
              required
              minLength={3}
              rows={3}
              value={reviewForm.comment}
              onChange={(e) => setReviewForm((prev) => ({ ...prev, comment: e.target.value }))}
              placeholder="Share what you liked or disliked..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:border-adkart-orange"
            />
            <button
              type="submit"
              disabled={submittingReview}
              className="bg-adkart-navy hover:bg-adkart-navy-light text-white font-semibold px-4 py-2 rounded-lg text-sm transition disabled:opacity-60"
            >
              {submittingReview ? 'Submitting...' : isAuthenticated ? 'Submit Review' : 'Sign In to Review'}
            </button>
          </form>
        </div>

        <div className="lg:col-span-7 space-y-4">
          {reviews.length === 0 ? (
            <p className="text-sm text-adkart-muted">
              No reviews yet. Be the first to review this ADKart product!
            </p>
          ) : (
            reviews.map((rev) => (
              <div key={rev._id} className="border-b border-slate-100 pb-4 last:border-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-adkart-navy">
                    {rev.user?.name || 'ADKart Shopper'}
                  </span>
                  {rev.isVerifiedPurchase && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                      <CheckCircle2 size={12} /> Verified Purchase
                    </span>
                  )}
                </div>
                <div className="mt-1 flex items-center gap-2">
                  <RatingStars rating={rev.rating} showNumber={false} size={13} />
                  {rev.title && <span className="text-sm font-bold text-adkart-ink">{rev.title}</span>}
                </div>
                <p className="text-sm text-adkart-ink mt-1.5">{rev.comment}</p>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section>
          <h2 className="text-lg font-extrabold text-adkart-navy mb-4">Similar Products</h2>
          <div className="grid grid-cols-1 xs:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {relatedProducts.slice(0, 5).map((rel) => (
              <ProductCard key={rel._id} product={rel} compact />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
