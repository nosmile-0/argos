"""Bytecode demystifier — selectors, behaviors, security hints.

This is a tiny, deterministic decompiler shim. It does *not* attempt to
recover full Solidity source; it extracts the things that actually matter for
forensic narration: 4-byte selectors, owner-mintable hints, fee-on-transfer
patterns, proxy markers. Production deployments swap this for `panoramix`,
`heimdall`, or a custom IR.
"""

from __future__ import annotations

from dataclasses import dataclass


# Tiny built-in selector dictionary. Real deployment pulls from 4byte.directory
# nightly. Keeping this small keeps the decompiler hermetic and testable.
_SELECTORS: dict[str, str] = {
    "0xa9059cbb": "transfer(address,uint256)",
    "0x23b872dd": "transferFrom(address,address,uint256)",
    "0x40c10f19": "mint(address,uint256)",
    "0x42966c68": "burn(uint256)",
    "0x70a08231": "balanceOf(address)",
    "0x18160ddd": "totalSupply()",
    "0xf2fde38b": "transferOwnership(address)",
    "0x8da5cb5b": "owner()",
    "0x2e1a7d4d": "withdraw(uint256)",
    "0xd0e30db0": "deposit()",
    "0x095ea7b3": "approve(address,uint256)",
    "0x52d1902d": "proxiableUUID()",  # ERC-1967 marker
    "0x5c60da1b": "implementation()",  # ERC-1967 marker
}


@dataclass(frozen=True)
class BytecodeSummary:
    selectors: list[str]
    selector_names: dict[str, str]
    is_proxy: bool
    owner_mintable: bool
    fee_on_transfer: bool
    risky_flags: list[str]

    def as_dict(self) -> dict:
        return {
            "selectors": self.selectors,
            "selector_names": self.selector_names,
            "is_proxy": self.is_proxy,
            "owner_mintable": self.owner_mintable,
            "fee_on_transfer": self.fee_on_transfer,
            "risky_flags": self.risky_flags,
        }


def _extract_selectors(code: str) -> list[str]:
    code = code.removeprefix("0x").lower()
    found: list[str] = []
    for sel in _SELECTORS:
        if sel.removeprefix("0x") in code:
            found.append(sel)
    return found


def bytecode_summary(code: str) -> BytecodeSummary:
    """Return a deterministic structural summary for narration."""
    sels = _extract_selectors(code)
    names = {s: _SELECTORS[s] for s in sels if s in _SELECTORS}
    is_proxy = "0x52d1902d" in sels or "0x5c60da1b" in sels
    owner_mintable = "0x40c10f19" in sels and "0x8da5cb5b" in sels
    # Fee-on-transfer is hinted by the presence of multiplication-then-divide
    # immediately around `transfer`. We approximate with a marker pattern.
    fee_on_transfer = "0xa9059cbb" in sels and "63" in code.lower()  # crude: PUSH4 nearby
    risky: list[str] = []
    if owner_mintable:
        risky.append("owner can mint unlimited supply")
    if fee_on_transfer:
        risky.append("transfer applies a fee — incompatible with many AMMs")
    if is_proxy and "0xf2fde38b" in sels:
        risky.append("upgradeable proxy with transferable ownership")
    return BytecodeSummary(
        selectors=sels,
        selector_names=names,
        is_proxy=is_proxy,
        owner_mintable=owner_mintable,
        fee_on_transfer=fee_on_transfer,
        risky_flags=risky,
    )
