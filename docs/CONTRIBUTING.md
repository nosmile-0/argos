# Contributing to ARGOS

Welcome. ARGOS is a small project with a clear scope: **forensic, predictive, AI-narrated investigation of public chains.** Contributions that sharpen that scope are welcome; contributions that expand it sideways (trading, custody, indexing) likely won't land.

## Ground rules

1. **Read-only.** ARGOS never signs transactions. Any PR that adds a signing path will be rejected.
2. **Evidence over vibes.** Every claim a tool returns must cite an opcode index, a log topic, a graph edge, or a sanction list entry. Hand-wavy outputs are bugs.
3. **MiMo-first.** AI surfaces use MiMo via the router. Do not hardcode another vendor's client.
4. **Custody protocol is sacred.** Findings must pass `verify → snapshot → attest → seal`. Bypass paths will not be merged.

## Project layout

```
apps/landing/        Marketing site
apps/lab/            Operator console (Next.js)
apps/cli/            Python CLI
packages/core/       Agent runtime, router, custody, sinks
packages/forensics/  Pure-Python forensic primitives
docs/                ARCHITECTURE, MIMO_SUBMISSION, this file
```

## Dev setup

```bash
git clone https://github.com/argoswork-lab/argos
cd argos
pnpm install
pip install -e packages/core packages/forensics apps/cli

# lab dev
pnpm --filter @argos/lab dev

# cli dev
argos --help
```

## Coding conventions

- **TypeScript**: strict, `noUncheckedIndexedAccess`, no `any` without a `// reason:` comment.
- **Python**: type-hinted, `ruff` clean, `pytest` for forensic primitives.
- **Commits**: conventional commits (`feat:`, `fix:`, `chore:`, `docs:`).
- **PRs**: link the issue, include a screenshot for any UI change, include a custody-protocol audit note for any agent-tool change.

## Testing

```bash
pnpm test              # web apps
pytest packages/forensics packages/core   # python
```

Forensic primitives have golden-file tests; AI-bound paths use recorded MiMo responses (no live calls in CI).

## Reporting findings (security)

If you've found a security issue in ARGOS itself (not in a chain we investigate), email `security@argos-eng.dev`. Do not open a public issue.

## License

By contributing you agree that your contributions are licensed under the MIT License.
