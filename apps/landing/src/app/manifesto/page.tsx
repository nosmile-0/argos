export default function Manifesto() {
  return (
    <main className="px-6 lg:px-10 py-16 max-w-3xl mx-auto prose prose-invert">
      <h1 className="text-3xl font-bold tracking-tight">Manifesto</h1>
      <p className="text-lg text-[#9bb3d9] mt-4 leading-relaxed">
        The chain is public. The truth is not.
      </p>
      <p className="text-[#9bb3d9] mt-4 leading-relaxed">
        Every block is open. Every byte is signed. And yet, when an exploit happens, the truth
        scatters into a dozen Discord postmortems, three Etherscan tabs, a half-finished Dune
        query, and the half-recalled memory of someone who was online at 3am EDT.
      </p>
      <p className="text-[#9bb3d9] mt-4 leading-relaxed">
        ARGOS exists because the forensic surface is the most under-served corner of Web3 tooling.
        Trading platforms are crowded. Portfolio trackers are commodities. The ability to{" "}
        <em>reconstruct</em> what happened — opcode by opcode, hop by hop, decision by decision —
        is left to a small priesthood of researchers who do it by hand.
      </p>
      <p className="text-[#9bb3d9] mt-4 leading-relaxed">
        That priesthood does honest work. It is also a bottleneck. ARGOS aims to widen it: an AI
        agent that can read EVM bytecode, walk a 40-hop money flow, narrate a counterfactual
        timeline, and seal every claim as cryptographically reproducible evidence.
      </p>
      <p className="text-[#9bb3d9] mt-4 leading-relaxed">
        We believe in three commitments:
      </p>
      <ol className="text-[#9bb3d9] mt-4 leading-relaxed space-y-2">
        <li><strong>Read-only.</strong> ARGOS never signs. The platform exists to understand, not extract.</li>
        <li><strong>Evidence over vibes.</strong> Every claim cites an opcode, a log, an edge. No hand-waves.</li>
        <li><strong>Sealed by default.</strong> The custody protocol is non-negotiable. No bypass paths.</li>
      </ol>
      <p className="text-[#9bb3d9] mt-4 leading-relaxed">
        Built with reverence for the trace.
      </p>
    </main>
  );
}
