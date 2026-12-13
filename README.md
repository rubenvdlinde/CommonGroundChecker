# Coordination: benchmark measurement lane

This branch belongs to the cloud lane `bench-d1`. It holds no code.

- `BENCH-LOG.md`: one line per measurement request the lane handled: the requested commit, the runs it dispatched, and their state.
- `BENCH-RESULTS.md`: per measured commit, the default run (and the documented lean entry run, when requested) against Open Klant and Open Zaak on the same machine: grade, response time, Apdex at 10 users, req/s per level, capacity, named limits and lean entry counts. Copied from `benchmark-results`, which holds the full summaries.

Nothing here is published on the site; published numbers go through the `data` branch after review.
