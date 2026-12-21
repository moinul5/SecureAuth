# Part 1 — vulnerable module

Intentionally weak auth lives here, isolated from the secure module.
Mounted only when NODE_ENV=development AND ENABLE_VULNERABLE_AUTH=true.
