# @argos/core

Forensic agent runtime. Wraps MiMo with a typed tool dispatcher and a custody protocol.

```python
from argos_core import Agent, Router

agent = Agent(router=Router.default())
finding = await agent.investigate("postmortem 0xabc... on ethereum")
bundle = await agent.seal(finding)
print(bundle.hash)  # SHA256 of evidence + attestation
```
