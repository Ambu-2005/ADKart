import { useEffect, useState } from 'react';
import { ChevronRight, Package } from 'lucide-react';
import { Link } from 'react-router-dom';
import { orderApi } from '../api/services.js';
import { formatINR } from '../utils/formatters.js';
import { Loader } from '../components/common/Loader.jsx';

const STATUS_BADGE = {
  Placed: 'bg-blue-50 text-blue-700 border-blue-200',
  Confirmed: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  Packed: 'bg-amber-50 text-amber-700 border-amber-200',
  Shipped: 'bg-purple-50 text-purple-700 border-purple-200',
  'Out for Delivery': 'bg-orange-50 text-adkart-orange border-orange-200',
  Delivered: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Cancelled: 'bg-red-50 text-red-700 border-red-200'
};

export function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    orderApi
      .listMine()
      .then((res) => setOrders(res.orders || []))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader label="Loading your order history..." />;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-5">
      <h1 className="text-2xl font-extrabold text-adkart-navy">Your Orders</h1>

      {orders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3">
          <Package className="mx-auto text-adkart-orange" size={34} />
          <h2 className="text-lg font-bold text-adkart-navy">No orders placed yet</h2>
          <p className="text-sm text-adkart-muted">
            Once you place an order, you can track shipping progress here.
          </p>
          <Link
            to="/products"
            className="inline-block bg-adkart-orange text-white font-semibold px-5 py-2.5 rounded-xl text-sm"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order._id}
              className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm"
            >
              <div className="bg-slate-50 px-5 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex flex-wrap gap-5">
                  <div>
                    <span className="text-adkart-muted block">ORDER PLACED</span>
                    <span className="font-bold text-adkart-navy">
                      {new Date(order.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric'
                      })}
                    </span>
                  </div>
                  <div>
                    <span className="text-adkart-muted block">TOTAL</span>
                    <span className="font-bold text-adkart-navy">{formatINR(order.totalAmount)}</span>
                  </div>
                  <div>
                    <span className="text-adkart-muted block">PAYMENT</span>
                    <span className="font-bold text-adkart-ink">
                      {order.paymentMethod} ({order.paymentStatus})
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="font-bold text-adkart-navy">{order.orderNumber}</span>
                  <span
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                      STATUS_BADGE[order.orderStatus] || 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {order.orderStatus}
                  </span>
                </div>
              </div>

              <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-2">
                  {order.items.slice(0, 3).map((item, idx) => (
                    <div key={idx} className="flex items-center gap-3">
                      <img
                        src={item.imageSnapshot}
                        alt={item.titleSnapshot}
                        className="w-12 h-12 rounded-lg object-cover bg-slate-100"
                      />
                      <div className="text-sm">
                        <p className="font-semibold text-adkart-navy">{item.titleSnapshot}</p>
                        <p className="text-xs text-adkart-muted">
                          Qty: {item.quantity} • {formatINR(item.unitPrice)} each
                        </p>
                      </div>
                    </div>
                  ))}
                  {order.items.length > 3 && (
                    <p className="text-xs text-adkart-muted">
                      + {order.items.length - 3} more item(s)
                    </p>
                  )}
                </div>

                <Link
                  to={`/orders/${order._id}`}
                  className="inline-flex items-center justify-center gap-1.5 bg-adkart-navy hover:bg-adkart-navy-light text-white font-semibold px-4 py-2 rounded-xl text-xs sm:text-sm shrink-0"
                >
                  Track & Details <ChevronRight size={15} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
