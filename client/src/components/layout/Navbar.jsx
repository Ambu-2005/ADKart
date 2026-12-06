import { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  Grid,
  Heart,
  LogOut,
  MapPin,
  Menu,
  Package,
  Search,
  ShieldCheck,
  ShoppingCart,
  User
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { categoryApi, productApi } from '../../api/services.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useCart } from '../../context/CartContext.jsx';
import { useLocationContext } from '../../context/LocationContext.jsx';
import { useWishlist } from '../../context/WishlistContext.jsx';
import { useDebounce } from '../../hooks/useDebounce.js';
import { formatINR, getProductImage } from '../../utils/formatters.js';
import { Logo } from '../common/Logo.jsx';
import { AllCategoriesDrawer } from './AllCategoriesDrawer.jsx';
import { LocationModal } from './LocationModal.jsx';
import { MegaMenu } from './MegaMenu.jsx';

export function Navbar() {
  const navigate = useNavigate();
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { itemCount } = useCart();
  const { wishlistCount } = useWishlist();
  const { location } = useLocationContext();

  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);
  const [locationModalOpen, setLocationModalOpen] = useState(false);

  const searchContainerRef = useRef(null);
  const debouncedQuery = useDebounce(searchQuery, 220);

  useEffect(() => {
    categoryApi
      .list({ includeProductCounts: true })
      .then((data) => setCategories(data.categories || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!debouncedQuery.trim()) {
      setSuggestions([]);
      return;
    }
    let active = true;
    productApi
      .suggestions({ q: debouncedQuery.trim(), category: selectedCategory })
      .then((data) => {
        if (active) setSuggestions(data.suggestions || []);
      })
      .catch(() => {
        if (active) setSuggestions([]);
      });
    return () => {
      active = false;
    };
  }, [debouncedQuery, selectedCategory]);

  useEffect(() => {
    const handleOutside = (e) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setShowSuggestions(false);
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set('q', searchQuery.trim());
    if (selectedCategory !== 'all') params.set('category', selectedCategory);
    navigate(`/products${params.toString() ? `?${params.toString()}` : ''}`);
  };

  const handleLogout = async () => {
    setAccountMenuOpen(false);
    await logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 shadow-md">
      {/* Tier 1: Primary ADKart Command Bar */}
      <div className="bg-adkart-navy text-white">
        <div className="max-w-[1440px] mx-auto px-3 sm:px-5 py-2.5 flex flex-wrap lg:flex-nowrap items-center gap-3">
          <Link to="/" className="shrink-0 py-0.5">
            <Logo variant="header" />
          </Link>

          <button
            type="button"
            onClick={() => setLocationModalOpen(true)}
            className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg hover:bg-adkart-navy-light transition text-left shrink-0"
          >
            <MapPin size={18} className="text-adkart-orange shrink-0" />
            <div className="leading-tight">
              <span className="block text-[11px] text-slate-300">Deliver to</span>
              <span className="block text-xs font-bold text-white">
                {location.city} {location.pincode}
              </span>
            </div>
          </button>

          {/* Compound Search Bar */}
          <div ref={searchContainerRef} className="relative flex-1 order-3 lg:order-2 w-full lg:w-auto">
            <form
              onSubmit={handleSearchSubmit}
              className="flex items-stretch bg-white rounded-lg overflow-hidden ring-2 ring-transparent focus-within:ring-adkart-orange transition"
            >
              <select
                aria-label="Select category"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="hidden sm:block bg-slate-100 text-adkart-ink text-xs font-medium px-2.5 border-r border-slate-200 focus:outline-none max-w-[155px]"
              >
                <option value="all">All Departments</option>
                {categories.map((c) => (
                  <option key={c._id || c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>

              <input
                type="search"
                value={searchQuery}
                onFocus={() => setShowSuggestions(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setShowSuggestions(true);
                }}
                placeholder="Search across 30 ADKart categories, brands & products..."
                className="flex-1 px-3 py-2 text-sm text-adkart-ink placeholder:text-slate-400 focus:outline-none min-w-0"
              />

              <button
                type="submit"
                aria-label="Search ADKart"
                className="bg-adkart-orange hover:bg-adkart-orange-hover text-white px-4 flex items-center justify-center transition"
              >
                <Search size={19} />
              </button>
            </form>

            {showSuggestions && suggestions.length > 0 && (
              <div className="absolute left-0 right-0 top-full mt-1.5 bg-white text-adkart-ink rounded-xl shadow-xl border border-slate-200 overflow-hidden z-50">
                <ul className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
                  {suggestions.map((item) => (
                    <li key={item._id}>
                      <button
                        type="button"
                        onClick={() => {
                          setShowSuggestions(false);
                          navigate(`/product/${item.slug}`);
                        }}
                        className="w-full px-3.5 py-2.5 flex items-center gap-3 hover:bg-slate-50 text-left"
                      >
                        <img
                          src={getProductImage(item)}
                          alt={item.title}
                          className="w-10 h-10 rounded object-cover bg-slate-100 shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-adkart-ink truncate">{item.title}</p>
                          <p className="text-xs text-adkart-muted">
                            {item.brand} • {item.category?.name}
                            {item.subcategoryName ? ` › ${item.subcategoryName}` : ''}
                          </p>
                        </div>
                        <span className="text-sm font-bold text-adkart-navy shrink-0">
                          {formatINR(item.sellingPrice)}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Right Utility Actions */}
          <div className="flex items-center gap-1 sm:gap-2 ml-auto order-2 lg:order-3 shrink-0">
            <div className="relative">
              <button
                type="button"
                onClick={() => setAccountMenuOpen((prev) => !prev)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg hover:bg-adkart-navy-light transition text-left"
              >
                <User size={18} className="sm:hidden text-adkart-orange" />
                <div className="hidden sm:block leading-tight">
                  <span className="block text-[11px] text-slate-300">
                    Hello, {isAuthenticated ? user?.name?.split(' ')[0] : 'Sign in'}
                  </span>
                  <span className="flex items-center gap-0.5 text-xs font-bold text-white">
                    Account & Lists <ChevronDown size={13} />
                  </span>
                </div>
              </button>

              {accountMenuOpen && (
                <div
                  onMouseLeave={() => setAccountMenuOpen(false)}
                  className="absolute right-0 mt-1.5 w-60 bg-white text-adkart-ink rounded-xl shadow-xl border border-slate-200 p-3 z-50"
                >
                  {!isAuthenticated ? (
                    <div className="space-y-2 pb-3 border-b border-slate-100">
                      <Link
                        to="/login"
                        onClick={() => setAccountMenuOpen(false)}
                        className="block w-full text-center bg-adkart-orange hover:bg-adkart-orange-hover text-white font-semibold py-2 rounded-lg text-sm transition"
                      >
                        Sign In
                      </Link>
                      <p className="text-xs text-center text-adkart-muted">
                        New to ADKart?{' '}
                        <Link
                          to="/register"
                          onClick={() => setAccountMenuOpen(false)}
                          className="text-adkart-orange font-semibold hover:underline"
                        >
                          Create account
                        </Link>
                      </p>
                    </div>
                  ) : (
                    <div className="pb-2.5 mb-2 border-b border-slate-100">
                      <p className="text-sm font-bold text-adkart-navy truncate">{user?.name}</p>
                      <p className="text-xs text-adkart-muted truncate">{user?.email}</p>
                    </div>
                  )}

                  <ul className="space-y-1 text-sm">
                    <li>
                      <Link
                        to="/profile"
                        onClick={() => setAccountMenuOpen(false)}
                        className="flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-slate-50"
                      >
                        <User size={15} /> Profile & Addresses
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/orders"
                        onClick={() => setAccountMenuOpen(false)}
                        className="flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-slate-50"
                      >
                        <Package size={15} /> Your Orders
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/wishlist"
                        onClick={() => setAccountMenuOpen(false)}
                        className="flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-slate-50"
                      >
                        <Heart size={15} /> Wishlist ({wishlistCount})
                      </Link>
                    </li>
                    {isAdmin && (
                      <li>
                        <Link
                          to="/admin"
                          onClick={() => setAccountMenuOpen(false)}
                          className="flex items-center gap-2 px-2 py-1.5 rounded-md text-adkart-orange font-semibold hover:bg-orange-50"
                        >
                          <ShieldCheck size={15} /> Admin Dashboard
                        </Link>
                      </li>
                    )}
                    {isAuthenticated && (
                      <li className="pt-1 border-t border-slate-100">
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-red-600 hover:bg-red-50 text-left"
                        >
                          <LogOut size={15} /> Sign Out
                        </button>
                      </li>
                    )}
                  </ul>
                </div>
              )}
            </div>

            <Link
              to="/orders"
              className="hidden md:block px-2.5 py-1.5 rounded-lg hover:bg-adkart-navy-light transition leading-tight"
            >
              <span className="block text-[11px] text-slate-300">Returns</span>
              <span className="block text-xs font-bold text-white">& Orders</span>
            </Link>

            <Link
              to="/wishlist"
              aria-label="Wishlist"
              className="relative flex items-center gap-1 px-2.5 py-2 rounded-lg hover:bg-adkart-navy-light transition"
            >
              <Heart size={20} className="text-white" />
              {wishlistCount > 0 && (
                <span className="absolute -top-0.5 right-0.5 bg-adkart-orange text-white text-[10px] font-bold min-w-[18px] h-[18px] rounded-full flex items-center justify-center px-1">
                  {wishlistCount}
                </span>
              )}
            </Link>

            <Link
              to="/cart"
              aria-label="Shopping Kart"
              className="relative flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg hover:bg-adkart-navy-light transition"
            >
              <div className="relative">
                <ShoppingCart size={22} className="text-white" />
                <span className="absolute -top-2 -right-2 bg-adkart-orange text-white text-[11px] font-extrabold min-w-[20px] h-[20px] rounded-full flex items-center justify-center px-1">
                  {itemCount}
                </span>
              </div>
              <span className="hidden sm:inline text-xs font-bold ml-1">Kart</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Tier 2: Mega Menu + 30 Category Navigation Strip */}
      <nav aria-label="Category navigation" className="bg-adkart-navy-light text-white border-t border-white/10">
        <div className="max-w-[1440px] mx-auto px-3 sm:px-5 flex items-center gap-1 overflow-x-auto no-scrollbar py-1.5 text-xs sm:text-sm">
          {/* Mobile Drawer Button */}
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="md:hidden inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md hover:bg-white/10 font-bold shrink-0"
          >
            <Menu size={16} />
            <span>All</span>
          </button>

          {/* Desktop Mega Menu Trigger */}
          <button
            type="button"
            onClick={() => setMegaMenuOpen((prev) => !prev)}
            onMouseEnter={() => setMegaMenuOpen(true)}
            className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md hover:bg-white/10 font-bold shrink-0"
          >
            <Menu size={16} />
            <span>All Departments</span>
            <ChevronDown size={14} />
          </button>

          <Link
            to="/categories"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md hover:bg-white/10 font-semibold text-adkart-orange shrink-0"
          >
            <Grid size={14} />
            <span>All 30 Categories</span>
          </Link>

          <button
            type="button"
            onClick={() => setLocationModalOpen(true)}
            className="md:hidden inline-flex items-center gap-1 px-2.5 py-1 rounded-md hover:bg-white/10 text-slate-200 shrink-0"
          >
            <MapPin size={14} className="text-adkart-orange" />
            <span>{location.pincode}</span>
          </button>

          <Link
            to="/products?specialOffer=true"
            className="px-2.5 py-1 rounded-md hover:bg-white/10 font-medium text-amber-300 shrink-0"
          >
            Today’s Deals
          </Link>
          <Link
            to="/products?bestSeller=true&sort=bestselling"
            className="px-2.5 py-1 rounded-md hover:bg-white/10 font-medium shrink-0"
          >
            Best Sellers
          </Link>
          <Link
            to="/category/chocolates-sweets"
            className="px-2.5 py-1 rounded-md bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 font-semibold whitespace-nowrap shrink-0 border border-amber-400/30"
          >
            Chocolates & Sweets
          </Link>
          <Link
            to="/collections/cadbury-dairy-milk"
            className="px-2.5 py-1 rounded-md bg-purple-900/70 hover:bg-purple-800 text-amber-200 font-semibold whitespace-nowrap shrink-0 border border-purple-400/30"
          >
            Chocolates › Cadbury › Dairy Milk
          </Link>
          {categories.map((cat) => (
            <Link
              key={cat._id || cat.slug}
              to={`/category/${cat.slug}`}
              className="px-2.5 py-1 rounded-md hover:bg-white/10 text-slate-100 whitespace-nowrap shrink-0"
            >
              {cat.name}
            </Link>
          ))}
        </div>
      </nav>

      <MegaMenu
        open={megaMenuOpen}
        onClose={() => setMegaMenuOpen(false)}
        categories={categories}
      />
      <AllCategoriesDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        categories={categories}
      />
      <LocationModal open={locationModalOpen} onClose={() => setLocationModalOpen(false)} />
    </header>
  );
}
