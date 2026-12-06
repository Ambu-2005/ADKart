import { useEffect, useState } from 'react';
import { adminApi } from '../../api/services.js';
import { useToast } from '../../context/ToastContext.jsx';
import { formatINR } from '../../utils/formatters.js';
import { AdminLayout } from '../../components/admin/AdminLayout.jsx';
import { Loader } from '../../components/common/Loader.jsx';

const ORDER_STATUSES = [
  'Placed',
  'Confirmed',
  'Packed',
  'Shipped',
  'Out for Delivery',
  'Delivered',
  'Cancelled'
];

export function AdminOrdersPage() {
  const { showToast } = useToast();
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const loadOrders = async (status = statusFilter) => {
    setLoading(true);
    try {
      const res = await adminApi.listOrders({ status });
      setOrders(res.orders || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders(statusFilter);
  }, [statusFilter]);

  const handleStatusChange = async (orderId, nextStatus) => {
    try {
      await adminApi.updateOrderStatus(orderId, { orderStatus: nextStatus });
      showToast(`Order moved to ${nextStatus}`);
      loadOrders(statusFilter);
    } catch (err) {
      showToast(err.response?.data?.message || 'Status update failed.', 'error');
    }
  };

  return (
    <AdminLayout
      title="Order Management"
      subtitle="Review customer orders and update fulfillment status"
      actions={
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-300 px-3 py-2 text-xs sm:text-sm font-semibold bg-white"
        >
          <option value="all">All Statuses</option>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      }
    >
      <div className="bg-white rounded-2xl border border-slate-200 p-4">
        {loading ? (
          <Loader label="Loading orders..." />
        ) : orders.length === 0 ? (
          <p className="text-sm text-adkart-muted py-6 text-center">No orders match this filter.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm text-left">
              <thead className="text-xs uppercase text-adkart-muted border-b border-slate-200">
                <tr>
                  <th className="py-2.5 pr-3">Order #</th>
                  <th className="py-2.5 pr-3">Customer</th>
                  <th className="py-2.5 pr-3">Payment</th>
                  <th className="py-2.5 pr-3">Total</th>
                  <th className="py-2.5">Update Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orders.map((order) => (
                  <tr key={order._id}>
                    <td className="py-3 pr-3">
                      <p className="font-bold text-adkart-navy">{order.orderNumber}</p>
                      <p className="text-[11px] text-adkart-muted">
                        {new Date(order.createdAt).toLocaleDateString('en-IN')}
                      </p>
                    </td>
                    <td className="py-3 pr-3">
                      <p className="font-semibold">{order.user?.name || order.shippingAddress?.fullName}</p>
                      <p className="text-xs text-adkart-muted">{order.user?.email}</p>
                    </td>
                    <td className="py-3 pr-3">
                      <span className="font-semibold">{order.paymentMethod}</span>{' '}
                      <span className="text-xs text-adkart-muted">({order.paymentStatus})</span>
                    </td>
                    <td className="py-3 pr-3 font-bold text-adkart-navy">
                      {formatINR(order.totalAmount)}
                    </td>
                    <td className="py-3">
                      <select
                        value={order.orderStatus}
                        disabled={order.orderStatus === 'Cancelled'}
                        onChange={(e) => handleStatusChange(order._id, e.target.value)}
                        className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-semibold bg-white disabled:bg-slate-100"
                      >
                        {ORDER_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
