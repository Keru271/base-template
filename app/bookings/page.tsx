'use client';

import { useState } from 'react';
import { Calendar } from 'lucide-react';
import { createServiceBooking, getCustomerBookings, type ServiceBooking } from '@/lib/api';
import { useToast } from '@/context/ToastContext';

export default function BookingsPage() {
  const { toast } = useToast();
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [scheduledAt, setScheduledAt] = useState('');
  const [durationMin, setDurationMin] = useState(60);
  const [productId, setProductId] = useState('service-consultation');
  const [loading, setLoading] = useState(false);

  const [lookupEmail, setLookupEmail] = useState('');
  const [bookings, setBookings] = useState<ServiceBooking[]>([]);

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await createServiceBooking({
        productId,
        customerName,
        customerEmail,
        scheduledAt: new Date(scheduledAt).toISOString(),
        durationMin,
      });
      toast('Booking confirmed!', 'success');
      setBookings(await getCustomerBookings(customerEmail));
      setLookupEmail(customerEmail);
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Could not create booking', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setBookings(await getCustomerBookings(lookupEmail));
  };

  return (
    <div className="container-page py-14 max-w-4xl">
      <div className="flex items-center gap-3 mb-8">
        <Calendar className="h-7 w-7" />
        <h1 className="text-3xl font-semibold">Service Bookings</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        <form onSubmit={handleBook} className="rounded-lg border border-[var(--color-border)] p-6 space-y-4">
          <h2 className="text-base font-semibold">Schedule an appointment</h2>
          <input required placeholder="Full name" value={customerName} onChange={(e) => setCustomerName(e.target.value)} className="input-field" />
          <input required type="email" placeholder="Email address" value={customerEmail} onChange={(e) => setCustomerEmail(e.target.value)} className="input-field" />
          <select value={productId} onChange={(e) => setProductId(e.target.value)} className="input-field">
            <option value="service-consultation">Product Consultation</option>
            <option value="personal-styling">Personal Styling / Setup</option>
            <option value="support-session">1-on-1 Support Session</option>
          </select>
          <input required type="datetime-local" value={scheduledAt} onChange={(e) => setScheduledAt(e.target.value)} className="input-field" />
          <select value={durationMin} onChange={(e) => setDurationMin(Number(e.target.value))} className="input-field">
            <option value={30}>30 minutes</option>
            <option value={60}>60 minutes</option>
            <option value={90}>90 minutes</option>
          </select>
          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? 'Booking...' : 'Confirm booking'}
          </button>
        </form>

        <div className="space-y-4">
          <form onSubmit={handleLookup} className="space-y-3">
            <h2 className="text-base font-semibold">View my bookings</h2>
            <div className="flex gap-2">
              <input required type="email" placeholder="Your email" value={lookupEmail} onChange={(e) => setLookupEmail(e.target.value)} className="input-field" />
              <button type="submit" className="btn-secondary shrink-0 px-4">Look up</button>
            </div>
          </form>

          {bookings.length > 0 && (
            <div className="space-y-3 pt-2">
              {bookings.map((b) => (
                <div key={b.id} className="rounded-lg border border-[var(--color-border)] p-4 text-sm">
                  <p className="font-semibold">{b.productId}</p>
                  <p className="text-xs text-[var(--color-muted)]">{new Date(b.scheduledAt).toLocaleString()} · {b.durationMin} min</p>
                  <span className="mt-2 inline-block rounded bg-[var(--color-surface)] px-2 py-0.5 text-[10px] font-medium uppercase">
                    {b.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
