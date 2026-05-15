"""EVM-style trace replay primitives.

A trace is a flat sequence of opcode steps grouped into call frames. The
replayer is intentionally minimal — it only models the structural relation
between frames and steps, which is all the agent needs to ground citations
("frame=2, op=183, name=CALL"). Production deployments wire this to a real
trace producer (geth `debug_traceTransaction`, reth, or `pyrevm`).
"""

from __future__ import annotations

from dataclasses import dataclass, field


@dataclass(frozen=True)
class OpStep:
    pc: int
    op: str
    depth: int
    gas: int

    def cite(self, frame: int) -> str:
        return f"frame={frame},pc={self.pc},op={self.op}"


@dataclass(frozen=True)
class Frame:
    index: int
    callee: str
    selector: str | None
    steps: tuple[OpStep, ...]

    @property
    def depth(self) -> int:
        return self.steps[0].depth if self.steps else 0


@dataclass
class Trace:
    tx_hash: str
    frames: list[Frame] = field(default_factory=list)

    @property
    def step_count(self) -> int:
        return sum(len(f.steps) for f in self.frames)

    def find(self, op: str) -> list[tuple[int, OpStep]]:
        """Return (frame_index, step) tuples for every step matching `op`."""
        out: list[tuple[int, OpStep]] = []
        for f in self.frames:
            for s in f.steps:
                if s.op == op:
                    out.append((f.index, s))
        return out

    def reentrant_calls(self) -> list[tuple[int, OpStep]]:
        """Heuristic: a CALL at depth>1 to the same callee already on the stack."""
        out: list[tuple[int, OpStep]] = []
        callees_on_stack: list[str] = []
        for frame in self.frames:
            if frame.callee in callees_on_stack:
                for s in frame.steps:
                    if s.op == "CALL":
                        out.append((frame.index, s))
            callees_on_stack.append(frame.callee)
        return out


def build_demo_trace(tx_hash: str) -> Trace:
    """A minimal deterministic trace, used by tests and the lab demo path."""
    f0 = Frame(
        index=0,
        callee="0xVictim",
        selector="0x2e1a7d4d",  # withdraw(uint256)
        steps=(
            OpStep(pc=10, op="CALLDATALOAD", depth=1, gas=21000),
            OpStep(pc=20, op="SLOAD", depth=1, gas=20800),
            OpStep(pc=30, op="CALL", depth=1, gas=18000),
        ),
    )
    f1 = Frame(
        index=1,
        callee="0xAttacker",
        selector="0x",  # fallback
        steps=(
            OpStep(pc=4, op="CALL", depth=2, gas=15000),
        ),
    )
    f2 = Frame(
        index=2,
        callee="0xVictim",  # re-entry
        selector="0x2e1a7d4d",
        steps=(
            OpStep(pc=10, op="CALLDATALOAD", depth=3, gas=12000),
            OpStep(pc=20, op="SLOAD", depth=3, gas=11800),
            OpStep(pc=30, op="CALL", depth=3, gas=10000),
        ),
    )
    return Trace(tx_hash=tx_hash, frames=[f0, f1, f2])
