"use client";

import { useState } from "react";
import type { Capability } from "@/lib/surfaces";

type StreamEvent =
  | { type: "plan"; calls: string[] }
  | { type: "tool"; name: string; ok: boolean; elapsedMs: number }
  | { type: "finding"; summary: string; detail: string; confidence: number; citations: Citation[] }
  | { type: "attestation"; model: string; reasoning: string[] }
  | { type: "seal"; hash: string; model: string }
  | { type: "done" };

export type Citation = {
  kind: string;
  ref: string;
  note?: string;
};

export type FindingState = {
  summary: string;
  detail: string;
  confidence: number;
  citations: Citation[];
};

export function useRun(capability: Capability) {
  const [running, setRunning] = useState(false);
  const [plan, setPlan] = useState<string[]>([]);
  const [tools, setTools] = useState<{ name: string; ok: boolean; elapsedMs: number }[]>([]);
  const [finding, setFinding] = useState<FindingState | null>(null);
  const [attestation, setAttestation] = useState<{ model: string; reasoning: string[] } | null>(
    null
  );
  const [seal, setSeal] = useState<{ hash: string; model: string } | null>(null);

  async function start(subject: string, chain = "ethereum") {
    setRunning(true);
    setPlan([]);
    setTools([]);
    setFinding(null);
    setAttestation(null);
    setSeal(null);

    const res = await fetch("/api/run", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ capability, subject, chain })
    });
    if (!res.body) {
      setRunning(false);
      return;
    }
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const parts = buffer.split("\n\n");
      buffer = parts.pop() ?? "";
      for (const chunk of parts) {
        const lines = chunk.split("\n");
        const eventLine = lines.find((l) => l.startsWith("event: "));
        const dataLine = lines.find((l) => l.startsWith("data: "));
        if (!eventLine || !dataLine) continue;
        const event = eventLine.slice(7).trim();
        const data = JSON.parse(dataLine.slice(6));
        switch (event) {
          case "plan":
            setPlan(data.calls);
            break;
          case "tool":
            setTools((t) => [...t, data]);
            break;
          case "finding":
            setFinding(data);
            break;
          case "attestation":
            setAttestation(data);
            break;
          case "seal":
            setSeal(data);
            break;
          case "done":
            setRunning(false);
            break;
        }
      }
    }
    setRunning(false);
  }

  return { running, plan, tools, finding, attestation, seal, start };
}
