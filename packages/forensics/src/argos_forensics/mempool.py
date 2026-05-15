"""Mempool classifier — typed feature extraction for unconfirmed txs.

The classifier returns *cited features*, not just a probability. Every
classification names which features fired; this is what makes the output
forensic rather than vibes.
"""

from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True)
class PendingTx:
    hash: str
    from_addr: str
    to_addr: str
    gas_tip_gwei: float
    target_pair: str | None  # e.g. "WETH/USDC@uniswap_v3"
    same_block_competitors: int
    selector: str | None


@dataclass(frozen=True)
class MempoolClassification:
    label: str
    score: float
    features: list[str]
    cite: str

    def as_dict(self) -> dict:
        return {
            "label": self.label,
            "score": self.score,
            "features": self.features,
            "cite": self.cite,
        }


def classify_tx(tx: PendingTx) -> MempoolClassification:
    """Classify a pending tx with cited features."""
    features: list[str] = []
    score = 0.0

    if tx.gas_tip_gwei > 50:
        features.append("high_gas_tip")
        score += 0.35
    if tx.same_block_competitors >= 2:
        features.append("same_block_target")
        score += 0.25
    if tx.target_pair and "WETH" in tx.target_pair:
        features.append("liquid_pair")
        score += 0.15
    if tx.selector == "0x18cbafe5":  # swapExactTokensForETH
        features.append("victim_pair_match")
        score += 0.20
    if tx.selector == "0x791ac947":  # swapExactTokensForETHSupportingFeeOnTransferTokens
        features.append("victim_pair_match_fot")
        score += 0.20

    label = _label_from(features)
    score = min(score, 0.99)
    cite = f"mempool:tx={tx.hash[:10]},competitors={tx.same_block_competitors}"
    return MempoolClassification(label=label, score=score, features=features, cite=cite)


def _label_from(features: list[str]) -> str:
    if "victim_pair_match" in features and "high_gas_tip" in features:
        return "sandwich_frontrun"
    if "high_gas_tip" in features and "same_block_target" in features:
        return "frontrun_candidate"
    if "victim_pair_match_fot" in features:
        return "fot_arb"
    if "liquid_pair" in features:
        return "swap"
    return "noise"
