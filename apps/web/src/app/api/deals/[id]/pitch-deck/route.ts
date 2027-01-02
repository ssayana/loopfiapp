import { NextResponse } from 'next/server';
import { store } from '@/lib/store';

function pdfEscape(str: string): string {
  return str
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function buildSamplePdf(lines: Array<{ text: string; size: number; y: number; bold?: boolean }>): Buffer {
  const streamParts = lines.map((l) => {
    const font = l.bold ? '/F2' : '/F1';
    return `BT ${font} ${l.size} Tf 54 ${l.y} Td (${pdfEscape(l.text)}) Tj ET`;
  });
  const content = streamParts.join('\n');

  const objects: string[] = [
    '1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj',
    '2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj',
    '3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >> endobj',
    '4 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj',
    '5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >> endobj',
    `6 0 obj << /Length ${Buffer.byteLength(content, 'utf8')} >> stream\n${content}\nendstream endobj`
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, 'utf8'));
    pdf += obj + '\n';
  }
  const xrefOffset = Buffer.byteLength(pdf, 'utf8');
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;

  return Buffer.from(pdf, 'utf8');
}

/**
 * Serves a downloadable Sample Pitch Deck PDF for Basic & Premium members.
 */
export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const deal = store.deals.find((d) => d.id === id);
  if (!deal) {
    return NextResponse.json({ error: 'Deal not found.' }, { status: 404 });
  }

  const pct = Math.min(100, Math.round((deal.committedUsd / deal.askUsd) * 100));
  const lines: Array<{ text: string; size: number; y: number; bold?: boolean }> = [
    { text: 'LOOPFI — SAMPLE PITCH DECK', size: 11, y: 742, bold: true },
    { text: `${deal.startupName}`, size: 26, y: 702, bold: true },
    { text: `${deal.sector}  |  ${deal.roundCategory}  |  ${deal.instrument}  |  Est. ${deal.yearStarted}`, size: 12, y: 678 },
    { text: 'Overview', size: 14, y: 636, bold: true },
    { text: deal.shortDescription.slice(0, 92), size: 11, y: 616 },
    ...(deal.mission ? [{ text: `Mission: ${deal.mission.slice(0, 88)}`, size: 11, y: 594 }] : []),
    ...(deal.usp ? [{ text: `USP: ${deal.usp.slice(0, 90)}`, size: 11, y: 572 }] : []),
    { text: 'Fundraising Terms', size: 14, y: 528, bold: true },
    { text: `Round Ask: $${deal.askUsd.toLocaleString()}   |   Committed: $${deal.committedUsd.toLocaleString()} (${pct}%)`, size: 11, y: 506 },
    { text: `Lead Investor: ${deal.leadInvestorName}   |   Target Close: ${deal.plannedCloseDate}`, size: 11, y: 486 },
    { text: `Lead Carry: ${deal.leadCarryPct}%   |   Exit Profit Carry: ${deal.exitCarryPct}%   |   Min Check: $${(deal.minCommitmentUsd ?? 10000).toLocaleString()}`, size: 11, y: 466 },
    { text: 'Lead Angel Thesis', size: 14, y: 424, bold: true },
    { text: (deal.leadThesisMemo ?? '').slice(0, 95), size: 11, y: 402 },
    { text: 'Key Metrics', size: 14, y: 360, bold: true },
    { text: deal.keyMetrics.map((m) => `${m.label}: ${m.value}`).join('   |   ') || 'Available inside full data room', size: 11, y: 338 },
    { text: 'Founding Team', size: 14, y: 296, bold: true },
    ...deal.foundingTeam.slice(0, 4).map((m, i) => ({
      text: `${m.name} — ${m.role}`,
      size: 11,
      y: 274 - i * 20
    })),
    { text: 'Upgrade to LoopFI Premium for full financial models, pitch videos & DD reports.', size: 10, y: 82, bold: true },
    { text: 'LoopFI Innovation Lab Inc  |  https://loopfi.vc  |  For accredited investors only.', size: 9, y: 62 }
  ];

  const pdfBuffer = buildSamplePdf(lines);
  const safeName = deal.startupName.replace(/[^a-zA-Z0-9]+/g, '-');

  return new NextResponse(new Uint8Array(pdfBuffer), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${safeName}-Sample-Pitch-Deck.pdf"`,
      'Cache-Control': 'public, max-age=60'
    }
  });
}
