import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdminSession } from '@/lib/auth';
import { store } from '@/lib/store';

const CreateDealSchema = z.object({
  startupName: z.string().min(2),
  yearStarted: z.number().int().min(1990).max(2030),
  sector: z.string().min(2),
  subSector: z.string().optional(),
  city: z.string().optional(),
  country: z.string().optional(),
  revenueStatus: z.string().optional(),
  shortDescription: z.string().min(10),
  mission: z.string().optional(),
  usp: z.string().optional(),
  askUsd: z.number().positive(),
  preMoneyValuationUsd: z.number().positive().optional(),
  roundCategory: z.string().min(2),
  instrument: z.enum(['SAFE', 'CCPS', 'CONVERTIBLE_NOTE']),
  minCommitmentUsd: z.number().positive().optional(),
  plannedCloseDate: z.string().min(4),
  leadInvestorName: z.string().min(2),
  leadThesisMemo: z.string().min(5),
  pitchDeckUrl: z.string().url().optional()
});

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const sector = searchParams.get('sector');
  const status = searchParams.get('status');

  const deals = [...store.deals]
    .filter((d) => (!status || status === 'ALL' ? true : d.status === status))
    .filter((d) => (!sector || sector === 'All' ? true : d.sector === sector))
    .sort((a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? ''))
    .map((d) => ({
      ...d,
      summaryImageUrl: d.summaryImageUrl ?? `/api/deals/${d.id}/banner`,
      leadCarryPct: store.settings.defaultLeadCarryPct,
      exitCarryPct: store.settings.defaultExitCarryPct
    }));

  return NextResponse.json({ deals });
}

/**
 * Super-User / LoopFI Owner creates & publishes a new Deal:
 * 1. Saves deal sorted newest-first (createdAt desc)
 * 2. Generates catchy classic SVG Deal Summary Image (/api/deals/[id]/banner)
 * 3. Spins up a deal-specific Group Chat room (deal-[id])
 * 4. Dispatches Priority Early Access Deal Blast to Premium + Existing investors
 *    and schedules General Release after configurable generalBlastDelayDays day(s).
 */
export async function POST(req: Request) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json(
      { error: 'Super-user access required (COMPANY_OWNER or ADMIN).' },
      { status: 403 }
    );
  }

  const body = await req.json();
  const parsed = CreateDealSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const slug = parsed.data.startupName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const id = `${slug}-${Date.now().toString(36).slice(-4)}`;
  const initials = parsed.data.startupName
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const newDeal = {
    id,
    ...parsed.data,
    logoText: initials || 'LF',
    summaryImageUrl: `/api/deals/${id}/banner`,
    committedUsd: 0,
    committedCount: 0,
    interestedCount: 0,
    leadCarryPct: store.settings.defaultLeadCarryPct,
    exitCarryPct: store.settings.defaultExitCarryPct,
    status: 'LIVE' as const,
    createdAt: new Date().toISOString(),
    foundingTeam: [],
    advisors: [],
    keyMetrics: []
  };

  store.deals.unshift(newDeal);
  store.rosters[id] = [];

  // Auto-create deal-specific Group Chat room
  store.chatMessages.push({
    id: `msg-${id}-init`,
    roomId: `deal-${id}`,
    senderName: 'LoopFI Team',
    body: `Deal Group Chat opened for ${newDeal.startupName}. Interested investors and founders can discuss terms and Q&A here.`,
    sentAt: new Date().toISOString()
  });

  // Auto-trigger Priority Early Access Deal Blast; General Release scheduled after delay days
  store.wave1SentDeals.add(id);
  const delayDays = store.settings.generalBlastDelayDays ?? 1;
  const generalReleaseDate = new Date(Date.now() + delayDays * 24 * 60 * 60 * 1000).toISOString();

  return NextResponse.json(
    {
      deal: newDeal,
      bannerUrl: newDeal.summaryImageUrl,
      chatRoomId: `deal-${id}`,
      dealBlast: {
        prioritySentTo: 'Premium subscribers & existing investors',
        generalReleaseScheduledAt: generalReleaseDate,
        delayDays
      }
    },
    { status: 201 }
  );
}
