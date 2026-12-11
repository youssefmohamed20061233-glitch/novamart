import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Banknote, CreditCard, ShieldCheck, ShoppingBag } from 'lucide-react';
import api, { resolveAssetUrl } from '../../services/api';
import { formatCurrency } from '../../utils/format';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import EmptyState from '../../components/common/EmptyState';

export default function CheckoutPage() {
  const { user } = useAuth();
  const { cart, fetchCart } = useCart();
  const toast = useToast();
  const navigate = useNavigate();

  const [shipping, setShipping] = useState({
    shippingName: '',
    shippingPhone: '',
    shippingAddress: '',
    shippingCity: '',
    shippingPostalCode: '',
    shippingCountry: 'United States',
  });

  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [card, setCard] = useState({
    cardHolderName: '',
    cardNumber: '',
    cardExpiry: '',
    cardCvc: '',
  });

  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      setShipping((prev) => ({
        shippingName: prev.shippingName || user.name || '',
        shippingPhone: prev.shippingPhone || user.phone || '',
        shippingAddress: prev.shippingAddress || user.address || '',
        shippingCity: prev.shippingCity || user.city || '',
        shippingPostalCode: prev.shippingPostalCode || user.postalCode || '',
        shippingCountry: prev.shippingCountry || user.country || 'United States',
      }));
      setCard((prev) => ({
        ...prev,
        cardHolderName: prev.cardHolderName || user.name || '',
      }));
    }
  }, [user]);

  if (!cart.items || cart.items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <EmptyState
          icon={ShoppingBag}
          title="No items to checkout"
          description="Add products to your cart before proceeding to checkout."
          action={
            <Link to="/products">
              <Button>Shop Products</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const validate = () => {
    const next = {};
    if (shipping.shippingName.trim().length < 2) next.shippingName = 'Recipient name is required.';
    if (shipping.shippingPhone.trim().length < 6) next.shippingPhone = 'Valid phone number is required.';
    if (shipping.shippingAddress.trim().length < 5) next.shippingAddress = 'Street address is required.';
    if (shipping.shippingCity.trim().length < 2) next.shippingCity = 'City is required.';
    if (shipping.shippingPostalCode.trim().length < 2) next.shippingPostalCode = 'Postal code is required.';
    if (shipping.shippingCountry.trim().length < 2) next.shippingCountry = 'Country is required.';

    if (paymentMethod === 'CARD') {
      const digits = card.cardNumber.replace(/\s+/g, '');
      if (card.cardHolderName.trim().length < 2) {
        next.cardHolderName = 'Cardholder name is required.';
      }
      if (!/^\d{13,19}$/.test(digits)) {
        next.cardNumber = 'Enter a valid 13–19 digit card number.';
      }
      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(card.cardExpiry.trim())) {
        next.cardExpiry = 'Use MM/YY format (e.g. 09/28).';
      }
      if (!/^\d{3,4}$/.test(card.cardCvc.trim())) {
        next.cardCvc = 'Enter a 3 or 4 digit security code.';
      }
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleCardNumberChange = (val) => {
    const digitsOnly = val.replace(/\D/g, '').slice(0, 19);
    const grouped = digitsOnly.replace(/(.{4})/g, '$1 ').trim();
    setCard((prev) => ({ ...prev, cardNumber: grouped }));
  };

  const handleExpiryChange = (val) => {
    const digits = val.replace(/\D/g, '').slice(0, 4);
    const formatted = digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
    setCard((prev) => ({ ...prev, cardExpiry: formatted }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      const payload = {
        ...shipping,
        paymentMethod,
        ...(paymentMethod === 'CARD' ? card : {}),
      };
      const { data } = await api.post('/orders', payload);
      await fetchCart();
      toast.success(data.message || 'Order placed successfully!');
      navigate(`/orders/${data.order.id}`, { replace: true });
    } catch (err) {
      setServerError(err.message || 'Failed to place order.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Checkout</h1>
      <p className="mt-1 text-sm text-slate-500">
        Confirm your shipping details and select a payment method
      </p>

      {serverError && (
        <div
          role="alert"
          className="mt-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
        >
          {serverError}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Left: Shipping & Payment */}
        <div className="lg:col-span-7 space-y-6">
          {/* Shipping Address */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
            <h2 className="text-lg font-bold text-slate-900">1. Shipping Address</h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Full name"
                name="shippingName"
                type="text"
                autoComplete="shipping name"
                required
                value={shipping.shippingName}
                onChange={(e) => setShipping({ ...shipping, shippingName: e.target.value })}
                error={errors.shippingName}
              />
              <Input
                label="Phone number"
                name="shippingPhone"
                type="tel"
                autoComplete="shipping tel"
                required
                value={shipping.shippingPhone}
                onChange={(e) => setShipping({ ...shipping, shippingPhone: e.target.value })}
                error={errors.shippingPhone}
              />
            </div>

            <Input
              as="textarea"
              rows={2}
              label="Street address"
              name="shippingAddress"
              autoComplete="shipping street-address"
              required
              placeholder="House/Apt number, street name"
              value={shipping.shippingAddress}
              onChange={(e) => setShipping({ ...shipping, shippingAddress: e.target.value })}
              error={errors.shippingAddress}
            />

            <div className="grid gap-4 sm:grid-cols-3">
              <Input
                label="City"
                name="shippingCity"
                type="text"
                autoComplete="shipping address-level2"
                required
                value={shipping.shippingCity}
                onChange={(e) => setShipping({ ...shipping, shippingCity: e.target.value })}
                error={errors.shippingCity}
              />
              <Input
                label="Postal code"
                name="shippingPostalCode"
                type="text"
                autoComplete="shipping postal-code"
                required
                value={shipping.shippingPostalCode}
                onChange={(e) => setShipping({ ...shipping, shippingPostalCode: e.target.value })}
                error={errors.shippingPostalCode}
              />
              <Input
                label="Country"
                name="shippingCountry"
                type="text"
                autoComplete="shipping country-name"
                required
                value={shipping.shippingCountry}
                onChange={(e) => setShipping({ ...shipping, shippingCountry: e.target.value })}
                error={errors.shippingCountry}
              />
            </div>
          </section>

          {/* Payment Method */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
            <h2 className="text-lg font-bold text-slate-900">2. Payment Method</h2>

            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setPaymentMethod('COD')}
                className={`flex items-start gap-3 rounded-xl border-2 p-4 text-left transition ${
                  paymentMethod === 'COD'
                    ? 'border-indigo-600 bg-indigo-50/50'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <Banknote
                  className={`mt-0.5 h-5 w-5 shrink-0 ${
                    paymentMethod === 'COD' ? 'text-indigo-600' : 'text-slate-400'
                  }`}
                  aria-hidden="true"
                />
                <div>
                  <p className="text-sm font-bold text-slate-900">Cash on Delivery</p>
                  <p className="text-xs text-slate-500">Pay when your package arrives</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('CARD')}
                className={`flex items-start gap-3 rounded-xl border-2 p-4 text-left transition ${
                  paymentMethod === 'CARD'
                    ? 'border-indigo-600 bg-indigo-50/50'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <CreditCard
                  className={`mt-0.5 h-5 w-5 shrink-0 ${
                    paymentMethod === 'CARD' ? 'text-indigo-600' : 'text-slate-400'
                  }`}
                  aria-hidden="true"
                />
                <div>
                  <p className="text-sm font-bold text-slate-900">Simulated Card Payment</p>
                  <p className="text-xs text-slate-500">Instant demo card verification</p>
                </div>
              </button>
            </div>

            {paymentMethod === 'CARD' && (
              <div className="mt-4 space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-medium text-slate-600">
                  Demo mode: no real charge occurs. Try any 16-digit card number (e.g. 4242 4242 4242
                  4242).
                </p>

                <Input
                  label="Name on card"
                  name="cc-name"
                  type="text"
                  autoComplete="cc-name"
                  required
                  value={card.cardHolderName}
                  onChange={(e) => setCard({ ...card, cardHolderName: e.target.value })}
                  error={errors.cardHolderName}
                />

                <Input
                  label="Card number"
                  name="cc-number"
                  type="text"
                  inputMode="numeric"
                  autoComplete="cc-number"
                  maxLength={24}
                  required
                  placeholder="4242 4242 4242 4242"
                  value={card.cardNumber}
                  onChange={(e) => handleCardNumberChange(e.target.value)}
                  error={errors.cardNumber}
                />

                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="Expiry date"
                    hint="Format: MM/YY"
                    name="cc-exp"
                    type="text"
                    inputMode="numeric"
                    autoComplete="cc-exp"
                    maxLength={5}
                    required
                    placeholder="09/28"
                    value={card.cardExpiry}
                    onChange={(e) => handleExpiryChange(e.target.value)}
                    error={errors.cardExpiry}
                  />
                  <Input
                    label="Security code (CVC)"
                    hint="3 or 4 digits"
                    name="cc-csc"
                    type="text"
                    inputMode="numeric"
                    autoComplete="cc-csc"
                    maxLength={4}
                    required
                    placeholder="123"
                    value={card.cardCvc}
                    onChange={(e) =>
                      setCard({ ...card, cardCvc: e.target.value.replace(/\D/g, '').slice(0, 4) })
                    }
                    error={errors.cardCvc}
                  />
                </div>
              </div>
            )}
          </section>
        </div>

        {/* Right: Order Summary */}
        <div className="lg:col-span-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sticky top-24">
            <h2 className="text-lg font-bold text-slate-900">Order Review</h2>

            <ul className="mt-4 divide-y divide-slate-100 max-h-72 overflow-y-auto">
              {cart.items.map((item) => (
                <li key={item.id} className="flex items-center gap-3 py-3">
                  <div className="h-12 w-14 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                    {item.product.imageUrl && (
                      <img
                        src={resolveAssetUrl(item.product.imageUrl)}
                        alt={item.product.name}
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      {item.product.name}
                    </p>
                    <p className="text-xs text-slate-500">Qty: {item.quantity}</p>
                  </div>
                  <p className="text-sm font-bold text-slate-900">
                    {formatCurrency(item.lineTotal)}
                  </p>
                </li>
              ))}
            </ul>

            <dl className="mt-4 space-y-2.5 border-t border-slate-200 pt-4 text-sm">
              <div className="flex justify-between text-slate-600">
                <dt>Subtotal</dt>
                <dd className="font-semibold text-slate-900">{formatCurrency(cart.subtotal)}</dd>
              </div>
              <div className="flex justify-between text-slate-600">
                <dt>Shipping</dt>
                <dd className="font-semibold text-slate-900">
                  {cart.shippingFee === 0 ? 'Free' : formatCurrency(cart.shippingFee)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-3 text-base font-extrabold text-slate-900">
                <dt>Total</dt>
                <dd>{formatCurrency(cart.total)}</dd>
              </div>
            </dl>

            <Button type="submit" size="lg" loading={submitting} className="mt-6 w-full">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              {paymentMethod === 'CARD' ? 'Pay & Place Order' : 'Place Order (Cash on Delivery)'}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
