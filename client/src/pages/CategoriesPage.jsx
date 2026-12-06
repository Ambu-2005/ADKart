import { useEffect, useState } from 'react';
import { ArrowRight, Flame, Search, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { categoryApi, productApi } from '../api/services.js';
import { CategoryIcon } from '../components/common/CategoryIcon.jsx';
import { Loader } from '../components/common/Loader.jsx';

export function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [search, setSearch] = useState('');
  const [filterMode, setFilterMode] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      categoryApi.list({ includeProductCounts: true }),
      productApi.popularBrands()
    ])
      .then(([catRes, brandRes]) => {
        setCategories(catRes.categories || []);
        setBrands(brandRes.brands || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const visibleCategories = categories.filter((cat) => {
    if (filterMode === 'featured' && !cat.isFeatured) return false;
    if (filterMode === 'trending' && !cat.isTrending) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      cat.name.toLowerCase().includes(q) ||
      (cat.subcategories || []).some((s) => s.name.toLowerCase().includes(q))
    );
  });

  if (loading) return <Loader label="Loading all 30 ADKart departments..." />;

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Header Banner */}
      <section className="rounded-2xl bg-gradient-to-r from-adkart-navy via-[#1A2F5A] to-adkart-navy-light text-white p-6 sm:p-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5">
        <div>
          <span className="inline-block bg-adkart-orange text-white text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full">
            {categories.length} Shopping Departments
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold mt-2">
            Explore All ADKart Categories & Subcategories
          </h1>
          <p className="text-xs sm:text-sm text-slate-200 mt-1 max-w-2xl">
            Browse every department from Electronics, Computers & Smart Home to Fashion, Handicrafts, Automotive, and Collectibles.
          </p>
        </div>

        <div className="w-full lg:w-96 space-y-2.5">
          <div className="relative">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search category or subcategory..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white text-adkart-ink text-sm focus:outline-none focus:ring-2 focus:ring-adkart-orange"
            />
          </div>
          <div className="flex gap-2 text-xs">
            {[
              { id: 'all', label: `All (${categories.length})` },
              { id: 'featured', label: 'Featured' },
              { id: 'trending', label: 'Trending' }
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterMode(tab.id)}
                className={`px-3 py-1.5 rounded-lg font-semibold transition ${
                  filterMode === tab.id
                    ? 'bg-adkart-orange text-white'
                    : 'bg-white/10 text-slate-200 hover:bg-white/20'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Categories Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {visibleCategories.map((cat) => (
          <article
            key={cat._id}
            className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md hover:border-adkart-orange/50 transition flex flex-col justify-between"
          >
            <div>
              <Link to={`/category/${cat.slug}`} className="relative block h-36 bg-slate-100 overflow-hidden">
                <img
                  src={cat.bannerImage || cat.image}
                  alt={cat.name}
                  loading="lazy"
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-adkart-navy/80 via-adkart-navy/25 to-transparent" />
                <div className="absolute top-3 left-3 flex gap-1.5">
                  {cat.isFeatured && (
                    <span className="inline-flex items-center gap-1 bg-adkart-orange text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                      <Sparkles size={10} /> Featured
                    </span>
                  )}
                  {cat.isTrending && (
                    <span className="inline-flex items-center gap-1 bg-white/90 text-adkart-navy text-[10px] font-bold px-2 py-0.5 rounded-full">
                      <Flame size={10} className="text-adkart-orange" /> Trending
                    </span>
                  )}
                </div>
                <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-white">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-white/15 backdrop-blur-sm flex items-center justify-center shrink-0">
                      <CategoryIcon name={cat.icon} size={17} className="text-adkart-orange" />
                    </div>
                    <h2 className="text-base font-extrabold truncate">{cat.name}</h2>
                  </div>
                  <span className="text-[11px] font-bold bg-white/20 px-2 py-0.5 rounded-full shrink-0">
                    {cat.productCount || 0} items
                  </span>
                </div>
              </Link>

              <div className="p-4 space-y-3">
                <p className="text-xs text-adkart-muted line-clamp-2">{cat.description}</p>
                {cat.subcategories?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {cat.subcategories.map((sub) => (
                      <Link
                        key={sub.slug}
                        to={`/products?category=${cat.slug}&subcategory=${sub.slug}`}
                        className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-slate-100 hover:bg-orange-50 hover:text-adkart-orange text-adkart-navy transition"
                      >
                        {sub.name}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="px-4 py-3 border-t border-slate-100 bg-slate-50/70 flex items-center justify-between">
              <Link
                to={`/category/${cat.slug}`}
                className="text-xs font-bold text-adkart-navy hover:text-adkart-orange inline-flex items-center gap-1"
              >
                Explore {cat.name} <ArrowRight size={13} />
              </Link>
              <Link
                to={`/products?category=${cat.slug}`}
                className="text-xs font-semibold text-adkart-orange hover:underline"
              >
                Shop All
              </Link>
            </div>
          </article>
        ))}
      </section>

      {/* Popular Brands */}
      {brands.length > 0 && (
        <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-extrabold text-adkart-navy">Popular Brands on ADKart</h2>
              <p className="text-xs text-adkart-muted">Trusted names across all 30 departments</p>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
            {brands.slice(0, 8).map((b) => (
              <Link
                key={b.name}
                to={`/products?brand=${encodeURIComponent(b.name)}`}
                className="group rounded-xl border border-slate-200 hover:border-adkart-orange p-3 text-center transition bg-slate-50/50"
              >
                <p className="text-sm font-extrabold text-adkart-navy group-hover:text-adkart-orange truncate">
                  {b.name}
                </p>
                <p className="text-[11px] text-adkart-muted mt-0.5">{b.productCount} products</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
