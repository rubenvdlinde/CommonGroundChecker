# Benchmark run 49007144588

Not reviewed. These results are not on the data branch.

Measuring jobs ran on ubuntu-24.04-arm, required CPU Neoverse-N2; the CPU each job got is in the tables.

Nextcloud config: default

A component this run did not measure has no figures here; the result an earlier run left is named in the last column only.

**Measured with the documented lean entry (not graded; official grade uses the default setup).** OpenRegister-based components and the baseline ran through OpenRegister's lean entry; the references ran as always.

## Nextcloud 34.0.6 + OpenRegister baseline

Runner: Neoverse-N2, 4 CPUs

Setup: nextcloud:34.0.6-apache with postgres:16.16-alpine, APCu local cache, Redis (redis:7.4.9-alpine) distributed cache and file locking (memcache.local \OC\Memcache\APCu, memcache.distributed \OC\Memcache\Redis, memcache.locking \OC\Memcache\Redis), firstrunwizard disabled, PgBouncer (edoburu/pgbouncer:v1.26.1-p0) in front of Postgres, transaction pooling, max_prepared_statements 200, default_pool_size 20, OPcache 256 MB, max_accelerated_files 50000, interned strings 64 MB, OpenRegister enabled with occ, rate limiter off, Nextcloud config: default

OpenRegister: d05f21c92cfb477169b9e1938b7f75c5dfeaa499 d05f21c92cfb477169b9e1938b7f75c5dfeaa499

| endpoint | VUs | p95 ms | error rate | req/s | probe |
|---|---|---|---|---|---|
| /status.php | 1 | 13 | 0 | 81.9 | probe /status.php: 200, 170 bytes |
| /status.php | 10 | 100 | 0 | 161.5 | probe /status.php: 200, 170 bytes |
| /status.php | 50 | 508 | 0 | 154.9 | probe /status.php: 200, 170 bytes |
| /status.php | 100 | 1019 | 0 | 157.2 | probe /status.php: 200, 170 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 1 | 70 | 0 | 14.7 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 10 | 358 | 0 | 33.6 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 50 | 2514 | 0 | 32.1 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 100 | 5401 | 0 | 32.0 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/user?format=json | 1 | 54 | 0 | 19.1 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /ocs/v2.php/cloud/user?format=json | 10 | 276 | 0 | 44.1 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /ocs/v2.php/cloud/user?format=json | 50 | 2032 | 0 | 39.4 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /ocs/v2.php/cloud/user?format=json | 100 | 3827 | 0 | 39.3 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /index.php/apps/openregister/api/registers | 1 | 57 | 0 | 17.9 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |
| /index.php/apps/openregister/api/registers | 10 | 303 | 0 | 38.6 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |
| /index.php/apps/openregister/api/registers | 50 | 2201 | 0 | 35.7 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |
| /index.php/apps/openregister/api/registers | 100 | 4257 | 0 | 37.0 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |

## Components

| component | ref | commit | scenario | p95 (ms) | error rate | Performance | rating | runner CPU | not measured | last earlier result (not this run) |
|---|---|---|---|---|---|---|---|---|---|---|
| https://github.com/ConductionNL/openregister | d05f21c92cfb477169b9e1938b7f75c5dfeaa499 | d05f21c92cfb | openregister-objects (documented lean entry, not graded) | list@1 30, search@1 28, read@1 30, create@1 54, list@10 162, search@10 161, read@10 167, create@10 290, list@50 1138, search@50 1017, read@50 1056, create@50 1960, list@100 2411, search@100 2200, read@100 2276, create@100 3965 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0, create@10 0, list@50 0, search@50 0, read@50 0, create@50 0, list@100 0, search@100 0, read@100 0, create@100 0 | None | 4.7 -> 4.5 | Neoverse-N2 |  | - |
| https://github.com/ConductionNL/dossiq | refs/heads/main (has no d05f21c92cfb477169b9e1938b7f75c5dfeaa499) | 397a5a8c915c | openregister-app-objects | - | - | None | 4.6 -> 4.5 | Neoverse-N2 | the lean entry did not take effect: the v2 probe answered without X-OpenRegister-Entry, so the request did not reach lean.php (the Apache rule) or lean.php fell back (a switch or a preflight condition); see lean-entry.log and occ-nextcloud-config.log. | - |

### What was measured and why

| component | ref | why | setup | Nextcloud config |
|---|---|---|---|---|
| https://github.com/ConductionNL/openregister | d05f21c92cfb477169b9e1938b7f75c5dfeaa499 d05f21c92cfb | requested with --ref d05f21c92cfb477169b9e1938b7f75c5dfeaa499 | documented lean entry (not graded; official grade uses the default setup) | default |
| https://github.com/ConductionNL/dossiq | refs/heads/main 397a5a8c915c | requested d05f21c92cfb477169b9e1938b7f75c5dfeaa499, which this repository does not have (no branch, tag or commit of that name); measured instead main: ConductionNL/dossiq develops on main (main-branch in ConductionNL/.github fleet-apps.json, ADR-122); its latest scan used development | default | default |

