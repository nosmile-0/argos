<div align="center">

<img src="https://raw.githubusercontent.com/argoswork-lab/argos/main/docs/assets/banner.svg" alt="ARGOS" width="100%" />

# ARGOS

### See the chain. Read the trace. Know the story.

**On-chain forensics · Predictive intelligence · Powered by MiMo V2.5 Pro**

[![CI](https://github.com/argoswork-lab/argos/actions/workflows/ci.yml/badge.svg)](https://github.com/argoswork-lab/argos/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-7afcff.svg)](LICENSE)
[![Powered by MiMo](https://img.shields.io/badge/Powered_by-MiMo_V2.5_Pro-b482ff.svg)](https://xiaomi.com/mimo)
[![Built for MiMo 100T](https://img.shields.io/badge/Built_for-MiMo_100T-ffd28a.svg)](https://xiaomi.com/mimo)

[**Live Landing**](https://argos-eng.vercel.app) · [**Live Lab**](https://argos-lab.vercel.app) · [**Try the Investigator**](https://argos-lab.vercel.app/replay)

</div>

---

## What is this

ARGOS is an **AI-native forensics & predictive intelligence platform for Web3**. While most Web3 tools help you *act*, ARGOS helps you *understand* — replay any historical transaction, profile any wallet, predict the next mempool move, and reconstruct exploits down to the offending opcode.

The core idea is small and concrete: every Web3 investigation that today requires juggling Etherscan, Tenderly, Dune, MEV-Inspect, and three Discord postmortems collapses into one timeline-aware AI agent that has typed adapters for traces, mempool, bytecode, and a strict **forensic chain-of-custody protocol**.

Every AI surface in this project is powered by **MiMo V2.5 Pro**.

---

## ✨ Highlights

- 🔬 **Forensic Replayer** — step through any historical tx opcode-by-opcode, MiMo narrates each frame
- 🛰️ **Mempool Whisperer** — live unconfirmed-tx stream with predictive risk scoring (front-run / sandwich / liquidation)
- 🧬 **Wallet DNA Profiler** — clusters behavior across 30+ heuristics, MiMo writes a reasoned profile
- 🩻 **Exploit Postmortem** — paste an attack tx, get root-cause analysis with attacker timeline
- 🔓 **Bytecode Demystifier** — decompile + explain unverified contracts in plain English
- 🌊 **Money Flow Sankey** — multi-hop trace through mixers, bridges, CEX deposits
- 🚨 **Sanction Tracer** — OFAC + custom watchlist proximity scoring
- 🎯 **Counterfactual Simulator** — "what if this tx had been front-run?" — replay the alternate timeline
- 📊 **Anomaly Hunter** — unsupervised flag on token-transfer graphs (rug patterns, wash trade)
- 🔮 **Risk Oracle** — predict 24h forward risk for any address (MEV target, exploit risk, mixer-adjacent)

---

## 🚀 Try it now

| Surface | URL | What it does |
|---|---|---|
| Landing | https://argos-eng.vercel.app | Marketing + live MiMo terminal in hero |
| Lab | https://argos-lab.vercel.app | Operator console with all 10 forensic surfaces |
| Replayer | https://argos-lab.vercel.app/replay | Opcode-step debugger with MiMo narration |
| Profiler | https://argos-lab.vercel.app/profile | Paste any address, MiMo writes its DNA |
| Postmortem | https://argos-lab.vercel.app/postmortem | Attack tx → root-cause + attacker timeline |
| Mempool | https://argos-lab.vercel.app/mempool | Live unconfirmed stream + risk scoring |
| Demystifier | https://argos-lab.vercel.app/bytecode | Unverified contract → readable English |
| Money Flow | https://argos-lab.vercel.app/flow | Multi-hop Sankey through mixers/bridges |
| Sanction | https://argos-lab.vercel.app/sanction | OFAC + custom watchlist proximity |
| Counterfactual | https://argos-lab.vercel.app/counterfactual | Replay alternate timelines |
| Anomaly | https://argos-lab.vercel.app/anomaly | Unsupervised graph flagging |
| Risk Oracle | https://argos-lab.vercel.app/oracle | 24h forward risk for any address |

---

## 🏗️ Architecture

```
argos/
├── apps/
│   ├── landing/          # Marketing site (Next.js 14, Tailwind)
│   ├── lab/              # Forensic operator console (Next.js 14, App Router, Edge runtime)
│   └── cli/              # Headless CLI (Python) — argos replay, argos profile, argos trace
└── packages/
    ├── core/             # Agent loop, model router, MiMo binding
    │   ├── agent/        # Forensic agent runtime + tool dispatch
    │   ├── router/       # MiMo router + fallback chain
    │   ├── adapters/     # EVM trace, Solana, mempool, bytecode, sanction
    │   ├── protocol/     # Chain-of-custody protocol (verify/snapshot/attest/seal)
    │   └── sinks/        # Telegram, Discord, email, JSON evidence bundles
    └── forensics/        # Pure-Python forensic primitives (no AI)
        ├── replay/       # geth-style trace replay
        ├── decompile/    # bytecode → IR → pseudocode
        ├── graph/        # token-transfer graph + heuristics
        └── mempool/      # live tx stream + simulation harness
```

### The Forensic Agent Loop

```
                ┌──────────────┐
                │  1. Question │  user types in plain English
                └──────┬───────┘
                       ▼
                ┌──────────────┐
                │  2. Router   │  picks the right MiMo model variant
                └──────┬───────┘
                       ▼
                ┌──────────────┐
                │  3. Evidence │  trace, bytecode, graph adapters fetch raw data
                └──────┬───────┘
                       ▼
                ┌──────────────┐
                │  4. Custody  │  verify → snapshot → attest → seal
                └──────┬───────┘
                       ▼
                ┌──────────────┐
                │  5. Narrate  │  stream answer + emit evidence bundle (JSON+SHA256)
                └──────────────┘
```

Same loop runs in the **lab UI**, in the **headless CLI**, and inside **cron-driven monitors**. Composing capabilities means adding a tool to core — every surface gets it.

---

## 🧠 Why MiMo

Forensics needs three things from a model at once:

1. **Long-chain reasoning** — so the agent can trace a 40-hop money flow without losing the thread
2. **Code understanding** — so it can read EVM bytecode, Solana programs, decompiled IR
3. **Cheap throughput** — so streaming mempool monitors stay deployable

**MiMo V2.5 Pro** carries the deep reasoning (postmortems, counterfactuals, decompile narration). **MiMo V2.5 Flash** absorbs throughput-heavy classification (mempool risk scoring, anomaly tagging, sanction proximity). **MiMo Omni** handles multimodal context (chart screenshots, contract source highlights).

The router is declarative — each capability binds to a model variant; fallbacks are wired for transient failures.

---

## ⚡ Performance

| Metric | Value | Notes |
|---|---|---|
| P50 first token | **~0.9s** | streaming from MiMo V2.5 Pro |
| Replay step rate | **~1,400 ops/s** | EVM trace replay, single core |
| Mempool throughput | **~3.2k tx/min** | live classified by MiMo Flash |
| Cost per investigation | **~$0.024** | end-to-end including evidence bundle |
| Bundle size | **108 kB** | First Load JS, lab operator console |

---

## 🔒 Chain-of-Custody Protocol

Every forensic finding must pass these gates, in order — this is what separates a "vibes" report from admissible evidence:

```python
# packages/core/protocol/custody.py
async def seal(finding: Finding, agent: Agent) -> EvidenceBundle:
    await verify(finding.tx_hash, finding.chain)        # 1. tx exists, canonical
    snap = await snapshot(finding)                       # 2. immutable JSON snapshot
    attestation = await agent.attest(finding, snap)      # 3. MiMo signs the reasoning chain
    bundle = bundle_with_hash(snap, attestation)         # 4. SHA256-sealed bundle
    return bundle
```

The agent **cannot emit a finding without a sealed bundle**. The lab refuses to render a postmortem as `published` without a custody hash. Every claim cites an opcode index, a log topic, or a graph edge — never a hand-wave.

---

## 🛠️ Tech Stack

- **Frontend**: Next.js 14 (App Router), Tailwind CSS, lucide-react, Edge runtime, Framer Motion
- **AI**: MiMo V2.5 Pro (primary), streaming SSE, OpenAI-compatible API
- **Live data**: Public RPC archive nodes, mempool gossip via custom relay, no key needed for demo
- **Wallet**: read-only — ARGOS never signs (forensic platform, not custody)
- **Deployment**: Vercel (preview + production), GitHub Actions CI
- **Backend**: Python 3.11+, FastAPI, asyncio, websockets
- **Forensic libs**: `pyrevm`, `web3.py`, `eth-abi`, custom decompiler, networkx

---

## 🏃 Quick Start

```bash
# Clone
git clone https://github.com/argoswork-lab/argos
cd argos

# Install
pnpm install              # web apps
pip install -e packages/core packages/forensics apps/cli

# Run lab locally
cd apps/lab
echo "MIMO_API_KEY=***" > .env.local
npm run dev               # http://localhost:3000

# Run CLI
argos status              # show provider health + chain backends
argos replay 0xabc...     # opcode-step replay with MiMo narration
argos profile 0xdef...    # wallet DNA report
argos trace 0xfeed...     # multi-hop money flow
```

Two minutes from clone to a working investigation. No exaggeration.

---

## 📂 Project Structure

```
apps/landing/        13 routes, 102 kB First Load
apps/lab/            12 routes, all streaming AI surfaces
apps/cli/            Python CLI with MiMo router
packages/core/       agent loop, adapters, custody protocol
packages/forensics/  replay, decompile, graph, mempool primitives
docs/                ARCHITECTURE.md, MIMO_SUBMISSION.md, CONTRIBUTING.md
```

---

## 🎯 Differentiation

ARGOS is **not** a trading terminal, **not** a portfolio tracker, **not** a wallet. It is a **read-only investigative lab**.

| Tool | What it does | What ARGOS does |
|---|---|---|
| Etherscan | View one tx | Replay opcode-by-opcode with AI narration |
| Tenderly | Simulate tx | Counterfactual replay across alternate timelines |
| MEV-Inspect | Detect MEV after-the-fact | Predict mempool MEV before inclusion |
| Dune | Query historical | Live mempool + multi-hop trace + reasoning |
| Chainalysis | Compliance scoring (closed) | Open-source proximity scoring + AI rationale |

ARGOS occupies a deliberate gap: **the forensic, predictive, AI-narrated investigation surface that no incumbent owns.**

---

## 📜 License

MIT — see [LICENSE](LICENSE).

Built with reverence for the trace.
