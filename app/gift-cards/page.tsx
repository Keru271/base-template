'use client';

import { useState } from 'react';
import { Gift } from 'lucide-react';
import { checkGiftCardBalance, type GiftCardResult } from '@/lib/api';
import { useStore } from '@/context/StoreContext';
import { useToast } from '@/context/ToastContext';
import { formatMoney } from '@/lib/currency';

export default function GiftCardsPage() {
  const { currency } = useStore();
  const { toast } = useToast();
  const [code, setCode] = useState('');
  const [result, setResult] = useState<GiftCardResult | null>(null);
  const [loading, setLoading] = useState(false);

  const handleCheck = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    setLoading(true);
    try {
      const res = await checkGiftCardBalance(code.trim());
      setResult(res);
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Gift card not found', 'error');
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-page py-16 max-w-lg text-center">
      <Gift className="h-9 w-9 mx-auto mb-3" />
      <h1 className="text-3xl font-semibold">Gift Card Balance</h1>
      <p className="mt-2 text-sm text-[var(--color-muted)] mb-8">Check the remaining balance on your store gift card.</p>

      <form onSubmit={handleCheck} className="flex gap-2">
        <input
          type="text"
          required
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Enter gift card code"
          className="input-field uppercase"
        />
        <button type="submit" disabled={loading} className="btn-primary shrink-0">
          {loading ? 'Checking...' : 'Check'}
        </button>
      </form>

      {result && (
        <div className="mt-8 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)]/50 p-6 text-left space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-[var(--color-muted)]">Code</span>
            <span className="font-semibold">{result.code}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[var(--color-muted)]">Available balance</span>
            <span className="text-base font-semibold">{formatMoney(result.balance ?? 0, result.currency || currency)}</span>
          </div>
          {result.status && (
            <div className="flex justify-between">
              <span className="text-[var(--color-muted)]">Status</span>
              <span>{result.status}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
