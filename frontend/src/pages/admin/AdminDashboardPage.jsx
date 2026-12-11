import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { DollarSign, ClipboardList, Users, Package, AlertTriangle } from 'lucide-react';
import api from '../../services/api';
import { formatCurrency, formatDate, ORDER_STATUS_META } from '../../utils/format';
import Spinner from '../../components/common/Spinner';
import Badge from '../../components/common/Badge';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api
      .get('/admin/stats')
      .then((res) => {
        if (active) setStats(res.data.stats);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Failed to load dashboard stats.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="py-24">
        <Spinner size="lg" label="Loading dashboard metrics..." />
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">
        {error || 'Unable to load dashboard.'}
      </div>
    );
  }

  const kpis = [
    {
      label: 'Total Sales',
      value: formatCurrency(stats.totalSales),
      sub: 'Non-cancelled orders',
      icon: DollarSign,
      color: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Total Orders',
      value: stats.totalOrders,
      sub: `${stats.statusBreakdown?.PENDING || 0} pending`,
      icon: ClipboardList,
      color: 'bg-indigo-50 text-indigo-600',
    },
    {
      label: 'Registered Users',
      value: stats.totalUsers,
      sub: 'Customers & admins',
      icon: Users,
      color: 'bg-sky-50 text-sky-600',
    },
    {
      label: 'Active Products',
      value: stats.totalProducts,
      sub: `${stats.totalCategories} categories`,
      icon: Package,
      color: 'bg-amber-50 text-amber-600',
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          Admin Dashboard
        </h1>
        <p className="mt-1 text-sm text-slate-500">Store overview, recent orders, and inventory alerts</p>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {kpi.label}
                </span>
                <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${kpi.color}`}>
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-3 text-2xl font-extrabold text-slate-900">{kpi.value}</p>
              <p className="mt-1 text-xs text-slate-500">{kpi.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Order Status Breakdown */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700">
          Orders by Status
        </h2>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {Object.entries(stats.statusBreakdown || {}).map(([status, count]) => {
            const meta = ORDER_STATUS_META[status] || { label: status, tone: 'slate' };
            return (
              <div
                key={status}
                className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-4 py-3"
              >
                <Badge tone={meta.tone}>{meta.label}</Badge>
                <span className="text-lg font-extrabold text-slate-900">{count}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Recent Orders */}
        <div className="lg:col-span-8 rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
            <h2 id="recent-orders-heading" className="text-base font-bold text-slate-900">
              Recent Orders
            </h2>
            <Link to="/admin/orders" className="text-xs font-semibold text-indigo-600 hover:underline">
              Manage all →
            </Link>
          </div>
          <div tabIndex={0} role="region" aria-labelledby="recent-orders-heading" className="table-wrapper">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3">Order</th>
                  <th className="px-5 py-3">Customer</th>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {stats.recentOrders?.map((order) => {
                  const meta = ORDER_STATUS_META[order.status] || { label: order.status, tone: 'slate' };
                  return (
                    <tr key={order.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5 font-semibold text-slate-900 whitespace-nowrap">
                        {order.orderNumber}
                      </td>
                      <td className="px-5 py-3.5 text-slate-600">
                        {order.user?.name || order.shippingName}
                      </td>
                      <td className="px-5 py-3.5 text-slate-500 whitespace-nowrap">
                        {formatDate(order.createdAt)}
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge tone={meta.tone}>{meta.label}</Badge>
                      </td>
                      <td className="px-5 py-3.5 text-right font-bold text-slate-900 whitespace-nowrap">
                        {formatCurrency(order.total)}
                      </td>
                    </tr>
                  );
                })}
                {(!stats.recentOrders || stats.recentOrders.length === 0) && (
                  <tr>
                    <td colSpan={5} className="px-5 py-8 text-center text-slate-400">
                      No orders yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Low Stock Alerts */}
        <div className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <AlertTriangle className="h-4 w-4 text-amber-500" aria-hidden="true" />
              Low Stock Alerts
            </h2>
            <Link to="/admin/products" className="text-xs font-semibold text-indigo-600 hover:underline">
              Products →
            </Link>
          </div>
          <ul className="mt-4 space-y-3">
            {stats.lowStockProducts?.length > 0 ? (
              stats.lowStockProducts.map((p) => (
                <li
                  key={p.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-amber-100 bg-amber-50/50 px-3.5 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">{p.name}</p>
                    <p className="text-xs text-slate-500">{p.category?.name}</p>
                  </div>
                  <Badge tone={p.stock === 0 ? 'rose' : 'amber'}>{p.stock} left</Badge>
                </li>
              ))
            ) : (
              <li className="rounded-xl bg-slate-50 p-4 text-center text-xs text-slate-500">
                All products are well stocked.
              </li>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}
