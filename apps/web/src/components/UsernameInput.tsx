'use client';

import { useEffect, useState } from 'react';

interface UsernameInputProps {
  value: string;
  onChange: (val: string) => void;
  excludeUserId?: string;
  onStatusChange?: (status: 'idle' | 'checking' | 'available' | 'taken') => void;
  required?: boolean;
}

export function UsernameInput({
  value,
  onChange,
  excludeUserId,
  onStatusChange,
  required = true
}: UsernameInputProps) {
  const [status, setStatus] = useState<'idle' | 'checking' | 'available' | 'taken'>('idle');
  const [message, setMessage] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);

  useEffect(() => {
    const trimmed = value.trim();
    if (!trimmed) {
      setStatus('idle');
      setMessage('');
      setSuggestions([]);
      onStatusChange?.('idle');
      return;
    }

    setStatus('checking');
    onStatusChange?.('checking');
    const timer = setTimeout(async () => {
      try {
        const qs = new URLSearchParams({ username: trimmed });
        if (excludeUserId) qs.set('excludeUserId', excludeUserId);
        const res = await fetch(`/api/auth/check-username?${qs.toString()}`, {
          cache: 'no-store'
        });
        const data = await res.json();
        if (data.available) {
          setStatus('available');
          setMessage('Username is available');
          setSuggestions([]);
          onStatusChange?.('available');
        } else {
          setStatus('taken');
          setMessage(data.reason || 'Username is already taken.');
          setSuggestions(data.suggestions ?? []);
          onStatusChange?.('taken');
        }
      } catch {
        setStatus('idle');
        setMessage('');
        onStatusChange?.('idle');
      }
    }, 280);

    return () => clearTimeout(timer);
  }, [value, excludeUserId, onStatusChange]);

  const borderClass =
    status === 'available'
      ? 'border-emerald-400 focus:border-emerald-500'
      : status === 'taken'
        ? 'border-rose-400 focus:border-rose-500'
        : 'border-loopfi-border focus:border-loopfi-blue';

  return (
    <div className="space-y-1">
      <input
        required={required}
        placeholder="Username * (unique handle)"
        value={value}
        autoComplete="username"
        onChange={(e) => onChange(e.target.value)}
        className={`w-full rounded-lg bg-loopfi-ice border px-3 py-2 text-xs sm:text-sm outline-none transition ${borderClass}`}
      />
      {status === 'checking' && (
        <p className="text-[11px] text-slate-500">Checking username availability…</p>
      )}
      {status === 'available' && (
        <p className="text-[11px] font-medium text-emerald-600">✓ {message}</p>
      )}
      {status === 'taken' && (
        <div className="space-y-1">
          <p className="text-[11px] font-medium text-rose-600">✕ {message}</p>
          {suggestions.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
              <span className="text-slate-500">Try:</span>
              {suggestions.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => onChange(s)}
                  className="px-2 py-0.5 rounded-full bg-loopfi-ice border border-loopfi-border text-loopfi-deep font-medium hover:border-loopfi-blue"
                >
                  {s}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
