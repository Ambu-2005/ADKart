import { useEffect, useState } from 'react';
import { AlertTriangle, IndianRupee, Package, ShoppingBag, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { adminApi } from '../../api/services.js';
import { formatINR } from '../../utils/formatters.js';
import { AdminLayout } from '../../components/admin/AdminLayout.jsx';
import { Loader } from '../../components/common/Loader.jsx';

export function AdminDashboardPage() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi
      .analytics()
      .then((res) => setAnalytics(res.analytics))
      .catch(() => setAnalytics(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <AdminLayout title="Dashboard Analytics" subtitle="Store performance overview">
        <Loader label="Loading analytics..." />
      </AdminLayout>
    );
  }

  const cards = [
    {
      label: 'Total Revenue',
      value: formatINR(analytics?.totalRevenue || 0),
      sub: `Paid: ${formatINR(analytics?.paidRevenue || 0)}`,
      icon: IndianRupee,
      color: 'bg-orange-50 text-adkart-orange'
    },
    {
      label: 'Total Orders',
      value: analytics?.totalOrders ?? 0,
      sub: `Avg Order: ${formatINR(analytics?.averageOrderValue || 0)}`,
      icon: ShoppingBag,
      color: 'bg-blue-50 text-blue-600'
    },
    {
      label: 'Total Products',
      value: analytics?.totalProducts ?? 0,
      sub: `${analytics?.lowStockProducts?.length || 0} low-stock alerts`,
      icon: Package,
      color: 'bg-emerald-50 text-emerald-600'
    },
    {
      label: 'Total Customers',
      value: analytics?.totalCustomers ?? 0,
      sub: 'Registered shoppers',
      icon: Users,
      color: 'bg-purple-50 text-purple-600'
    }
  ];

  return (
    <AdminLayout
      title="Dashboard Analytics"
      subtitle="Real-time metrics for customers, catalog inventory, orders, and revenue"
    >
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {cards.map(({ label, value, sub, icon: Icon, color }) => (
          <div key={label} className="bg-white rounded-2xl border border-slate-200 p-5 flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold text-adkart-muted uppercase">{label}</p>
              <p className="text-2xl font-extrabold text-adkart-navy mt-1">{value}</p>
              <p className="text-xs text-adkart-muted mt-1">{sub}</p>
            </div>
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${color}`}>
              <Icon size={22} />
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Recent Orders */}
        <section className="xl:col-span-7 bg-white rounded-2xl border border-slate-200 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-extrabold text-adkart-navy">Recent Orders</h2>
            <Link to="/admin/orders" className="text-xs font-semibold text-adkart-orange hover:underline">
              Manage all orders →
            </Link>
          </div>
          {!analytics?.recentOrders?.length ? (
            <p className="text-sm text-adkart-muted">No orders recorded yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs sm:text-sm text-left">
                <thead className="text-xs uppercase text-adkart-muted border-b border-slate-200">
                  <tr>
                    <th className="py-2 pr-3">Order #</th>
                    <th className="py-2 pr-3">Customer</th>
                    <th className="py-2 pr-3">Status</th>
                    <th className="py-2 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {analytics.recentOrders.map((o) => (
                    <tr key={o._id}>
                      <td className="py-2.5 pr-3 font-bold text-adkart-navy">{o.orderNumber}</td>
                      <td className="py-2.5 pr-3">{o.user?.name || 'Customer'}</td>
                      <td className="py-2.5 pr-3">
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-adkart-navy">
                          {o.orderStatus}
                        </span>
                      </td>
                      <td className="py-2.5 text-right font-bold">{formatINR(o.totalAmount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Low Stock & Order Status Breakdown */}
        <div className="xl:col-span-5 space-y-6">
          <section className="bg-white rounded-2xl border border-slate-200 p-5">
            <div className="flex items-center gap-2 mb-3">
              <AlertTriangle size={18} className="text-amber-500" />
              <h2 className="text-base font-extrabold text-adkart-navy">Low Stock Alerts (≤ 10)</h2>
            </div>
            {!analytics?.lowStockProducts?.length ? (
              <p className="text-sm text-emerald-700">All active products are well stocked.</p>
            ) : (
              <ul className="divide-y divide-slate-100 text-xs sm:text-sm">
                {analytics.lowStockProducts.map((p) => (
                  <li key={p._id} className="py-2 flex items-center justify-between gap-2">
                    <span className="truncate font-medium text-adkart-ink">{p.title}</span>
                    <span className="shrink-0 font-bold text-red-600">{p.stock} left</span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="bg-white rounded-2xl border border-slate-200 p-5">
            <h2 className="text-base font-extrabold text-adkart-navy mb-3">Order Status Breakdown</h2>
            {!analytics?.statusBreakdown?.length ? (
              <p className="text-sm text-adkart-muted">No order status metrics yet.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {analytics.statusBreakdown.map((s) => (
                  <div
                    key={s._id}
                    className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                  >
                    <span className="font-bold text-adkart-navy">{s._id}:</span> {s.count}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </AdminLayout>
  );
}
