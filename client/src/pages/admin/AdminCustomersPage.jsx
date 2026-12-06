import { useEffect, useState } from 'react';
import { adminApi } from '../../api/services.js';
import { useToast } from '../../context/ToastContext.jsx';
import { formatINR } from '../../utils/formatters.js';
import { AdminLayout } from '../../components/admin/AdminLayout.jsx';
import { Loader } from '../../components/common/Loader.jsx';

export function AdminCustomersPage() {
  const { showToast } = useToast();
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadCustomers = async () => {
    setLoading(true);
    try {
      const res = await adminApi.listCustomers();
      setCustomers(res.customers || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCustomers();
  }, []);

  const handleToggleStatus = async (customer) => {
    try {
      await adminApi.toggleCustomerStatus(customer._id, !customer.isActive);
      showToast(`Customer ${!customer.isActive ? 'activated' : 'deactivated'}.`);
      loadCustomers();
    } catch {
      showToast('Failed to update customer status.', 'error');
    }
  };

  return (
    <AdminLayout title="Customer Management" subtitle="Registered ADKart shoppers & account status">
      <div className="bg-white rounded-2xl border border-slate-200 p-4">
        {loading ? (
          <Loader label="Loading customers..." />
        ) : customers.length === 0 ? (
          <p className="text-sm text-adkart-muted py-6 text-center">No customers registered yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm text-left">
              <thead className="text-xs uppercase text-adkart-muted border-b border-slate-200">
                <tr>
                  <th className="py-2.5 pr-3">Customer</th>
                  <th className="py-2.5 pr-3">Phone</th>
                  <th className="py-2.5 pr-3">Orders</th>
                  <th className="py-2.5 pr-3">Total Spend</th>
                  <th className="py-2.5 text-right">Account</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {customers.map((c) => (
                  <tr key={c._id}>
                    <td className="py-3 pr-3">
                      <p className="font-bold text-adkart-navy">{c.name}</p>
                      <p className="text-xs text-adkart-muted">{c.email}</p>
                    </td>
                    <td className="py-3 pr-3">{c.phone || '-'}</td>
                    <td className="py-3 pr-3 font-semibold">{c.orderCount || 0}</td>
                    <td className="py-3 pr-3 font-bold text-adkart-navy">
                      {formatINR(c.totalSpent || 0)}
                    </td>
                    <td className="py-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(c)}
                        className={`px-3 py-1 rounded-full text-xs font-bold ${
                          c.isActive
                            ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                            : 'bg-red-50 text-red-700 hover:bg-red-100'
                        }`}
                      >
                        {c.isActive ? 'Active' : 'Suspended'}
                      </button>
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
