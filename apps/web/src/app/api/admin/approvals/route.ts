import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdminSession } from '@/lib/auth';
import { store } from '@/lib/store';

const ApprovalSchema = z.object({
  userId: z.string().min(1),
  status: z.enum(['APPROVED', 'REJECTED'])
});

/**
 * Admin Investor Approval Queue (resolves 12/02 feedback:
 * Select Investor, View, Approve workflow).
 */
export async function GET() {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json(
      { error: 'Super-user access required (ADMIN, FOUNDER, or COMPANY_OWNER).' },
      { status: 403 }
    );
  }
  return NextResponse.json({ approvals: store.approvals });
}

export async function PATCH(req: Request) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json(
      { error: 'Super-user access required (ADMIN, FOUNDER, or COMPANY_OWNER).' },
      { status: 403 }
    );
  }
  const body = await req.json();
  const parsed = ApprovalSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const entry = store.approvals.find((a) => a.userId === parsed.data.userId);
  if (!entry) {
    return NextResponse.json({ error: 'Investor not found.' }, { status: 404 });
  }

  entry.status = parsed.data.status;
  return NextResponse.json({ approval: entry });
}
