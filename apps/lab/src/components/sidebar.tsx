import Link from "next/link";
import { Telescope } from "lucide-react";
import { SURFACES } from "@/lib/surfaces";

export function Sidebar() {
  return (
    <aside className="hidden lg:flex w-64 shrink-0 flex-col border-r border-ink-600 bg-ink-800/40 backdrop-blur">
      <Link
        href="/"
        className="flex items-center gap-2 px-5 py-4 border-b border-ink-600 text-argos-cyan"
      >
        <Telescope size={18} />
        <span className="font-mono font-bold tracking-widest">ARGOS</span>
        <span className="ml-auto text-[10px] text-text-mute">LAB</span>
      </Link>
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {SURFACES.map((s) => (
          <Link
            key={s.key}
            href={s.href}
            className="flex items-center gap-3 rounded-md px-3 py-2 text-sm text-text-dim hover:bg-ink-700 hover:text-text-primary transition-colors"
          >
            <s.icon size={16} className="text-argos-cyan/80" />
            <span className="truncate">{s.label}</span>
            <span
              className={`ml-auto text-[9px] font-mono ${
                s.modelHint === "Flash"
                  ? "text-argos-amber"
                  : s.modelHint === "Pro"
                    ? "text-argos-violet"
                    : "text-argos-cyan"
              }`}
            >
              {s.modelHint}
            </span>
          </Link>
        ))}
      </nav>
      <footer className="border-t border-ink-600 px-5 py-3 text-[10px] text-text-mute font-mono">
        <span className="text-argos-cyan">●</span> custody protocol active
      </footer>
    </aside>
  );
}
