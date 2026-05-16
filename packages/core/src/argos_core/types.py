"""Shared types for the ARGOS agent runtime."""

from __future__ import annotations

from datetime import datetime, timezone
from enum import Enum
from typing import Any, Literal

from pydantic import BaseModel, Field


class Chain(str, Enum):
    ETHEREUM = "ethereum"
    BASE = "base"
    SOLANA = "solana"


class Capability(str, Enum):
    REPLAY = "replay"
    PROFILE = "profile"
    POSTMORTEM = "postmortem"
    MEMPOOL = "mempool"
    DEMYSTIFIER = "demystifier"
    MONEY_FLOW = "money_flow"
    SANCTION = "sanction"
    COUNTERFACTUAL = "counterfactual"
    ANOMALY = "anomaly"
    RISK_ORACLE = "risk_oracle"


class ToolCall(BaseModel):
    """A typed request from the agent into a forensic tool."""

    name: str = Field(..., description="dotted name, e.g. evm.trace")
    args: dict[str, Any] = Field(default_factory=dict)
    cite: str | None = Field(
        default=None,
        description="hint to MiMo about which evidence path this call grounds",
    )


class ToolResult(BaseModel):
    name: str
    ok: bool
    data: dict[str, Any] = Field(default_factory=dict)
    error: str | None = None
    elapsed_ms: int = 0


class Citation(BaseModel):
    """A pointer back into the evidence snapshot."""

    kind: Literal["opcode", "log", "edge", "address", "sanction", "block"]
    ref: str = Field(..., description="opaque pointer (opcode index, topic, etc.)")
    note: str | None = None


class Finding(BaseModel):
    """A single forensic claim emitted by the agent."""

    capability: Capability
    chain: Chain
    subject: str = Field(..., description="tx hash, address, or contract")
    summary: str
    detail: str
    citations: list[Citation] = Field(default_factory=list)
    confidence: float = Field(ge=0.0, le=1.0, default=0.0)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class Attestation(BaseModel):
    """Structured reasoning chain emitted by MiMo over the evidence snapshot."""

    model: str
    capability: Capability
    reasoning: list[str]
    cites: list[Citation]
    sealed_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
