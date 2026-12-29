'use client';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Lock, Truck, Tag, Gift } from 'lucide-react';
import {
  applyGiftCard,
  getPaymentMethods,
  getShippingQuotes,
  processCheckoutPayment,
  validateDiscount,
  type PaymentMethod,
  type ShippingRateQuote,
} from '@/lib/api';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { useStore } from '@/context/StoreContext';
import { useToast } from '@/context/ToastContext';
import { formatMoney, safeImageUrl } from '@/lib/currency';

function CheckoutContent() {
  const router = useRouter();
  const params = useSearchParams();
  const { cart, clear } = useCart();
  const { customer } = useAuth();
  const { currency } = useStore();
  const { toast } = useToast();

  const [email, setEmail] = useState(customer?.email || '');
  const [name, setName] = useState(customer?.name || [customer?.firstName, customer?.lastName].filter(Boolean).join(' '));
  const [phone, setPhone] = useState(customer?.phone || '');
  const [addressLine1, setAddressLine1] = useState('');
  const [addressLine2, setAddressLine2] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [country, setCountry] = useState('India');

  const [shippingQuotes, setShippingQuotes] = useState<ShippingRateQuote[]>([]);
  const [selectedQuote, setSelectedQuote] = useState<ShippingRateQuote | null>(null);

  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [selectedPayment, setSelectedPayment] = useState<string>('COD');

  const [couponCode, setCouponCode] = useState(params.get('coupon') || '');
  const [couponDiscount, setCouponDiscount] = useState(0);

  const [giftCardCode, setGiftCardCode] = useState('');
  const [giftCardDiscount, setGiftCardDiscount] = useState(0);

  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    getPaymentMethods().then((methods) => {
      setPaymentMethods(methods);
      if (methods.length > 0) setSelectedPayment(methods[0].code || methods[0].id);
    });
  }, []);

  useEffect(() => {
    if (customer) {
      if (!email) setEmail(customer.email);
      if (!name) setName(customer.name || [customer.firstName, customer.lastName].filter(Boolean).join(' '));
      if (!phone && customer.phone) setPhone(customer.phone);
    }
  }, [customer, email, name, phone]);

  const fetchRates = async () => {
    if (!postalCode.trim()) return;
    const quotes = await getShippingQuotes({
      pincode: postalCode.trim(),
      postalCode: postalCode.trim(),
      subtotal: cart.subtotal,
    });
    setShippingQuotes(quotes);
    if (quotes.length > 0) setSelectedQuote(quotes[0]);
  };

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    try {
      const res = await validateDiscount({
        code: couponCode.trim().toUpperCase(),
        subtotal: cart.subtotal,
        cartToken: cart.cartToken,
      });
      if (res.valid) {
        setCouponDiscount(Number(res.discountAmount ?? res.discount?.discountAmount ?? 0));
        toast('Coupon applied', 'success');
      } else {
        toast(res.message || 'Invalid coupon', 'error');
      }
    } catch {
      toast('Could not validate coupon', 'error');
    }
  };

  const handleApplyGiftCard = async () => {
    if (!giftCardCode.trim()) return;
    try {
      const res = await applyGiftCard({
        code: giftCardCode.trim(),
        cartSubtotal: cart.subtotal,
      });
      if (res.appliedAmount) {
        setGiftCardDiscount(res.appliedAmount);
        toast(`Gift card applied (−${formatMoney(res.appliedAmount, currency)})`, 'success');
      } else {
        toast(res.message || 'Invalid gift card', 'error');
      }
    } catch {
      toast('Could not apply gift card', 'error');
    }
  };

  const shippingCost = selectedQuote?.rate ?? 0;
  const total = Math.max(0, cart.subtotal - couponDiscount - giftCardDiscount + shippingCost);

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.items.length === 0) return;
    setSubmitting(true);
    try {
      const res = await processCheckoutPayment({
        cartToken: cart.cartToken,
        paymentMethod: selectedPayment.toUpperCase(),
        couponCode: couponDiscount > 0 ? couponCode.trim().toUpperCase() : undefined,
        giftCardCode: giftCardDiscount > 0 ? giftCardCode.trim().toUpperCase() : undefined,
        customerName: name.trim(),
        customerEmail: email.trim(),
        customerPhone: phone.trim(),
        shippingAddress: {
          street: [addressLine1.trim(), addressLine2.trim()].filter(Boolean).join(', '),
          city: city.trim(),
          state: state.trim(),
          zip: postalCode.trim(),
          country: country.trim(),
        },
        shippingFee: selectedQuote ? shippingCost : undefined,
        shippingMethod: selectedQuote?.courierName || selectedQuote?.carrier || selectedQuote?.name,
        items: cart.items,
      });
      const orderNum = res.orderNumber || res.order?.orderNumber || 'confirmed';
      await clear();
      router.push(`/checkout/success?order=${encodeURIComponent(orderNum)}`);
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Checkout failed. Please try again.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (cart.items.length === 0) {
    return (
      <div className="container-page py-24 text-center">
        <h1 className="text-2xl font-semibold">Your cart is empty</h1>
        <p className="mt-2 text-sm text-[var(--color-muted)]">Add some items before checking out.</p>
        <Link href="/products" className="btn-primary mt-6">Shop products</Link>
      </div>
    );
  }

  return (
    <div className="container-page py-12">
      <h1 className="text-3xl font-semibold mb-8">Checkout</h1>
      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7 space-y-8">
          {/* Contact */}
          <section className="space-y-4">
            <h2 className="text-base font-semibold">Contact information</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input required type="email" placeholder="Email address" value={email} onChange={(e) => setEmail(e.target.value)} className="input-field" />
              <input required type="tel" placeholder="Phone number" value={phone} onChange={(e) => setPhone(e.target.value)} className="input-field" />
            </div>
          </section>

          {/* Shipping Address */}
          <section className="space-y-4">
            <h2 className="text-base font-semibold">Shipping address</h2>
            <input required type="text" placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)} className="input-field" />
            <input required type="text" placeholder="Address line 1" value={addressLine1} onChange={(e) => setAddressLine1(e.target.value)} className="input-field" />
            <input type="text" placeholder="Apartment, suite, etc. (optional)" value={addressLine2} onChange={(e) => setAddressLine2(e.target.value)} className="input-field" />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <input required type="text" placeholder="City" value={city} onChange={(e) => setCity(e.target.value)} className="input-field" />
              <input required type="text" placeholder="State" value={state} onChange={(e) => setState(e.target.value)} className="input-field" />
              <input
                required
                type="text"
                placeholder="Postal code"
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                onBlur={fetchRates}
                className="input-field"
              />
            </div>
            <div className="flex items-center gap-3">
              <input required type="text" placeholder="Country" value={country} onChange={(e) => setCountry(e.target.value)} className="input-field flex-1" />
              <button type="button" onClick={fetchRates} className="btn-secondary shrink-0 px-4 py-2.5 text-xs">
                <Truck className="h-4 w-4" /> Get shipping rates
              </button>
            </div>
          </section>

          {/* Shipping Methods */}
          {shippingQuotes.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-base font-semibold">Shipping method</h2>
              <div className="space-y-2">
                {shippingQuotes.map((q, idx) => {
                  const active = selectedQuote === q;
                  return (
                    <label
                      key={q.id || idx}
                      className={`flex items-center justify-between rounded-md border p-3.5 cursor-pointer ${
                        active ? 'border-[var(--color-fg)] bg-[var(--color-surface)]/60' : 'border-[var(--color-border)]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="radio"
                          name="shipping_quote"
                          checked={active}
                          onChange={() => setSelectedQuote(q)}
                        />
                        <div>
                          <p className="text-sm font-medium">{q.courierName || q.serviceName || q.name || q.carrier || 'Standard Shipping'}</p>
                          {q.estimatedDays && <p className="text-xs text-[var(--color-muted)]">Est. {q.estimatedDays} days</p>}
                        </div>
                      </div>
                      <span className="text-sm font-semibold">{formatMoney(q.rate, currency)}</span>
                    </label>
                  );
                })}
              </div>
            </section>
          )}

          {/* Payment Methods */}
          <section className="space-y-3">
            <h2 className="text-base font-semibold">Payment method</h2>
            <div className="space-y-2">
              {(paymentMethods.length > 0
                ? paymentMethods
                : [
                    { id: 'COD', code: 'COD', name: 'Cash on Delivery (COD)', description: 'Pay when your order arrives.' },
                    { id: 'RAZORPAY', code: 'RAZORPAY', name: 'Online Payment (Razorpay / UPI / Cards)' },
                  ]
              ).map((m) => {
                const value = m.code || m.id;
                const active = selectedPayment === value;
                return (
                  <label
                    key={value}
                    className={`flex items-start gap-3 rounded-md border p-3.5 cursor-pointer ${
                      active ? 'border-[var(--color-fg)] bg-[var(--color-surface)]/60' : 'border-[var(--color-border)]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment_method"
                      checked={active}
                      onChange={() => setSelectedPayment(value)}
                      className="mt-1"
                    />
                    <div>
                      <p className="text-sm font-medium">{m.name}</p>
                      {m.description && <p className="text-xs text-[var(--color-muted)]">{m.description}</p>}
                    </div>
                  </label>
                );
              })}
            </div>
          </section>
        </div>

        {/* Summary */}
        <aside className="lg:col-span-5">
          <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)]/40 p-6 space-y-5 sticky top-24">
            <h2 className="text-base font-semibold">Order summary</h2>
            <ul className="divide-y divide-[var(--color-border)] max-h-64 overflow-y-auto">
              {cart.items.map((item) => (
                <li key={item.id} className="flex items-center gap-3 py-3">
                  <img
                    src={safeImageUrl(item.image)}
                    alt={item.name || item.title || ''}
                    className="h-14 w-14 rounded object-cover bg-[var(--color-surface)] shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{item.name || item.title}</p>
                    <p className="text-xs text-[var(--color-muted)]">Qty: {item.quantity}</p>
                  </div>
                  <span className="text-sm font-medium shrink-0">
                    {formatMoney(item.lineTotal ?? item.price * item.quantity, currency)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="space-y-2.5 pt-2 border-t border-[var(--color-border)]">
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Coupon code"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  className="input-field bg-[var(--color-bg)]"
                />
                <button type="button" onClick={handleApplyCoupon} className="btn-secondary shrink-0 px-3 text-xs">
                  <Tag className="h-3.5 w-3.5" /> Apply
                </button>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Gift card code"
                  value={giftCardCode}
                  onChange={(e) => setGiftCardCode(e.target.value)}
                  className="input-field bg-[var(--color-bg)]"
                />
                <button type="button" onClick={handleApplyGiftCard} className="btn-secondary shrink-0 px-3 text-xs">
                  <Gift className="h-3.5 w-3.5" /> Apply
                </button>
              </div>
            </div>

            <div className="space-y-2 text-sm border-t border-[var(--color-border)] pt-4">
              <div className="flex justify-between">
                <span className="text-[var(--color-muted)]">Subtotal</span>
                <span>{formatMoney(cart.subtotal, currency)}</span>
              </div>
              {couponDiscount > 0 && (
                <div className="flex justify-between text-[var(--color-success)]">
                  <span>Coupon discount</span>
                  <span>−{formatMoney(couponDiscount, currency)}</span>
                </div>
              )}
              {giftCardDiscount > 0 && (
                <div className="flex justify-between text-[var(--color-success)]">
                  <span>Gift card</span>
                  <span>−{formatMoney(giftCardDiscount, currency)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-[var(--color-muted)]">Shipping</span>
                <span>{shippingCost > 0 ? formatMoney(shippingCost, currency) : 'Free / TBD'}</span>
              </div>
              <div className="flex justify-between text-base font-semibold pt-2 border-t border-[var(--color-border)]">
                <span>Total</span>
                <span>{formatMoney(total, currency)}</span>
              </div>
            </div>

            <button type="submit" disabled={submitting} className="btn-primary w-full py-3.5">
              <Lock className="h-4 w-4" />
              {submitting ? 'Placing order...' : `Place order · ${formatMoney(total, currency)}`}
            </button>
          </div>
        </aside>
      </form>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="container-page py-20 text-center text-sm text-[var(--color-muted)]">Loading checkout...</div>}>
      <CheckoutContent />
    </Suspense>
  );
}
