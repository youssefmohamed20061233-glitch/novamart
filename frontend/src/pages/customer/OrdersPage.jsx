import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, ArrowRight } from 'lucide-react';
import api from '../../services/api';
import { formatCurrency, formatDateTime, ORDER_STATUS_META } from '../../utils/format';
import Spinner from '../../components/common/Spinner';
import Badge from '../../components/common/Badge';
import EmptyState from '../../components/common/EmptyState';
import Button from '../../components/common/Button';

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api
      .get('/orders/my')
      .then((res) => {
        if (active) setOrders(res.data.orders || []);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Failed to load orders.');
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
        <Spinner size="lg" label="Loading order history..." />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">My Orders</h1>
      <p className="mt-1 text-sm text-slate-500">Track active shipments and review past purchases</p>

      {error && (
        <div className="mt-6 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error}
        </div>
      )}

      {!error && orders.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            icon={Package}
            title="You haven't placed any orders yet"
            description="When you complete a checkout, your order and tracking timeline will appear here."
            action={
              <Link to="/products">
                <Button>Start Shopping</Button>
              </Link>
            }
          />
        </div>
      ) : (
        <div className="mt-8 space-y-4">
          {orders.map((order) => {
            const statusMeta = ORDER_STATUS_META[order.status] || {
              label: order.status,
              tone: 'slate',
            };

            return (
              <div
                key={order.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-indigo-200"
              >
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
                  <div>
                    <p className="text-sm font-extrabold text-slate-900">{order.orderNumber}</p>
                    <p className="text-xs text-slate-500">Placed {formatDateTime(order.createdAt)}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge tone={statusMeta.tone}>{statusMeta.label}</Badge>
                    <Badge tone={order.paymentStatus === 'PAID' ? 'emerald' : 'slate'}>
                      {order.paymentMethod === 'CARD' ? `Card ••${order.cardLast4 || '****'}` : 'Cash on Delivery'} (
                      {order.paymentStatus})
                    </Badge>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                  <div className="text-sm text-slate-600">
                    <span className="font-semibold text-slate-900">{order.items.length}</span>{' '}
                    {order.items.length === 1 ? 'item' : 'items'} • Total:{' '}
                    <span className="font-extrabold text-slate-900">
                      {formatCurrency(order.total)}
                    </span>
                  </div>

                  <Link
                    to={`/orders/${order.id}`}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 px-4 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-100"
                  >
                    View & Track Order
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
