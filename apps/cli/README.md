# argos-cli

```bash
pip install -e packages/core packages/forensics apps/cli

argos status
argos replay 0xabc...
argos profile 0xdef...
argos trace 0xfeed... --max-hops 8
argos postmortem 0xabc... --seal
```

Outputs a streaming narration plus, optionally, a sealed evidence bundle to
`./evidence/`.
