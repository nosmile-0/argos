"""Tests for the agent loop."""

from __future__ import annotations

import pytest

from argos_core.agent import Agent
from argos_core.types import Capability, Chain


@pytest.mark.asyncio
async def test_agent_runs_postmortem():
    agent = Agent()
    h = "0x" + "c" * 64
    run = await agent.investigate(Capability.POSTMORTEM, Chain.ETHEREUM, h)
    assert run.finding.subject == h
    assert run.finding.confidence > 0.5
    assert any(r.name == "evm.trace" for r in run.results)
    assert any(r.name == "graph.trace_hops" for r in run.results)


@pytest.mark.asyncio
async def test_agent_seals_bundle():
    agent = Agent()
    h = "0x" + "d" * 64
    run = await agent.investigate(Capability.PROFILE, Chain.ETHEREUM, h)
    bundle = await agent.seal(run)
    assert len(bundle.hash) == 64
    assert bundle.attestation.model.startswith("mimo")