### Login and sessions

| component | login | PHP sessions in Redis before / after the load |
|---|---|---|
| https://github.com/ConductionNL/openregister | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | 1006 / 1006 |
| https://github.com/ConductionNL/dossiq | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | - |

## Same machine: components against the references

### ConductionNL/openregister against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/openregister d05f21c92cfb477169b9e1938b7f75c5dfeaa499 d05f21c92cfb, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

**Measured with the documented lean entry (not graded; official grade uses the default setup).**

Rule in the root .htaccess: `RewriteEngine On / RewriteRule ^/?(?:index\.php/)?apps/openregister/api/v2/objects/ /custom_apps/openregister/lean.php [QSA,END,E=HTTP_AUTHORIZATION:%{HTTP:Authorization}]`. Switches: `occ config:app:set openregister lean_api_enabled --value=1`, `occ config:app:set openregister lean_api_create --value=1`, `occ config:system:set openregister.lean_boot --value=true --type=boolean`.
Preflight: lean.php present, trusted domain nextcloud listed, data directory writable true, full-stack request: GET /index.php/apps/openregister/api/registers with the consumer JWT after the apps were enabled (the consumer probe). Probe: v2 answers as v1, X-OpenRegister-Entry lean-minimal.

| operation | lean-minimal | lean | no header | why not lean-minimal (X-OpenRegister-Lean-Reason) |
|---|---|---|---|---|
| list | 3841 | 0 | 0 | no reason header 3841 |
| search | 3831 | 0 | 0 | no reason header 3831 |
| read | 3831 | 0 | 0 | no reason header 3831 |
| create | 3831 | 0 | 0 | no reason header 3831 |

- list: 3841 lean-minimal, 0 lean (reason: no reason header 3841)
- search: 3831 lean-minimal, 0 lean (reason: no reason header 3831)
- read: 3831 lean-minimal, 0 lean (reason: no reason header 3831)
- create: 3831 lean-minimal, 0 lean (reason: no reason header 3831)

Answers with a lean header: 100%; not as the guide says: create: 3831 lean-minimal, 0 lean, 0 without the header (expected lean; reason: no reason header 3831).

| operation | VUs | ConductionNL/openregister p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 30 | 7.3 | 162 | 7.7 | 5.46 | 249 | 4.5 | 8.42 |
| list | 10 | 162 | 16.8 | 483 | 17.4 | 2.97 | 815 | 9 | 5.02 |
| list | 50 | 1138 | 16.2 | 1496 | 17.5 | 1.31 | 2711 | 9.2 | 2.38 |
| list | 100 | 2411 | 16.6 | 3506 | 17.6 | 1.45 | 5723 | 10 | 2.37 |
| search | 1 | 28 | 7.3 | 8 | 7.7 | 0.3 | 31 | 4.5 | 1.1 |
| search | 10 | 161 | 16.8 | 144 | 17.4 | 0.89 | 534 | 9 | 3.31 |
| search | 50 | 1017 | 16.2 | 1001 | 17.5 | 0.98 | 2207 | 9.2 | 2.17 |
| search | 100 | 2200 | 16.6 | 2943 | 17.6 | 1.34 | 4992 | 10 | 2.27 |
| read | 1 | 30 | 7.3 | 14 | 7.7 | 0.47 | 42 | 4.5 | 1.4 |
| read | 10 | 167 | 16.8 | 229 | 17.4 | 1.37 | 613 | 9 | 3.67 |
| read | 50 | 1057 | 16.2 | 894 | 17.5 | 0.85 | 1782 | 9.2 | 1.69 |
| read | 100 | 2276 | 16.6 | 1797 | 17.6 | 0.79 | 2086 | 10 | 0.92 |
| create | 1 | 54 | 7.3 | 19 | 7.7 | 0.34 | 44 | 4.5 | 0.8 |
| create | 10 | 290 | 16.8 | 359 | 17.4 | 1.24 | 790 | 9 | 2.72 |
| create | 50 | 1960 | 16.2 | 1065 | 17.5 | 0.54 | 2087 | 9.2 | 1.07 |
| create | 100 | 3965 | 16.6 | 2698 | 17.6 | 0.68 | 2965 | 10 | 0.75 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

#### Per level, every operation together

