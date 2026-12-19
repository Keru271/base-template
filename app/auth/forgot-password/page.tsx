'use client';

import { useState } from 'react';
import Link from 'next/link';
import { forgotPassword, resetPassword, verifyOtp } from '@/lib/api';
import { useToast } from '@/context/ToastContext';

export default function ForgotPasswordPage() {
  const { toast } = useToast();
  const [step, setStep] = useState<'email' | 'otp' | 'reset' | 'done'>('email');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const sendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await forgotPassword(email);
      toast('Verification code sent to your email', 'success');
      setStep('otp');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to send code', 'error');
    } finally {
      setLoading(false);
    }
  };

  const checkOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await verifyOtp({ email, otp });
      setStep('reset');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Invalid code', 'error');
    } finally {
      setLoading(false);
    }
  };

  const submitReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await resetPassword({ email, otp, newPassword });
      toast('Password updated!', 'success');
      setStep('done');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Could not reset password', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-page py-16 max-w-md">
      <h1 className="text-3xl font-semibold mb-2">Reset password</h1>
      {step === 'email' && (
        <form onSubmit={sendOtp} className="space-y-4 mt-6">
          <p className="text-sm text-[var(--color-muted)]">Enter your email and we will send a verification code.</p>
          <input required type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className="input-field" />
          <button type="submit" disabled={loading} className="btn-primary w-full py-3">{loading ? 'Sending...' : 'Send code'}</button>
        </form>
      )}
      {step === 'otp' && (
        <form onSubmit={checkOtp} className="space-y-4 mt-6">
          <p className="text-sm text-[var(--color-muted)]">Enter the OTP sent to {email}.</p>
          <input required type="text" placeholder="6-digit code" value={otp} onChange={(e) => setOtp(e.target.value)} className="input-field" />
          <button type="submit" disabled={loading} className="btn-primary w-full py-3">{loading ? 'Verifying...' : 'Verify code'}</button>
        </form>
      )}
      {step === 'reset' && (
        <form onSubmit={submitReset} className="space-y-4 mt-6">
          <p className="text-sm text-[var(--color-muted)]">Choose a new password.</p>
          <input required type="password" minLength={6} placeholder="New password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="input-field" />
          <button type="submit" disabled={loading} className="btn-primary w-full py-3">{loading ? 'Saving...' : 'Reset password'}</button>
        </form>
      )}
      {step === 'done' && (
        <div className="mt-6 space-y-4">
          <p className="text-sm text-[var(--color-success)]">Your password has been reset successfully.</p>
          <Link href="/auth/login" className="btn-primary w-full">Sign in</Link>
        </div>
      )}
    </div>
  );
}
