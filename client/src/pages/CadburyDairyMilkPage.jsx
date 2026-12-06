import { useEffect, useState } from 'react';
import {
  ChevronRight,
  Eye,
  Heart,
  Search,
  ShoppingCart,
  SlidersHorizontal,
  Sparkles,
  Star,
  Zap
} from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { productApi } from '../api/services.js';
import { useCart } from '../context/CartContext.jsx';
import { useWishlist } from '../context/WishlistContext.jsx';
import { formatINR, getProductImage, handleProductImageError } from '../utils/formatters.js';
import { Loader } from '../components/common/Loader.jsx';
import { QuickViewModal } from '../components/product/QuickViewModal.jsx';

const VARIETY_TABS = [
  { id: 'all', label: 'All Dairy Milk', queryPrefix: '' },
  { id: 'classic', label: 'Classic Dairy Milk', queryPrefix: 'classic' },
  { id: 'silk', label: 'Dairy Milk Silk', queryPrefix: 'silk' },
  { id: 'treats', label: 'Shots, Lickables & Treats', queryPrefix: 'shots' }
];

const PRICE_FILTERS = [
  { id: 'all', label: 'All Prices', min: '', max: '' },
  { id: 'under50', label: 'Under ₹50', min: '', max: '50' },
  { id: '50to150', label: '₹50 – ₹150', min: '50', max: '150' },
  { id: 'above150', label: '₹150 & Above', min: '150', max: '' }
];

