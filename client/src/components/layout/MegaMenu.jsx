import { useState } from 'react';
import { ArrowRight, ChevronRight, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CategoryIcon } from '../common/CategoryIcon.jsx';

export function MegaMenu({ open, onClose, categories = [] }) {
  const [hoveredSlug, setHoveredSlug] = useState(null);

  if (!open) return null;

  const activeCategory =
    categories.find((c) => c.slug === hoveredSlug) || categories[0] || null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4">
      <div className="fixed inset-0 bg-black/50" onClick={onClose} />
      <div
        onMouseLeave={onClose}
        className="relative z-10 w-full max-w-6xl bg-white text-adkart-ink rounded-2xl shadow-2xl border border-slate-200 overflow-hidden grid grid-cols-1 md:grid-cols-12 max-h-[78vh]"
      >
        {/* Left: All 30 Departments */}
        <div className="md:col-span-5 lg:col-span-4 bg-slate-50 border-r border-slate-200 overflow-y-auto max-h-[78vh] p-2">
          <div className="flex items-center justify-between px-3 py-2 border-b border-slate-200 mb-1">
            <span className="text-xs font-extrabold uppercase tracking-wider text-adkart-navy">
              All {categories.length} Departments
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Mega Menu"
              className="md:hidden text-slate-500 hover:text-slate-800"
            >
              <X size={16} />
            </button>
          </div>
          <ul className="space-y-0.5">
            {categories.map((cat) => {
              const selected = activeCategory?.slug === cat.slug;
              return (
                <li key={cat._id || cat.slug}>
                  <Link
                    to={`/category/${cat.slug}`}
                    onMouseEnter={() => setHoveredSlug(cat.slug)}
                    onFocus={() => setHoveredSlug(cat.slug)}
                    onClick={onClose}
                    className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs sm:text-sm transition ${
                      selected
                        ? 'bg-adkart-navy text-white font-bold'
                        : 'text-adkart-ink hover:bg-white font-medium'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <CategoryIcon
                        name={cat.icon}
                        size={16}
                        className={selected ? 'text-adkart-orange shrink-0' : 'text-adkart-navy shrink-0'}
                      />
                      <span className="truncate">{cat.name}</span>
                    </span>
                    <span className="flex items-center gap-1.5 shrink-0 ml-2">
                      {typeof cat.productCount === 'number' && (
                        <span
                          className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                            selected ? 'bg-white/15 text-white' : 'bg-slate-200 text-adkart-muted'
                          }`}
                        >
                          {cat.productCount}
                        </span>
                      )}
                      <ChevronRight size={14} className={selected ? 'text-adkart-orange' : 'text-slate-400'} />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Right: Active Department Subcategories + Banner */}
        <div className="hidden md:flex md:col-span-7 lg:col-span-8 flex-col justify-between p-6 overflow-y-auto max-h-[78vh]">
          {activeCategory ? (
            <div className="space-y-5">
              {/* Banner */}
              <div className="relative rounded-xl overflow-hidden bg-adkart-navy text-white h-36 flex items-end p-5">
                {(activeCategory.bannerImage || activeCategory.image) && (
                  <img
                    src={activeCategory.bannerImage || activeCategory.image}
                    alt={activeCategory.name}
                    className="absolute inset-0 w-full h-full object-cover opacity-40"
                  />
                )}
                <div className="relative z-10 flex items-end justify-between w-full gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <CategoryIcon name={activeCategory.icon} size={20} className="text-adkart-orange" />
                      <h3 className="text-xl font-extrabold">{activeCategory.name}</h3>
                    </div>
                    <p className="text-xs text-slate-200 mt-1 line-clamp-1">
                      {activeCategory.description}
                    </p>
                  </div>
                  <Link
                    to={`/category/${activeCategory.slug}`}
                    onClick={onClose}
                    className="shrink-0 inline-flex items-center gap-1.5 bg-adkart-orange hover:bg-adkart-orange-hover text-white font-bold px-4 py-2 rounded-lg text-xs"
                  >
                    Visit Store <ArrowRight size={14} />
                  </Link>
                </div>
              </div>

              {/* Subcategories Grid */}
              <div>
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-adkart-muted mb-3">
                  Shop {activeCategory.name} by Subcategory
                </h4>
                {activeCategory.subcategories?.length > 0 ? (
                  <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {activeCategory.subcategories.map((sub) => (
                      <Link
                        key={sub.slug}
                        to={
                          activeCategory.slug === 'chocolates' && sub.slug === 'dairy-milk'
                            ? '/collections/cadbury-dairy-milk'
                            : `/products?category=${activeCategory.slug}&subcategory=${sub.slug}`
                        }
                        onClick={onClose}
                        className="group flex items-center justify-between px-3.5 py-2.5 rounded-xl border border-slate-200 hover:border-adkart-orange hover:bg-orange-50/40 transition"
                      >
                        <span className="text-xs sm:text-sm font-semibold text-adkart-navy group-hover:text-adkart-orange truncate">
                          {sub.name}
                        </span>
                        {typeof sub.productCount === 'number' && sub.productCount > 0 && (
                          <span className="text-[11px] text-adkart-muted ml-2">
                            ({sub.productCount})
                          </span>
                        )}
                      </Link>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-adkart-muted">
                    Explore all items in {activeCategory.name}.
                  </p>
                )}
              </div>
            </div>
          ) : null}

          <div className="pt-4 mt-5 border-t border-slate-100 flex items-center justify-between">
            <Link
              to="/categories"
              onClick={onClose}
              className="text-xs font-bold text-adkart-orange hover:underline inline-flex items-center gap-1"
            >
              Browse Full 30-Category Directory <ArrowRight size={14} />
            </Link>
            <Link
              to="/products?specialOffer=true"
              onClick={onClose}
              className="text-xs font-semibold text-adkart-navy hover:underline"
            >
              Today’s Deals →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
