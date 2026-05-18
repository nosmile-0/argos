import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ARGOS — Forensic Lab",
  description:
    "On-chain forensics & predictive intelligence. Replay any tx, profile any wallet, predict the next mempool move. Powered by MiMo V2.5 Pro.",
  openGraph: {
    title: "ARGOS — Forensic Lab",
    description: "See the chain. Read the trace. Know the story.",
    url: "https://argos-lab.vercel.app",
    siteName: "ARGOS"
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-ink-900 text-text-primary antialiased">
        {children}
      </body>
    </html>
  );
}
