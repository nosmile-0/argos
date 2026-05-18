/**
 * Mock backend for the lab. In production this proxies to argos-core via the
 * /api/run endpoint on the Python service. Here we ship a deterministic
 * fixture so the demo is offline-runnable, with the same shape the Python
 * agent emits — meaning the UI is identical when wired to live MiMo.
 */

import type { Capability } from "./surfaces";

export type Citation = {
  kind: "opcode" | "log" | "edge" | "address" | "sanction" | "block";
  ref: string;
  note?: string;
};

export type RunResult = {
  capability: Capability;
  chain: string;
  subject: string;
  summary: string;
  detail: string;
  confidence: number;
  citations: Citation[];
  toolCalls: { name: string; ok: boolean; elapsedMs: number }[];
  attestation: { model: string; reasoning: string[] };
  bundleHash: string;
};

const MIMO_PRO = "mimo-v2.5-pro";
const MIMO_FLASH = "mimo-v2.5-flash";

function fakeHash(seed: string): string {
  let h = 0xdeadbeef;
  for (const c of seed) h = (Math.imul(h ^ c.charCodeAt(0), 0x01000193) >>> 0) >>> 0;
  return Array.from({ length: 8 }, (_, i) => ((h * (i + 1)) >>> 0).toString(16).padStart(8, "0"))
    .join("")
    .slice(0, 64);
}

function pickModel(c: Capability): string {
  return c === "mempool" || c === "sanction" || c === "anomaly" ? MIMO_FLASH : MIMO_PRO;
}

const SHAPES: Record<
  Capability,
  (subject: string) => Pick<RunResult, "summary" | "detail" | "citations" | "toolCalls" | "attestation"> & {
    confidence: number;
  }
