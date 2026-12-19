'use client';

import { useState } from 'react';
import { Mail, Send } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { useToast } from '@/context/ToastContext';

export default function ContactPage() {
  const { store } = useStore();
  const { toast } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
    toast('Message sent! We will reply shortly.', 'success');
    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <div className="container-page py-14 max-w-2xl">
      <div className="flex items-center gap-3 mb-3">
        <Mail className="h-6 w-6" />
        <h1 className="text-3xl font-semibold">Contact Us</h1>
      </div>
      <p className="text-sm text-[var(--color-muted)] mb-8">
        Have a question about an order or product? Send us a message and our team will get back to you.
        {(store.supportEmail || store.email) && ` Or email us directly at ${store.supportEmail || store.email}.`}
      </p>

      {sent ? (
        <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-6 text-sm">
          Thank you for reaching out! We have received your message and will respond as soon as possible.
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input required placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} className="input-field" />
            <input required type="email" placeholder="Email address" value={email} onChange={(e) => setEmail(e.target.value)} className="input-field" />
          </div>
          <textarea required rows={5} placeholder="How can we help?" value={message} onChange={(e) => setMessage(e.target.value)} className="input-field" />
          <button type="submit" className="btn-primary">
            <Send className="h-4 w-4" /> Send message
          </button>
        </form>
      )}
    </div>
  );
}
