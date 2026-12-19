'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Truck, Search } from 'lucide-react';
import { trackShipment, type ShipmentTracking } from '@/lib/api';
import { useToast } from '@/context/ToastContext';

function TrackOrderContent() {
  const params = useSearchParams();
  const { toast } = useToast();
  const [awb, setAwb] = useState(params.get('awb') || '');
  const [tracking, setTracking] = useState<ShipmentTracking | null>(null);
  const [loading, setLoading] = useState(false);

  const runTrack = async (code: string) => {
    if (!code.trim()) return;
    setLoading(true);
    try {
      const res = await trackShipment(code.trim());
      setTracking(res);
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Shipment not found', 'error');
      setTracking(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const initial = params.get('awb');
    if (initial) runTrack(initial);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="container-page py-16 max-w-2xl">
      <div className="text-center mb-8">
        <Truck className="h-9 w-9 mx-auto mb-3" />
        <h1 className="text-3xl font-semibold">Track your order</h1>
        <p className="mt-2 text-sm text-[var(--color-muted)]">Enter your AWB / tracking number to check live delivery milestones.</p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          runTrack(awb);
        }}
        className="flex gap-2"
      >
        <input
          type="text"
          required
          value={awb}
          onChange={(e) => setAwb(e.target.value)}
          placeholder="e.g. SR123456789"
          className="input-field"
        />
        <button type="submit" disabled={loading} className="btn-primary shrink-0">
          <Search className="h-4 w-4" />
          {loading ? 'Tracking...' : 'Track'}
        </button>
      </form>

      {tracking && (
        <div className="mt-10 rounded-lg border border-[var(--color-border)] p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border)] pb-4">
            <div>
              <p className="text-xs text-[var(--color-muted)]">AWB Number</p>
              <p className="text-base font-semibold">{tracking.awb}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-[var(--color-muted)]">Status</p>
              <p className="text-sm font-semibold">{tracking.status || 'In Transit'}</p>
            </div>
          </div>

          {tracking.events && tracking.events.length > 0 && (
            <ol className="space-y-4">
              {tracking.events.map((ev, idx) => (
                <li key={idx} className="flex gap-3 text-sm">
                  <div className="mt-1.5 h-2.5 w-2.5 rounded-full bg-[var(--color-primary)] shrink-0" />
                  <div>
                    <p className="font-medium">{ev.status}</p>
                    {ev.location && <p className="text-xs text-[var(--color-muted)]">{ev.location}</p>}
                    {ev.timestamp && <p className="text-xs text-[var(--color-muted)]">{new Date(ev.timestamp).toLocaleString()}</p>}
                  </div>
                </li>
              ))}
            </ol>
          )}
        </div>
      )}
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense fallback={<div className="container-page py-20 text-center text-sm text-[var(--color-muted)]">Loading tracker...</div>}>
      <TrackOrderContent />
    </Suspense>
  );
}
