'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Sparkles, X, Send } from 'lucide-react';
import { askAiShoppingAssistant, type Product } from '@/lib/api';
import { useStore } from '@/context/StoreContext';
import { formatMoney, safeImageUrl } from '@/lib/currency';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  products?: Product[];
}

export function AiShoppingAssistant() {
  const { currency } = useStore();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'assistant', content: 'Hi! Tell me what you are looking for and I will help you find the best match.' },
  ]);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    const query = input.trim();
    if (!query || loading) return;
    setInput('');
    const nextHistory = [...messages, { role: 'user' as const, content: query }];
    setMessages(nextHistory);
    setLoading(true);
    try {
      const res = await askAiShoppingAssistant({
        query,
        history: nextHistory.map((m) => ({ role: m.role, content: m.content })),
      });
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: res.reply || res.message || 'Here are some products you might like:',
          products: res.products,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: 'Sorry, the shopping assistant is unavailable right now. Try browsing our catalog!' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label="AI Shopping Assistant"
        className="fixed bottom-5 left-5 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-primary)] text-[var(--color-primary-fg)] shadow-lg hover:opacity-90 transition"
      >
        {open ? <X className="h-5 w-5" /> : <Sparkles className="h-5 w-5" />}
      </button>

      {open && (
        <div className="fixed bottom-20 left-5 z-40 flex h-[460px] w-[340px] max-w-[calc(100vw-2.5rem)] flex-col overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] shadow-2xl animate-fade-in">
          <div className="flex items-center justify-between border-b border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4" />
              <span className="text-sm font-semibold">Shopping Assistant</span>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close assistant">
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3 text-sm">
            {messages.map((m, idx) => (
              <div key={idx} className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
                <div
                  className={`max-w-[85%] rounded-lg px-3 py-2 ${
                    m.role === 'user'
                      ? 'bg-[var(--color-primary)] text-[var(--color-primary-fg)]'
                      : 'bg-[var(--color-surface)] text-[var(--color-fg)]'
                  }`}
                >
                  {m.content}
                </div>
                {m.products && m.products.length > 0 && (
                  <div className="mt-2 grid w-full gap-2">
                    {m.products.slice(0, 3).map((p) => (
                      <Link
                        key={p.id}
                        href={`/products/${p.urlSlug || p.slug || p.id}`}
                        onClick={() => setOpen(false)}
                        className="flex items-center gap-2.5 rounded-md border border-[var(--color-border)] p-2 hover:bg-[var(--color-surface)]"
                      >
                        <img
                          src={safeImageUrl(p.imageUrl || p.image || p.images)}
                          alt={p.name}
                          className="h-10 w-10 rounded object-cover bg-[var(--color-surface)] shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-medium truncate">{p.name}</p>
                          <p className="text-xs text-[var(--color-muted)]">{formatMoney(p.price, currency)}</p>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {loading && <p className="text-xs text-[var(--color-muted)]">Thinking...</p>}
          </div>

          <form onSubmit={send} className="flex items-center gap-2 border-t border-[var(--color-border)] p-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask for recommendations..."
              className="input-field py-2 text-xs"
            />
            <button type="submit" disabled={loading || !input.trim()} className="btn-primary p-2.5 shrink-0" aria-label="Send">
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
