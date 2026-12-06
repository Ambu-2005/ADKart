import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ProductCard } from '../common/ProductCard.jsx';

export function ProductShelf({ title, subtitle, viewAllHref, products = [], badge }) {
  if (!products.length) return null;

  return (
    <section className="max-w-[1440px] mx-auto px-4 sm:px-6 mt-8 sm:mt-10">
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-6 shadow-sm">
        <div className="flex flex-wrap items-end justify-between gap-2 mb-5">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg sm:text-xl font-extrabold text-adkart-navy">{title}</h2>
              {badge && (
                <span className="bg-orange-100 text-adkart-orange text-[11px] font-bold px-2.5 py-0.5 rounded-full">
                  {badge}
                </span>
              )}
            </div>
            {subtitle && <p className="text-xs sm:text-sm text-adkart-muted mt-0.5">{subtitle}</p>}
          </div>

          {viewAllHref && (
            <Link
              to={viewAllHref}
              className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-adkart-orange hover:underline"
            >
              See all <ArrowRight size={15} />
            </Link>
          )}
        </div>

        <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {products.slice(0, 5).map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}
