import { useEffect, useState } from 'react';
import { CheckCircle2, Clock, XCircle } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { orderApi } from '../api/services.js';
import { useToast } from '../context/ToastContext.jsx';
import { formatINR } from '../utils/formatters.js';
import { ConfirmModal } from '../components/common/ConfirmModal.jsx';
import { Loader } from '../components/common/Loader.jsx';

const TRACKING_STEPS = ['Placed', 'Confirmed', 'Packed', 'Shipped', 'Out for Delivery', 'Delivered'];

export function OrderDetailPage() {
  const { id } = useParams();
  const { showToast } = useToast();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelModal, setCancelModal] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const loadOrder = () => {
    setLoading(true);
    orderApi
      .getById(id)
      .then((res) => setOrder(res.order))
      .catch(() => setOrder(null))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadOrder();
  }, [id]);

  const handleCancelOrder = async () => {
    setCancelling(true);
    try {
      const res = await orderApi.cancel(order._id, 'Customer requested cancellation.');
      setOrder(res.order);
      setCancelModal(false);
      showToast('Order cancelled.', 'info');
    } catch (err) {
      showToast(err.response?.data?.message || 'Unable to cancel order.', 'error');
    } finally {
      setCancelling(false);
    }
  };

  if (loading) return <Loader label="Loading order tracking..." />;

  if (!order) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-14 text-center">
        <h1 className="text-xl font-bold text-adkart-navy">Order Not Found</h1>
        <Link to="/orders" className="text-adkart-orange font-semibold text-sm mt-2 inline-block">
          Back to Orders
        </Link>
      </div>
    );
  }

  const isCancelled = order.orderStatus === 'Cancelled';
  const currentStepIdx = TRACKING_STEPS.indexOf(order.orderStatus);
  const canCancel = ['Placed', 'Confirmed'].includes(order.orderStatus);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link to="/orders" className="text-xs font-semibold text-adkart-orange hover:underline">
            ← Back to Your Orders
          </Link>
          <h1 className="text-2xl font-extrabold text-adkart-navy mt-1">
            Order {order.orderNumber}
          </h1>
          <p className="text-xs text-adkart-muted">
            Placed on {new Date(order.createdAt).toLocaleString('en-IN')}
          </p>
        </div>

        {canCancel && (
          <button
            type="button"
            onClick={() => setCancelModal(true)}
            className="px-4 py-2 rounded-xl border border-red-300 text-red-600 hover:bg-red-50 text-xs font-bold"
          >
            Cancel Order
          </button>
        )}
      </div>

      {/* Visual Tracking Progress */}
      <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6">
        <h2 className="text-base font-extrabold text-adkart-navy mb-5">Shipment Tracking</h2>

        {isCancelled ? (
          <div className="flex items-center gap-3 bg-red-50 border border-red-200 rounded-xl p-4 text-red-800">
            <XCircle size={22} className="shrink-0" />
            <div className="text-sm">
              <p className="font-bold">This order has been cancelled</p>
              <p className="text-xs mt-0.5">
                {order.statusHistory?.[order.statusHistory.length - 1]?.note || 'Cancelled'}
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-6 gap-3">
            {TRACKING_STEPS.map((step, idx) => {
              const reached = idx <= currentStepIdx;
              return (
                <div
                  key={step}
                  className={`rounded-xl border p-3 text-center transition ${
                    reached
                      ? 'border-emerald-300 bg-emerald-50/70 text-emerald-800'
                      : 'border-slate-200 bg-slate-50 text-slate-400'
                  }`}
                >
                  <div className="flex justify-center mb-1.5">
                    {reached ? <CheckCircle2 size={20} /> : <Clock size={20} />}
                  </div>
                  <p className="text-xs font-bold">{step}</p>
                </div>
              );
            })}
          </div>
        )}

        {order.statusHistory?.length > 0 && (
          <div className="mt-6 pt-4 border-t border-slate-100 space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-adkart-muted">
              Activity Log
            </h3>
            <ul className="space-y-1.5 text-xs">
              {[...order.statusHistory].reverse().map((h, i) => (
                <li key={i} className="flex flex-wrap justify-between gap-2 text-adkart-ink">
                  <span>
                    <strong>{h.status}</strong> — {h.note}
                  </span>
                  <span className="text-adkart-muted">
                    {new Date(h.updatedAt).toLocaleString('en-IN')}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* Address & Totals */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="bg-white rounded-2xl border border-slate-200 p-5 text-sm space-y-1">
          <h2 className="font-extrabold text-adkart-navy mb-2">Delivery Address</h2>
          <p className="font-bold">{order.shippingAddress?.fullName}</p>
          <p className="text-adkart-ink">
            {order.shippingAddress?.addressLine1}
            {order.shippingAddress?.addressLine2 ? `, ${order.shippingAddress.addressLine2}` : ''}
          </p>
          <p className="text-adkart-ink">
            {order.shippingAddress?.city}, {order.shippingAddress?.state} -{' '}
            {order.shippingAddress?.pincode}
          </p>
          <p className="text-adkart-muted pt-1">Phone: {order.shippingAddress?.phone}</p>
        </section>

        <section className="bg-white rounded-2xl border border-slate-200 p-5 text-sm space-y-2">
          <h2 className="font-extrabold text-adkart-navy mb-2">Payment & Summary</h2>
          <div className="flex justify-between">
            <span className="text-adkart-muted">Method</span>
            <span className="font-semibold">
              {order.paymentMethod} ({order.paymentStatus})
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-adkart-muted">Subtotal</span>
            <span>{formatINR(order.subtotal)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-adkart-muted">Shipping</span>
            <span>{order.shippingFee === 0 ? 'FREE' : formatINR(order.shippingFee)}</span>
          </div>
          <div className="flex justify-between pt-2 border-t border-slate-100 text-base font-extrabold text-adkart-navy">
            <span>Total</span>
            <span>{formatINR(order.totalAmount)}</span>
          </div>
        </section>
      </div>

      {/* Items */}
      <section className="bg-white rounded-2xl border border-slate-200 p-5">
        <h2 className="font-extrabold text-adkart-navy mb-4">Items Ordered</h2>
        <div className="divide-y divide-slate-100">
          {order.items.map((item, idx) => (
            <div key={idx} className="py-3 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <img
                  src={item.imageSnapshot}
                  alt={item.titleSnapshot}
                  className="w-14 h-14 rounded-lg object-cover bg-slate-100"
                />
                <div>
                  <p className="text-sm font-bold text-adkart-navy">{item.titleSnapshot}</p>
                  <p className="text-xs text-adkart-muted">
                    Qty: {item.quantity} × {formatINR(item.unitPrice)}
                  </p>
                </div>
              </div>
              <span className="text-sm font-extrabold text-adkart-navy">
                {formatINR(item.lineTotal)}
              </span>
            </div>
          ))}
        </div>
      </section>

      <ConfirmModal
        open={cancelModal}
        title="Cancel Order"
        message={`Are you sure you want to cancel order ${order.orderNumber}? Stock will be released immediately.`}
        confirmLabel="Yes, Cancel Order"
        loading={cancelling}
        onConfirm={handleCancelOrder}
        onCancel={() => setCancelModal(false)}
      />
    </div>
  );
}
