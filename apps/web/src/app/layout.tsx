import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'LoopFI — Portal & Admin Console',
  description: 'LoopFI Innovation Lab Inc — Curated startup investing across Enterprise SaaS, HealthTech, and ClimateTech.'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
