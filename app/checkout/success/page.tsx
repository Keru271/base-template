'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { CheckCircle2 } from 'lucide-react';
import { getOrderConfirmation, type CustomerOrder } from '@/lib/api';
import { useStore } from '@/context/StoreContext';
import { formatMoney } from '@/lib/currency';

function CheckoutSuccessContent() {
  const params = useSearchParams();
  const orderNumber = params.get('order') || '';
  const { currency } = useStore();
  const [order, setOrder] = useState<CustomerOrder | null>(null);

  useEffect(() => {
    if (orderNumber && orderNumber !== 'confirmed') {
      getOrderConfirmation(orderNumber).then(setOrder);
    }
  }, [orderNumber]);

  return (
    <div className="container-page py-20 max-w-xl text-center">
      <CheckCircle2 className="h-14 w-14 mx-auto text-[var(--color-success)] mb-4" />
      <h1 className="text-3xl font-semibold">Thank you for your order!</h1>
      {orderNumber && (
        <p className="mt-2 text-sm text-[var(--color-muted)]">
          Order number: <strong className="text-[var(--color-fg)]">{orderNumber}</strong>
        </p>
      )}
      {order && (
        <div className="mt-8 rounded-lg border border-[var(--color-border)] p-5 text-left text-sm space-y-2">
          <div className="flex justify-between">
            <span className="text-[var(--color-muted)]">Status</span>
            <span className="font-medium">{order.status}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[var(--color-muted)]">Total</span>
            <span className="font-semibold">{formatMoney(order.total, order.currency || currency)}</span>
          </div>
        </div>
      )}
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link href="/products" className="btn-primary">Continue shopping</Link>
        <Link href="/track-order" className="btn-secondary">Track order</Link>
      </div>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense fallback={<div className="container-page py-20 text-center text-sm text-[var(--color-muted)]">Loading order...</div>}>
      <CheckoutSuccessContent />
    </Suspense>
  );
}
