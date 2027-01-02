'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import type { ChatMessage } from '@loopfi/shared-types';

interface MeState {
  authenticated: boolean;
  user: { firstName: string; lastName?: string; email?: string; roles: string[] } | null;
}

/**
 * Right-side floating General Chat drawer.
 * Appears ONLY after login and identifies the signed-in user automatically
 * so Investors, Founders, and Admins can ask questions across the community.
 */
export function GeneralChatDrawer() {
  const pathname = usePathname();
  const [me, setMe] = useState<MeState>({ authenticated: false, user: null });
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [body, setBody] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    fetch('/api/auth/me', { cache: 'no-store' })
      .then((r) => r.json())
      .then(setMe)
      .catch(() => {});
  }, [pathname]);

  async function loadMessages() {
    const res = await fetch('/api/chat?roomId=general', { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      setMessages(data.messages ?? []);
    }
  }

  useEffect(() => {
    if (open && me.authenticated) {
      loadMessages().catch(() => {});
    }
  }, [open, me.authenticated]);

  if (!me.authenticated || !me.user) return null;

  const displayRole = me.user.roles[0] ?? 'MEMBER';
  const senderLabel = `${me.user.firstName}${me.user.lastName ? ' ' + me.user.lastName : ''} (${displayRole})`;

  async function sendMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!body.trim()) return;
    setSending(true);
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roomId: 'general',
          senderName: senderLabel,
          body: body.trim()
        })
      });
      if (res.ok) {
        setBody('');
        await loadMessages();
      }
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="fixed bottom-5 right-5 z-50 px-5 py-3 rounded-full bg-loopfi-blue text-white text-xs sm:text-sm font-semibold shadow-lg hover:bg-loopfi-deep transition"
        >
          General Chat
        </button>
      )}

      {open && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/25 flex justify-end"
          onClick={() => setOpen(false)}
        >
          <aside
            className="w-full max-w-sm h-full bg-white border-l border-loopfi-border shadow-2xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <header className="px-5 py-4 bg-loopfi-blue text-white flex items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold">General Chat</h2>
                <p className="text-[11px] text-white/85">
                  Investors, Founders &amp; Admins
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="text-xs px-2.5 py-1 rounded-full bg-white/20 hover:bg-white/30 font-semibold"
              >
                Close
              </button>
            </header>

            <div className="px-5 py-2.5 bg-loopfi-ice border-b border-loopfi-border text-[11px] text-slate-600">
              Signed in as <strong className="text-loopfi-navy">{senderLabel}</strong>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className="rounded-xl bg-loopfi-ice border border-loopfi-border px-3.5 py-2.5 text-xs space-y-0.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-loopfi-navy">{m.senderName}</span>
                    <span className="text-slate-400 text-[10px]">
                      {new Date(m.sentAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-slate-700 leading-relaxed">{m.body}</p>
                </div>
              ))}
              {messages.length === 0 && (
                <p className="text-xs text-slate-400">No messages yet. Ask the community anything!</p>
              )}
            </div>

            <form
              onSubmit={sendMessage}
              className="p-3 border-t border-loopfi-border bg-white flex gap-2 text-xs"
            >
              <input
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Ask investors, founders, or admins..."
                className="flex-1 rounded-full bg-loopfi-ice border border-loopfi-border px-4 py-2"
              />
              <button
                type="submit"
                disabled={sending}
                className="px-4 py-2 rounded-full bg-loopfi-blue text-white font-semibold hover:bg-loopfi-deep disabled:opacity-50"
              >
                Send
              </button>
            </form>
          </aside>
        </div>
      )}
    </>
  );
}
