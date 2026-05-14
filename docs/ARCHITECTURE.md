# Architecture

> ARGOS is a forensic agent runtime. The architecture is shaped by one constraint: **every claim must be reproducible from raw on-chain data, and every reasoning chain must be sealed.**

## Layers

```
┌─────────────────────────────────────────────────────────────┐
│  Surfaces                                                    │
│  apps/lab (UI) · apps/cli (terminal) · cron monitors        │
├─────────────────────────────────────────────────────────────┤
│  Agent Runtime (packages/core)                               │
│  ┌───────────┐  ┌───────────┐  ┌───────────┐  ┌──────────┐ │
│  │  Router   │  │   Tools   │  │ Custody   │  │  Sinks   │ │
│  │  (MiMo)   │  │ (adapters)│  │ Protocol  │  │ (telegram│ │
│  │           │  │           │  │           │  │ /discord)│ │
│  └───────────┘  └───────────┘  └───────────┘  └──────────┘ │
├─────────────────────────────────────────────────────────────┤
│  Forensic Primitives (packages/forensics)                    │
│  replay · decompile · graph · mempool                        │
├─────────────────────────────────────────────────────────────┤
│  Data Sources                                                │
│  archive RPC · mempool relay · public sanction lists         │
└─────────────────────────────────────────────────────────────┘
```

## Agent Loop

The forensic agent is a deterministic state machine wrapped around a streaming model call:

1. **Question** — natural language input from operator
2. **Router** — picks MiMo model variant (Pro / Flash / Omni) per capability
3. **Evidence** — adapters fetch raw trace, bytecode, graph, mempool
4. **Custody** — verify → snapshot → attest → seal
5. **Narrate** — stream tokens to surface, emit JSON evidence bundle

The loop is identical in `apps/lab`, `apps/cli`, and cron monitors. Composing capabilities means adding a tool to `packages/core/agent/tools/` — every surface inherits it.

## Why MiMo

- **MiMo V2.5 Pro** — long-chain reasoning. Postmortems, counterfactual replays, decompile narration, multi-hop trace explanations.
- **MiMo V2.5 Flash** — throughput. Mempool risk classification (~3.2k tx/min), anomaly tagging, sanction proximity scoring.
- **MiMo Omni** — multimodal. Chart screenshots, contract source highlights, evidence-bundle visualizations.

The router (`packages/core/router/`) is declarative. Each capability declares its preferred variant and a fallback chain. Transient failures degrade gracefully — a Pro outage routes to Flash + chain-of-thought prompt, never to a different vendor.

## Custody Protocol

The single non-negotiable invariant: **a finding without a sealed bundle is not a finding.**

```python
async def seal(finding: Finding, agent: Agent) -> EvidenceBundle:
    await verify(finding.tx_hash, finding.chain)
    snap = await snapshot(finding)
    attestation = await agent.attest(finding, snap)
    bundle = bundle_with_hash(snap, attestation)
    return bundle
```

Every gate is enforced in code, not convention:

- `verify` — tx exists on canonical chain, block is finalized
- `snapshot` — immutable JSON of all evidence pulled (trace, logs, code)
- `attest` — MiMo emits structured reasoning chain over the snapshot
- `seal` — SHA256 over `(snapshot || attestation)`, embedded in bundle

The lab UI refuses to render a postmortem as `published` without a custody hash. The CLI refuses to print a finding without `--seal` or `--draft`.

## Surfaces

Each surface is a thin presentation layer over the same agent:

| Surface | MiMo variant | Key tools |
|---|---|---|
| Replayer | V2.5 Pro | `evm.trace`, `decompile.frame_explain` |
| Profiler | V2.5 Pro | `graph.cluster`, `heuristics.score` |
| Postmortem | V2.5 Pro | `evm.trace`, `evm.diff_state`, `graph.attacker_path` |
| Mempool | V2.5 Flash | `mempool.classify`, `simulate.fast` |
| Demystifier | V2.5 Pro | `decompile.bytecode`, `decompile.narrate` |
| Money Flow | V2.5 Pro | `graph.trace_hops`, `graph.detect_mixers` |
| Sanction | V2.5 Flash | `sanction.proximity` |
| Counterfactual | V2.5 Pro | `simulate.alternate`, `evm.trace` |
| Anomaly | V2.5 Flash | `graph.anomaly_score` |
| Risk Oracle | V2.5 Pro | `composite.risk_24h` |

## Data Sources

- **Archive RPC** — public endpoints (Llamanodes, Ankr, Helius for Solana). Adapters cache aggressively.
- **Mempool relay** — light gossip client subscribing to public peers; falls back to public Blocknative / bloXroute streams when needed.
- **Sanction lists** — OFAC SDN list (US Treasury), UK OFSI, EU consolidated. Mirrored daily into `packages/forensics/sanction/`.

No private API keys are required for the demo path. Production deployments can swap in dedicated archive providers via `.env`.

## Deployment

- **Lab + Landing**: Vercel Edge runtime. Streaming SSE end-to-end.
- **CLI**: distributed via PyPI (`pip install argos-cli`) and homebrew (`brew install argos`).
- **Monitors**: each cron runs the same agent loop with a fixed prompt; output streamed to sink.

## Non-goals

ARGOS deliberately does not:

- Hold custody. Read-only by design — no signing, no key management.
- Trade. No order routing, no DEX adapters as actuators.
- Index. We replay on demand from archive nodes; we do not maintain a parallel index.

These constraints keep the surface honest. Every tool earns its place by serving an investigation, not a transaction.
