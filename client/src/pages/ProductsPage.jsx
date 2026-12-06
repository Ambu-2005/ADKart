import { useEffect, useState } from 'react';
import { SlidersHorizontal, Star, X } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { categoryApi, productApi } from '../api/services.js';
import { ProductCard } from '../components/common/ProductCard.jsx';
import { Loader } from '../components/common/Loader.jsx';

const PRICE_RANGES = [
  { label: 'All Prices', min: '', max: '' },
  { label: 'Under ₹500', min: '', max: '500' },
  { label: '₹500 – ₹1,500', min: '500', max: '1500' },
  { label: '₹1,500 – ₹5,000', min: '1500', max: '5000' },
  { label: 'Above ₹5,000', min: '5000', max: '' }
];

const DISCOUNT_TIERS = [
  { label: 'Any Discount', value: '' },
  { label: '10% Off or more', value: '10' },
  { label: '25% Off or more', value: '25' },
  { label: '35% Off or more', value: '35' }
];

export function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [availableSpecs, setAvailableSpecs] = useState([]);
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const q = searchParams.get('q') || '';
  const category = searchParams.get('category') || 'all';
  const subcategory = searchParams.get('subcategory') || '';
  const brand = searchParams.get('brand') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const minRating = searchParams.get('minRating') || '';
  const minDiscount = searchParams.get('minDiscount') || '';
  const specKey = searchParams.get('specKey') || '';
  const specValue = searchParams.get('specValue') || '';
  const specialOffer = searchParams.get('specialOffer') || '';
  const featured = searchParams.get('featured') || '';
  const trending = searchParams.get('trending') || '';
  const bestSeller = searchParams.get('bestSeller') || '';
  const inStock = searchParams.get('inStock') || '';
  const sort = searchParams.get('sort') || 'relevance';
  const page = Number(searchParams.get('page') || 1);

  useEffect(() => {
    categoryApi
      .list({ includeProductCounts: true })
      .then((res) => setCategories(res.categories || []))
      .catch(() => {});
  }, []);

  const selectedCategoryObj = categories.find((c) => c.slug === category);
  const subcategories = selectedCategoryObj?.subcategories || [];

  useEffect(() => {
    let active = true;
    setLoading(true);
    productApi
      .list({
        q: q || undefined,
        category: category !== 'all' ? category : undefined,
        subcategory: subcategory || undefined,
        brand: brand || undefined,
        minPrice: minPrice || undefined,
        maxPrice: maxPrice || undefined,
        minRating: minRating || undefined,
        minDiscount: minDiscount || undefined,
        specKey: specKey || undefined,
        specValue: specValue || undefined,
        specialOffer: specialOffer || undefined,
        featured: featured || undefined,
        trending: trending || undefined,
        bestSeller: bestSeller || undefined,
        inStock: inStock || undefined,
        sort,
        page,
        limit: 16
      })
      .then((res) => {
        if (!active) return;
        setProducts(res.products || []);
        setBrands(res.brands || []);
        setAvailableSpecs(res.availableSpecs || []);
        setPagination(res.pagination || { page: 1, pages: 1, total: 0 });
      })
      .catch(() => {
        if (active) setProducts([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [
    q,
    category,
    subcategory,
    brand,
    minPrice,
    maxPrice,
    minRating,
    minDiscount,
    specKey,
    specValue,
    specialOffer,
    featured,
    trending,
    bestSeller,
    inStock,
    sort,
    page
  ]);

  const updateParam = (updates) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, val]) => {
      if (val === undefined || val === null || val === '' || val === 'all') {
        next.delete(key);
      } else {
        next.set(key, String(val));
      }
    });
    if (!('page' in updates)) next.delete('page');
    setSearchParams(next);
  };

  const clearAllFilters = () => {
    setSearchParams(q ? { q } : {});
  };

  const filterPanel = (
    <div className="space-y-5 text-sm">
      <div className="flex items-center justify-between">
        <h2 className="font-extrabold text-adkart-navy text-base">Filters</h2>
        <button
          type="button"
          onClick={clearAllFilters}
          className="text-xs font-semibold text-adkart-orange hover:underline"
        >
          Reset all
        </button>
      </div>

      {/* Category Filter */}
      <div>
        <h3 className="font-bold text-adkart-ink mb-2 text-xs uppercase tracking-wider">
          Department ({categories.length})
        </h3>
        <select
          value={category}
          onChange={(e) => updateParam({ category: e.target.value, subcategory: '', specKey: '', specValue: '' })}
          className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-xs sm:text-sm bg-white focus:outline-none focus:border-adkart-orange"
        >
          <option value="all">All 30 Departments</option>
          {categories.map((cat) => (
            <option key={cat._id} value={cat.slug}>
              {cat.name} ({cat.productCount || 0})
            </option>
          ))}
        </select>
      </div>

      {/* Subcategory Filter (when department is selected) */}
      {subcategories.length > 0 && (
        <div>
          <h3 className="font-bold text-adkart-ink mb-2 text-xs uppercase tracking-wider">
            Subcategory
          </h3>
          <ul className="space-y-1 max-h-48 overflow-y-auto">
            <li>
              <button
                type="button"
                onClick={() => updateParam({ subcategory: '' })}
                className={`w-full text-left px-2 py-1.5 rounded-md text-xs ${
                  !subcategory ? 'bg-orange-50 text-adkart-orange font-bold' : 'text-adkart-ink hover:bg-slate-50'
                }`}
              >
                All in {selectedCategoryObj?.name}
              </button>
            </li>
            {subcategories.map((sub) => (
              <li key={sub.slug}>
                <button
                  type="button"
                  onClick={() => updateParam({ subcategory: sub.slug })}
                  className={`w-full text-left px-2 py-1.5 rounded-md text-xs flex justify-between ${
                    subcategory === sub.slug
                      ? 'bg-orange-50 text-adkart-orange font-bold'
                      : 'text-adkart-ink hover:bg-slate-50'
                  }`}
                >
                  <span className="truncate">{sub.name}</span>
                  {typeof sub.productCount === 'number' && (
                    <span className="text-adkart-muted ml-1">({sub.productCount})</span>
                  )}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Price Filter */}
      <div>
        <h3 className="font-bold text-adkart-ink mb-2 text-xs uppercase tracking-wider">Price Range</h3>
        <ul className="space-y-1">
          {PRICE_RANGES.map((range) => {
            const active = minPrice === range.min && maxPrice === range.max;
            return (
              <li key={range.label}>
                <button
                  type="button"
                  onClick={() => updateParam({ minPrice: range.min, maxPrice: range.max })}
                  className={`w-full text-left px-2 py-1.5 rounded-md text-xs ${
                    active
                      ? 'bg-orange-50 text-adkart-orange font-bold'
                      : 'text-adkart-ink hover:bg-slate-50'
                  }`}
                >
                  {range.label}
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Discount Filter */}
      <div>
        <h3 className="font-bold text-adkart-ink mb-2 text-xs uppercase tracking-wider">Discount</h3>
        <ul className="space-y-1">
          {DISCOUNT_TIERS.map((tier) => (
            <li key={tier.label}>
              <button
                type="button"
                onClick={() => updateParam({ minDiscount: tier.value })}
                className={`w-full text-left px-2 py-1.5 rounded-md text-xs ${
                  minDiscount === tier.value
                    ? 'bg-orange-50 text-adkart-orange font-bold'
                    : 'text-adkart-ink hover:bg-slate-50'
                }`}
              >
                {tier.label}
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* Rating Filter */}
      <div>
        <h3 className="font-bold text-adkart-ink mb-2 text-xs uppercase tracking-wider">
          Customer Rating
        </h3>
        <ul className="space-y-1">
          {[4, 3, 2].map((stars) => (
            <li key={stars}>
              <button
                type="button"
                onClick={() =>
                  updateParam({ minRating: minRating === String(stars) ? '' : String(stars) })
                }
                className={`w-full flex items-center gap-1.5 px-2 py-1.5 rounded-md text-xs ${
                  minRating === String(stars)
                    ? 'bg-orange-50 text-adkart-orange font-bold'
                    : 'text-adkart-ink hover:bg-slate-50'
                }`}
              >
                <span className="inline-flex items-center gap-0.5 text-amber-500">
                  {stars} <Star size={13} className="fill-amber-400" />
                </span>
                <span>& above</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* Brand Filter */}
      {brands.length > 0 && (
        <div>
          <h3 className="font-bold text-adkart-ink mb-2 text-xs uppercase tracking-wider">Brand</h3>
          <select
            value={brand}
            onChange={(e) => updateParam({ brand: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-xs bg-white focus:outline-none focus:border-adkart-orange"
          >
            <option value="">All Brands ({brands.length})</option>
            {brands.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Specification Filters */}
      {availableSpecs.length > 0 && (
        <div className="space-y-3 pt-2 border-t border-slate-100">
          <h3 className="font-bold text-adkart-ink text-xs uppercase tracking-wider">
            Specifications
          </h3>
          {availableSpecs.slice(0, 3).map((spec) => (
            <div key={spec.key}>
              <p className="text-[11px] font-semibold text-adkart-muted mb-1">{spec.key}</p>
              <div className="flex flex-wrap gap-1">
                {spec.values.slice(0, 4).map((val) => {
                  const isSelected = specKey === spec.key && specValue === val;
                  return (
                    <button
                      key={val}
                      type="button"
                      onClick={() =>
                        updateParam(
                          isSelected
                            ? { specKey: '', specValue: '' }
                            : { specKey: spec.key, specValue: val }
                        )
                      }
                      className={`text-[10px] px-2 py-1 rounded border ${
                        isSelected
                          ? 'bg-adkart-navy text-white border-adkart-navy'
                          : 'bg-slate-50 text-adkart-ink border-slate-200 hover:border-adkart-orange'
                      }`}
                    >
                      {val}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Availability & Deals */}
      <div className="space-y-2 pt-2 border-t border-slate-100">
        <label className="flex items-center gap-2 text-xs cursor-pointer">
          <input
            type="checkbox"
            checked={inStock === 'true'}
            onChange={(e) => updateParam({ inStock: e.target.checked ? 'true' : '' })}
            className="rounded accent-adkart-orange"
          />
          <span>In Stock Only</span>
        </label>
        <label className="flex items-center gap-2 text-xs cursor-pointer">
          <input
            type="checkbox"
            checked={specialOffer === 'true'}
            onChange={(e) => updateParam({ specialOffer: e.target.checked ? 'true' : '' })}
            className="rounded accent-adkart-orange"
          />
          <span>Special Offers</span>
        </label>
      </div>
    </div>
  );

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-6">
      <div className="bg-white rounded-xl border border-slate-200 px-4 py-3 mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 flex-wrap">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-adkart-navy"
          >
            <SlidersHorizontal size={15} /> Filters
          </button>
          <p className="text-xs sm:text-sm text-adkart-muted">
            Showing <span className="font-bold text-adkart-navy">{pagination.total}</span> products
            {selectedCategoryObj && (
              <>
                {' '}
                in <span className="font-bold text-adkart-navy">{selectedCategoryObj.name}</span>
              </>
            )}
            {subcategory && (
              <>
                {' '}
                › <span className="font-bold text-adkart-orange">{subcategory}</span>
              </>
            )}
            {q && (
              <>
                {' '}
                for <span className="font-bold text-adkart-orange">“{q}”</span>
              </>
            )}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="sort-select" className="text-xs font-semibold text-adkart-muted">
            Sort by:
          </label>
          <select
            id="sort-select"
            value={sort}
            onChange={(e) => updateParam({ sort: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs sm:text-sm font-medium bg-white focus:outline-none focus:border-adkart-orange"
          >
            <option value="relevance">Relevance</option>
            <option value="popularity">Popularity</option>
            <option value="bestselling">Best Sellers</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="newest">Newest Arrivals</option>
            <option value="rating">Customer Ratings</option>
            <option value="discount">Highest Discount</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside className="hidden lg:block lg:col-span-3 xl:col-span-2 bg-white rounded-xl border border-slate-200 p-4 sticky top-28">
          {filterPanel}
        </aside>

        <div className="lg:col-span-9 xl:col-span-10">
          {loading ? (
            <Loader label="Searching ADKart catalog..." />
          ) : products.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
              <h2 className="text-lg font-bold text-adkart-navy">No matching products found</h2>
              <p className="text-sm text-adkart-muted mt-1">
                Try clearing some filters or searching with a broader keyword.
              </p>
              <button
                type="button"
                onClick={clearAllFilters}
                className="mt-4 bg-adkart-orange hover:bg-adkart-orange-hover text-white font-semibold px-5 py-2 rounded-lg text-sm"
              >
                Clear All Filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
                {products.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>

              {pagination.pages > 1 && (
                <div className="mt-8 flex items-center justify-center gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => updateParam({ page: page - 1 })}
                    className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-xs sm:text-sm font-semibold disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <span className="text-xs sm:text-sm font-medium text-adkart-muted px-2">
                    Page {pagination.page} of {pagination.pages}
                  </span>
                  <button
                    type="button"
                    disabled={page >= pagination.pages}
                    onClick={() => updateParam({ page: page + 1 })}
                    className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-xs sm:text-sm font-semibold disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileFiltersOpen(false)} />
          <div className="relative z-10 w-80 max-w-[85vw] bg-white h-full p-5 overflow-y-auto shadow-2xl">
            <div className="flex justify-end mb-2">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="text-slate-500 hover:text-slate-800"
              >
                <X size={20} />
              </button>
            </div>
            {filterPanel}
          </div>
        </div>
      )}
    </div>
  );
}
