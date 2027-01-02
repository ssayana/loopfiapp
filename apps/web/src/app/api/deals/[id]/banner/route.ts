import fs from 'node:fs';
import path from 'node:path';
import { NextResponse } from 'next/server';
import { store } from '@/lib/store';

function esc(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

let cachedLogoDataUri: string | null = null;

function getLogoDataUri(): string {
  if (cachedLogoDataUri) return cachedLogoDataUri;
  try {
    const logoPath = path.join(process.cwd(), 'public', 'loopfi-logo-white.png');
    const buf = fs.readFileSync(logoPath);
    cachedLogoDataUri = `data:image/png;base64,${buf.toString('base64')}`;
    return cachedLogoDataUri;
  } catch {
    return '';
  }
}

/**
 * Generates a catchy, classic LoopFI-branded Deal Summary Banner image (SVG)
 * with the embedded official LoopFI logo PNG prefixed by small non-bold "Powered by".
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
  const askLabel =
    deal.askUsd >= 1_000_000
      ? `$${(deal.askUsd / 1_000_000).toFixed(1)}M`
      : `$${Math.round(deal.askUsd / 1000)}K`;
  const desc = deal.shortDescription.slice(0, 92) + (deal.shortDescription.length > 92 ? '…' : '');
  const barWidth = Math.max(8, Math.round((pct / 100) * 520));
  const logoUri = getLogoDataUri();

  const brandBlock = logoUri
    ? `<g>
        <text x="1002" y="79" text-anchor="end" fill="#FFFFFF" fill-opacity="0.78" font-family="Inter, Arial, sans-serif" font-size="13" font-weight="400">Powered by</text>
        <svg x="1012" y="42" width="124" height="51" viewBox="0 0 362 149" preserveAspectRatio="xMidYMid meet">
          <defs>
            <clipPath id="loopfiWordmarkClip">
              <rect x="0" y="0" width="362" height="114"/>
              <rect x="196" y="110" width="22" height="39"/>
            </clipPath>
          </defs>
          <image href="${logoUri}" x="0" y="0" width="362" height="149" clip-path="url(#loopfiWordmarkClip)"/>
        </svg>
      </g>`
    : `<text x="1136" y="72" text-anchor="end" fill="#FFFFFF" fill-opacity="0.78" font-family="Inter, Arial, sans-serif" font-size="13" font-weight="400">Powered by <tspan font-weight="800" font-size="20">LoopFI</tspan></text>`;

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg width="1200" height="520" viewBox="0 0 1200 520" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1200" y2="520" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#0A3B7A"/>
      <stop offset="55%" stop-color="#0B5EC7"/>
      <stop offset="100%" stop-color="#1A82F7"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.88" cy="0.2" r="0.6">
      <stop offset="0%" stop-color="#6FB3FF" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="#1A82F7" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1200" height="520" rx="28" fill="url(#bg)"/>
  <rect width="1200" height="520" rx="28" fill="url(#glow)"/>
  <circle cx="1090" cy="110" r="170" fill="#FFFFFF" fill-opacity="0.06"/>
  <circle cx="1040" cy="430" r="130" fill="#FFFFFF" fill-opacity="0.05"/>

  <!-- Top pill badges -->
  <rect x="64" y="48" width="160" height="36" rx="18" fill="#FFFFFF" fill-opacity="0.16"/>
  <text x="144" y="71" text-anchor="middle" fill="#FFFFFF" font-family="Inter, Arial, sans-serif" font-size="14" font-weight="700" letter-spacing="1">${esc(deal.status === 'LIVE' ? 'NEW LIVE DEAL' : 'CLOSED DEAL')}</text>
  <rect x="238" y="48" width="210" height="36" rx="18" fill="#FFFFFF" fill-opacity="0.92"/>
  <text x="343" y="71" text-anchor="middle" fill="#0A3B7A" font-family="Inter, Arial, sans-serif" font-size="14" font-weight="700">${esc(deal.sector.toUpperCase())}</text>

  <!-- Powered by official LoopFI Logo -->
  ${brandBlock}

  <!-- Startup monogram + title -->
  <rect x="64" y="132" width="84" height="84" rx="22" fill="#FFFFFF"/>
  <text x="106" y="186" text-anchor="middle" fill="#0B5EC7" font-family="Montserrat, Arial, sans-serif" font-size="34" font-weight="800">${esc(deal.logoText)}</text>
  <text x="172" y="174" fill="#FFFFFF" font-family="Montserrat, Arial, sans-serif" font-size="48" font-weight="800">${esc(deal.startupName)}</text>
  <text x="172" y="208" fill="#DCEBFF" font-family="Inter, Arial, sans-serif" font-size="20" font-weight="500">${esc(deal.roundCategory)} • ${esc(deal.instrument)} • Est. ${deal.yearStarted} • Lead: ${esc(deal.leadInvestorName)}</text>

  <!-- Description -->
  <text x="64" y="276" fill="#FFFFFF" fill-opacity="0.92" font-family="Inter, Arial, sans-serif" font-size="22" font-weight="400">${esc(desc)}</text>

  <!-- KPI strip -->
  <rect x="64" y="328" width="1072" height="126" rx="20" fill="#FFFFFF" fill-opacity="0.12" stroke="#FFFFFF" stroke-opacity="0.22"/>
  <text x="100" y="368" fill="#DCEBFF" font-family="Inter, Arial, sans-serif" font-size="14" font-weight="600" letter-spacing="1">ROUND ASK</text>
  <text x="100" y="418" fill="#FFFFFF" font-family="Montserrat, Arial, sans-serif" font-size="38" font-weight="800">${esc(askLabel)}</text>

  <text x="320" y="368" fill="#DCEBFF" font-family="Inter, Arial, sans-serif" font-size="14" font-weight="600" letter-spacing="1">COMMITTED</text>
  <text x="320" y="418" fill="#FFFFFF" font-family="Montserrat, Arial, sans-serif" font-size="38" font-weight="800">${pct}% (${deal.committedCount})</text>

  <!-- Progress bar -->
  <text x="580" y="368" fill="#DCEBFF" font-family="Inter, Arial, sans-serif" font-size="14" font-weight="600" letter-spacing="1">CLOSE TARGET: ${esc(deal.plannedCloseDate.toUpperCase())}</text>
  <rect x="580" y="388" width="520" height="16" rx="8" fill="#FFFFFF" fill-opacity="0.22"/>
  <rect x="580" y="388" width="${barWidth}" height="16" rx="8" fill="#FFFFFF"/>
  <text x="580" y="428" fill="#DCEBFF" font-family="Inter, Arial, sans-serif" font-size="15" font-weight="600">Click to view Pitch Deck, Express Interest, Commit &amp; Join Deal Chat →</text>
</svg>`;

  return new NextResponse(svg, {
    headers: {
      'Content-Type': 'image/svg+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=60'
    }
  });
}
