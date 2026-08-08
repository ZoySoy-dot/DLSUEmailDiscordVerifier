import type { Metadata } from "next";
import { Inter, Instrument_Serif } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-serif",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Discord Verification",
  description:
    "Verify your DLSU Google account to gain access to the Discord server.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${instrumentSerif.variable}`}>
      <body className="font-sans antialiased">
        <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
          <div className="animate-glow absolute left-1/2 top-1/2 h-[720px] w-[720px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-dlsu/30 blur-[140px]" />
          <div className="absolute -bottom-48 -right-48 h-[420px] w-[420px] rounded-full bg-dlsu-light/10 blur-[110px]" />
          <div className="absolute -top-40 -left-40 h-[380px] w-[380px] rounded-full bg-dlsu/15 blur-[110px]" />
        </div>

        <main className="relative flex min-h-[100svh] items-center justify-center px-4 py-10">
          {children}
        </main>
      </body>
    </html>
  );
}
