'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';

export default function SignupPage() {
  const router = useRouter();
  const { register } = useAuth();
  const { toast } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await register({ name, email, phone: phone || undefined, password });
      toast('Account created!', 'success');
      router.push('/account');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Could not create account', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-page py-16 max-w-md">
      <h1 className="text-3xl font-semibold mb-2">Create account</h1>
      <p className="text-sm text-[var(--color-muted)] mb-8">Save your details for faster checkout and order tracking.</p>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input required type="text" placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)} className="input-field" />
        <input required type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className="input-field" />
        <input type="tel" placeholder="Phone (optional)" value={phone} onChange={(e) => setPhone(e.target.value)} className="input-field" />
        <input required type="password" placeholder="Password" minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} className="input-field" />
        <button type="submit" disabled={loading} className="btn-primary w-full py-3">
          {loading ? 'Creating...' : 'Create account'}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-[var(--color-muted)]">
        Already have an account? <Link href="/auth/login" className="text-[var(--color-fg)] font-medium hover:underline">Sign in</Link>
      </p>
    </div>
  );
}
