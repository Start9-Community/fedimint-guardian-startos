# AGENTS.md

This is a StartOS service-package repository — it builds a `.s9pk` for StartOS.

Develop it inside a StartOS packaging workspace created by `start-cli s9pk init-workspace`,
which provides the packaging guide and agent context one level up. If you're reading this in a
bare clone with no workspace, the full guide is at <https://docs.start9.com/packaging>.

## This repo

- **Keep `ssl: false` on bitcoind's RPC bridge lookup** — that binding publishes a TLS address too, and the guardian speaks plain HTTP to it.
- **Keep `main` throwing on an unresolvable Bitcoin address or an unreadable cookie** — a guardian started against a half-configured backend is worse than one that refuses.
- **Don't exclude the live database from backups in favour of `db_checkpoints`** — backups run with the service stopped, and a checkpoint rewinds the guardian.
- **The migrations address volumes as `/media/startos/volumes/<name>`**, the container runtime's mount, not the host path seen over SSH; renaming a volume means editing these literals.
