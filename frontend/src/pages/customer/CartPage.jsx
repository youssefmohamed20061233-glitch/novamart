import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight, Lock } from 'lucide-react';
import { resolveAssetUrl } from '../../services/api';
import { formatCurrency } from '../../utils/format';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import Spinner from '../../components/common/Spinner';
import EmptyState from '../../components/common/EmptyState';
import Button from '../../components/common/Button';

export default function CartPage() {
  const { isAuthenticated } = useAuth();
  const { cart, loading, updateItemQuantity, removeItem, clearCart } = useCart();
  const toast = useToast();
  const navigate = useNavigate();
  const [busyItemId, setBusyItemId] = useState(null);
  const [clearing, setClearing] = useState(false);

  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <EmptyState
          icon={Lock}
          title="Sign in to view your shopping cart"
          description="Your cart is persisted to your account so your items stay saved across sessions."
          action={
            <div className="flex gap-3">
              <Link to="/login">
                <Button>Log in</Button>
              </Link>
              <Link to="/register">
                <Button variant="secondary">Create account</Button>
              </Link>
            </div>
          }
        />
      </div>
    );
  }

  if (loading) {
    return (
      <div className="py-24">
        <Spinner size="lg" label="Loading your cart..." />
      </div>
    );
  }

  const handleQtyChange = async (itemId, nextQty) => {
    setBusyItemId(itemId);
    try {
      await updateItemQuantity(itemId, nextQty);
    } catch (err) {
      toast.error(err.message || 'Could not update quantity.');
    } finally {
      setBusyItemId(null);
    }
  };

  const handleRemove = async (itemId, name) => {
    setBusyItemId(itemId);
    try {
      await removeItem(itemId);
      toast.info(`Removed "${name}" from cart.`);
    } catch (err) {
      toast.error(err.message || 'Could not remove item.');
    } finally {
      setBusyItemId(null);
    }
  };

  const handleClear = async () => {
    setClearing(true);
    try {
      await clearCart();
      toast.info('Shopping cart cleared.');
    } catch (err) {
      toast.error(err.message || 'Could not clear cart.');
    } finally {
      setClearing(false);
    }
  };

  if (!cart.items || cart.items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <EmptyState
          icon={ShoppingBag}
          title="Your shopping cart is empty"
          description="Explore our catalog to add electronics, workspace gear, and accessories."
          action={
            <Link to="/products">
              <Button>Browse Products</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const remainingForFreeShipping = Math.max(
    0,
    (cart.freeShippingThreshold || 100) - Number(cart.subtotal || 0)
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Shopping Cart</h1>
          <p className="mt-1 text-sm text-slate-500">
            {cart.itemCount} {cart.itemCount === 1 ? 'item' : 'items'} in your cart
          </p>
        </div>
        <Button variant="ghost" size="sm" loading={clearing} onClick={handleClear}>
          Clear Cart
        </Button>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Cart Items */}
        <div className="lg:col-span-8 space-y-4">
          {cart.items.map((item) => {
            const isBusy = busyItemId === item.id;
            return (
              <div
                key={item.id}
                className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center"
              >
                <Link
                  to={`/products/${item.product.slug}`}
                  className="h-24 w-28 shrink-0 overflow-hidden rounded-xl bg-slate-100"
                >
                  {item.product.imageUrl ? (
                    <img
                      src={resolveAssetUrl(item.product.imageUrl)}
                      alt={item.product.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-xs text-slate-400">
                      No Image
                    </div>
                  )}
                </Link>

                <div className="flex-1 min-w-0">
                  <span className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
                    {item.product.category?.name || 'Product'}
                  </span>
                  <Link
                    to={`/products/${item.product.slug}`}
                    className="mt-0.5 block truncate text-base font-bold text-slate-900 hover:text-indigo-600"
                  >
                    {item.product.name}
                  </Link>
                  <p className="mt-1 text-sm font-medium text-slate-500">
                    {formatCurrency(item.product.price)} each • {item.product.stock} in stock
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <div className="inline-flex items-center rounded-xl border border-slate-300 bg-white">
                    <button
                      type="button"
                      disabled={isBusy}
                      aria-label={`Decrease quantity of ${item.product.name}`}
                      onClick={() => handleQtyChange(item.id, item.quantity - 1)}
                      className="p-2 text-slate-600 hover:bg-slate-50 disabled:opacity-40 rounded-l-xl"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-9 text-center text-sm font-bold text-slate-900">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      disabled={isBusy || item.quantity >= item.product.stock}
                      aria-label={`Increase quantity of ${item.product.name}`}
                      onClick={() => handleQtyChange(item.id, item.quantity + 1)}
                      className="p-2 text-slate-600 hover:bg-slate-50 disabled:opacity-40 rounded-r-xl"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="w-24 text-right">
                    <p className="text-base font-extrabold text-slate-900">
                      {formatCurrency(item.lineTotal)}
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleRemove(item.id, item.product.name)}
                    aria-label={`Remove ${item.product.name}`}
                    className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Summary */}
        <div className="lg:col-span-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sticky top-24">
            <h2 className="text-lg font-bold text-slate-900">Order Summary</h2>

            {remainingForFreeShipping > 0 ? (
              <div className="mt-3 rounded-xl bg-indigo-50 px-3.5 py-2.5 text-xs font-medium text-indigo-800">
                Add <strong>{formatCurrency(remainingForFreeShipping)}</strong> more for free
                shipping!
              </div>
            ) : (
              <div className="mt-3 rounded-xl bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
                You unlocked <strong>FREE shipping</strong>!
              </div>
            )}

            <dl className="mt-5 space-y-3 text-sm">
              <div className="flex justify-between text-slate-600">
                <dt>Subtotal</dt>
                <dd className="font-semibold text-slate-900">{formatCurrency(cart.subtotal)}</dd>
              </div>
              <div className="flex justify-between text-slate-600">
                <dt>Estimated Shipping</dt>
                <dd className="font-semibold text-slate-900">
                  {cart.shippingFee === 0 ? 'Free' : formatCurrency(cart.shippingFee)}
                </dd>
              </div>
              <div className="border-t border-slate-200 pt-3 flex justify-between text-base font-extrabold text-slate-900">
                <dt>Total</dt>
                <dd>{formatCurrency(cart.total)}</dd>
              </div>
            </dl>

            <Button
              size="lg"
              className="mt-6 w-full"
              onClick={() => navigate('/checkout')}
            >
              Proceed to Checkout
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>

            <Link
              to="/products"
              className="mt-3 block text-center text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
