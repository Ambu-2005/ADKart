import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export function CategoryBentoGrid({ categories = [] }) {
  if (!categories.length) return null;

  return (
    <section aria-label="Shop by category" className="max-w-[1440px] mx-auto px-4 sm:px-6 -mt-5 sm:-mt-8 relative z-20">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
        {categories.slice(0, 9).map((cat) => (
          <Link
            key={cat._id || cat.slug}
            to={`/products?category=${cat.slug}`}
            className="group bg-white rounded-xl border border-slate-200/90 shadow-sm hover:shadow-md hover:border-adkart-orange/50 p-3.5 transition flex flex-col justify-between"
          >
            <div>
              <h3 className="text-sm sm:text-base font-bold text-adkart-navy group-hover:text-adkart-orange transition">
                {cat.name}
              </h3>
              <p className="text-xs text-adkart-muted line-clamp-1 mt-0.5">{cat.description}</p>
            </div>
            <div className="mt-3 aspect-[16/10] rounded-lg overflow-hidden bg-slate-100">
              <img
                src={cat.image}
                alt={cat.name}
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
            </div>
            <span className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-adkart-orange">
              Explore <ArrowRight size={13} />
            </span>
          </Link>
        ))}

        {/* 10th Promo Card to complete 5-column symmetry on desktop */}
        <Link
          to="/products?specialOffer=true"
          className="group bg-gradient-to-br from-adkart-navy to-adkart-navy-light text-white rounded-xl p-4 shadow-sm hover:shadow-md transition flex flex-col justify-between"
        >
          <div>
            <span className="inline-block bg-adkart-orange text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded">
              Hot Deals
            </span>
            <h3 className="text-base font-bold mt-2">Special Offers & Bundles</h3>
            <p className="text-xs text-slate-300 mt-1">
              Curated daily savings up to 42% off across top categories.
            </p>
          </div>
          <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-adkart-orange group-hover:translate-x-0.5 transition">
            View All Deals <ArrowRight size={14} />
          </span>
        </Link>
      </div>
    </section>
  );
}
