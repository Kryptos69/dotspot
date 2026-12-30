import type { Metadata } from "next";
import { Inter, Instrument_Serif, Geist, JetBrains_Mono } from "next/font/google";
import { ChromeGate } from "@/components/rust-quest/ChromeGate";
import "./globals.css";
import { StoreProvider } from "@/lib/store";
import { Header, MobileBottomNav } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { BackToTop } from "@/components/ui-elements/BackToTop";
import { CommandPalette } from "@/components/CommandPalette";
import { getOpportunities } from "@/lib/data";
import { formatDateTime } from "@/lib/deadlines";
import { Info } from "lucide-react";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const instrument = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["italic", "normal"], variable: "--font-instrument", display: "swap" });
const geist = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" });
const jetbrains = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: { default: "Dotspot — Find your next Web3 opportunity", template: "%s · Dotspot" },
  description: "Discover hackathons, grants, jobs, bounties and everything happening across Web3 — verified, sourced and updated automatically in one place.",
  keywords: ["web3 jobs", "hackathons", "grants", "bounties", "testnets", "blockchain opportunities"],
  openGraph: { title: "Dotspot — Find your next Web3 opportunity", description: "Discover hackathons, grants, jobs, bounties and everything happening across Web3.", type: "website", siteName: "Dotspot" },
  twitter: { card: "summary_large_image", title: "Dotspot — Find your next Web3 opportunity", description: "Discover hackathons, grants, jobs, bounties and everything happening across Web3." },
  robots: { index: true, follow: true },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { lastSyncedAt, demoMode } = await getOpportunities();
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} ${instrument.variable} ${geist.variable} ${jetbrains.variable} font-sans`}>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem('dotspot.theme');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark')}catch(e){}`,
          }}
        />
        <StoreProvider>
          <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-white">Skip to content</a>
          <ChromeGate
            header={<>
              <Header />
              {demoMode && (
                <div className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-center text-xs text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-200" role="status">
                  <Info size={13} className="mr-1.5 inline -mt-0.5" />
                  Demo dataset — Supabase is not configured yet, so listings below are clearly-labelled sample data. Add your Supabase keys (see README) to load live opportunities.
                  {lastSyncedAt && <span className="hidden sm:inline"> · Last synced {formatDateTime(lastSyncedAt)}</span>}
                </div>
              )}
            </>}
            footer={<Footer lastSyncedAt={lastSyncedAt} demoMode={demoMode} />}
          >
            {children}
          </ChromeGate>
          <BackToTop />
          <CommandPalette />
          <MobileBottomNav />
        </StoreProvider>
      </body>
    </html>
  );
}
