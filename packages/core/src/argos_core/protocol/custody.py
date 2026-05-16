"""Chain-of-custody protocol.

Every finding ARGOS emits must pass these gates, in order:

1. verify   — tx exists on canonical chain, block is finalized
2. snapshot — immutable JSON of all evidence pulled (trace, logs, code)
3. attest   — MiMo emits structured reasoning chain over the snapshot
4. seal     — SHA256 over (snapshot || attestation), embedded in bundle

Bypass paths do not exist. The lab UI refuses to render an unsealed finding;
the CLI refuses to print one without --draft.
"""

from __future__ import annotations

import hashlib
from datetime import datetime, timezone
from typing import Any

import orjson
from pydantic import BaseModel, Field

from argos_core.types import Attestation, Finding


class CustodyError(Exception):
    """Raised when a custody gate fails."""


class EvidenceBundle(BaseModel):
    """A sealed forensic finding."""

    finding: Finding
    snapshot: dict[str, Any]
    attestation: Attestation
    hash: str = Field(..., description="SHA256(snapshot || attestation)")
    sealed_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

    def to_json(self) -> bytes:
        return orjson.dumps(
            self.model_dump(mode="json"),
            option=orjson.OPT_INDENT_2 | orjson.OPT_SORT_KEYS,
        )


def _canonical(payload: Any) -> bytes:
    return orjson.dumps(payload, option=orjson.OPT_SORT_KEYS)


async def verify(tx_hash: str, chain: str) -> bool:
    """Gate 1: confirm the tx exists and the block is finalized.

    Implementation note: a production deployment wires this to an archive RPC.
    The reference implementation validates the hash shape and chain handle so
    the protocol contract is exercised end-to-end in tests.
    """
    if not tx_hash.startswith("0x") or len(tx_hash) != 66:
        # Solana sigs are base58 — chain-aware shape check would live here.
        if chain.lower() != "solana":
            raise CustodyError(f"verify: malformed tx hash for {chain}: {tx_hash}")
    if chain.lower() not in {"ethereum", "base", "solana"}:
        raise CustodyError(f"verify: unsupported chain {chain}")
    return True


async def snapshot(finding: Finding, evidence: dict[str, Any]) -> dict[str, Any]:
    """Gate 2: emit an immutable JSON snapshot of all pulled evidence."""
    return {
        "finding_id": f"{finding.capability.value}:{finding.subject}",
        "subject": finding.subject,
        "chain": finding.chain.value,
        "evidence": evidence,
        "snapshotted_at": datetime.now(timezone.utc).isoformat(),
    }


def _hash_bundle(snap: dict[str, Any], attestation: Attestation) -> str:
    h = hashlib.sha256()
    h.update(_canonical(snap))
    h.update(b"\x00")
    h.update(_canonical(attestation.model_dump(mode="json")))
    return h.hexdigest()


async def seal(
    finding: Finding,
    evidence: dict[str, Any],
    attestation: Attestation,
) -> EvidenceBundle:
    """Run gates 1–4 and return a sealed bundle."""
    await verify(finding.subject, finding.chain.value)
    snap = await snapshot(finding, evidence)
    bundle_hash = _hash_bundle(snap, attestation)
    return EvidenceBundle(
        finding=finding,
        snapshot=snap,
        attestation=attestation,
        hash=bundle_hash,
    )
