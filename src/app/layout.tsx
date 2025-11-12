// app/layout.tsx  (or wherever your RootLayout lives)
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "./Providers";
import { SoundManagerProvider } from "@/context/SoundManagerContext";
import HydrationFix from "@/components/HydrationFix";
import { PerformanceOptimizer } from "@/components/PerformanceOptimizer";

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
});

export const metadata: Metadata = {
  title: "Black Bingo",
  description: "Black Bingo Game",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body
        className={`${geist.variable} ${geistMono.variable} antialiased`}
        suppressHydrationWarning={true}
      >
        <Providers>
          <SoundManagerProvider>
            <HydrationFix />
            <PerformanceOptimizer isAuthenticated={false} />
            {children}
          </SoundManagerProvider>
        </Providers>
      </body>
    </html>
  );
}
