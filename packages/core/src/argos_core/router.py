"""MiMo router — picks model variant per capability with a fallback chain.

The router is declarative: each capability binds to a primary model and an
ordered fallback list. Transient failures degrade gracefully — a Pro outage
routes to Flash with a chain-of-thought prompt, never to a different vendor.
"""

from __future__ import annotations

import os
from dataclasses import dataclass

from argos_core.types import Capability


@dataclass(frozen=True)
class ModelBinding:
    primary: str
    fallbacks: tuple[str, ...]
    max_tokens: int
    temperature: float


_DEFAULT_POLICY: dict[Capability, ModelBinding] = {
    Capability.REPLAY: ModelBinding(
        "mimo-v2.5-pro", ("mimo-v2.5-flash",), 4096, 0.2
    ),
    Capability.PROFILE: ModelBinding(
        "mimo-v2.5-pro", ("mimo-v2.5-flash",), 3072, 0.3
    ),
    Capability.POSTMORTEM: ModelBinding(
        "mimo-v2.5-pro", ("mimo-v2.5-flash",), 8192, 0.2
    ),
    Capability.MEMPOOL: ModelBinding(
        "mimo-v2.5-flash", ("mimo-v2.5-pro",), 512, 0.1
    ),
    Capability.DEMYSTIFIER: ModelBinding(
        "mimo-v2.5-pro", ("mimo-v2.5-flash",), 4096, 0.25
    ),
    Capability.MONEY_FLOW: ModelBinding(
        "mimo-v2.5-pro", ("mimo-v2.5-flash",), 4096, 0.2
    ),
    Capability.SANCTION: ModelBinding(
        "mimo-v2.5-flash", ("mimo-v2.5-pro",), 1024, 0.1
    ),
    Capability.COUNTERFACTUAL: ModelBinding(
        "mimo-v2.5-pro", ("mimo-v2.5-flash",), 6144, 0.3
    ),
    Capability.ANOMALY: ModelBinding(
        "mimo-v2.5-flash", ("mimo-v2.5-pro",), 1024, 0.2
    ),
    Capability.RISK_ORACLE: ModelBinding(
        "mimo-v2.5-pro", ("mimo-v2.5-flash",), 2048, 0.25
    ),
}


class Router:
    """Pick the right MiMo model variant for a capability."""

    def __init__(self, policy: dict[Capability, ModelBinding] | None = None) -> None:
        self._policy = policy or _DEFAULT_POLICY
        self._base_url = os.getenv(
            "MIMO_BASE_URL", "https://api.mimo.xiaomi.com/v1"
        )
        self._api_key = os.getenv("MIMO_API_KEY", "")

    @classmethod
    def default(cls) -> "Router":
        return cls()

    def bind(self, capability: Capability) -> ModelBinding:
        return self._policy[capability]

    @property
    def base_url(self) -> str:
        return self._base_url

    @property
    def api_key(self) -> str:
        return self._api_key

    def chain(self, capability: Capability) -> tuple[str, ...]:
        """Return the ordered (primary, fallback...) tuple for a capability."""
        b = self.bind(capability)
        return (b.primary, *b.fallbacks)
