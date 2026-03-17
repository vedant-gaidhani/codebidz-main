import type { Metadata } from "next";
import Script from "next/script";
import { Bebas_Neue, DM_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { FloatingNav } from "@/components/FloatingNav";
import { GlobalOverlays } from "@/components/GlobalOverlays";
import { FloatingVoiceChat } from "@/components/FloatingVoiceChat";
import { LenisProvider } from "@/components/LenisProvider";
import { Toaster } from "react-hot-toast";
import { AuthInitializer } from "@/components/AuthInitializer";

const bebasNeue = Bebas_Neue({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-bebas",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
});

import { Navbar } from "@/components/Navbar";

export const metadata: Metadata = {
  title: "CODEBIDZ | Immersive Auction Marketplace",
  description: "High-stakes digital luxury auction platform.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${bebasNeue.variable} ${dmSans.variable} ${jetbrainsMono.variable} antialiased bg-cb-core text-white`}
      >
        <Script src="https://meet.jit.si/external_api.js" strategy="lazyOnload" />
        <LenisProvider>
          <AuthInitializer>
            <Navbar />
            {children}
            <FloatingNav />
            <GlobalOverlays />
            <FloatingVoiceChat />
            <Toaster
              position="top-right"
              toastOptions={{
                className: '',
                style: {
                  zIndex: 99999,
                  background: 'transparent',
                  boxShadow: 'none',
                  padding: 0
                }
              }}
            />
          </AuthInitializer>
        </LenisProvider>
      </body>
    </html>
  );
}
