import { useEffect, useState } from 'react';
import { ArrowRight, Tag } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { categoryApi } from '../api/services.js';
import { CategoryIcon } from '../components/common/CategoryIcon.jsx';
import { Loader } from '../components/common/Loader.jsx';
import { ProductCard } from '../components/common/ProductCard.jsx';

export function CategoryLandingPage() {
  const { slug } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    categoryApi
      .getBySlug(slug)
      .then((res) => {
        if (active) setData(res);
      })
      .catch(() => {
        if (active) setData(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) return <Loader label="Loading department storefront..." />;

  if (!data?.category) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-extrabold text-adkart-navy">Department Not Found</h1>
        <Link to="/categories" className="text-adkart-orange font-semibold text-sm mt-3 inline-block">
          Browse All 30 Categories
        </Link>
      </div>
    );
  }

  const { category, brands = [], featuredProducts = [] } = data;

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-6 space-y-8">
      {/* Breadcrumb */}
      <nav className="text-xs text-adkart-muted flex items-center gap-1.5">
        <Link to="/" className="hover:text-adkart-orange">Home</Link>
        <span>/</span>
        <Link to="/categories" className="hover:text-adkart-orange">Categories</Link>
        <span>/</span>
        <span className="text-adkart-navy font-semibold">{category.name}</span>
      </nav>

      {/* Department Hero Banner */}
      <section className="relative rounded-2xl overflow-hidden bg-adkart-navy text-white min-h-[200px] flex items-center p-6 sm:p-10">
        {(category.bannerImage || category.image) && (
          <img
            src={category.bannerImage || category.image}
            alt={category.name}
            className="absolute inset-0 w-full h-full object-cover opacity-35"
          />
        )}
        <div className="relative z-10 max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold">
            <CategoryIcon name={category.icon} size={15} className="text-adkart-orange" />
            <span>{category.productCount || 0} Products Available</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold">{category.name}</h1>
          <p className="text-sm text-slate-200">{category.description}</p>
          <div className="pt-1 flex flex-wrap gap-3">
            <Link
              to={`/products?category=${category.slug}`}
              className="inline-flex items-center gap-2 bg-adkart-orange hover:bg-adkart-orange-hover text-white font-bold px-5 py-2.5 rounded-xl text-sm"
            >
              Shop All {category.name} <ArrowRight size={16} />
            </Link>
            <Link
              to={`/products?category=${category.slug}&specialOffer=true`}
              className="inline-flex items-center gap-1.5 bg-white/15 hover:bg-white/25 text-white font-semibold px-4 py-2.5 rounded-xl text-sm"
            >
              <Tag size={15} /> Deals in {category.name}
            </Link>
            {category.slug === 'chocolates' && (
              <Link
                to="/collections/cadbury-dairy-milk"
                className="inline-flex items-center gap-1.5 bg-[#4C1D95] hover:bg-[#3B0764] text-amber-200 font-bold px-4 py-2.5 rounded-xl text-sm border border-purple-300/30"
              >
                Cadbury Dairy Milk Collection <ArrowRight size={15} />
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Subcategories Strip */}
      {category.subcategories?.length > 0 && (
        <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
          <h2 className="text-lg font-extrabold text-adkart-navy">
            Shop {category.name} by Subcategory
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-3">
            {category.subcategories.map((sub) => (
              <Link
                key={sub.slug}
                to={`/products?category=${category.slug}&subcategory=${sub.slug}`}
                className="group rounded-xl border border-slate-200 hover:border-adkart-orange p-3 text-center transition bg-slate-50/50 hover:bg-orange-50/40"
              >
                <p className="text-xs sm:text-sm font-bold text-adkart-navy group-hover:text-adkart-orange">
                  {sub.name}
                </p>
                <p className="text-[11px] text-adkart-muted mt-1">
                  {sub.productCount || 0} {sub.productCount === 1 ? 'item' : 'items'}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Top Brands in Category */}
      {brands.length > 0 && (
        <section className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-adkart-muted mr-1">
            Popular Brands:
          </span>
          {brands.map((brand) => (
            <Link
              key={brand}
              to={`/products?category=${category.slug}&brand=${encodeURIComponent(brand)}`}
              className="px-3 py-1.5 rounded-full bg-white border border-slate-200 hover:border-adkart-orange text-xs font-semibold text-adkart-navy"
            >
              {brand}
            </Link>
          ))}
        </section>
      )}

      {/* Featured & Top Products in Department */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg sm:text-xl font-extrabold text-adkart-navy">
            Top Picks in {category.name}
          </h2>
          <Link
            to={`/products?category=${category.slug}`}
            className="text-xs sm:text-sm font-semibold text-adkart-orange hover:underline inline-flex items-center gap-1"
          >
            View All & Filter <ArrowRight size={15} />
          </Link>
        </div>

        {featuredProducts.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-adkart-muted">
            No products added in this category yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {featuredProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
