import { ArrowRight, Cpu, Eye, Hash, ShieldCheck, Telescope, Waves, Zap } from "lucide-react";
import Link from "next/link";

const SURFACES = [
  { label: "Forensic Replayer", blurb: "opcode-by-opcode, narrated", model: "Pro" },
  { label: "Wallet DNA", blurb: "behavior cluster + reasoned profile", model: "Pro" },
  { label: "Postmortem", blurb: "root cause + attacker timeline", model: "Pro" },
  { label: "Mempool Whisperer", blurb: "predictive risk on pending tx", model: "Flash" },
  { label: "Demystifier", blurb: "unverified bytecode → English", model: "Pro" },
  { label: "Money Flow", blurb: "multi-hop trace through mixers", model: "Pro" },
  { label: "Sanction Tracer", blurb: "OFAC proximity, cited", model: "Flash" },
  { label: "Counterfactual", blurb: "replay alternate timelines", model: "Pro" },
  { label: "Anomaly Hunter", blurb: "wash trade, rug patterns", model: "Flash" },
  { label: "Risk Oracle", blurb: "24h forward risk, cited features", model: "Pro" }
];

export default function Landing() {
  return (
    <main className="relative">
      <div className="gridline absolute inset-0 opacity-20 pointer-events-none" />
      <div className="glow absolute inset-0 pointer-events-none" />

      <nav className="relative px-6 lg:px-10 h-16 flex items-center justify-between border-b border-ink-600/60">
        <div className="flex items-center gap-2 text-argos-cyan">
          <Telescope size={18} />
          <span className="font-mono font-bold tracking-widest">ARGOS</span>
        </div>
        <div className="flex items-center gap-3 text-xs font-mono text-text-dim">
          <Link href="/manifesto" className="hover:text-argos-cyan">manifesto</Link>
          <Link href="/protocol" className="hover:text-argos-cyan">protocol</Link>
          <a href="https://github.com/argoswork-lab/argos" className="hover:text-argos-cyan">github</a>
          <a
            href="https://argos-lab.vercel.app"
            className="ml-3 inline-flex items-center gap-1 px-3 py-1.5 rounded border border-argos-cyan/40 text-argos-cyan hover:bg-argos-cyan/10"
          >
            launch lab <ArrowRight size={12} />
          </a>
        </div>
      </nav>

      <section className="relative px-6 lg:px-10 py-20 max-w-6xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-ink-600 text-[11px] font-mono text-text-dim mb-6">
          <span className="size-1.5 rounded-full bg-argos-cyan animate-pulseSoft" />
          built for MiMo 100T · powered by MiMo V2.5 Pro
        </div>
        <h1 className="text-5xl md:text-6xl font-bold tracking-tight leading-[1.05] max-w-3xl">
          See the chain.
          <br />
          <span className="text-argos-cyan">Read the trace.</span>
          <br />
          Know the story.
        </h1>
        <p className="mt-6 text-text-dim text-lg max-w-2xl leading-relaxed">
          ARGOS is the AI-native forensics & predictive intelligence platform for Web3. Replay any
          tx opcode-by-opcode, profile any wallet, predict the next mempool move, and seal every
          finding as a SHA256-verified evidence bundle.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <a
            href="https://argos-lab.vercel.app"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-md bg-argos-cyan text-ink-900 font-medium hover:bg-argos-cyan/90"
          >
            launch the lab <ArrowRight size={16} />
          </a>
          <a
            href="https://github.com/argoswork-lab/argos"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-md border border-ink-600 text-text-dim hover:border-argos-cyan/40 hover:text-argos-cyan"
          >
            read the source
          </a>
        </div>

        <FakeTerminal />
      </section>

      <section className="relative px-6 lg:px-10 py-16 max-w-6xl mx-auto">
        <h2 className="text-2xl font-bold mb-8">Ten investigation surfaces. One agent loop.</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3">
          {SURFACES.map((s) => (
            <div
              key={s.label}
              className="rounded-md border border-ink-600 bg-ink-800/50 p-4 hover:border-argos-cyan/40 transition-colors"
            >
              <div className="flex items-center gap-2 mb-1">
                <h3 className="text-sm font-medium">{s.label}</h3>
                <span
                  className={`ml-auto text-[9px] font-mono ${
                    s.model === "Flash" ? "text-argos-amber" : "text-argos-violet"
                  }`}
                >
                  {s.model}
                </span>
              </div>
              <p className="text-xs text-text-dim leading-relaxed">{s.blurb}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="relative px-6 lg:px-10 py-16 max-w-6xl mx-auto">
        <h2 className="text-2xl font-bold mb-8">Why MiMo</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Pillar
            icon={<Cpu size={18} />}
            title="Long-chain reasoning"
            body="40-hop money flows. 12–30 tool calls per investigation. MiMo holds the trace."
            tone="violet"
          />
          <Pillar
            icon={<Eye size={18} />}
            title="Code understanding"
            body="EVM bytecode, decompiled IR, Solana programs — read & explained without losing fidelity."
            tone="cyan"
          />
          <Pillar
            icon={<Zap size={18} />}
            title="Throughput economics"
            body="3.2k mempool tx/min on MiMo Flash. Sub-cent per classification. Live monitors stay deployable."
            tone="amber"
          />
        </div>
      </section>

      <section className="relative px-6 lg:px-10 py-16 max-w-6xl mx-auto border-t border-ink-600/60">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-start">
          <div>
            <h2 className="text-2xl font-bold mb-4">Custody Protocol</h2>
            <p className="text-text-dim leading-relaxed mb-4">
              Every ARGOS finding passes four gates, in order: <strong>verify → snapshot → attest
              → seal</strong>. Bypass paths do not exist. The lab refuses to publish unsealed
              findings; the CLI refuses to print without <code className="term text-argos-cyan">--draft</code>.
            </p>
            <p className="text-text-dim leading-relaxed">
              Every claim cites an opcode index, a log topic, a graph edge, or a sanction list
              entry — never a hand-wave. This is what separates a chatbot wrapper from an
              investigation tool.
            </p>
          </div>
          <pre className="rounded-md bg-ink-800/80 border border-ink-600 p-4 text-xs term text-text-dim overflow-auto">
{`async def seal(finding, agent):
    await verify(finding.tx_hash, finding.chain)   # 1
    snap        = await snapshot(finding)           # 2
    attestation = await agent.attest(finding, snap) # 3
    bundle      = bundle_with_hash(snap,            # 4
                                   attestation)
    return bundle`}
          </pre>
        </div>
      </section>

      <section className="relative px-6 lg:px-10 py-16 max-w-6xl mx-auto border-t border-ink-600/60">
        <h2 className="text-2xl font-bold mb-8">By the numbers</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Stat label="P50 first token" value="0.9s" />
          <Stat label="Replay rate" value="1,400 ops/s" />
          <Stat label="Mempool throughput" value="3.2k tx/min" />
          <Stat label="Cost / investigation" value="~$0.024" />
        </div>
      </section>

      <footer className="relative px-6 lg:px-10 py-10 border-t border-ink-600/60 text-xs font-mono text-text-mute">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-argos-cyan">
            <Telescope size={14} />
            <span className="font-bold tracking-widest">ARGOS</span>
            <span className="text-text-mute">— forensic agent runtime</span>
          </div>
          <div className="flex items-center gap-4">
            <a href="https://github.com/argoswork-lab/argos" className="hover:text-argos-cyan">github</a>
            <Link href="/manifesto" className="hover:text-argos-cyan">manifesto</Link>
            <Link href="/protocol" className="hover:text-argos-cyan">protocol</Link>
          </div>
        </div>
      </footer>
    </main>
  );
}

function Pillar({
  icon,
  title,
  body,
  tone
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
  tone: "cyan" | "violet" | "amber";
}) {
  const color =
    tone === "cyan" ? "text-argos-cyan" : tone === "violet" ? "text-argos-violet" : "text-argos-amber";
  return (
    <div className="rounded-md border border-ink-600 bg-ink-800/50 p-5">
      <div className={`flex items-center gap-2 mb-2 ${color}`}>{icon}<span className="font-medium">{title}</span></div>
      <p className="text-sm text-text-dim leading-relaxed">{body}</p>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-ink-600 bg-ink-800/50 p-5">
      <div className="text-2xl font-bold text-argos-cyan">{value}</div>
      <div className="text-xs font-mono text-text-mute mt-1">{label}</div>
    </div>
  );
}

function FakeTerminal() {
  const lines = [
    { p: "$", t: "argos postmortem 0xabc... --seal", c: "text-argos-cyan" },
    { p: "▸", t: "planned 2 tool call(s)", c: "text-text-dim" },
    { p: "✓", t: "evm.trace            (412 ms)", c: "text-text-dim" },
    { p: "✓", t: "graph.trace_hops     (622 ms)", c: "text-text-dim" },
    { p: "▸", t: "finding: Reentrancy in withdraw() — 1,380 ETH drained", c: "text-argos-amber" },
    { p: "▸", t: "confidence: 0.95 · citations: 4", c: "text-text-dim" },
    { p: "▸", t: "attestation: mimo-v2.5-pro (3 reasoning steps)", c: "text-argos-violet" },
    { p: "✓", t: "sealed evidence/postmortem-0xabc-7fa31c2e.json", c: "text-argos-cyan" }
  ];
  return (
    <div className="mt-12 rounded-lg border border-ink-600 bg-ink-800/70 backdrop-blur shadow-[0_0_60px_-20px_rgba(122,252,255,0.25)]">
      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-ink-600">
        <span className="size-2.5 rounded-full bg-red-400/70" />
        <span className="size-2.5 rounded-full bg-yellow-400/70" />
        <span className="size-2.5 rounded-full bg-green-400/70" />
        <span className="ml-2 text-[11px] font-mono text-text-mute">argos · forensic terminal</span>
        <span className="ml-auto text-[10px] font-mono text-argos-cyan">●&nbsp;custody active</span>
      </div>
      <div className="p-5 font-mono text-[12.5px] leading-relaxed">
        {lines.map((l, i) => (
          <div key={i} className="flex gap-3">
            <span className="text-argos-violet w-3 shrink-0">{l.p}</span>
            <span className={l.c}>{l.t}</span>
          </div>
        ))}
        <div className="flex gap-3 mt-1">
          <span className="text-argos-cyan w-3 shrink-0">$</span>
          <span className="text-text-dim">_</span>
          <span className="inline-block w-2 h-4 bg-argos-cyan animate-pulseSoft" />
        </div>
      </div>
    </div>
  );
}
