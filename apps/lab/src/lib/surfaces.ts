/**
 * Capability registry. The lab UI is deliberately a thin shell — every surface
 * is a thin presentation layer over the same forensic agent (the routes call
 * /api/run with the capability key). Adding a capability means adding an
 * entry here and wiring a tool plan in argos-core.
 */

import {
  Activity,
  AlertTriangle,
  Binary,
  Compass,
  Eye,
  Gauge,
  GitBranch,
  Search,
  ShieldAlert,
  Telescope,
  Waves
} from "lucide-react";

export type Capability =
  | "replay"
  | "profile"
  | "postmortem"
  | "mempool"
  | "demystifier"
  | "money_flow"
  | "sanction"
  | "counterfactual"
  | "anomaly"
  | "risk_oracle";

export type SurfaceMeta = {
  key: Capability;
  href: string;
  label: string;
  blurb: string;
  icon: React.ComponentType<{ className?: string; size?: number }>;
  modelHint: "Pro" | "Flash" | "Omni";
  inputLabel: string;
  inputPlaceholder: string;
};

export const SURFACES: readonly SurfaceMeta[] = [
  {
    key: "replay",
    href: "/replay",
    label: "Forensic Replayer",
    blurb: "Step through any historical tx opcode-by-opcode. MiMo narrates each frame.",
    icon: Eye,
    modelHint: "Pro",
    inputLabel: "tx hash",
    inputPlaceholder: "0xabc…"
  },
  {
    key: "profile",
    href: "/profile",
    label: "Wallet DNA Profiler",
    blurb: "Cluster behavior across 30+ heuristics. MiMo writes a reasoned profile.",
    icon: Search,
    modelHint: "Pro",
    inputLabel: "address",
    inputPlaceholder: "0xdef…"
  },
  {
    key: "postmortem",
    href: "/postmortem",
    label: "Exploit Postmortem",
    blurb: "Paste an attack tx, get root cause + attacker timeline, sealed bundle.",
    icon: AlertTriangle,
    modelHint: "Pro",
    inputLabel: "attack tx",
    inputPlaceholder: "0x…"
  },
  {
    key: "mempool",
    href: "/mempool",
    label: "Mempool Whisperer",
    blurb: "Live unconfirmed-tx stream with predictive risk scoring.",
    icon: Waves,
    modelHint: "Flash",
    inputLabel: "filter",
    inputPlaceholder: "(optional pair filter)"
  },
  {
    key: "demystifier",
    href: "/bytecode",
    label: "Bytecode Demystifier",
    blurb: "Decompile + explain unverified contracts in plain English.",
    icon: Binary,
    modelHint: "Pro",
    inputLabel: "contract",
    inputPlaceholder: "0x…"
  },
  {
    key: "money_flow",
    href: "/flow",
    label: "Money Flow Sankey",
    blurb: "Multi-hop trace through mixers, bridges, CEX deposits.",
    icon: GitBranch,
    modelHint: "Pro",
    inputLabel: "source",
    inputPlaceholder: "0x…"
  },
  {
    key: "sanction",
    href: "/sanction",
    label: "Sanction Tracer",
    blurb: "OFAC + custom watchlist proximity scoring with reasoning.",
    icon: ShieldAlert,
    modelHint: "Flash",
    inputLabel: "address",
    inputPlaceholder: "0x…"
  },
  {
    key: "counterfactual",
    href: "/counterfactual",
    label: "Counterfactual Simulator",
    blurb: "What if this tx had been front-run? Replay the alternate timeline.",
    icon: Compass,
    modelHint: "Pro",
    inputLabel: "tx hash",
    inputPlaceholder: "0x…"
  },
  {
    key: "anomaly",
    href: "/anomaly",
    label: "Anomaly Hunter",
    blurb: "Unsupervised flag on token-transfer graphs (rug, wash trade).",
    icon: Activity,
    modelHint: "Flash",
    inputLabel: "token / address",
    inputPlaceholder: "0x…"
  },
  {
    key: "risk_oracle",
    href: "/oracle",
    label: "Risk Oracle",
    blurb: "Predict 24h forward risk for any address with cited features.",
    icon: Gauge,
    modelHint: "Pro",
    inputLabel: "address",
    inputPlaceholder: "0x…"
  }
] as const;

export const NAV_HOME: SurfaceMeta = {
  key: "replay",
  href: "/",
  label: "Lab",
  blurb: "",
  icon: Telescope,
  modelHint: "Pro",
  inputLabel: "",
  inputPlaceholder: ""
};
