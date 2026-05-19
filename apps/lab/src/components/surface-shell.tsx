"use client";

import { useState } from "react";
import { SURFACES, type Capability, type SurfaceMeta } from "@/lib/surfaces";
import { useRun } from "@/lib/use-run";
import { Play, Hash, BadgeCheck, AlertCircle, Cpu, Zap } from "lucide-react";

export function SurfaceShell({
  capabilityKey,
  defaultSubject
}: {
  capabilityKey: Capability;
  defaultSubject: string;
}) {
  const meta = SURFACES.find((s) => s.key === capabilityKey) as SurfaceMeta;
  const [subject, setSubject] = useState(defaultSubject);
  const [chain, setChain] = useState("ethereum");
  const run = useRun(meta.key);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (subject.length >= 4 && !run.running) run.start(subject, chain);
  };

  const ModelBadge = meta.modelHint === "Flash" ? Zap : Cpu;

  return (
    <div className="flex-1 min-h-screen relative">
      <div className="gridline absolute inset-0 opacity-30 pointer-events-none" />
      <div className="relative px-6 lg:px-10 py-8 max-w-6xl mx-auto">
        <header className="flex items-center gap-3 mb-2">
          <meta.icon className="text-argos-cyan" size={22} />
          <h1 className="text-2xl font-bold">{meta.label}</h1>
          <span className="ml-auto inline-flex items-center gap-1.5 px-2 py-1 rounded border border-ink-600 bg-ink-800 text-[10px] font-mono text-text-dim">
            <ModelBadge size={11} className="text-argos-violet" />
            MiMo V2.5 {meta.modelHint}
          </span>
        </header>
        <p className="text-text-dim text-sm mb-6">{meta.blurb}</p>

        <form
          onSubmit={onSubmit}
          className="flex flex-col sm:flex-row gap-2 mb-6 p-3 rounded-lg border border-ink-600 bg-ink-800/60"
        >
          <select
            value={chain}
            onChange={(e) => setChain(e.target.value)}
            className="bg-ink-900 border border-ink-600 rounded px-3 py-2 text-sm font-mono"
          >
            <option value="ethereum">ethereum</option>
            <option value="base">base</option>
            <option value="solana">solana</option>
          </select>
          <input
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder={meta.inputPlaceholder}
            className="flex-1 bg-ink-900 border border-ink-600 rounded px-3 py-2 text-sm font-mono placeholder:text-text-mute focus:outline-none focus:border-argos-cyan"
          />
          <button
            type="submit"
            disabled={run.running || subject.length < 4}
            className="inline-flex items-center justify-center gap-2 rounded px-4 py-2 text-sm font-medium bg-argos-cyan/10 text-argos-cyan border border-argos-cyan/40 hover:bg-argos-cyan/20 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Play size={14} />
            {run.running ? "investigating…" : "investigate"}
          </button>
        </form>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <section className="md:col-span-2 rounded-lg border border-ink-600 bg-ink-800/40 p-5">
            <h2 className="text-sm font-mono text-text-dim mb-3">finding</h2>
            {run.finding ? (
              <div className="space-y-3">
                <div className="text-lg font-medium leading-snug">{run.finding.summary}</div>
                <div className="text-sm text-text-dim leading-relaxed">{run.finding.detail}</div>
                <div className="flex items-center gap-3 text-xs font-mono pt-2 border-t border-ink-600/60">
                  <span className="text-text-mute">confidence</span>
                  <span className="text-argos-cyan">{(run.finding.confidence * 100).toFixed(0)}%</span>
                  <span className="text-text-mute">·</span>
                  <span className="text-text-mute">citations</span>
                  <span className="text-argos-violet">{run.finding.citations.length}</span>
                </div>
              </div>
            ) : (
              <EmptyHint running={run.running} />
            )}
          </section>

          <aside className="rounded-lg border border-ink-600 bg-ink-800/40 p-5">
            <h2 className="text-sm font-mono text-text-dim mb-3">tool calls</h2>
            {run.plan.length === 0 ? (
              <p className="text-xs text-text-mute font-mono">awaiting plan…</p>
            ) : (
              <ul className="space-y-1.5 text-xs font-mono">
                {run.plan.map((p) => {
                  const t = run.tools.find((x) => x.name === p);
                  return (
                    <li key={p} className="flex items-center gap-2">
                      {t?.ok ? (
                        <BadgeCheck size={12} className="text-argos-cyan" />
                      ) : t ? (
                        <AlertCircle size={12} className="text-argos-amber" />
                      ) : (
                        <span className="inline-block size-2 rounded-full bg-ink-500 animate-pulseSoft" />
                      )}
                      <span className="text-text-dim">{p}</span>
                      {t && <span className="ml-auto text-text-mute">{t.elapsedMs}ms</span>}
                    </li>
                  );
                })}
              </ul>
            )}
          </aside>
        </div>

        {run.finding && (
          <section className="mt-4 rounded-lg border border-ink-600 bg-ink-800/40 p-5">
            <h2 className="text-sm font-mono text-text-dim mb-3">citations</h2>
            <ul className="space-y-1.5 text-xs font-mono">
              {run.finding.citations.map((c, i) => (
                <li key={i} className="flex gap-3">
                  <span className="px-1.5 py-0.5 rounded bg-argos-cyan/10 text-argos-cyan">
                    {c.kind}
                  </span>
                  <span className="text-text-dim">{c.ref}</span>
                  {c.note && <span className="text-text-mute">— {c.note}</span>}
                </li>
              ))}
            </ul>
          </section>
        )}

        {run.attestation && (
          <section className="mt-4 rounded-lg border border-argos-violet/30 bg-argos-violet/5 p-5">
            <h2 className="text-sm font-mono text-argos-violet mb-3 flex items-center gap-2">
              <Cpu size={14} />
              attestation · {run.attestation.model}
            </h2>
            <ul className="space-y-1.5 text-xs font-mono text-text-dim">
              {run.attestation.reasoning.map((r, i) => (
                <li key={i} className="flex gap-2">
                  <span className="text-argos-violet">{i + 1}.</span>
                  {r}
                </li>
              ))}
            </ul>
          </section>
        )}

        {run.seal && (
          <section className="mt-4 rounded-lg border border-argos-cyan/30 bg-argos-cyan/5 p-5">
            <h2 className="text-sm font-mono text-argos-cyan mb-3 flex items-center gap-2">
              <Hash size={14} />
              evidence bundle sealed
            </h2>
            <code className="block text-xs text-text-dim break-all font-mono">{run.seal.hash}</code>
            <p className="mt-2 text-[11px] text-text-mute font-mono">
              SHA256 over (snapshot ‖ attestation). Reproducible from raw on-chain data.
            </p>
          </section>
        )}
      </div>
    </div>
  );
}

function EmptyHint({ running }: { running: boolean }) {
  if (running) {
    return (
      <div className="flex items-center gap-2 text-sm text-text-mute font-mono">
        <span className="inline-block size-2 rounded-full bg-argos-cyan animate-pulseSoft" />
        agent loop running — verify · snapshot · attest · seal
      </div>
    );
  }
  return (
    <p className="text-sm text-text-mute leading-relaxed">
      Submit a subject above. ARGOS plans the tool sequence, fetches typed evidence, runs MiMo
      narration over the snapshot, and seals the result as a SHA256-verified bundle.
    </p>
  );
}
