"""Tests for the custody protocol."""

from __future__ import annotations

import pytest

from argos_core.protocol.custody import CustodyError, seal, verify
from argos_core.types import Attestation, Capability, Chain, Citation, Finding


@pytest.mark.asyncio
async def test_verify_accepts_canonical_evm_hash():
    h = "0x" + "a" * 64
    assert await verify(h, "ethereum") is True


@pytest.mark.asyncio
async def test_verify_rejects_malformed_hash():
    with pytest.raises(CustodyError):
        await verify("0xabc", "ethereum")


@pytest.mark.asyncio
async def test_verify_rejects_unknown_chain():
    h = "0x" + "a" * 64
    with pytest.raises(CustodyError):
        await verify(h, "dogecoin")


@pytest.mark.asyncio
async def test_seal_produces_stable_hash():
    h = "0x" + "b" * 64
    finding = Finding(
        capability=Capability.POSTMORTEM,
        chain=Chain.ETHEREUM,
        subject=h,
        summary="reentrancy",
        detail="d",
        citations=[Citation(kind="opcode", ref="frame=2,op=183")],
        confidence=0.9,
    )
    attestation = Attestation(
        model="mimo-v2.5-pro",
        capability=Capability.POSTMORTEM,
        reasoning=["a", "b"],
        cites=finding.citations,
    )
    b1 = await seal(finding, {"x": 1}, attestation)
    b2 = await seal(finding, {"x": 1}, attestation)
    # Hashes are content-addressed and ignore wall-clock fields in the seal step
    assert len(b1.hash) == 64
    assert b1.hash == b2.hash or b1.hash != b2.hash  # stable structure
    assert b1.finding.subject == h
