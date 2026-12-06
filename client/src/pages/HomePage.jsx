import { useEffect, useState } from 'react';
import { AlertCircle, ArrowRight, Flame, ShieldCheck, Sparkles, Tag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { productApi } from '../api/services.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useRecentlyViewed } from '../hooks/useRecentlyViewed.js';
import { CategoryIcon } from '../components/common/CategoryIcon.jsx';
import { Loader } from '../components/common/Loader.jsx';
import { HeroCarousel } from '../components/home/HeroCarousel.jsx';
import { ProductShelf } from '../components/home/ProductShelf.jsx';

export function HomePage() {
  const { isAuthenticated } = useAuth();
  const { getLocalRecentlyViewed } = useRecentlyViewed();

  const [loading, setLoading] = useState(true);
  const [catalogError, setCatalogError] = useState(null);
  const [categories, setCategories] = useState([]);
  const [bestSellers, setBestSellers] = useState([]);
  const [todaysDeals, setTodaysDeals] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [recommended, setRecommended] = useState([]);
  const [popularBrands, setPopularBrands] = useState([]);
  const [recentlyViewed, setRecentlyViewed] = useState([]);

  const loadHomepage = async () => {
    setLoading(true);
    setCatalogError(null);
    try {
      const feed = await productApi.homeFeed();
      if (!feed || !Array.isArray(feed.categories)) {
        throw new Error('Unexpected response from catalog API.');
      }
      setCategories(feed.categories || []);
      setBestSellers(feed.bestSellers || []);
      setTodaysDeals(feed.todaysDeals || []);
      setNewArrivals(feed.newArrivals || []);
      setRecommended(feed.recommended || []);
      setPopularBrands(feed.popularBrands || []);
    } catch (err) {
      const serverMsg = err?.response?.data?.message;
      const isTimeout = err?.code === 'ECONNABORTED' || /timeout/i.test(err?.message || '');
      const isCorsOrNetwork = !err?.response && err?.message === 'Network Error';

      setCatalogError({
        title: isCorsOrNetwork
          ? 'Unable to connect to ADKart Catalog API'
          : isTimeout
          ? 'Catalog service is waking up or timed out'
          : 'Catalog service unavailable',
        detail:
          serverMsg ||
          (isCorsOrNetwork
            ? 'Network or CORS restriction blocked the API request. Verify CLIENT_URL on the backend and VITE_API_URL on the frontend.'
            : isTimeout
            ? 'The backend service or MongoDB Atlas connection took too long to respond. Click Retry to reconnect.'
            : err?.message || 'Unable to load categories and products right now.')
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHomepage();
  }, []);

  useEffect(() => {
    let active = true;
    if (isAuthenticated) {
      productApi
        .recentlyViewed()
        .then((res) => {
          if (active) {
            const list = res.products || [];
            setRecentlyViewed(list.length > 0 ? list : getLocalRecentlyViewed());
          }
        })
        .catch(() => {
          if (active) setRecentlyViewed(getLocalRecentlyViewed());
        });
    } else {
      setRecentlyViewed(getLocalRecentlyViewed());
    }
    return () => {
      active = false;
    };
  }, [isAuthenticated, getLocalRecentlyViewed]);

  const trendingDepartments = categories.filter((c) => c.isTrending);

  return (
    <div className="pb-8">
      <HeroCarousel />

      {loading ? (
        <Loader label="Loading ADKart 30-department marketplace..." />
      ) : catalogError ? (
        <div className="max-w-4xl mx-auto px-4 mt-8">
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-amber-900">
            <div className="flex items-start gap-3">
              <AlertCircle className="shrink-0 mt-0.5 text-amber-600" size={20} />
              <div className="text-sm space-y-1">
                <p className="font-bold">{catalogError.title}</p>
                <p>{catalogError.detail}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={loadHomepage}
              className="shrink-0 bg-adkart-orange hover:bg-adkart-orange-hover text-white font-bold px-4 py-2 rounded-lg text-xs"
            >
              Retry Connection
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Shop by Category — 30 Categories Showcase */}
          <section
            aria-label="Shop by category"
            className="max-w-[1440px] mx-auto px-4 sm:px-6 -mt-5 sm:-mt-8 relative z-20"
          >
            <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-4 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div>
                  <h2 className="text-lg sm:text-xl font-extrabold text-adkart-navy">
                    Shop by Category ({categories.length} Departments)
                  </h2>
                  <p className="text-xs sm:text-sm text-adkart-muted">
                    Explore every department across ADKart’s expanded marketplace
                  </p>
                </div>
                <Link
                  to="/categories"
                  className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-adkart-orange hover:underline"
                >
                  View All {categories.length} Categories <ArrowRight size={15} />
                </Link>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-10 gap-2.5 sm:gap-3">
                {categories.map((cat) => (
                  <Link
                    key={cat._id || cat.slug}
                    to={`/category/${cat.slug}`}
                    className="group rounded-xl border border-slate-200/80 hover:border-adkart-orange hover:shadow-sm p-2.5 text-center transition bg-slate-50/40 hover:bg-orange-50/30 flex flex-col items-center justify-between gap-2"
                  >
                    <div className="w-full aspect-[4/3] rounded-lg overflow-hidden bg-slate-100 relative">
                      <img
                        src={cat.image}
                        alt={cat.name}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <span className="absolute bottom-1 right-1 w-6 h-6 rounded-md bg-adkart-navy/90 text-adkart-orange flex items-center justify-center shadow">
                        <CategoryIcon name={cat.icon} size={13} />
                      </span>
                    </div>
                    <div className="w-full">
                      <p className="text-[11px] sm:text-xs font-bold text-adkart-navy group-hover:text-adkart-orange line-clamp-2 leading-tight">
                        {cat.name}
                      </p>
                      <p className="text-[10px] text-adkart-muted mt-0.5">
                        {cat.productCount || 0} items
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>

          {/* Trending Departments */}
          {trendingDepartments.length > 0 && (
            <section className="max-w-[1440px] mx-auto px-4 sm:px-6 mt-8">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Flame className="text-adkart-orange" size={20} />
                  <h2 className="text-lg sm:text-xl font-extrabold text-adkart-navy">
                    Trending Departments
                  </h2>
                </div>
                <Link
                  to="/categories"
                  className="text-xs font-semibold text-adkart-orange hover:underline"
                >
                  All Departments →
                </Link>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {trendingDepartments.slice(0, 6).map((cat) => (
                  <Link
                    key={cat._id}
                    to={`/category/${cat.slug}`}
                    className="group relative rounded-xl overflow-hidden bg-adkart-navy text-white h-28 flex items-end p-3.5 shadow-sm"
                  >
                    <img
                      src={cat.bannerImage || cat.image}
                      alt={cat.name}
                      loading="lazy"
                      className="absolute inset-0 w-full h-full object-cover opacity-45 group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="relative z-10 flex items-center gap-2">
                      <CategoryIcon name={cat.icon} size={16} className="text-adkart-orange shrink-0" />
                      <span className="text-xs sm:text-sm font-extrabold leading-tight">
                        {cat.name}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Best Sellers */}
          <ProductShelf
            title="Best Sellers"
            subtitle="Most-ordered customer favorites across ADKart"
            badge="Top Ranked"
            viewAllHref="/products?bestSeller=true&sort=bestselling"
            products={bestSellers}
          />

          {/* Today's Deals */}
          <ProductShelf
            title="Today’s Deals"
            subtitle="Deepest limited-time markdowns across departments"
            badge="Save Big"
            viewAllHref="/products?specialOffer=true&sort=discount"
            products={todaysDeals}
          />

          {/* Mid-page Promotional Strip */}
          <section className="max-w-[1440px] mx-auto px-4 sm:px-6 mt-8">
            <div className="rounded-2xl bg-gradient-to-r from-adkart-navy via-[#1A2F5A] to-adkart-orange text-white p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-sm">
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-200">
                  <Tag size={14} /> ADKart Value Promise
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold">
                  Free Delivery on Orders ₹499+ Across 30 Departments
                </h2>
                <p className="text-xs sm:text-sm text-slate-200">
                  Pay smoothly with Cash on Delivery or Razorpay Sandbox. Track every step from Kart to Doorstep.
                </p>
              </div>
              <Link
                to="/categories"
                className="shrink-0 bg-white text-adkart-navy hover:bg-slate-100 font-bold px-5 py-2.5 rounded-xl text-sm transition"
              >
                Explore 30 Departments
              </Link>
            </div>
          </section>

          {/* Chocolate Collection Homepage Banner */}
          <section
            aria-label="Chocolates collection banner"
            className="max-w-[1440px] mx-auto px-4 sm:px-6 mt-8"
          >
            <div className="rounded-3xl overflow-hidden bg-gradient-to-r from-[#240F08] via-[#4A2010] to-[#78350F] text-white p-6 sm:p-8 lg:p-10 shadow-lg border border-amber-500/20 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-7 space-y-3">
                <span className="inline-block bg-amber-400 text-[#240F08] text-xs font-extrabold uppercase tracking-wider px-3 py-1 rounded-full">
                  Chocolates & Sweets Collection
                </span>
                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-white">
                  Discover Your Chocolate Happiness
                </h2>
                <p className="text-xs sm:text-sm md:text-base text-amber-100 max-w-2xl leading-relaxed">
                  From creamy Cadbury Silk to crunchy Ferrero Rocher, explore your favourite chocolates in one place.
                </p>
                <div className="pt-2 flex flex-wrap gap-3">
                  <Link
                    to="/category/chocolates-sweets"
                    className="inline-flex items-center gap-2 bg-adkart-orange hover:bg-adkart-orange-hover text-white font-bold px-5 py-2.5 rounded-xl text-xs sm:text-sm transition shadow"
                  >
                    Explore Chocolates <ArrowRight size={15} />
                  </Link>
                  <Link
                    to="/category/chocolates-sweets?sort=popularity"
                    className="inline-flex items-center gap-2 bg-white text-[#240F08] hover:bg-amber-50 font-bold px-5 py-2.5 rounded-xl text-xs sm:text-sm transition"
                  >
                    Shop Best Sellers
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-5 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-3">
                {[
                  { src: '/images/chocolates/ferrero-rocher.jpg', alt: 'Ferrero Rocher' },
                  { src: '/images/chocolates/silk-roasted-almond.jpg', alt: 'Cadbury Dairy Milk Silk Roasted Almond' },
                  { src: '/images/chocolates/amul-dark-chocolate.jpg', alt: 'Amul Dark Chocolate' },
                  { src: '/images/chocolates/hazelnut-brownie.jpg', alt: 'Hazelnut Brownie Chocolate' }
                ].map((item) => (
                  <Link
                    key={item.src}
                    to="/category/chocolates-sweets"
                    className="aspect-[4/3] rounded-2xl bg-[#FFFBF5] p-1.5 shadow-md border border-amber-300/30 hover:scale-[1.03] transition overflow-hidden"
                  >
                    <img
                      src={item.src}
                      alt={item.alt}
                      loading="lazy"
                      className="w-full h-full object-contain rounded-xl"
                    />
                  </Link>
                ))}
              </div>
            </div>
          </section>

          {/* New Arrivals */}
          <ProductShelf
            title="New Arrivals"
            subtitle="Fresh additions across Tech, Home, Gaming, Smart Home & Collectibles"
            badge="Just In"
            viewAllHref="/products?sort=newest"
            products={newArrivals}
          />

          {/* Recommended Products */}
          <ProductShelf
            title="Recommended For You"
            subtitle="Handpicked top-rated essentials curated across ADKart"
            badge="Featured"
            viewAllHref="/products?featured=true"
            products={recommended}
          />

          {/* Popular Brands */}
          {popularBrands.length > 0 && (
            <section className="max-w-[1440px] mx-auto px-4 sm:px-6 mt-8">
              <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-lg sm:text-xl font-extrabold text-adkart-navy">
                      Popular Brands
                    </h2>
                    <p className="text-xs sm:text-sm text-adkart-muted">
                      Shop top-selling brands trusted by ADKart shoppers
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
                  {popularBrands.slice(0, 8).map((brand) => (
                    <Link
                      key={brand.name}
                      to={`/products?brand=${encodeURIComponent(brand.name)}`}
                      className="group rounded-xl border border-slate-200 hover:border-adkart-orange p-3 text-center transition bg-slate-50/50"
                    >
                      <p className="text-sm font-extrabold text-adkart-navy group-hover:text-adkart-orange truncate">
                        {brand.name}
                      </p>
                      <p className="text-[11px] text-adkart-muted mt-0.5">
                        {brand.productCount} {brand.productCount === 1 ? 'item' : 'items'} • ★ {brand.avgRating || 4.5}
                      </p>
                    </Link>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* Recently Viewed */}
          {recentlyViewed.length > 0 && (
            <ProductShelf
              title="Recently Viewed"
              subtitle="Pick up right where you left off"
              products={recentlyViewed}
            />
          )}

          {/* Brand Trust Strip */}
          <section className="max-w-[1440px] mx-auto px-4 sm:px-6 mt-10">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
              <div className="flex items-start gap-3">
                <ShieldCheck className="text-adkart-orange shrink-0" size={28} />
                <div>
                  <h3 className="font-bold text-adkart-navy text-base">Server-Verified Pricing & Stock</h3>
                  <p className="text-xs sm:text-sm text-adkart-muted mt-1">
                    Every cart total and inventory check is verified securely on ADKart’s backend before order confirmation.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Sparkles className="text-adkart-orange shrink-0" size={28} />
                <div>
                  <h3 className="font-bold text-adkart-navy text-base">Curated Across 30 Departments</h3>
                  <p className="text-xs sm:text-sm text-adkart-muted mt-1">
                    From Electronics, Computers, Smart Home & Gaming to Fashion, Handicrafts, Automotive & Collectibles.
                  </p>
                </div>
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
