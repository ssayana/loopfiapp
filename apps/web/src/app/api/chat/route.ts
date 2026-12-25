import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { store } from '@/lib/store';

const PostMessageSchema = z.object({
  roomId: z.string().min(1),
  senderName: z.string().min(1),
  body: z.string().min(1).max(1000)
});

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const roomId = searchParams.get('roomId') ?? 'aura-health-interested';
  const messages = store.chatMessages.filter((m) => m.roomId === roomId);
  return NextResponse.json({ roomId, messages });
}

export async function POST(req: Request) {
  const body = await req.json();
  const parsed = PostMessageSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const message = {
    id: crypto.randomUUID(),
    ...parsed.data,
    sentAt: new Date().toISOString()
  };
  store.chatMessages.push(message);
  return NextResponse.json({ message }, { status: 201 });
}
