import type { Metadata } from 'next';
import { Inter, Montserrat } from 'next/font/google';
import './globals.css';
import { AppHeader } from '@/components/AppHeader';
import { LoopFILogo } from '@/components/LoopFILogo';
import { GeneralChatDrawer } from '@/components/GeneralChatDrawer';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap'
});

const montserrat = Montserrat({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-montserrat',
  display: 'swap'
});

export const metadata: Metadata = {
  title: 'LoopFI — Unite. Invest. Succeed.',
  description:
    'LoopFI Innovation Lab Inc — Connecting Visionary Founders with Strategic Investors to Build the Future.'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${montserrat.variable}`}>
      <body className="min-h-screen flex flex-col font-sans antialiased bg-loopfi-ice text-slate-900">
        <AppHeader />
        <div className="flex-1">{children}</div>
        <GeneralChatDrawer />
        <footer className="bg-loopfi-blue text-white mt-12">
          <div className="max-w-6xl mx-auto px-6 py-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="space-y-2">
              <LoopFILogo variant="white" size="md" />
              <p className="font-display text-xs text-white/90 max-w-sm">
                Connecting Visionary Founders with Strategic Investors to Build the Future.
              </p>
            </div>
            <div className="text-xs text-white/90 space-y-1 sm:text-right">
              <div>
                <a
                  href="https://www.loopfi.vc"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-block px-3.5 py-1 rounded-full bg-loopfi-deep text-white font-semibold hover:bg-loopfi-navy transition"
                >
                  www.loopfi.vc
                </a>
              </div>
              <div>contact@loopfi.vc</div>
              <div>4220 Barnsley Gardens Way, Cumming, GA 30040</div>
              <div className="text-white/75">LoopFI Innovation Lab Inc</div>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
