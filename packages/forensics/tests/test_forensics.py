"""Tests for forensic primitives."""

from argos_forensics.decompile import bytecode_summary
from argos_forensics.graph import Transfer, TransferGraph
from argos_forensics.mempool import PendingTx, classify_tx
from argos_forensics.replay import build_demo_trace


def test_replay_finds_reentrant_calls():
    t = build_demo_trace("0x" + "a" * 64)
    re = t.reentrant_calls()
    assert len(re) >= 1
    frame_idx, step = re[0]
    assert step.op == "CALL"
    assert frame_idx == 2  # re-entry frame


def test_replay_step_count():
    t = build_demo_trace("0x" + "a" * 64)
    assert t.step_count == 7


def test_graph_detects_mixer():
    g = TransferGraph()
    g.add(Transfer("0xalice", "0xbob", 1.0, "ETH", 100))
    g.add(Transfer("0xbob", "0xtornado_cash_1eth", 1.0, "ETH", 101))
    assert "0xtornado_cash_1eth" in g.detect_mixers()


def test_graph_traces_hops():
    g = TransferGraph()
    g.add(Transfer("0xa", "0xb", 1.0, "ETH", 1))
    g.add(Transfer("0xb", "0xc", 1.0, "ETH", 2))
    g.add(Transfer("0xc", "0xd", 1.0, "ETH", 3))
    paths = g.trace_hops("0xa", max_hops=3)
    assert any(p[-1] == "0xd" for p in paths)


def test_decompile_flags_owner_mintable():
    # Crafted hex containing the mint + owner selectors
    code = "0x" + "0040c10f19" + "008da5cb5b" + "60"
    s = bytecode_summary(code)
    assert s.owner_mintable is True
    assert any("mint" in f for f in s.risky_flags)


def test_mempool_classifies_sandwich():
    tx = PendingTx(
        hash="0x" + "f" * 64,
        from_addr="0xattacker",
        to_addr="0xrouter",
        gas_tip_gwei=120.0,
        target_pair="WETH/USDC@uniswap_v3",
        same_block_competitors=3,
        selector="0x18cbafe5",
    )
    c = classify_tx(tx)
    assert c.label == "sandwich_frontrun"
    assert "high_gas_tip" in c.features
    assert "victim_pair_match" in c.features
    assert c.score > 0.7
