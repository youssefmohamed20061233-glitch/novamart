import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Check, Clock, Truck, Home, XCircle } from 'lucide-react';
import api, { resolveAssetUrl } from '../../services/api';
import { formatCurrency, formatDateTime, ORDER_STATUS_META } from '../../utils/format';
import { useToast } from '../../context/ToastContext';
import Spinner from '../../components/common/Spinner';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';

const STEPS = [
  { key: 'PENDING', label: 'Order Placed', icon: Clock },
  { key: 'SHIPPED', label: 'Shipped', icon: Truck },
  { key: 'DELIVERED', label: 'Delivered', icon: Home },
];

export default function OrderDetailPage() {
  const { id } = useParams();
  const toast = useToast();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelling, setCancelling] = useState(false);

  const loadOrder = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get(`/orders/${id}`);
      setOrder(data.order);
    } catch (err) {
      setError(err.message || 'Order could not be loaded.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadOrder();
  }, [loadOrder]);

  const handleCancelOrder = async () => {
    setCancelling(true);
    try {
      const { data } = await api.patch(`/orders/${order.id}/cancel`);
      setOrder(data.order);
      toast.info('Order cancelled and stock restored.');
    } catch (err) {
      toast.error(err.message || 'Could not cancel order.');
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <div className="py-24">
        <Spinner size="lg" label="Loading order details..." />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <p className="text-base font-semibold text-rose-600">{error || 'Order not found'}</p>
        <Link to="/orders" className="mt-4 inline-block text-sm font-semibold text-indigo-600">
          ← Back to My Orders
        </Link>
      </div>
    );
  }

  const statusMeta = ORDER_STATUS_META[order.status] || { label: order.status, tone: 'slate' };
  const currentStepIdx = STEPS.findIndex((s) => s.key === order.status);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        to="/orders"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to My Orders
      </Link>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">{order.orderNumber}</h1>
          <p className="mt-1 text-sm text-slate-500">Placed on {formatDateTime(order.createdAt)}</p>
        </div>
        <div className="flex items-center gap-3">
          <Badge tone={statusMeta.tone} className="px-3 py-1 text-sm">
            {statusMeta.label}
          </Badge>
          {order.status === 'PENDING' && (
            <Button variant="danger" size="sm" loading={cancelling} onClick={handleCancelOrder}>
              Cancel Order
            </Button>
          )}
        </div>
      </div>

      {/* Status Tracking Timeline */}
      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700">Order Tracking</h2>
        {order.status === 'CANCELLED' ? (
          <div className="mt-4 flex items-center gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-rose-800">
            <XCircle className="h-6 w-6 shrink-0" aria-hidden="true" />
            <div>
              <p className="text-sm font-bold">This order has been cancelled</p>
              <p className="text-xs text-rose-700">Inventory from this order was returned to stock.</p>
            </div>
          </div>
        ) : (
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {STEPS.map((step, idx) => {
              const Icon = step.icon;
              const completed = currentStepIdx >= idx;
              return (
                <div
                  key={step.key}
                  className={`flex items-center gap-3 rounded-xl border p-4 ${
                    completed
                      ? 'border-emerald-200 bg-emerald-50/60 text-emerald-900'
                      : 'border-slate-200 bg-slate-50 text-slate-400'
                  }`}
                >
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                      completed ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-500'
                    }`}
                  >
                    {completed ? <Check className="h-4 w-4" /> : <Icon className="h-4 w-4" />}
                  </div>
                  <div>
                    <p className="text-sm font-bold">{step.label}</p>
                    <p className="text-xs opacity-80">
                      {completed ? 'Completed' : 'Awaiting update'}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Details Grid */}
      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        {/* Items */}
        <div className="lg:col-span-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="text-lg font-bold text-slate-900">Items Ordered</h2>
          <ul className="mt-4 divide-y divide-slate-100">
            {order.items.map((item) => (
              <li key={item.id} className="flex items-center gap-4 py-3.5">
                <div className="h-16 w-20 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                  {item.productImage ? (
                    <img
                      src={resolveAssetUrl(item.productImage)}
                      alt={item.productName}
                      className="h-full w-full object-cover"
                    />
                  ) : null}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="truncate text-sm font-bold text-slate-900">{item.productName}</p>
                  <p className="text-xs text-slate-500">
                    {formatCurrency(item.price)} × {item.quantity}
                  </p>
                </div>
                <p className="text-sm font-extrabold text-slate-900">
                  {formatCurrency(item.price * item.quantity)}
                </p>
              </li>
            ))}
          </ul>
        </div>

        {/* Shipping + Summary */}
        <div className="lg:col-span-4 space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700">
              Shipping & Payment
            </h2>
            <div className="mt-3 text-sm text-slate-600 space-y-1">
              <p className="font-bold text-slate-900">{order.shippingName}</p>
              <p>{order.shippingPhone}</p>
              <p>{order.shippingAddress}</p>
              <p>
                {order.shippingCity}, {order.shippingPostalCode}
              </p>
              <p>{order.shippingCountry}</p>
            </div>
            <div className="mt-4 border-t border-slate-100 pt-3 text-sm">
              <p className="text-slate-500">
                Payment:{' '}
                <span className="font-semibold text-slate-900">
                  {order.paymentMethod === 'CARD'
                    ? `Card ending in ${order.cardLast4 || '****'}`
                    : 'Cash on Delivery'}
                </span>
              </p>
              <p className="text-slate-500 mt-1">
                Payment Status:{' '}
                <span className="font-semibold text-slate-900">{order.paymentStatus}</span>
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700">Totals</h2>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between text-slate-600">
                <dt>Subtotal</dt>
                <dd className="font-semibold text-slate-900">{formatCurrency(order.subtotal)}</dd>
              </div>
              <div className="flex justify-between text-slate-600">
                <dt>Shipping</dt>
                <dd className="font-semibold text-slate-900">
                  {order.shippingFee === 0 ? 'Free' : formatCurrency(order.shippingFee)}
                </dd>
              </div>
              <div className="border-t border-slate-200 pt-2 flex justify-between text-base font-extrabold text-slate-900">
                <dt>Total</dt>
                <dd>{formatCurrency(order.total)}</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}
