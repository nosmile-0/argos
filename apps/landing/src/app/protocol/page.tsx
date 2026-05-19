export default function Protocol() {
  return (
    <main className="px-6 lg:px-10 py-16 max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold tracking-tight">Custody Protocol</h1>
      <p className="text-[#9bb3d9] mt-4 leading-relaxed">
        Four gates, in order. No bypass paths. This is what separates a chatbot wrapper from an
        investigation tool.
      </p>

      <section className="mt-8 space-y-6">
        <Gate
          n={1}
          name="verify"
          summary="Confirm the subject exists on the canonical chain and the block is finalized."
          body="If the subject is a tx hash, ARGOS hits an archive RPC and confirms inclusion. If it's an address, ARGOS confirms it has on-chain history. Subjects that don't exist or are not finalized are rejected before any reasoning happens."
        />
        <Gate
          n={2}
          name="snapshot"
          summary="Pull every piece of evidence the agent will reason over and freeze it as immutable JSON."
          body="A snapshot includes the trace, logs, contract code, graph edges, mempool features — whatever the capability requires. The snapshot is content-addressed; running the same investigation twice produces byte-identical snapshots."
        />
        <Gate
          n={3}
          name="attest"
          summary="MiMo emits a structured reasoning chain over the snapshot — every step cites an evidence pointer."
          body="Attestation is not free-form prose. It is a typed list of reasoning steps, each tied to a citation that resolves into the snapshot. If MiMo cannot ground a claim, the attestation fails — the agent cannot publish."
        />
        <Gate
          n={4}
          name="seal"
          summary="SHA256 over (snapshot ‖ attestation). The hash IS the bundle's identity."
          body="The bundle is a single JSON file: subject, snapshot, attestation, hash. Anyone with the bundle can re-derive the hash from the data. Anyone with the bundle can re-derive the snapshot from the chain. The chain is the root of trust; ARGOS just narrates it."
        />
      </section>

      <pre className="mt-10 rounded-md bg-[#0c1426] border border-[#1b2742] p-4 text-xs term text-[#9bb3d9] overflow-auto">
{`async def seal(finding, evidence, attestation):
    await verify(finding.subject, finding.chain)
    snap = await snapshot(finding, evidence)
    h = sha256(canon(snap) + b'\\x00' + canon(attestation))
    return EvidenceBundle(finding, snap, attestation, h.hexdigest())`}
      </pre>
    </main>
  );
}

function Gate({ n, name, summary, body }: { n: number; name: string; summary: string; body: string }) {
  return (
    <div className="rounded-md border border-[#1b2742] bg-[#0c1426]/50 p-5">
      <div className="flex items-center gap-3 mb-2">
        <span className="size-7 rounded bg-[#7afcff]/10 text-[#7afcff] grid place-items-center text-xs font-mono">
          {n}
        </span>
        <h2 className="text-lg font-medium">{name}</h2>
      </div>
      <p className="text-sm text-[#9bb3d9] mb-2">{summary}</p>
      <p className="text-sm text-[#6b7d9c] leading-relaxed">{body}</p>
    </div>
  );
}