| VUs | ConductionNL/openregister req/s | p50 / p95 / p99 ms | errors | 5xx | req/s 1st / 2nd half | maykinmedia/open-klant req/s | ratio | p95 ms | errors | req/s 1st / 2nd half | open-zaak/open-zaak req/s | ratio | p95 ms | errors | req/s 1st / 2nd half |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 29.1 | 29 / 54 / 55 | 0% | 0 | 29.27 / 29 | 30.6 | 0.95 | 108 | 0% | 30.53 / 30.67 | 17.8 | 1.64 | 89 | 0% | 17.77 / 17.83 |
| 10 | 67 | 120 / 273 / 293 | 0% | 0 | 67.1 / 66.9 | 69.7 | 0.96 | 392 | 0% | 71 / 68.47 | 35.8 | 1.87 | 728 | 0% | 35.77 / 35.83 |
| 50 | 64.8 | 687 / 1632 / 2200 | 0% | 0 | 64.1 / 65.5 | 70 | 0.93 | 1214 | 0% | 70.9 / 69.1 | 36.7 | 1.77 | 2444 | 0% | 35.1 / 38.23 |
| 100 | 66.2 | 1410 / 3210 / 4519 | 0% | 0 | 64.87 / 67.53 | 70.3 | 0.94 | 3083 | 0% | 69.17 / 71.5 | 39.9 | 1.66 | 5188 | 0% | 35.83 / 43.9 |

Ratio: the component's req/s over the reference's; above 1 the component serves more. A level drops when its second half has 15% or fewer req/s than its first. "k6 suspect": k6 itself may have limited the load.

#### Capacity

The highest stepped request rate with p95 of every operation under 1000 ms, under 1% errors, at least 95% of the target rate reached.

| run | capacity req/s | component over this | how it ended |
|---|---|---|---|
| ConductionNL/openregister | 60 | - | 60 req/s; broke at 80 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 67.7 req/s, worst p95 3721 ms, 0% errors, 93 iterations dropped) |
| maykinmedia/open-klant | 60 | 1 | 60 req/s; broke at 80 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 72.9 req/s, worst p95 1622 ms, 0% errors, 54 iterations dropped) |
| open-zaak/open-zaak | 32 | 1.88 | 32 req/s; broke at 40 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 37.7 req/s, worst p95 1378 ms, 0% errors, 18 iterations dropped) |

#### Grade

| run | grade | response time | p95 at 1 user, stars per operation | load | Apdex at 10 users (T 200 ms) | stress, not graded: Apdex at 50 and 100 users |
|---|---|---|---|---|---|---|
| ConductionNL/openregister (documented lean entry, not graded) | would be: 4.4 | would be: 4.8 | list 30 ms 5, search 28 ms 5, read 30 ms 5, create 54 ms 4 | would be: 4 | 0.88 Good | 50: 0.33 Unacceptable, 100: 0.10 Unacceptable |
| maykinmedia/open-klant | 4 | 4 | list 162 ms 3, search 8 ms 5, read 14 ms 5, create 19 ms 5 | 4 | 0.86 Good | 50: 0.33 Unacceptable, 100: 0.10 Unacceptable |
| open-zaak/open-zaak | 3 | 3 | list 249 ms 2, search 31 ms 5, read 42 ms 5, create 44 ms 5 | 3 | 0.71 Fair | 50: 0.03 Unacceptable, 100: 0.00 Unacceptable |

Not published. Response time: stars per operation from its p95 at 1 user (5 at 50 ms or less, 4 at 100, 3 at 200, 2 at 500, 1 at 1000, 0 above). Load: the stars of the Apdex of every request at 10 users with T = 200 ms, failed requests counted frustrated, in the specification's bands (Excellent 5, Good 4, Fair 3, Poor 2, Unacceptable 1); * marks fewer than 100 requests. The virtual users send requests back to back, so 50 and 100 users measure saturation; their Apdex is shown, not graded. Operations, and response time with load, are combined by the mean, capped at the weakest part + 1.

#### Limits the runs ran into

- ConductionNL/openregister: no OOM kill, restart, logged limit, 5xx or lost request
- maykinmedia/open-klant: benchmark-maykinmedia-open-klant-celery was killed for memory (OOMKilled); benchmark-maykinmedia-open-klant-celery stopped during the load (exited, exit 137)
- open-zaak/open-zaak: no OOM kill, restart, logged limit, 5xx or lost request

### ConductionNL/dossiq against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/dossiq refs/heads/main 397a5a8c915c

The component was not measured: the lean entry did not take effect: the v2 probe answered without X-OpenRegister-Entry, so the request did not reach lean.php (the Apache rule) or lean.php fell back (a switch or a preflight condition); see lean-entry.log and occ-nextcloud-config.log..

- maykinmedia/open-klant: no result (the job failed or timed out).
- open-zaak/open-zaak: no result (the job failed or timed out).
