import { BarChart3, Bot, FolderTree, Package, ShoppingBag, Users } from 'lucide-react';
import { NavLink } from 'react-router-dom';

const NAV_ITEMS = [
  { to: '/admin', label: 'Analytics', icon: BarChart3, end: true },
  { to: '/admin/products', label: 'Products & Inventory', icon: Package },
  { to: '/admin/categories', label: 'Categories', icon: FolderTree },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingBag },
  { to: '/admin/customers', label: 'Customers', icon: Users },
  { to: '/admin/ai-analytics', label: 'AI Analytics', icon: Bot }
];

export function AdminLayout({ title, subtitle, actions, children }) {
  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside className="lg:col-span-3 xl:col-span-2 bg-adkart-navy text-white rounded-2xl p-4 space-y-2 lg:sticky lg:top-28">
          <div className="px-2 pb-2 border-b border-white/10">
            <p className="text-[11px] uppercase tracking-wider text-adkart-orange font-bold">
              Admin Portal
            </p>
            <p className="text-sm font-bold text-white">ADKart Console</p>
          </div>
          <nav className="flex lg:flex-col gap-1 overflow-x-auto no-scrollbar">
            {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition ${
                    isActive
                      ? 'bg-adkart-orange text-white'
                      : 'text-slate-200 hover:bg-adkart-navy-light'
                  }`
                }
              >
                <Icon size={16} className="shrink-0" />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
        </aside>

        <div className="lg:col-span-9 xl:col-span-10 space-y-5">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-adkart-navy">{title}</h1>
              {subtitle && <p className="text-xs sm:text-sm text-adkart-muted mt-0.5">{subtitle}</p>}
            </div>
            {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
          </div>

          {children}
        </div>
      </div>
    </div>
  );
}
