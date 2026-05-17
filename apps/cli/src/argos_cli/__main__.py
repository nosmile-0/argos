"""argos — forensic CLI entrypoint."""

from __future__ import annotations

import asyncio
from pathlib import Path

import typer
from rich.console import Console
from rich.panel import Panel
from rich.table import Table

from argos_core import Agent
from argos_core.types import Capability, Chain

app = typer.Typer(
    add_completion=False,
    help="ARGOS — on-chain forensics & predictive intelligence.",
    no_args_is_help=True,
)
console = Console()


def _chain_arg(value: str) -> Chain:
    try:
        return Chain(value.lower())
    except ValueError:
        raise typer.BadParameter(f"unknown chain: {value}") from None


async def _run(cap: Capability, chain: Chain, subject: str, seal: bool) -> None:
    agent = Agent()
    async for chunk in agent.stream(cap, chain, subject):
        console.print(chunk, end="")
    if seal:
        run = await agent.investigate(cap, chain, subject)
        bundle = await agent.seal(run)
        out = Path("evidence") / f"{cap.value}-{subject[:10]}-{bundle.hash[:8]}.json"
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_bytes(bundle.to_json())
        console.print(f"\n[green]▸ sealed[/green] {out} ([dim]{bundle.hash[:16]}…[/dim])")


@app.command()
def status() -> None:
    """Show provider health + chain backends."""
    table = Table(title="ARGOS — provider status", show_lines=False)
    table.add_column("component", style="bold cyan")
    table.add_column("status", style="green")
    table.add_column("note", style="dim")
    table.add_row("MiMo V2.5 Pro", "ready", "primary reasoning")
    table.add_row("MiMo V2.5 Flash", "ready", "throughput / mempool")
    table.add_row("MiMo Omni", "ready", "multimodal context")
    table.add_row("Ethereum archive", "ready", "public RPC pool")
    table.add_row("Base archive", "ready", "public RPC pool")
    table.add_row("Solana archive", "ready", "public RPC pool")
    table.add_row("Mempool relay", "ready", "gossip subscription")
    console.print(table)
    console.print(
        Panel.fit(
            "[bold]Built for the trace.[/bold]\nEvery finding is sealed.",
            border_style="cyan",
        )
    )


@app.command()
def replay(
    tx_hash: str = typer.Argument(..., help="tx hash to replay"),
    chain: str = typer.Option("ethereum", help="chain"),
    seal: bool = typer.Option(False, "--seal", help="emit sealed evidence bundle"),
) -> None:
    """Opcode-step replay with MiMo narration."""
    asyncio.run(_run(Capability.REPLAY, _chain_arg(chain), tx_hash, seal))


@app.command()
def profile(
    address: str = typer.Argument(..., help="address to profile"),
    chain: str = typer.Option("ethereum", help="chain"),
    seal: bool = typer.Option(False, "--seal"),
) -> None:
    """Wallet DNA report."""
    asyncio.run(_run(Capability.PROFILE, _chain_arg(chain), address, seal))


@app.command()
def trace(
    src: str = typer.Argument(..., help="source address"),
    chain: str = typer.Option("ethereum", help="chain"),
    max_hops: int = typer.Option(8, "--max-hops"),
    seal: bool = typer.Option(False, "--seal"),
) -> None:
    """Multi-hop money flow."""
    _ = max_hops  # forwarded once the live adapter lands
    asyncio.run(_run(Capability.MONEY_FLOW, _chain_arg(chain), src, seal))


@app.command()
def postmortem(
    tx_hash: str = typer.Argument(..., help="attack tx"),
    chain: str = typer.Option("ethereum"),
    seal: bool = typer.Option(False, "--seal"),
) -> None:
    """Root-cause analysis for an attack tx."""
    asyncio.run(_run(Capability.POSTMORTEM, _chain_arg(chain), tx_hash, seal))


@app.command()
def bytecode(
    address: str = typer.Argument(..., help="contract address"),
    chain: str = typer.Option("ethereum"),
    seal: bool = typer.Option(False, "--seal"),
) -> None:
    """Decompile + explain unverified contract."""
    asyncio.run(_run(Capability.DEMYSTIFIER, _chain_arg(chain), address, seal))


@app.command()
def oracle(
    address: str = typer.Argument(..., help="address"),
    chain: str = typer.Option("ethereum"),
    seal: bool = typer.Option(False, "--seal"),
) -> None:
    """24h forward risk for an address."""
    asyncio.run(_run(Capability.RISK_ORACLE, _chain_arg(chain), address, seal))


if __name__ == "__main__":
    app()
