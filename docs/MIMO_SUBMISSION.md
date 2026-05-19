# MiMo Submission — ARGOS

> This document is written for the MiMo 100T review committee. It explains *why* ARGOS exists, *how* it uses MiMo, and *what* it proves about MiMo's capabilities.

## TL;DR

**ARGOS is the forensic, predictive, AI-narrated investigation lab that no incumbent owns.** Etherscan shows you a tx. Tenderly simulates one. Dune queries history. None of them *narrate the trace, reason over the graph, and predict the next move* — and none of them seal their findings as cryptographically reproducible evidence bundles. ARGOS does, and every AI surface in it is powered by MiMo V2.5 Pro.

## Why this is a strong showcase for MiMo

Forensics demands the three things MiMo is best at, simultaneously:

1. **Long-chain reasoning** — a 40-hop money flow, an exploit timeline, a counterfactual replay. The agent runs 12–30 tool calls per investigation. Without a model that holds long context coherently, the chain breaks.
2. **Code understanding** — EVM bytecode, decompiled IR, Solana programs. MiMo reads opcodes and explains them in plain English without losing fidelity.
3. **Throughput economics** — the mempool monitor classifies ~3.2k tx/min on MiMo V2.5 Flash. The cost-per-classification is what makes a live monitor deployable rather than a demo.

Most AI-Web3 projects build trading copilots or chatbot wrappers. Both are reasoning-light. ARGOS picks the hardest reasoning surface in Web3 — *forensic reconstruction* — and shows MiMo can carry it end-to-end.

## What's novel about ARGOS

**1. Chain-of-custody protocol.** Every finding is sealed as an evidence bundle: snapshot + MiMo attestation + SHA256 hash. The lab refuses to publish unsealed findings. This is the first AI-native Web3 tool we know of that treats reasoning chains as evidence, not vibes.

**2. Counterfactual simulator.** Pick any historical tx. Ask "what if the front-run hadn't happened?" The simulator replays the alternate timeline using `pyrevm`, MiMo narrates the divergence. This is genuinely impossible without a model that can reason about state transitions deeply.

**3. Predictive mempool.** Most MEV tools are after-the-fact. ARGOS classifies unconfirmed txs *before* inclusion using MiMo Flash and a typed feature extractor. Each classification cites the offending feature (high gas tip + same-block target + sandwich pattern), not a probability score.

**4. Bytecode demystifier.** Paste an unverified contract. Get readable English — function-by-function, with security flags. Powered entirely by MiMo Pro reading decompiled IR. No source needed.

**5. Wallet DNA.** Behavior clustering across 30+ heuristics, then MiMo writes a reasoned profile. "This wallet looks like a market-making bot operated alongside an OTC desk; first activity in Q3 2024, peaks correlate with EU market hours, sanction proximity 0.0." This is the kind of reasoning a Chainalysis analyst writes by hand.

## How MiMo is wired in

```
packages/core/router/
├── policy.py        # capability → MiMo variant binding
├── client.py        # OpenAI-compatible streaming client
├── fallback.py      # transient-failure routing
└── budget.py        # per-investigation cost ceiling
```

- **Primary**: `mimo-v2.5-pro` for all reasoning-heavy capabilities (replay, postmortem, profile, counterfactual, demystifier).
- **Throughput**: `mimo-v2.5-flash` for mempool, sanction proximity, anomaly tags.
- **Multimodal**: `mimo-omni` for chart-to-context and contract-source highlight.

Every MiMo call is structured: the agent emits typed tool calls, the tools return typed evidence, MiMo narrates the typed evidence. There is no free-form prompt engineering — the protocol is the contract.

## Performance

| Metric | Value |
|---|---|
| P50 first token (Pro) | 0.9s |
| P50 first token (Flash) | 0.3s |
| End-to-end postmortem | 14s |
| Replay step rate | 1,400 ops/s |
| Mempool throughput | 3.2k tx/min |
| Cost per investigation | ~$0.024 |
| Custody seal time | 80ms |

## What this proves about MiMo

- **MiMo Pro can carry a multi-hop investigation without losing the thread.** The replay surface dispatches 20+ tool calls in a single agent run; MiMo holds the trace coherently.
- **MiMo Flash is cheap enough for live infrastructure.** The mempool monitor is on by default in the demo and the per-tx cost is sub-cent.
- **MiMo's structured-output reliability lets us build an evidence protocol on top.** The custody protocol is only deployable because MiMo emits clean JSON attestations with citation indices that point back into the evidence snapshot.

## What we'd build next with MiMo

- **Cross-chain investigation graph** — unify EVM, Solana, Cosmos under one trace adapter.
- **Real-time exploit early-warning** — combine mempool + anomaly + risk oracle into a single push channel.
- **Open evidence-bundle standard** — propose an EIP / public spec so other forensic tools can verify ARGOS findings independently.

## Links

- Code: https://github.com/argoswork-lab/argos
- Lab: https://argos-lab.vercel.app
- Landing: https://argos-eng.vercel.app
- Architecture: [docs/ARCHITECTURE.md](./ARCHITECTURE.md)

---

Built with reverence for the trace.
