import { useEffect, useState } from 'react';
import { Award, ChevronRight, Scale, Sparkles, X } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { categoryApi, productApi } from '../api/services.js';
import { formatINR } from '../utils/formatters.js';
import { Loader } from '../components/common/Loader.jsx';
import { ChocolateCard } from '../components/chocolates/ChocolateCard.jsx';
import { ChocolateFilters } from '../components/chocolates/ChocolateFilters.jsx';
import { ChocolateQuickView } from '../components/chocolates/ChocolateQuickView.jsx';

export function ChocolatesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [categoryMeta, setCategoryMeta] = useState(null);
  const [products, setProducts] = useState([]);
  const [brands, setBrands] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [compareItems, setCompareItems] = useState([]);
  const [compareOpen, setCompareOpen] = useState(false);

  const q = searchParams.get('q') || '';
  const brand = searchParams.get('brand') || '';
  const subcategory = searchParams.get('subcategory') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const sort = searchParams.get('sort') || 'popularity';
  const page = Number(searchParams.get('page') || 1);

  const [searchInput, setSearchInput] = useState(q);
  useEffect(() => {
    setSearchInput(q);
  }, [q]);

  const activePriceBand =
    !minPrice && maxPrice === '50'
      ? 'under50'
      : minPrice === '50' && maxPrice === '200'
      ? '50to200'
      : minPrice === '200' && !maxPrice
      ? 'above200'
      : 'all';

  const updateParams = (updates) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([k, v]) => {
      if (v === '' || v === null || v === undefined) next.delete(k);
      else next.set(k, String(v));
    });
    if (!('page' in updates)) next.set('page', '1');
    setSearchParams(next);
  };

  useEffect(() => {
    categoryApi
      .getBySlug('chocolates-sweets')
      .then((res) => setCategoryMeta(res.category || null))
      .catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setErrorMsg('');

    productApi
      .list({
        category: 'chocolates-sweets',
        q: q || undefined,
        brand: brand || undefined,
        subcategory: subcategory || undefined,
        minPrice: minPrice || undefined,
        maxPrice: maxPrice || undefined,
        sort,
        page,
        limit: 16
      })
      .then((res) => {
        if (!active) return;
        setProducts(res.products || []);
        setBrands(res.brands || []);
        setPagination(res.pagination || { page: 1, pages: 1, total: 0 });
      })
      .catch((err) => {
        if (!active) return;
        setErrorMsg(err?.response?.data?.message || 'Unable to load chocolates from database.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [q, brand, subcategory, minPrice, maxPrice, sort, page]);

  const handleToggleCompare = (product) => {
    setCompareItems((prev) => {
      if (prev.some((p) => p._id === product._id)) {
        return prev.filter((p) => p._id !== product._id);
      }
      if (prev.length >= 4) {
        return prev;
      }
      return [...prev, product];
    });
  };

  const hasActiveFilters = Boolean(q || brand || subcategory || minPrice || maxPrice);

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#FFF7EC] via-[#FFFDF9] to-[#FBF2E6] pb-12">
      {/* Breadcrumb */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 pt-5">
        <nav className="text-xs font-medium text-[#6B4B35] flex items-center gap-1.5 flex-wrap">
          <Link to="/" className="hover:text-[#B45309]">Home</Link>
          <ChevronRight size={13} />
          <Link to="/categories" className="hover:text-[#B45309]">Categories</Link>
          <ChevronRight size={13} />
          <span className="font-bold text-[#2C150C]">Chocolates & Sweets</span>
        </nav>
      </div>

      {/* Chocolate Hero Banner */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 mt-3">
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-[#230E07] via-[#4A2010] to-[#78350F] text-white p-6 sm:p-10 shadow-xl border border-amber-500/25">
          <div className="absolute -right-10 -bottom-12 w-72 h-72 rounded-full bg-amber-400/15 blur-2xl pointer-events-none" />
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-8 space-y-3">
              <span className="inline-flex items-center gap-1.5 bg-amber-400 text-[#230E07] text-xs font-extrabold uppercase tracking-wider px-3.5 py-1 rounded-full">
                <Sparkles size={13} /> Chocolates & Sweets Boutique
              </span>
              <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white">
                Discover Your Chocolate Happiness
              </h1>
              <p className="text-sm sm:text-base text-amber-100 max-w-2xl leading-relaxed">
                From creamy Cadbury Silk to crunchy Ferrero Rocher, explore your favourite chocolates in one place — dark cocoa bars, wafer fingers, caramel treats & hazelnut pralines.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 border border-white/15 px-3.5 py-2 text-xs font-bold text-amber-200">
                  <Award size={14} className="text-amber-400" />
                  {pagination.total || products.length} Chocolates Live in MongoDB
                </span>
                <Link
                  to="/collections/cadbury-dairy-milk"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 hover:bg-white/25 px-4 py-2 text-xs font-bold text-white transition"
                >
                  Cadbury Dairy Milk Showcase →
                </Link>
              </div>
            </div>

            <div className="lg:col-span-4 grid grid-cols-3 gap-2.5">
              {[
                { src: '/images/chocolates/ferrero-rocher.jpg', alt: 'Ferrero Rocher' },
                { src: '/images/chocolates/silk-roasted-almond.jpg', alt: 'Cadbury Silk Almond' },
                { src: '/images/chocolates/amul-dark-chocolate.jpg', alt: 'Amul Dark Chocolate' }
              ].map((thumb) => (
                <div
                  key={thumb.src}
                  className="aspect-[4/3] rounded-2xl bg-[#FFFBF5] p-1.5 shadow-lg border border-amber-300/40 overflow-hidden"
                >
                  <img
                    src={thumb.src}
                    alt={thumb.alt}
                    className="w-full h-full object-contain rounded-xl"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Filters + Grid */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 mt-6 space-y-5">
        <ChocolateFilters
          searchInput={searchInput}
          onSearchInputChange={setSearchInput}
          onSearchSubmit={(e) => {
            e.preventDefault();
            updateParams({ q: searchInput.trim() });
          }}
          brands={brands}
          selectedBrand={brand}
          onSelectBrand={(val) => updateParams({ brand: val })}
          subcategories={categoryMeta?.subcategories || []}
          selectedSubcategory={subcategory}
          onSelectSubcategory={(val) => updateParams({ subcategory: val })}
          selectedPriceBand={activePriceBand}
          onSelectPriceBand={(band) =>
            updateParams({ minPrice: band.min, maxPrice: band.max })
          }
          sort={sort}
          onSortChange={(val) => updateParams({ sort: val })}
          hasActiveFilters={hasActiveFilters}
          onClearAll={() => setSearchParams({})}
        />

        {compareItems.length > 0 && (
          <div className="rounded-2xl border border-amber-300 bg-[#FFF8EB] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#2C150C]">
              <Scale size={16} className="text-[#B45309]" />
              <span>Compare Tray ({compareItems.length}/4):</span>
              {compareItems.map((item) => (
                <span
                  key={item._id}
                  className="inline-flex items-center gap-1 rounded-full bg-white border border-[#E7D8C9] px-2.5 py-0.5 text-[11px]"
                >
                  {item.title}
                  <button
                    type="button"
                    onClick={() => handleToggleCompare(item)}
                    className="text-slate-400 hover:text-red-600"
                  >
                    <X size={11} />
                  </button>
                </span>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCompareItems([])}
                className="text-xs font-semibold text-[#6B4B35] hover:text-[#2C150C]"
              >
                Clear
              </button>
              <button
                type="button"
                disabled={compareItems.length < 2}
                onClick={() => setCompareOpen(true)}
                className="px-3.5 py-1.5 rounded-xl bg-[#3B190C] disabled:opacity-40 text-[#FDE68A] text-xs font-bold"
              >
                Compare Selected ({compareItems.length})
              </button>
            </div>
          </div>
        )}

        {loading ? (
          <Loader label="Loading chocolates & sweets from MongoDB Atlas..." />
        ) : errorMsg ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-sm text-red-700">
            {errorMsg}
          </div>
        ) : products.length === 0 ? (
          <div className="rounded-2xl border border-[#E7D8C9] bg-white p-10 text-center space-y-3">
            <p className="text-lg font-extrabold text-[#2C150C]">
              No matching chocolates found
            </p>
            <p className="text-xs sm:text-sm text-[#6B4B35]">
              Clear active search or brand/price filters to view all 15 chocolates.
            </p>
            <button
              type="button"
              onClick={() => setSearchParams({})}
              className="px-4 py-2 rounded-xl bg-[#3B190C] text-[#FDE68A] text-xs font-bold"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {products.map((product) => (
              <ChocolateCard
                key={product._id}
                product={product}
                isSelectedForCompare={compareItems.some((c) => c._id === product._id)}
                onToggleCompare={handleToggleCompare}
                onQuickView={setQuickViewProduct}
              />
            ))}
          </div>
        )}

        {pagination.pages > 1 && (
          <div className="flex items-center justify-center gap-2 pt-4">
            {Array.from({ length: pagination.pages }, (_, idx) => idx + 1).map((pg) => (
              <button
                key={pg}
                type="button"
                onClick={() => updateParams({ page: pg })}
                className={`w-9 h-9 rounded-xl text-xs font-bold border transition ${
                  pg === pagination.page
                    ? 'bg-[#3B190C] text-[#FDE68A] border-[#3B190C]'
                    : 'bg-white text-[#2C150C] border-[#E7D8C9] hover:bg-amber-50'
                }`}
              >
                {pg}
              </button>
            ))}
          </div>
        )}
      </section>

      {quickViewProduct && (
        <ChocolateQuickView
          product={quickViewProduct}
          onClose={() => setQuickViewProduct(null)}
        />
      )}

      {/* Side-by-Side Chocolate Comparison Modal */}
      {compareOpen && compareItems.length >= 2 && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4">
          <div className="bg-white rounded-3xl max-w-4xl w-full max-h-[88vh] overflow-y-auto shadow-2xl border border-[#E7D8C9]">
            <div className="px-5 py-4 bg-[#2C150C] text-white flex items-center justify-between sticky top-0">
              <span className="font-extrabold text-sm flex items-center gap-2">
                <Scale size={16} className="text-amber-400" />
                Chocolate Comparison ({compareItems.length} Selected)
              </span>
              <button type="button" onClick={() => setCompareOpen(false)} className="text-amber-200">
                <X size={20} />
              </button>
            </div>
            <div className="p-5 overflow-x-auto">
              <table className="w-full text-xs sm:text-sm text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E7D8C9]">
                    <th className="py-2.5 pr-4 font-bold text-[#6B4B35]">Feature</th>
                    {compareItems.map((item) => (
                      <th key={item._id} className="py-2.5 px-3 font-black text-[#2C150C] min-w-[150px]">
                        {item.title}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F3E8D9]">
                  <tr>
                    <td className="py-2.5 pr-4 font-bold text-[#6B4B35]">Brand</td>
                    {compareItems.map((i) => <td key={i._id} className="py-2.5 px-3">{i.brand}</td>)}
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4 font-bold text-[#6B4B35]">Selling Price</td>
                    {compareItems.map((i) => (
                      <td key={i._id} className="py-2.5 px-3 font-bold text-[#2C150C]">
                        {formatINR(i.sellingPrice)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4 font-bold text-[#6B4B35]">MRP</td>
                    {compareItems.map((i) => (
                      <td key={i._id} className="py-2.5 px-3 text-slate-500">{formatINR(i.price)}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4 font-bold text-[#6B4B35]">Weight</td>
                    {compareItems.map((i) => (
                      <td key={i._id} className="py-2.5 px-3">
                        {i.weightGrams ? `${i.weightGrams}g` : '—'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4 font-bold text-[#6B4B35]">Rating</td>
                    {compareItems.map((i) => (
                      <td key={i._id} className="py-2.5 px-3">
                        {Number(i.ratingAverage || 0).toFixed(1)}★ ({i.reviewCount || 0})
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4 font-bold text-[#6B4B35]">Availability</td>
                    {compareItems.map((i) => (
                      <td key={i._id} className="py-2.5 px-3 font-semibold text-emerald-700">
                        {i.stock > 0 ? `In Stock (${i.stock})` : 'Out of Stock'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4 font-bold text-[#6B4B35]">Allergens</td>
                    {compareItems.map((i) => (
                      <td key={i._id} className="py-2.5 px-3 text-xs text-[#4A2E1B]">
                        {i.allergens || 'Check pack label'}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
