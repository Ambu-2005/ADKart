import { ArrowRight, Minus, Plus, ShieldCheck, ShoppingBag, Trash2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { formatINR } from '../utils/formatters.js';

export function CartPage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { items, summary, updateQuantity, removeItem } = useCart();

  if (!items.length) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-14">
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-4">
          <div className="w-16 h-16 mx-auto rounded-full bg-orange-50 text-adkart-orange flex items-center justify-center">
            <ShoppingBag size={30} />
          </div>
          <h1 className="text-2xl font-extrabold text-adkart-navy">Your ADKart is empty</h1>
          <p className="text-sm text-adkart-muted max-w-md mx-auto">
            Explore trending deals, electronics, fresh groceries, and everyday essentials.
          </p>
          <Link
            to="/products"
            className="inline-flex items-center gap-2 bg-adkart-orange hover:bg-adkart-orange-hover text-white font-bold px-6 py-3 rounded-xl text-sm transition"
          >
            Continue Shopping <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    );
  }

  const handleCheckout = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: '/checkout' } });
      return;
    }
    navigate('/checkout');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
      <h1 className="text-2xl font-extrabold text-adkart-navy mb-5">
        Shopping Kart ({summary.totalItems} {summary.totalItems === 1 ? 'item' : 'items'})
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-3">
          {items.map((item) => (
            <div
              key={item.product}
              className="bg-white rounded-xl border border-slate-200 p-4 flex flex-col sm:flex-row gap-4 items-start sm:items-center"
            >
              <Link to={`/product/${item.slug}`} className="w-24 h-24 rounded-lg overflow-hidden bg-slate-100 shrink-0">
                <img src={item.image} alt={item.title} className="w-full h-full object-cover" />
              </Link>

              <div className="flex-1 min-w-0 space-y-1">
                <p className="text-[11px] font-bold uppercase text-adkart-muted">{item.brand}</p>
                <Link
                  to={`/product/${item.slug}`}
                  className="text-sm sm:text-base font-bold text-adkart-navy hover:text-adkart-orange line-clamp-2"
                >
                  {item.title}
                </Link>
                <p className={`text-xs font-semibold ${item.inStock ? 'text-emerald-700' : 'text-red-600'}`}>
                  {item.inStock ? 'In Stock' : `Only ${item.stock} available`}
                </p>

                <div className="flex items-center gap-3 pt-2">
                  <div className="inline-flex items-center border border-slate-300 rounded-lg overflow-hidden">
                    <button
                      type="button"
                      aria-label="Decrease quantity"
                      onClick={() => updateQuantity(item.product, item.quantity - 1)}
                      className="px-2.5 py-1.5 hover:bg-slate-100"
                    >
                      <Minus size={14} />
                    </button>
                    <span className="px-3 py-1 text-sm font-bold text-adkart-navy">{item.quantity}</span>
                    <button
                      type="button"
                      aria-label="Increase quantity"
                      disabled={item.quantity >= item.stock}
                      onClick={() => updateQuantity(item.product, item.quantity + 1)}
                      className="px-2.5 py-1.5 hover:bg-slate-100 disabled:opacity-40"
                    >
                      <Plus size={14} />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeItem(item.product)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline"
                  >
                    <Trash2 size={14} /> Remove
                  </button>
                </div>
              </div>

              <div className="text-left sm:text-right shrink-0">
                <p className="text-lg font-extrabold text-adkart-navy">{formatINR(item.lineTotal)}</p>
                {item.discountPercent > 0 && (
                  <p className="text-xs text-adkart-muted">
                    <span className="line-through">{formatINR(item.mrp * item.quantity)}</span>{' '}
                    <span className="text-adkart-orange font-semibold">({item.discountPercent}% off)</span>
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Summary Card */}
        <aside className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-5 space-y-4 sticky top-28">
          <h2 className="text-base font-extrabold text-adkart-navy border-b border-slate-100 pb-3">
            Order Summary
          </h2>

          {summary.amountForFreeShipping > 0 ? (
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs text-amber-900">
              Add <strong>{formatINR(summary.amountForFreeShipping)}</strong> more to unlock{' '}
              <strong>FREE Delivery</strong>.
            </div>
          ) : (
            <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3 text-xs text-emerald-800 font-medium">
              Your order qualifies for <strong>FREE Delivery</strong>!
            </div>
          )}

          <dl className="space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-adkart-muted">Total M.R.P.</dt>
              <dd className="font-medium">{formatINR(summary.mrpTotal)}</dd>
            </div>
            <div className="flex justify-between text-emerald-700">
              <dt>ADKart Discount</dt>
              <dd className="font-semibold">-{formatINR(summary.discountTotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-adkart-muted">Delivery Fee</dt>
              <dd className="font-medium">
                {summary.shippingFee === 0 ? (
                  <span className="text-emerald-700 font-semibold">FREE</span>
                ) : (
                  formatINR(summary.shippingFee)
                )}
              </dd>
            </div>
            <div className="flex justify-between pt-3 border-t border-slate-200 text-base font-extrabold text-adkart-navy">
              <dt>Total Payable</dt>
              <dd>{formatINR(summary.totalAmount)}</dd>
            </div>
          </dl>

          <button
            type="button"
            onClick={handleCheckout}
            className="w-full bg-adkart-orange hover:bg-adkart-orange-hover text-white font-bold py-3 rounded-xl text-sm transition flex items-center justify-center gap-2"
          >
            {isAuthenticated ? 'Proceed to Checkout' : 'Sign In & Checkout'} <ArrowRight size={16} />
          </button>

          <p className="text-[11px] text-adkart-muted flex items-center justify-center gap-1.5">
            <ShieldCheck size={14} className="text-emerald-600" />
            Server-verified prices & stock protection
          </p>
        </aside>
      </div>
    </div>
  );
}
