import { useCallback, useEffect, useState } from 'react';
import { Eye, Search } from 'lucide-react';
import api from '../../services/api';
import { formatCurrency, formatDateTime, ORDER_STATUS_META } from '../../utils/format';
import { useToast } from '../../context/ToastContext';
import Spinner from '../../components/common/Spinner';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';

const STATUS_OPTIONS = ['PENDING', 'SHIPPED', 'DELIVERED', 'CANCELLED'];

export default function AdminOrdersPage() {
  const toast = useToast();
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/orders', {
        params: {
          status: statusFilter || undefined,
          search: search.trim() || undefined,
        },
      });
      setOrders(data.orders || []);
    } catch (err) {
      toast.error(err.message || 'Failed to load orders.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search, toast]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleStatusChange = async (orderId, nextStatus) => {
    setUpdatingId(orderId);
    try {
      const { data } = await api.patch(`/admin/orders/${orderId}/status`, { status: nextStatus });
      setOrders((prev) => prev.map((o) => (o.id === orderId ? data.order : o)));
      if (selectedOrder?.id === orderId) {
        setSelectedOrder(data.order);
      }
      toast.success(`Order updated to ${nextStatus}.`);
    } catch (err) {
      toast.error(err.message || 'Could not update order status.');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 id="admin-orders-heading" className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
          Manage Orders
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Review customer orders and update fulfillment statuses
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-60 max-w-sm">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order #, customer, email..."
            aria-label="Search orders"
            className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-10 pr-3.5 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <select
          aria-label="Filter by order status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 focus:border-indigo-500 focus:outline-none"
        >
          <option value="">All Statuses</option>
          {STATUS_OPTIONS.map((st) => (
            <option key={st} value={st}>
              {ORDER_STATUS_META[st].label}
            </option>
          ))}
        </select>
      </div>

      {/* Orders Table */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        {loading ? (
          <div className="py-16">
            <Spinner label="Loading orders..." />
          </div>
        ) : (
          <div tabIndex={0} role="region" aria-labelledby="admin-orders-heading" className="table-wrapper">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-3.5 py-3">Order #</th>
                  <th className="px-3.5 py-3">Customer</th>
                  <th className="px-3.5 py-3">Payment</th>
                  <th className="px-3.5 py-3">Total</th>
                  <th className="px-3.5 py-3">Status</th>
                  <th className="px-3.5 py-3 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orders.map((order) => {
                  const meta = ORDER_STATUS_META[order.status] || {
                    label: order.status,
                    tone: 'slate',
                  };
                  return (
                    <tr key={order.id} className="hover:bg-slate-50/70">
                      <td className="px-3.5 py-3 whitespace-nowrap">
                        <p className="font-bold text-slate-900">{order.orderNumber}</p>
                        <p className="text-xs text-slate-400">{formatDateTime(order.createdAt)}</p>
                      </td>
                      <td className="px-3.5 py-3 max-w-44">
                        <p className="truncate font-medium text-slate-900">
                          {order.user?.name || order.shippingName}
                        </p>
                        <p className="truncate text-xs text-slate-500">{order.user?.email}</p>
                      </td>
                      <td className="px-3.5 py-3 whitespace-nowrap">
                        <span className="text-xs font-medium text-slate-700">
                          {order.paymentMethod}
                        </span>
                        <span className="block text-[11px] text-slate-400">
                          {order.paymentStatus}
                        </span>
                      </td>
                      <td className="px-3.5 py-3 font-bold text-slate-900 whitespace-nowrap">
                        {formatCurrency(order.total)}
                      </td>
                      <td className="px-3.5 py-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Badge tone={meta.tone}>{meta.label}</Badge>
                          <select
                            aria-label={`Change status for ${order.orderNumber}`}
                            value={order.status}
                            disabled={updatingId === order.id || order.status === 'CANCELLED'}
                            onChange={(e) => handleStatusChange(order.id, e.target.value)}
                            className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-700 disabled:opacity-50"
                          >
                            {STATUS_OPTIONS.map((st) => (
                              <option key={st} value={st}>
                                {ORDER_STATUS_META[st].label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </td>
                      <td className="px-3.5 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedOrder(order)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                        >
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          View
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {orders.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-5 py-10 text-center text-slate-400">
                      No orders match your filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Order Detail Modal */}
      <Modal
        open={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        title={selectedOrder ? `Order ${selectedOrder.orderNumber}` : 'Order Details'}
        maxWidthClass="max-w-xl"
      >
        {selectedOrder && (
          <div className="space-y-4 text-sm">
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="font-bold text-slate-900">Shipping Information</p>
              <p className="mt-1 text-slate-600">{selectedOrder.shippingName}</p>
              <p className="text-slate-600">{selectedOrder.shippingPhone}</p>
              <p className="text-slate-600">
                {selectedOrder.shippingAddress}, {selectedOrder.shippingCity},{' '}
                {selectedOrder.shippingPostalCode}, {selectedOrder.shippingCountry}
              </p>
            </div>

            <div>
              <p className="font-bold text-slate-900 mb-2">Line Items</p>
              <ul className="divide-y divide-slate-100 border rounded-xl border-slate-200 px-4">
                {selectedOrder.items?.map((item) => (
                  <li key={item.id} className="flex justify-between py-2.5">
                    <span>
                      {item.productName} <span className="text-slate-400">× {item.quantity}</span>
                    </span>
                    <span className="font-semibold">{formatCurrency(item.price * item.quantity)}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex justify-between border-t border-slate-200 pt-3 font-extrabold text-base text-slate-900">
              <span>Total</span>
              <span>{formatCurrency(selectedOrder.total)}</span>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
