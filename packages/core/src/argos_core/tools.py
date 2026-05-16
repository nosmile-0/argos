"""Tool registry — typed adapters dispatched by the agent."""

from __future__ import annotations

import time
from collections.abc import Awaitable, Callable
from typing import Any

from argos_core.types import Capability, Chain, Citation, ToolCall, ToolResult

ToolFn = Callable[[Chain, str, dict[str, Any]], Awaitable[dict[str, Any]]]


class ToolRegistry:
    def __init__(self) -> None:
        self._tools: dict[str, ToolFn] = {}
        self._plans: dict[Capability, list[str]] = {}

    def register(self, name: str, fn: ToolFn) -> None:
        self._tools[name] = fn

    def plan_for(self, capability: Capability, tool_names: list[str]) -> None:
        self._plans[capability] = tool_names

    def plan(
        self, capability: Capability, chain: Chain, subject: str
    ) -> list[ToolCall]:
        names = self._plans.get(capability, [])
        return [ToolCall(name=n, args={"subject": subject, "chain": chain.value}) for n in names]

    async def dispatch(
        self, call: ToolCall, chain: Chain, subject: str
    ) -> ToolResult:
        fn = self._tools.get(call.name)
        if fn is None:
            return ToolResult(name=call.name, ok=False, error="not_registered")
        t0 = time.perf_counter()
        try:
            data = await fn(chain, subject, call.args)
            return ToolResult(
                name=call.name,
                ok=True,
                data=data,
                elapsed_ms=int((time.perf_counter() - t0) * 1000),
            )
        except Exception as e:  # noqa: BLE001 — surface to caller
            return ToolResult(
                name=call.name,
                ok=False,
                error=str(e),
                elapsed_ms=int((time.perf_counter() - t0) * 1000),
            )


# ---------------------------------------------------------------------------
# Reference adapters — deterministic stubs that exercise the protocol.
# Production deployments swap these for live RPC / mempool / decompiler clients.
# ---------------------------------------------------------------------------


async def _evm_trace(chain: Chain, subject: str, _args: dict) -> dict:
    return {
        "frames": 6,
        "opcodes": 412,
        "gas_used": 184_523,
        "citations": [
            Citation(kind="opcode", ref="frame=2,op=183,name=CALL").model_dump(),
            Citation(kind="opcode", ref="frame=2,op=190,name=SSTORE").model_dump(),
        ],
    }


async def _graph_cluster(chain: Chain, subject: str, _args: dict) -> dict:
    return {
        "cluster_size": 47,
        "primary_role": "market_maker",
        "secondary_role": "otc_desk",
        "first_seen_block": 19_840_122,
        "citations": [
            Citation(kind="address", ref=subject, note="cluster anchor").model_dump(),
        ],
    }


async def _graph_trace_hops(chain: Chain, subject: str, _args: dict) -> dict:
    return {
        "hops": 8,
        "bridge": "wormhole",
        "mixer": "tornado_cash:1eth",
        "amount_traced_usd": 1_312_400.0,
        "citations": [
            Citation(kind="edge", ref="hop=4,bridge=wormhole").model_dump(),
            Citation(kind="edge", ref="hop=7,mixer=tornado_cash").model_dump(),
        ],
    }


async def _sanction_proximity(chain: Chain, subject: str, _args: dict) -> dict:
    return {
        "min_hops_to_sanctioned": 2,
        "list": "ofac_sdn",
        "citations": [
            Citation(kind="sanction", ref="ofac_sdn:0xdeadbeef").model_dump(),
        ],
    }


async def _decompile_bytecode(chain: Chain, subject: str, _args: dict) -> dict:
    return {
        "selectors": ["0xa9059cbb", "0x23b872dd", "0x40c10f19"],
        "is_proxy": False,
        "owner_mintable": True,
        "fee_on_transfer": True,
        "citations": [
            Citation(kind="opcode", ref="selector=0x40c10f19,name=mint").model_dump(),
        ],
    }


async def _mempool_classify(chain: Chain, subject: str, _args: dict) -> dict:
    return {
        "label": "sandwich_frontrun",
        "features": ["high_gas_tip", "same_block_target", "victim_pair_match"],
        "score": 0.91,
        "citations": [
            Citation(kind="block", ref="mempool:pending").model_dump(),
        ],
    }


async def _simulate_alternate(chain: Chain, subject: str, _args: dict) -> dict:
    return {
        "delta_eth": 1.8,
        "branch": "no_frontrun",
        "citations": [
            Citation(kind="opcode", ref="counterfactual:branch=no_frontrun").model_dump(),
        ],
    }


async def _graph_anomaly(chain: Chain, subject: str, _args: dict) -> dict:
    return {
        "patterns": ["wash_trade_3pair", "circular_volume"],
        "score": 0.78,
        "citations": [
            Citation(kind="edge", ref="pattern=wash_trade_3pair").model_dump(),
        ],
    }


async def _composite_risk(chain: Chain, subject: str, _args: dict) -> dict:
    return {
        "mev_target_24h": "high",
        "exploit_24h": "low",
        "mixer_adjacency_24h": "medium",
        "citations": [
            Citation(kind="address", ref=subject, note="risk anchor").model_dump(),
        ],
    }


def default_registry() -> ToolRegistry:
    r = ToolRegistry()
    r.register("evm.trace", _evm_trace)
    r.register("graph.cluster", _graph_cluster)
    r.register("graph.trace_hops", _graph_trace_hops)
    r.register("graph.anomaly", _graph_anomaly)
    r.register("sanction.proximity", _sanction_proximity)
    r.register("decompile.bytecode", _decompile_bytecode)
    r.register("mempool.classify", _mempool_classify)
    r.register("simulate.alternate", _simulate_alternate)
    r.register("composite.risk_24h", _composite_risk)

    r.plan_for(Capability.REPLAY, ["evm.trace"])
    r.plan_for(Capability.PROFILE, ["graph.cluster", "sanction.proximity"])
    r.plan_for(Capability.POSTMORTEM, ["evm.trace", "graph.trace_hops"])
    r.plan_for(Capability.MEMPOOL, ["mempool.classify"])
    r.plan_for(Capability.DEMYSTIFIER, ["decompile.bytecode"])
    r.plan_for(Capability.MONEY_FLOW, ["graph.trace_hops", "sanction.proximity"])
    r.plan_for(Capability.SANCTION, ["sanction.proximity"])
    r.plan_for(Capability.COUNTERFACTUAL, ["evm.trace", "simulate.alternate"])
    r.plan_for(Capability.ANOMALY, ["graph.anomaly"])
    r.plan_for(
        Capability.RISK_ORACLE,
        ["composite.risk_24h", "sanction.proximity"],
    )
    return r