> = {
  replay: (s) => ({
    summary: "Trace replayed across 6 frames; 412 opcodes total.",
    detail:
      "The trace begins with withdraw(uint256) on the victim contract. Frame 0 reads the user balance via SLOAD, then calls into the attacker fallback (frame 1). The fallback re-enters the victim at frame 2 — a CALL at depth=3 to the same callee already on the stack — before the original SSTORE settles. This is the canonical Reentrancy-1 pattern.",
    confidence: 0.93,
    toolCalls: [{ name: "evm.trace", ok: true, elapsedMs: 412 }],
    citations: [
      { kind: "opcode", ref: "frame=0,pc=20,op=SLOAD", note: "balance read" },
      { kind: "opcode", ref: "frame=0,pc=30,op=CALL", note: "external call" },
      { kind: "opcode", ref: "frame=2,pc=30,op=CALL", note: "re-entry" }
    ],
    attestation: {
      model: MIMO_PRO,
      reasoning: [
        "Frame 0 CALL precedes SSTORE — classic check-effects-interaction violation.",
        "Frame 2 callee equals frame 0 callee with depth+2 — re-entry confirmed.",
        "No reentrancy guard SLOAD/SSTORE present in frame 0 prologue."
      ]
    }
  }),
  profile: (s) => ({
    summary: "Behavior consistent with market-making bot operated alongside an OTC desk.",
    detail:
      "Cluster of 47 addresses share a deployer + funding signature. Volume peaks correlate with EU market hours. 9 of 10 top counterparties are AMM routers; the remaining one is a known OTC desk. Sanction proximity 0.0.",
    confidence: 0.88,
    toolCalls: [
      { name: "graph.cluster", ok: true, elapsedMs: 312 },
      { name: "sanction.proximity", ok: true, elapsedMs: 88 }
    ],
    citations: [
      { kind: "address", ref: s, note: "cluster anchor" },
      { kind: "edge", ref: "deployer→cluster (47 addrs)" }
    ],
    attestation: {
      model: MIMO_PRO,
      reasoning: [
        "Deployer/funder signature matches across 47 addresses.",
        "Volume schedule (UTC) clusters at 0700–1700 — EU market hours.",
        "Top counterparties are AMM routers + 1 OTC desk; no exchange-deposit pattern."
      ]
    }
  }),
  postmortem: (s) => ({
    summary: "Reentrancy in withdraw() executed via fallback re-entry chain. Net: 1,380 ETH drained.",
    detail:
      "Attack tx triggers withdraw() at frame 0; the contract sends ETH before zeroing the balance, allowing the attacker fallback to re-enter at frame 2 and drain the pool. The attacker pre-funded gas from a Tornado Cash 1eth pool (5 hops earlier), then bridged exit funds via Wormhole.",
    confidence: 0.95,
    toolCalls: [
      { name: "evm.trace", ok: true, elapsedMs: 412 },
      { name: "graph.trace_hops", ok: true, elapsedMs: 622 }
    ],
    citations: [
      { kind: "opcode", ref: "frame=0,pc=30,op=CALL" },
      { kind: "opcode", ref: "frame=2,pc=30,op=CALL", note: "re-entry" },
      { kind: "edge", ref: "hop=4,bridge=wormhole" },
      { kind: "edge", ref: "hop=−5,mixer=tornado_cash" }
    ],
    attestation: {
      model: MIMO_PRO,
      reasoning: [
        "Re-entry confirmed via depth pattern.",
        "Funding hop traces back to TC 1eth pool 5 hops upstream.",
        "Exit path goes Wormhole → Solana SPL within 9 minutes of attack."
      ]
    }
  }),
  mempool: () => ({
    summary: "Pending tx classified as sandwich front-run (score 0.91).",
    detail:
      "High gas tip (120 gwei), 3 same-block competitors targeting the same WETH/USDC pool, selector matches swapExactTokensForETH on a known router. Cited features fired before block inclusion.",
    confidence: 0.91,
    toolCalls: [{ name: "mempool.classify", ok: true, elapsedMs: 38 }],
    citations: [{ kind: "block", ref: "mempool:pending" }],
    attestation: {
      model: MIMO_FLASH,
      reasoning: [
        "high_gas_tip > 50 gwei",
        "same_block_competitors >= 2",
        "victim_pair_match on WETH/USDC@uniswap_v3"
      ]
    }
  }),
  demystifier: (s) => ({
    summary: "Fee-on-transfer ERC-20 with mintable owner. 3 risky flags.",
    detail:
      "Selectors recovered: transfer, transferFrom, mint, owner, transferOwnership. Mint is gated on owner — owner can mint unlimited supply. Transfer logic applies a multiplicative fee, breaking AMM math. No proxy markers.",
    confidence: 0.9,
    toolCalls: [{ name: "decompile.bytecode", ok: true, elapsedMs: 740 }],
    citations: [
      { kind: "opcode", ref: "selector=0x40c10f19,name=mint" },
      { kind: "opcode", ref: "selector=0x8da5cb5b,name=owner" }
    ],
    attestation: {
      model: MIMO_PRO,
      reasoning: [
        "Owner + mint co-present → unlimited supply risk.",
        "Transfer fee pattern detected → AMM incompatibility.",
        "No 1967/UUPS proxy slot reads → not upgradeable."
      ]
    }
  }),
  money_flow: (s) => ({
    summary: "8-hop flow through Wormhole then Tornado Cash; ~$1.31M traced.",
    detail:
      "Source funded a hot wallet, swapped to USDC, bridged via Wormhole to Solana, swapped to SOL, looped back via Stargate, then deposited into Tornado Cash. The trail terminates at the mixer entry; downstream flow is statistically inferred at 0.61 confidence.",
    confidence: 0.82,
    toolCalls: [
      { name: "graph.trace_hops", ok: true, elapsedMs: 612 },
      { name: "sanction.proximity", ok: true, elapsedMs: 91 }
    ],
    citations: [
      { kind: "edge", ref: "hop=4,bridge=wormhole" },
      { kind: "edge", ref: "hop=7,mixer=tornado_cash" }
    ],
    attestation: {
      model: MIMO_PRO,
      reasoning: [
        "8 simple-path hops from source.",
        "Bridge sentinel matched at hop 4.",
        "Mixer sentinel matched at hop 7."
      ]
    }
  }),
  sanction: (s) => ({
    summary: "Subject within 2 hops of OFAC SDN address.",
    detail:
      "Direct counterparty (1 hop) interacts with an OFAC-listed address. Proximity score 0.78. ARGOS does not assert intent — only the graph distance and the listed entry.",
    confidence: 0.92,
    toolCalls: [{ name: "sanction.proximity", ok: true, elapsedMs: 88 }],
    citations: [{ kind: "sanction", ref: "ofac_sdn:0xdeadbeef" }],
    attestation: {
      model: MIMO_FLASH,
      reasoning: [
        "BFS over transfer graph terminates at OFAC SDN at depth 2.",
        "List source: US Treasury OFAC SDN 2025-04-30 snapshot."
      ]
    }
  }),
  counterfactual: (s) => ({
    summary: "Without the front-run, victim outcome improves by 1.8 ETH.",
    detail:
      "ARGOS replayed the alternate timeline by removing the attacker tx from the block and re-simulating victim state transitions in pyrevm. Slippage drops from 4.7% to 0.6%; the victim retains 1.8 ETH that was extracted via sandwich.",
    confidence: 0.86,
    toolCalls: [
      { name: "evm.trace", ok: true, elapsedMs: 412 },
      { name: "simulate.alternate", ok: true, elapsedMs: 880 }
    ],
    citations: [{ kind: "opcode", ref: "counterfactual:branch=no_frontrun" }],
    attestation: {
      model: MIMO_PRO,
      reasoning: [
        "Block re-built without attacker tx.",
        "pyrevm replay produces deterministic state diff.",
        "Slippage delta computed against canonical block outcome."
      ]
    }
  }),
  anomaly: () => ({
    summary: "Wash-trade signature on 3 token pairs; circular volume detected.",
    detail:
      "Three trading pairs exhibit cycles of length 2–3 between the same address cluster. Volume oscillates without net price impact — a classic wash pattern. Score 0.78.",
    confidence: 0.78,
    toolCalls: [{ name: "graph.anomaly", ok: true, elapsedMs: 510 }],
    citations: [{ kind: "edge", ref: "pattern=wash_trade_3pair" }],
    attestation: {
      model: MIMO_FLASH,
      reasoning: [
        "Simple cycles ≤3 between cluster nodes.",
        "Volume oscillates, net price impact ≈ 0."
      ]
    }
  }),
  risk_oracle: () => ({
    summary: "MEV target risk: high. Exploit risk: low. Mixer adjacency: medium.",
    detail:
      "Composite 24h risk forecast. The wallet trades large size on Uniswap v3 with predictable timing — high MEV-target signal. Code surface is small and audited — low exploit risk. One counterparty 2 hops from a known mixer — medium adjacency.",
    confidence: 0.84,
    toolCalls: [
      { name: "composite.risk_24h", ok: true, elapsedMs: 720 },
      { name: "sanction.proximity", ok: true, elapsedMs: 91 }
    ],
    citations: [{ kind: "address", ref: "subject", note: "risk anchor" }],
    attestation: {
      model: MIMO_PRO,
      reasoning: [
        "Trade size + timing distribution → high MEV-target probability.",
        "Audit signal + small surface → low exploit prior.",
        "Mixer hop=2 → medium adjacency, not direct."
      ]
    }
  })
};

export function runFixture(capability: Capability, subject: string, chain = "ethereum"): RunResult {
  const shape = SHAPES[capability](subject);
  return {
    capability,
    chain,
    subject,
    ...shape,
    bundleHash: fakeHash(`${capability}:${subject}:${chain}`)
  };
}

export function modelFor(c: Capability): string {
  return pickModel(c);
}
