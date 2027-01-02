'use client';

import { useEffect, useState } from 'react';
import type { ChatMessage } from '@loopfi/shared-types';

interface ChatRoomProps {
  roomId: string;
  title: string;
  subtitle: string;
  defaultSender?: string;
}

export function ChatRoom({
  roomId,
  title,
  subtitle,
  defaultSender = 'Investor / Founder'
}: ChatRoomProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [senderName, setSenderName] = useState(defaultSender);
  const [body, setBody] = useState('');
  const [sending, setSending] = useState(false);

  async function loadMessages() {
    const res = await fetch(`/api/chat?roomId=${encodeURIComponent(roomId)}`, {
      cache: 'no-store'
    });
    if (res.ok) {
      const data = await res.json();
      setMessages(data.messages ?? []);
    }
  }

  useEffect(() => {
    loadMessages().catch(() => {});
  }, [roomId]);

  async function sendMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!body.trim()) return;
    setSending(true);
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roomId,
          senderName: senderName.trim() || 'LoopFI Member',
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
    <section className="rounded-2xl border border-loopfi-border bg-white p-5 shadow-sm space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-loopfi-ice pb-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">{title}</h2>
          <p className="text-xs text-slate-500">{subtitle}</p>
        </div>
        <span className="text-xs px-2.5 py-0.5 rounded-full bg-loopfi-ice text-loopfi-deep font-semibold">
          {messages.length} messages
        </span>
      </div>

      <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
        {messages.map((m) => (
          <div
            key={m.id}
            className="rounded-xl bg-loopfi-ice border border-loopfi-border px-3.5 py-2.5 text-xs space-y-0.5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-bold text-loopfi-navy">{m.senderName}</span>
              <span className="text-slate-400">
                {new Date(m.sentAt).toLocaleDateString()}
              </span>
            </div>
            <p className="text-slate-700 leading-relaxed">{m.body}</p>
          </div>
        ))}
        {messages.length === 0 && (
          <p className="text-xs text-slate-400">No messages yet. Start the conversation!</p>
        )}
      </div>

      <form onSubmit={sendMessage} className="grid grid-cols-1 sm:grid-cols-12 gap-2 text-xs">
        <input
          value={senderName}
          onChange={(e) => setSenderName(e.target.value)}
          placeholder="Your name"
          className="sm:col-span-3 rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2"
        />
        <input
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Write a message..."
          className="sm:col-span-7 rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2"
        />
        <button
          type="submit"
          disabled={sending}
          className="sm:col-span-2 rounded-full bg-loopfi-blue text-white font-semibold py-2 px-4 hover:bg-loopfi-deep disabled:opacity-50"
        >
          Send
        </button>
      </form>
    </section>
  );
}
