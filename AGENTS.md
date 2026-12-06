# AGENTS.md

Follow this path for every change in `kiln`.

## Done Looks Like

1. `npm run laws` exits `0` (registry completeness, zero disable comments, zero skipped tests, zero bypass flags).
2. `npm run specs` exits `0` (`specs/drift-lock.json` matches owners and all `spock` ok + broken models pass).
3. `npm test` exits `0` (all 4 golden-path suites + real `spock trace` conformance pass).

## Golden Paths (`paths/registry.json`)

- `anticheat-gate` -> `specs/anticheat_gate.spock` -> `src/anticheat.mjs`
- `tether-firewall` -> `specs/tether_ifc.spock` -> `src/tether.mjs`, `src/bridges/spore.mjs`, `src/bridges/sundog.mjs`
- `evolve-loop` -> `specs/evolve_loop.spock` -> `src/evolve.mjs`, `src/bridges/{amber,assay,accrete}.mjs`
- `fork-arena` -> `specs/fork_arena.spock` -> `src/fork-arena.mjs`