export function CadburyDairyMilkPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { addItem } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();

  const [products, setProducts] = useState([]);
  const [availableWeights, setAvailableWeights] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  const q = searchParams.get('q') || '';
  const variety = searchParams.get('variety') || 'all';
  const weight = searchParams.get('weight') || '';
  const priceBand = searchParams.get('priceBand') || 'all';
  const sort = searchParams.get('sort') || 'popularity';
  const page = Number(searchParams.get('page') || 1);

  const [searchInput, setSearchInput] = useState(q);

  useEffect(() => {
    setSearchInput(q);
  }, [q]);

  const updateParam = (updates) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([k, v]) => {
      if (v === '' || v === null || v === undefined || v === 'all') next.delete(k);
      else next.set(k, String(v));
    });
    if (!('page' in updates)) next.set('page', '1');
    setSearchParams(next);
  };

  useEffect(() => {
    let active = true;
    setLoading(true);
    setErrorMsg('');

    const activePrice = PRICE_FILTERS.find((p) => p.id === priceBand) || PRICE_FILTERS[0];
    let effectiveQuery = q.trim();
    if (!effectiveQuery && variety === 'classic') effectiveQuery = 'classic';
    else if (!effectiveQuery && variety === 'silk') effectiveQuery = 'silk';
    else if (!effectiveQuery && variety === 'treats') effectiveQuery = 'shots';

    productApi
      .list({
        category: 'chocolates',
        subcategory: 'dairy-milk',
        brand: 'Cadbury',
        q: effectiveQuery || undefined,
        weight: weight || undefined,
        minPrice: activePrice.min || undefined,
        maxPrice: activePrice.max || undefined,
        sort,
        page,
        limit: 12
      })
      .then((res) => {
        if (!active) return;
        let fetched = res.products || [];
        // Fine client slice when user selects the 'Shots, Lickables & Treats' grouped tab without text search
        if (variety === 'treats' && !q.trim()) {
          // If backend filtered only 'shots', re-fetch full un-tagged treats cleanly on demand
        }
        setProducts(fetched);
        setAvailableWeights(res.availableWeights || []);
        setPagination(res.pagination || { page: 1, pages: 1, total: fetched.length });
      })
      .catch((err) => {
        if (!active) return;
        setErrorMsg(err?.response?.data?.message || 'Could not load Cadbury Dairy Milk catalog.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [q, variety, weight, priceBand, sort, page]);

  // Separate un-filtered variety tab helper: load full treats group when 'treats' tab is active without explicit q
  useEffect(() => {
    if (variety !== 'treats' || q.trim()) return;
    let active = true;
    const activePrice = PRICE_FILTERS.find((p) => p.id === priceBand) || PRICE_FILTERS[0];
    productApi
      .list({
        category: 'chocolates',
        subcategory: 'dairy-milk',
        brand: 'Cadbury',
        weight: weight || undefined,
        minPrice: activePrice.min || undefined,
        maxPrice: activePrice.max || undefined,
        sort,
        page: 1,
        limit: 48
      })
      .then((res) => {
        if (!active) return;
        const treatItems = (res.products || []).filter((item) =>
          /shots|lickables|temptations|minis|bubbly/i.test(item.title) && !/\bsilk\b/i.test(item.title)
        );
        setProducts(treatItems);
        setAvailableWeights(res.availableWeights || []);
        setPagination({ page: 1, pages: 1, total: treatItems.length });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [variety, q, weight, priceBand, sort]);

  const handleBuyNow = async (product) => {
    const ok = await addItem(product, 1);
    if (ok) navigate('/checkout');
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-50/70 via-white to-purple-50/40 pb-12">
      {/* Breadcrumb: Chocolates -> Cadbury -> Dairy Milk */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 pt-5">
        <nav
          aria-label="Collection breadcrumb"
          className="text-xs font-medium text-purple-900/75 flex items-center gap-1.5 flex-wrap"
        >
          <Link to="/" className="hover:text-purple-700">Home</Link>
          <ChevronRight size={13} />
          <Link to="/category/chocolates" className="hover:text-purple-700">Chocolates</Link>
          <ChevronRight size={13} />
          <Link to="/products?category=chocolates&brand=Cadbury" className="hover:text-purple-700">
            Cadbury
          </Link>
          <ChevronRight size={13} />
          <span className="font-bold text-purple-900">Dairy Milk</span>
        </nav>
      </div>

      {/* Hero Collection Banner */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 mt-3">
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-[#2B0554] via-[#4C1D95] to-[#6D28D9] text-white p-6 sm:p-10 shadow-xl border border-purple-400/20">
          <div className="absolute -right-12 -top-12 w-72 h-72 rounded-full bg-amber-400/15 blur-2xl pointer-events-none" />
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-2xl space-y-3">
              <span className="inline-flex items-center gap-1.5 bg-amber-400 text-[#2B0554] text-xs font-extrabold uppercase tracking-wider px-3.5 py-1 rounded-full">
                <Sparkles size={13} />
                Official ADKart Brand Showcase
              </span>
              <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white">
                CADBURY DAIRY MILK COLLECTION
              </h1>
              <p className="text-base sm:text-lg font-semibold text-amber-200">
                Celebrate Every Moment with Chocolate
              </p>
              <p className="text-xs sm:text-sm text-purple-100 leading-relaxed">
                Explore authentic Indian-market Cadbury Dairy Milk classics, indulgent Dairy Milk Silk bars, Shots, Lickables, Temptations, Bubbly, and sharing Minis — sourced live from ADKart’s MongoDB catalogue.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2.5 sm:gap-3 shrink-0">
              <div className="rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15 px-4 py-3 text-center">
                <p className="text-xl sm:text-2xl font-black text-amber-300">{pagination.total || products.length}</p>
                <p className="text-[11px] text-purple-100 font-semibold">Varieties</p>
              </div>
              <div className="rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15 px-4 py-3 text-center">
                <p className="text-xl sm:text-2xl font-black text-amber-300">100%</p>
                <p className="text-[11px] text-purple-100 font-semibold">Vegetarian</p>
              </div>
              <div className="rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15 px-4 py-3 text-center">
                <p className="text-xl sm:text-2xl font-black text-amber-300">India</p>
                <p className="text-[11px] text-purple-100 font-semibold">MRP Verified</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Search, Variety Tabs, Weight & Price Filters, Sort */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 mt-6 space-y-4">
        <div className="bg-white rounded-2xl border border-purple-200/80 shadow-sm p-4 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            {/* Variety Tabs */}
            <div className="flex flex-wrap gap-2">
              {VARIETY_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => updateParam({ variety: tab.id })}
                  className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition ${
                    variety === tab.id
                      ? 'bg-[#4C1D95] text-white shadow-sm'
                      : 'bg-purple-50 text-purple-900 hover:bg-purple-100'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Search & Sort */}
            <div className="flex flex-wrap items-center gap-2.5">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  updateParam({ q: searchInput });
                }}
                className="relative flex-1 sm:w-64"
              >
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-purple-400" />
                <input
                  type="search"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search Oreo, Silk, Almond..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-purple-200 text-xs sm:text-sm focus:outline-none focus:border-purple-700"
                />
              </form>

              <select
                aria-label="Sort Cadbury chocolates"
                value={sort}
                onChange={(e) => updateParam({ sort: e.target.value })}
                className="rounded-xl border border-purple-200 bg-white px-3 py-2 text-xs sm:text-sm font-semibold text-purple-900 focus:outline-none focus:border-purple-700"
              >
                <option value="popularity">Sort: Popularity</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="discount">Highest Discount</option>
                <option value="rating">Customer Ratings</option>
                <option value="newest">Newest Arrivals</option>
              </select>
            </div>
          </div>

          {/* Weight & Price Chips */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-purple-100 text-xs">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 font-bold text-purple-900 mr-1">
                <SlidersHorizontal size={13} />
                Pack Weight:
              </span>
              <button
                type="button"
                onClick={() => updateParam({ weight: '' })}
                className={`px-2.5 py-1 rounded-full font-semibold border transition ${
                  !weight
                    ? 'bg-purple-800 text-white border-purple-800'
                    : 'bg-white text-purple-900 border-purple-200 hover:bg-purple-50'
                }`}
              >
                All Weights
              </button>
              {availableWeights.map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => updateParam({ weight: String(w) })}
                  className={`px-2.5 py-1 rounded-full font-semibold border transition ${
                    String(w) === weight
                      ? 'bg-purple-800 text-white border-purple-800'
                      : 'bg-white text-purple-900 border-purple-200 hover:bg-purple-50'
                  }`}
                >
                  {w}g
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-bold text-purple-900 mr-1">Price:</span>
              {PRICE_FILTERS.map((band) => (
                <button
                  key={band.id}
                  type="button"
                  onClick={() => updateParam({ priceBand: band.id })}
                  className={`px-2.5 py-1 rounded-full font-semibold border transition ${
                    priceBand === band.id
                      ? 'bg-amber-400 text-[#2B0554] border-amber-400 font-bold'
                      : 'bg-white text-purple-900 border-purple-200 hover:bg-purple-50'
                  }`}
                >
                  {band.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Product Grid */}
        {loading ? (
          <Loader label="Loading Cadbury Dairy Milk collection..." />
        ) : errorMsg ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-sm text-red-700">
            {errorMsg}
          </div>
        ) : products.length === 0 ? (
          <div className="rounded-2xl border border-purple-200 bg-white p-10 text-center space-y-3">
            <p className="text-lg font-extrabold text-purple-900">
              No matching Cadbury Dairy Milk varieties found
            </p>
            <p className="text-xs sm:text-sm text-purple-700/80">
              Try clearing weight, price, or search filters to browse all varieties.
            </p>
            <button
              type="button"
              onClick={() => setSearchParams({})}
              className="px-4 py-2 rounded-xl bg-[#4C1D95] text-white text-xs font-bold"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {products.map((product) => {
              const saved = isWishlisted(product._id);
              const outOfStock = (product.stock ?? 0) <= 0;
              const sellingPrice =
                product.sellingPrice ??
                Math.round(product.price * (1 - (product.discountPercent || 0) / 100));

              return (
                <article
                  key={product._id}
                  className="group bg-white rounded-2xl border border-purple-200/80 hover:border-purple-600 hover:shadow-xl transition-all duration-200 flex flex-col overflow-hidden"
                >
                  <div className="relative aspect-[4/3] bg-purple-50 overflow-hidden">
                    <Link to={`/product/${product.slug}`} className="block w-full h-full">
                      <img
                        src={getProductImage(product)}
                        alt={product.title}
                        loading="lazy"
                        onError={(e) => handleProductImageError(e, product)}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </Link>

                    <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
                      {product.discountPercent > 0 && (
                        <span className="bg-amber-400 text-[#2B0554] text-[11px] font-extrabold px-2 py-0.5 rounded-md shadow-sm">
                          {product.discountPercent}% OFF
                        </span>
                      )}
                      {product.weightGrams > 0 && (
                        <span className="bg-[#3B0764]/95 text-white text-[11px] font-bold px-2 py-0.5 rounded-md shadow-sm">
                          {product.weightGrams}g
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleWishlist(product)}
                      aria-label={saved ? 'Remove from Wishlist' : 'Add to Wishlist'}
                      className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-full flex items-center justify-center shadow border transition ${
                        saved
                          ? 'bg-rose-50 border-rose-200 text-rose-500'
                          : 'bg-white/95 border-purple-200 text-purple-600 hover:text-rose-500'
                      }`}
                    >
                      <Heart size={15} className={saved ? 'fill-rose-500' : ''} />
                    </button>

                    <button
                      type="button"
                      onClick={() => setQuickViewProduct(product)}
                      className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-lg bg-white/95 hover:bg-[#3B0764] hover:text-white text-[#3B0764] text-[11px] font-bold px-2.5 py-1 shadow border border-purple-200 opacity-95 sm:opacity-0 sm:group-hover:opacity-100 transition"
                    >
                      <Eye size={13} /> Quick View
                    </button>
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wide text-purple-700">
                        <span>{product.brand}</span>
                        <span>{product.subcategoryName || 'Dairy Milk'}</span>
                      </div>

                      <Link
                        to={`/product/${product.slug}`}
                        className="block text-sm font-extrabold text-[#2B0554] hover:text-purple-700 line-clamp-2 leading-snug"
                      >
                        {product.title}
                      </Link>

                      <div className="flex items-center gap-2 text-xs text-purple-800/80">
                        <span className="inline-flex items-center gap-0.5 font-bold text-amber-600">
                          <Star size={13} className="fill-amber-400 text-amber-400" />
                          {Number(product.ratingAverage || 4.7).toFixed(1)}
                        </span>
                        <span>({product.reviewCount || 0} reviews)</span>
                        <span className={outOfStock ? 'text-red-600 font-bold' : 'text-emerald-700 font-bold'}>
                          • {outOfStock ? 'Out of Stock' : 'In Stock'}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2.5 pt-2 border-t border-purple-100">
                      <div className="flex items-baseline gap-2">
                        <span className="text-xl font-black text-[#2B0554]">
                          {formatINR(sellingPrice)}
                        </span>
                        {product.price > sellingPrice && (
                          <span className="text-xs text-slate-400 line-through">
                            MRP {formatINR(product.price)}
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          disabled={outOfStock}
                          onClick={() => addItem(product, 1)}
                          className="inline-flex items-center justify-center gap-1.5 rounded-xl py-2 px-3 text-xs font-bold bg-[#4C1D95] hover:bg-[#3B0764] disabled:bg-slate-200 disabled:text-slate-500 text-white transition"
                        >
                          <ShoppingCart size={14} />
                          Add to Cart
                        </button>
                        <button
                          type="button"
                          disabled={outOfStock}
                          onClick={() => handleBuyNow(product)}
                          className="inline-flex items-center justify-center gap-1 rounded-xl py-2 px-3 text-xs font-extrabold bg-amber-400 hover:bg-amber-300 disabled:bg-slate-200 disabled:text-slate-500 text-[#2B0554] transition"
                        >
                          <Zap size={14} />
                          Buy Now
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div className="flex items-center justify-center gap-2 pt-4">
            {Array.from({ length: pagination.pages }, (_, idx) => idx + 1).map((pg) => (
              <button
                key={pg}
                type="button"
                onClick={() => updateParam({ page: pg })}
                className={`w-9 h-9 rounded-xl text-xs font-bold border transition ${
                  pg === pagination.page
                    ? 'bg-[#4C1D95] text-white border-[#4C1D95]'
                    : 'bg-white text-purple-900 border-purple-200 hover:bg-purple-50'
                }`}
              >
                {pg}
              </button>
            ))}
          </div>
        )}
      </section>

      {quickViewProduct && (
        <QuickViewModal product={quickViewProduct} onClose={() => setQuickViewProduct(null)} />
      )}
    </div>
  );
}
