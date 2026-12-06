import { ArrowUp, ShieldCheck, Truck, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Logo } from '../common/Logo.jsx';

export function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="mt-12 bg-adkart-navy text-slate-200">
      <button
        type="button"
        onClick={scrollToTop}
        className="w-full bg-adkart-navy-light hover:bg-[#233f77] text-white py-3 text-sm font-semibold flex items-center justify-center gap-2 transition"
      >
        <ArrowUp size={15} /> Back to top
      </button>

      {/* Value Pillars */}
      <div className="border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 sm:grid-cols-3 gap-4 text-center sm:text-left">
          <div className="flex items-center justify-center sm:justify-start gap-3">
            <Truck className="text-adkart-orange shrink-0" size={24} />
            <div>
              <p className="font-semibold text-white text-sm">Fast Nationwide Delivery</p>
              <p className="text-xs text-slate-300">Free shipping on orders ₹499 and above</p>
            </div>
          </div>
          <div className="flex items-center justify-center sm:justify-start gap-3">
            <ShieldCheck className="text-adkart-orange shrink-0" size={24} />
            <div>
              <p className="font-semibold text-white text-sm">100% Verified Checkout</p>
              <p className="text-xs text-slate-300">Cash on Delivery & Razorpay secure sandbox</p>
            </div>
          </div>
          <div className="flex items-center justify-center sm:justify-start gap-3">
            <RefreshCw className="text-adkart-orange shrink-0" size={24} />
            <div>
              <p className="font-semibold text-white text-sm">Easy Order Tracking</p>
              <p className="text-xs text-slate-300">Real-time status updates from Kart to Doorstep</p>
            </div>
          </div>
        </div>
      </div>

      {/* Multi-column Sitemap */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-2 md:grid-cols-4 gap-8 text-sm">
        <div>
          <h4 className="font-bold text-white mb-3">Shop Departments</h4>
          <ul className="space-y-2 text-slate-300">
            <li><Link to="/products?category=electronics" className="hover:text-adkart-orange">Electronics</Link></li>
            <li><Link to="/products?category=fashion" className="hover:text-adkart-orange">Fashion</Link></li>
            <li><Link to="/products?category=home-and-kitchen" className="hover:text-adkart-orange">Home & Kitchen</Link></li>
            <li><Link to="/products?category=grocery" className="hover:text-adkart-orange">Grocery</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-bold text-white mb-3">More Categories</h4>
          <ul className="space-y-2 text-slate-300">
            <li><Link to="/products?category=beauty" className="hover:text-adkart-orange">Beauty</Link></li>
            <li><Link to="/products?category=books" className="hover:text-adkart-orange">Books</Link></li>
            <li><Link to="/products?category=sports" className="hover:text-adkart-orange">Sports</Link></li>
            <li><Link to="/products?category=toys" className="hover:text-adkart-orange">Toys & Games</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-bold text-white mb-3">Your Account</h4>
          <ul className="space-y-2 text-slate-300">
            <li><Link to="/profile" className="hover:text-adkart-orange">Profile & Addresses</Link></li>
            <li><Link to="/orders" className="hover:text-adkart-orange">Track Your Orders</Link></li>
            <li><Link to="/wishlist" className="hover:text-adkart-orange">Saved Wishlist</Link></li>
            <li><Link to="/cart" className="hover:text-adkart-orange">Shopping Kart</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-bold text-white mb-3">Discover ADKart</h4>
          <ul className="space-y-2 text-slate-300">
            <li><Link to="/products?specialOffer=true" className="hover:text-adkart-orange">Today’s Special Offers</Link></li>
            <li><Link to="/products?sort=bestselling" className="hover:text-adkart-orange">Best Sellers</Link></li>
            <li><Link to="/products?trending=true" className="hover:text-adkart-orange">Trending Now</Link></li>
            <li><Link to="/login" className="hover:text-adkart-orange">Customer Sign In</Link></li>
          </ul>
        </div>
      </div>

      {/* Bottom Brand & Copyright */}
      <div className="bg-[#0A1529] py-6 px-4 sm:px-6 border-t border-white/10">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <Logo variant="footer" showTagline />
          <p className="text-xs text-slate-400 text-center sm:text-right">
            © {new Date().getFullYear()} ADKart Marketplace. Built with MERN Stack. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
