'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Package, MapPin, User, Heart, LogOut, Trash2, Check } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useStore } from '@/context/StoreContext';
import { useToast } from '@/context/ToastContext';
import {
  addCustomerAddress,
  deleteCustomerAddress,
  getCustomerAddresses,
  getCustomerOrders,
  setDefaultCustomerAddress,
  updateCustomerProfile,
  type CustomerAddress,
  type CustomerOrder,
} from '@/lib/api';
import { formatMoney } from '@/lib/currency';

export default function AccountPage() {
  const router = useRouter();
  const { customer, loading, logout, refreshProfile } = useAuth();
  const { currency } = useStore();
  const { toast } = useToast();

  const [tab, setTab] = useState<'orders' | 'addresses' | 'profile'>('orders');
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [addresses, setAddresses] = useState<CustomerAddress[]>([]);

  const [profileName, setProfileName] = useState('');
  const [profilePhone, setProfilePhone] = useState('');

  const [newAddr, setNewAddr] = useState<CustomerAddress>({
    addressLine1: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'India',
    label: 'Home',
  });

  useEffect(() => {
    if (!loading && !customer) {
      router.replace('/auth/login');
    } else if (customer) {
      setProfileName(customer.name || [customer.firstName, customer.lastName].filter(Boolean).join(' '));
      setProfilePhone(customer.phone || '');
      getCustomerOrders().then(setOrders);
      getCustomerAddresses().then(setAddresses);
    }
  }, [customer, loading, router]);

  if (loading || !customer) {
    return <div className="container-page py-20 text-center text-sm text-[var(--color-muted)]">Loading account...</div>;
  }

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateCustomerProfile({ name: profileName, phone: profilePhone });
      await refreshProfile();
      toast('Profile updated', 'success');
    } catch {
      toast('Could not update profile', 'error');
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addCustomerAddress(newAddr);
      setAddresses(await getCustomerAddresses());
      setNewAddr({ addressLine1: '', city: '', state: '', postalCode: '', country: 'India', label: 'Home' });
      toast('Address added', 'success');
    } catch {
      toast('Could not add address', 'error');
    }
  };

  const handleDeleteAddress = async (id: string) => {
    await deleteCustomerAddress(id);
    setAddresses(await getCustomerAddresses());
  };

  const handleDefaultAddress = async (id: string) => {
    await setDefaultCustomerAddress(id);
    setAddresses(await getCustomerAddresses());
  };

  return (
    <div className="container-page py-12">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--color-border)] pb-6 mb-8">
        <div>
          <h1 className="text-3xl font-semibold">My Account</h1>
          <p className="text-sm text-[var(--color-muted)] mt-1">{customer.email}</p>
        </div>
        <button
          type="button"
          onClick={async () => {
            await logout();
            router.push('/');
          }}
          className="btn-secondary px-4 py-2 text-xs"
        >
          <LogOut className="h-3.5 w-3.5" /> Sign out
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        <aside className="flex md:flex-col gap-2 overflow-x-auto pb-2 md:pb-0">
          {[
            { id: 'orders' as const, label: 'Orders', icon: Package },
            { id: 'addresses' as const, label: 'Addresses', icon: MapPin },
            { id: 'profile' as const, label: 'Profile', icon: User },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`flex items-center gap-2.5 rounded-md px-3.5 py-2.5 text-sm font-medium shrink-0 transition ${
                tab === id ? 'bg-[var(--color-primary)] text-[var(--color-primary-fg)]' : 'hover:bg-[var(--color-surface)]'
              }`}
            >
              <Icon className="h-4 w-4" /> {label}
            </button>
          ))}
          <Link href="/wishlist" className="flex items-center gap-2.5 rounded-md px-3.5 py-2.5 text-sm font-medium shrink-0 hover:bg-[var(--color-surface)]">
            <Heart className="h-4 w-4" /> Wishlist
          </Link>
        </aside>

        <div className="md:col-span-3">
          {tab === 'orders' && (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold">Order history</h2>
              {orders.length === 0 ? (
                <p className="text-sm text-[var(--color-muted)]">You haven&apos;t placed any orders yet.</p>
              ) : (
                <div className="space-y-3">
                  {orders.map((o) => (
                    <div key={o.id} className="rounded-lg border border-[var(--color-border)] p-4 flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <p className="text-sm font-semibold">Order #{o.orderNumber}</p>
                        <p className="text-xs text-[var(--color-muted)] mt-0.5">Status: {o.status}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold">{formatMoney(o.total, o.currency || currency)}</p>
                        {(o.awb || o.trackingNumber) && (
                          <Link href={`/track-order?awb=${encodeURIComponent(o.awb || o.trackingNumber || '')}`} className="text-xs hover:underline">
                            Track shipment
                          </Link>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'addresses' && (
            <div className="space-y-6">
              <h2 className="text-lg font-semibold">Saved addresses</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {addresses.map((a) => (
                  <div key={a.id} className="rounded-lg border border-[var(--color-border)] p-4 text-sm space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold">{a.label || 'Address'}</span>
                      {a.isDefault && <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-[var(--color-surface)]">Default</span>}
                    </div>
                    <p className="text-[var(--color-muted)]">{a.addressLine1}</p>
                    <p className="text-[var(--color-muted)]">{a.city}, {a.state} {a.postalCode}</p>
                    <p className="text-[var(--color-muted)]">{a.country}</p>
                    <div className="pt-2 flex items-center gap-3 text-xs">
                      {!a.isDefault && a.id && (
                        <button type="button" onClick={() => handleDefaultAddress(a.id!)} className="inline-flex items-center gap-1 hover:underline">
                          <Check className="h-3.5 w-3.5" /> Set default
                        </button>
                      )}
                      {a.id && (
                        <button type="button" onClick={() => handleDeleteAddress(a.id!)} className="inline-flex items-center gap-1 text-[var(--color-danger)] hover:underline">
                          <Trash2 className="h-3.5 w-3.5" /> Delete
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <form onSubmit={handleAddAddress} className="rounded-lg border border-[var(--color-border)] p-5 space-y-3">
                <h3 className="text-sm font-semibold">Add new address</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input required placeholder="Label (Home, Office)" value={newAddr.label || ''} onChange={(e) => setNewAddr({ ...newAddr, label: e.target.value })} className="input-field" />
                  <input required placeholder="Address line 1" value={newAddr.addressLine1} onChange={(e) => setNewAddr({ ...newAddr, addressLine1: e.target.value })} className="input-field" />
                  <input required placeholder="City" value={newAddr.city} onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })} className="input-field" />
                  <input required placeholder="State" value={newAddr.state || ''} onChange={(e) => setNewAddr({ ...newAddr, state: e.target.value })} className="input-field" />
                  <input required placeholder="Postal code" value={newAddr.postalCode} onChange={(e) => setNewAddr({ ...newAddr, postalCode: e.target.value })} className="input-field" />
                  <input required placeholder="Country" value={newAddr.country} onChange={(e) => setNewAddr({ ...newAddr, country: e.target.value })} className="input-field" />
                </div>
                <button type="submit" className="btn-primary text-xs px-5 py-2.5">Save address</button>
              </form>
            </div>
          )}

          {tab === 'profile' && (
            <form onSubmit={handleSaveProfile} className="max-w-md space-y-4">
              <h2 className="text-lg font-semibold">Profile details</h2>
              <div>
                <label className="block text-xs font-medium mb-1">Full name</label>
                <input type="text" value={profileName} onChange={(e) => setProfileName(e.target.value)} className="input-field" />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Phone</label>
                <input type="tel" value={profilePhone} onChange={(e) => setProfilePhone(e.target.value)} className="input-field" />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Email</label>
                <input type="email" disabled value={customer.email} className="input-field opacity-60" />
              </div>
              <button type="submit" className="btn-primary">Save changes</button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
