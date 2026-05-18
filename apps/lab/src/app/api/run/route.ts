import type { NextRequest } from "next/server";
import { runFixture } from "@/lib/run";
import type { Capability } from "@/lib/surfaces";

export const runtime = "edge";

const VALID: ReadonlySet<string> = new Set([
  "replay",
  "profile",
  "postmortem",
  "mempool",
  "demystifier",
  "money_flow",
  "sanction",
  "counterfactual",
  "anomaly",
  "risk_oracle"
]);

export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => ({}))) as {
    capability?: string;
    subject?: string;
    chain?: string;
  };
  if (!body.capability || !VALID.has(body.capability)) {
    return new Response(JSON.stringify({ error: "invalid_capability" }), {
      status: 400,
      headers: { "content-type": "application/json" }
    });
  }
  if (!body.subject || body.subject.length < 4) {
    return new Response(JSON.stringify({ error: "missing_subject" }), {
      status: 400,
      headers: { "content-type": "application/json" }
    });
  }
  const result = runFixture(body.capability as Capability, body.subject, body.chain ?? "ethereum");

  // Streaming SSE — same shape the Python service emits when wired to MiMo.
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: string, data: unknown) => {
        controller.enqueue(encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`));
      };
      send("plan", { calls: result.toolCalls.map((c) => c.name) });
      for (const call of result.toolCalls) {
        await new Promise((r) => setTimeout(r, 60));
        send("tool", call);
      }
      await new Promise((r) => setTimeout(r, 80));
      send("finding", {
        summary: result.summary,
        detail: result.detail,
        confidence: result.confidence,
        citations: result.citations
      });
      await new Promise((r) => setTimeout(r, 80));
      send("attestation", result.attestation);
      send("seal", { hash: result.bundleHash, model: result.attestation.model });
      send("done", {});
      controller.close();
    }
  });

  return new Response(stream, {
    headers: {
      "content-type": "text/event-stream",
      "cache-control": "no-cache, no-transform",
      "x-argos-mock": "1"
    }
  });
}
