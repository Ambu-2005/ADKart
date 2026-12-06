import { useState } from 'react';
import { ChevronDown, ChevronRight, Search, ShieldCheck, UserCircle2, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { CategoryIcon } from '../common/CategoryIcon.jsx';

export function AllCategoriesDrawer({ open, onClose, categories = [] }) {
  const { user, isAuthenticated, isAdmin } = useAuth();
  const [filterText, setFilterText] = useState('');
  const [expandedSlug, setExpandedSlug] = useState(null);

  if (!open) return null;

  const filtered = categories.filter((c) =>
    c.name.toLowerCase().includes(filterText.trim().toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="fixed inset-0 bg-black/50" onClick={onClose} />
      <aside className="relative z-10 w-80 max-w-[88vw] bg-white h-full flex flex-col shadow-2xl overflow-y-auto">
        <div className="bg-adkart-navy text-white px-5 py-4 flex items-center justify-between sticky top-0 z-10">
          <Link
            to={isAuthenticated ? '/profile' : '/login'}
            onClick={onClose}
            className="flex items-center gap-2.5 font-bold text-base"
          >
            <UserCircle2 size={24} className="text-adkart-orange" />
            <span>Hello, {isAuthenticated ? user?.name?.split(' ')[0] : 'Sign in'}</span>
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-300 hover:text-white"
            aria-label="Close categories menu"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-4 space-y-5 flex-1">
          <div className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder="Filter 30 departments..."
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-adkart-orange"
            />
          </div>

          <div>
            <div className="flex items-center justify-between px-1 mb-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-adkart-muted">
                All Departments ({categories.length})
              </h3>
              <Link
                to="/categories"
                onClick={onClose}
                className="text-[11px] font-bold text-adkart-orange hover:underline"
              >
                View All
              </Link>
            </div>

            <ul className="divide-y divide-slate-100">
              {filtered.map((cat) => {
                const isExpanded = expandedSlug === cat.slug;
                const hasSubs = (cat.subcategories || []).length > 0;
                return (
                  <li key={cat._id || cat.slug} className="py-1">
                    <div className="flex items-center justify-between">
                      <Link
                        to={`/category/${cat.slug}`}
                        onClick={onClose}
                        className="flex-1 flex items-center gap-2.5 px-2 py-2 text-sm font-medium text-adkart-ink hover:text-adkart-orange"
                      >
                        <CategoryIcon name={cat.icon} size={16} className="text-adkart-navy shrink-0" />
                        <span className="truncate">{cat.name}</span>
                      </Link>
                      {hasSubs ? (
                        <button
                          type="button"
                          onClick={() => setExpandedSlug(isExpanded ? null : cat.slug)}
                          aria-label={`Toggle ${cat.name} subcategories`}
                          className="p-2 text-slate-400 hover:text-adkart-navy"
                        >
                          {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                        </button>
                      ) : null}
                    </div>

                    {isExpanded && hasSubs && (
                      <ul className="pl-8 pr-2 pb-2 space-y-1">
                        {cat.subcategories.map((sub) => (
                          <li key={sub.slug}>
                            <Link
                              to={`/products?category=${cat.slug}&subcategory=${sub.slug}`}
                              onClick={onClose}
                              className="block py-1 text-xs text-adkart-muted hover:text-adkart-orange"
                            >
                              {sub.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-adkart-muted px-1 mb-2">
              Your Account
            </h3>
            <ul className="space-y-1">
              <li>
                <Link
                  to="/orders"
                  onClick={onClose}
                  className="block px-2 py-2 text-sm text-adkart-ink hover:bg-slate-50 rounded-md"
                >
                  Orders & Tracking
                </Link>
              </li>
              <li>
                <Link
                  to="/wishlist"
                  onClick={onClose}
                  className="block px-2 py-2 text-sm text-adkart-ink hover:bg-slate-50 rounded-md"
                >
                  Your Wishlist
                </Link>
              </li>
              <li>
                <Link
                  to="/profile"
                  onClick={onClose}
                  className="block px-2 py-2 text-sm text-adkart-ink hover:bg-slate-50 rounded-md"
                >
                  Profile & Saved Addresses
                </Link>
              </li>
              {isAdmin && (
                <li>
                  <Link
                    to="/admin"
                    onClick={onClose}
                    className="flex items-center gap-2 px-2 py-2 text-sm font-semibold text-adkart-orange hover:bg-orange-50 rounded-md"
                  >
                    <ShieldCheck size={16} />
                    <span>Admin Dashboard</span>
                  </Link>
                </li>
              )}
            </ul>
          </div>
        </div>
      </aside>
    </div>
  );
}
