import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ARGOS — See the chain. Read the trace. Know the story.",
  description:
    "On-chain forensics & predictive intelligence. Replay any tx opcode-by-opcode. Powered by MiMo V2.5 Pro.",
  openGraph: {
    title: "ARGOS",
    description: "On-chain forensics & predictive intelligence. Powered by MiMo V2.5 Pro.",
    url: "https://argos-eng.vercel.app",
    siteName: "ARGOS"
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-ink-900 text-[#e6edf6] antialiased">{children}</body>
    </html>
  );
}
