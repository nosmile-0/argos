import Link from "next/link";
import { Sidebar } from "@/components/sidebar";
import { SURFACES } from "@/lib/surfaces";

export default function LabHome() {
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex-1 relative">
        <div className="gridline absolute inset-0 opacity-30 pointer-events-none" />
        <div className="relative px-6 lg:px-10 py-10 max-w-6xl mx-auto">
          <header className="mb-8">
            <h1 className="text-3xl font-bold tracking-tight">Forensic Lab</h1>
            <p className="text-text-dim mt-2 max-w-2xl">
              Ten investigation surfaces, one agent loop, every finding sealed. Pick a tool to
              start, or jump straight into a postmortem.
            </p>
          </header>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
            {SURFACES.map((s) => (
              <Link
                key={s.key}
                href={s.href}
                className="group block p-5 rounded-lg border border-ink-600 bg-ink-800/40 hover:bg-ink-800 hover:border-argos-cyan/40 transition-colors"
              >
                <div className="flex items-center gap-3 mb-2">
                  <s.icon size={18} className="text-argos-cyan" />
                  <h3 className="font-medium">{s.label}</h3>
                  <span
                    className={`ml-auto text-[9px] font-mono ${
                      s.modelHint === "Flash" ? "text-argos-amber" : "text-argos-violet"
                    }`}
                  >
                    {s.modelHint}
                  </span>
                </div>
                <p className="text-xs text-text-dim leading-relaxed">{s.blurb}</p>
              </Link>
            ))}
          </div>

          <footer className="mt-10 text-xs text-text-mute font-mono">
            <span className="text-argos-cyan">●</span> custody protocol: verify → snapshot → attest
            → seal. Every output ships with a SHA256 bundle.
          </footer>
        </div>
      </div>
    </div>
  );
}
