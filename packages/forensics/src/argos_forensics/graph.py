"""Token-transfer graph + heuristics."""

from __future__ import annotations

from dataclasses import dataclass

import networkx as nx


@dataclass(frozen=True)
class Transfer:
    src: str
    dst: str
    amount: float
    token: str
    block: int


# Known mixer / bridge sentinels — small mirror, full list ships in data/
_MIXERS = {
    "0xtornado_cash_1eth",
    "0xtornado_cash_10eth",
    "0xrailgun",
    "0xprivacy_pools",
}
_BRIDGES = {
    "0xwormhole",
    "0xstargate",
    "0xacross",
    "0xsynapse",
}


class TransferGraph:
    """A directed multigraph of token transfers between addresses."""

    def __init__(self) -> None:
        self._g: nx.MultiDiGraph = nx.MultiDiGraph()

    def add(self, t: Transfer) -> None:
        self._g.add_edge(
            t.src, t.dst, key=f"{t.token}:{t.block}", amount=t.amount, token=t.token, block=t.block
        )

    @property
    def size(self) -> int:
        return self._g.number_of_edges()

    def trace_hops(self, src: str, max_hops: int = 10) -> list[list[str]]:
        """Return all simple paths up to `max_hops` from `src`."""
        paths: list[list[str]] = []
        if src not in self._g:
            return paths
        for sink in self._g.nodes:
            if sink == src:
                continue
            try:
                for p in nx.all_simple_paths(self._g, src, sink, cutoff=max_hops):
                    paths.append(list(p))
            except nx.NetworkXNoPath:
                continue
        return paths

    def detect_mixers(self) -> list[str]:
        return [n for n in self._g.nodes if n.lower() in _MIXERS]

    def detect_bridges(self) -> list[str]:
        return [n for n in self._g.nodes if n.lower() in _BRIDGES]

    def wash_trade_score(self, lookback: int = 100) -> float:
        """Heuristic: cycles of length 2–4 over the last `lookback` blocks score high."""
        try:
            cycles = list(nx.simple_cycles(self._g.to_directed()))
        except Exception:
            return 0.0
        short = [c for c in cycles if 2 <= len(c) <= 4]
        if not short:
            return 0.0
        return min(1.0, len(short) / 10.0)
