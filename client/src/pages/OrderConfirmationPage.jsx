import { useEffect, useState } from 'react';
import { CheckCircle2, Package, Truck } from 'lucide-react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { orderApi } from '../api/services.js';
import { formatINR } from '../utils/formatters.js';
import { Loader } from '../components/common/Loader.jsx';

export function OrderConfirmationPage() {
  const { id } = useParams();
  const location = useLocation();
  const [order, setOrder] = useState(location.state?.order || null);
  const [loading, setLoading] = useState(!location.state?.order);

  useEffect(() => {
    if (order) return;
    orderApi
      .getById(id)
      .then((res) => setOrder(res.order))
      .catch(() => setOrder(null))
      .finally(() => setLoading(false));
  }, [id, order]);

  if (loading) return <Loader label="Loading order confirmation..." />;

  if (!order) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-14 text-center">
        <h1 className="text-xl font-bold text-adkart-navy">Order details unavailable</h1>
        <Link to="/orders" className="text-adkart-orange font-semibold text-sm mt-3 inline-block">
          Go to Your Orders
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
            <CheckCircle2 size={28} />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-adkart-navy">Order Confirmed!</h1>
            <p className="text-sm text-adkart-muted mt-1">
              Thank you for shopping with ADKart. Your order number is{' '}
              <strong className="text-adkart-navy">{order.orderNumber}</strong>.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 rounded-xl p-4 text-xs sm:text-sm">
          <div>
            <p className="font-bold text-adkart-navy mb-1">Shipping To</p>
            <p className="font-semibold">{order.shippingAddress?.fullName}</p>
            <p className="text-adkart-muted">
              {order.shippingAddress?.addressLine1}, {order.shippingAddress?.city},{' '}
              {order.shippingAddress?.state} - {order.shippingAddress?.pincode}
            </p>
          </div>
          <div>
            <p className="font-bold text-adkart-navy mb-1">Payment Summary</p>
            <p>
              Method: <strong>{order.paymentMethod}</strong> ({order.paymentStatus})
            </p>
            <p className="text-base font-extrabold text-adkart-navy mt-1">
              Total: {formatINR(order.totalAmount)}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            to={`/orders/${order._id}`}
            className="inline-flex items-center gap-2 bg-adkart-navy hover:bg-adkart-navy-light text-white font-semibold px-5 py-2.5 rounded-xl text-sm"
          >
            <Truck size={16} /> Track Order
          </Link>
          <Link
            to="/products"
            className="inline-flex items-center gap-2 bg-adkart-orange hover:bg-adkart-orange-hover text-white font-semibold px-5 py-2.5 rounded-xl text-sm"
          >
            <Package size={16} /> Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
