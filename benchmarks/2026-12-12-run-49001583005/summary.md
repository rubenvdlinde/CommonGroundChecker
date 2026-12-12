# Benchmark run 49001583005

Not reviewed. These results are not on the data branch.

Measuring jobs ran on ubuntu-24.04-arm, required CPU Neoverse-N2; the CPU each job got is in the tables.

Nextcloud config: default

A component this run did not measure has no figures here; the result an earlier run left is named in the last column only.

**Measured with the documented lean entry (not graded; official grade uses the default setup).** OpenRegister-based components and the baseline ran through OpenRegister's lean entry; the references ran as always.

## Nextcloud 34.0.6 + OpenRegister baseline

Runner: Neoverse-N2, 4 CPUs

Setup: nextcloud:34.0.6-apache with postgres:16.16-alpine, APCu local cache, Redis (redis:7.4.9-alpine) distributed cache and file locking (memcache.local \OC\Memcache\APCu, memcache.distributed \OC\Memcache\Redis, memcache.locking \OC\Memcache\Redis), firstrunwizard disabled, PgBouncer (edoburu/pgbouncer:v1.26.1-p0) in front of Postgres, transaction pooling, max_prepared_statements 200, default_pool_size 20, OPcache 256 MB, max_accelerated_files 50000, interned strings 64 MB, OpenRegister enabled with occ, rate limiter off, Nextcloud config: default

OpenRegister: 4aefee359fd7b0d50ce1762d52b0176a1138d2d2 4aefee359fd7b0d50ce1762d52b0176a1138d2d2

| endpoint | VUs | p95 ms | error rate | req/s | probe |
|---|---|---|---|---|---|
| /status.php | 1 | 13 | 0 | 79.0 | probe /status.php: 200, 170 bytes |
| /status.php | 10 | 101 | 0 | 155.4 | probe /status.php: 200, 170 bytes |
| /status.php | 50 | 518 | 0 | 150.8 | probe /status.php: 200, 170 bytes |
| /status.php | 100 | 1018 | 0 | 148.6 | probe /status.php: 200, 170 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 1 | 74 | 0 | 14.0 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 10 | 376 | 0 | 31.6 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 50 | 2701 | 0 | 29.8 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 100 | 5908 | 0 | 30.1 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/user?format=json | 1 | 57 | 0 | 18.1 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /ocs/v2.php/cloud/user?format=json | 10 | 287 | 0 | 41.7 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /ocs/v2.php/cloud/user?format=json | 50 | 2006 | 0 | 39.9 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /ocs/v2.php/cloud/user?format=json | 100 | 4133 | 0 | 39.5 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /index.php/apps/openregister/api/registers | 1 | 56 | 0 | 18.4 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |
| /index.php/apps/openregister/api/registers | 10 | 295 | 0 | 39.9 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |
| /index.php/apps/openregister/api/registers | 50 | 2027 | 0 | 38.0 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |
| /index.php/apps/openregister/api/registers | 100 | 4284 | 0 | 38.5 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |

## Components

| component | ref | commit | scenario | p95 (ms) | error rate | Performance | rating | runner CPU | not measured | last earlier result (not this run) |
|---|---|---|---|---|---|---|---|---|---|---|
| https://github.com/ConductionNL/openregister | 4aefee359fd7b0d50ce1762d52b0176a1138d2d2 | 4aefee359fd7 | openregister-objects (documented lean entry, not graded) | list@1 48, search@1 38, read@1 40, create@1 60, list@10 260, search@10 200, read@10 206, create@10 310, list@50 1821, search@50 1388, read@50 1376, create@50 2084, list@100 4621, search@100 2823, read@100 2851, create@100 4226 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0, create@10 0, list@50 0, search@50 0, read@50 0, create@50 0, list@100 0, search@100 0, read@100 0, create@100 0 | None | 4.7 -> 4.5 | Neoverse-N2 |  | - |
| https://github.com/ConductionNL/dossiq | - | - | openregister-app-objects | - | - | - | 4.6 (unchanged) | Neoverse-N2 | not measured in this run (the job failed or timed out before it measured) | run 48992006049, 2026-12-12, refs/heads/main 337991aa735e |

### What was measured and why

| component | ref | why | setup | Nextcloud config |
|---|---|---|---|---|
| https://github.com/ConductionNL/openregister | 4aefee359fd7b0d50ce1762d52b0176a1138d2d2 4aefee359fd7 | requested with --ref 4aefee359fd7b0d50ce1762d52b0176a1138d2d2 | documented lean entry (not graded; official grade uses the default setup) | default |

### Login and sessions

| component | login | PHP sessions in Redis before / after the load |
|---|---|---|
| https://github.com/ConductionNL/openregister | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | 1007 / 3853 |
| https://github.com/ConductionNL/dossiq | - | - |

## Same machine: components against the references

### ConductionNL/openregister against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/openregister 4aefee359fd7b0d50ce1762d52b0176a1138d2d2 4aefee359fd7, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

**Measured with the documented lean entry (not graded; official grade uses the default setup).**

Rule in the root .htaccess: `RewriteEngine On / RewriteRule ^/?(?:index\.php/)?apps/openregister/api/v2/objects/ /custom_apps/openregister/lean.php [QSA,END]`. Switches: `occ config:app:set openregister lean_api_enabled --value=1`, `occ config:app:set openregister lean_api_create --value=1`, `occ config:system:set openregister.lean_boot --value=true --type=boolean`.
Preflight: lean.php present, trusted domain nextcloud listed, data directory writable true, full-stack request: GET /index.php/apps/openregister/api/registers with the consumer JWT after the apps were enabled (the consumer probe). Probe: v2 answers as v1, X-OpenRegister-Entry lean.

| operation | lean-minimal | lean | no header |
|---|---|---|---|
| list | 0 | 2855 | 0 |
| search | 0 | 2845 | 0 |
| read | 0 | 2845 | 0 |
| create | 0 | 2845 | 0 |

Answers with a lean header: 100%; not as the guide says: list: 0 lean-minimal, 2855 lean, 0 without the header (expected lean-minimal); search: 0 lean-minimal, 2845 lean, 0 without the header (expected lean-minimal); read: 0 lean-minimal, 2845 lean, 0 without the header (expected lean-minimal).

| operation | VUs | ConductionNL/openregister p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 49 | 5.5 | 174 | 7 | 3.59 | 305 | 3.9 | 6.28 |
| list | 10 | 260 | 12.4 | 530 | 15.4 | 2.04 | 975 | 7.4 | 3.75 |
| list | 50 | 1821 | 12 | 1845 | 15.4 | 1.01 | 3105 | 7.8 | 1.71 |
| list | 100 | 4621 | 12.2 | 3978 | 16 | 0.86 | 6508 | 8.3 | 1.41 |
| search | 1 | 38 | 5.5 | 10 | 7 | 0.26 | 36 | 3.9 | 0.96 |
| search | 10 | 200 | 12.4 | 172 | 15.4 | 0.86 | 682 | 7.4 | 3.41 |
| search | 50 | 1388 | 12 | 1218 | 15.4 | 0.88 | 2507 | 7.8 | 1.81 |
| search | 100 | 2823 | 12.2 | 3271 | 16 | 1.16 | 5761 | 8.3 | 2.04 |
| read | 1 | 40 | 5.5 | 16 | 7 | 0.4 | 49 | 3.9 | 1.24 |
| read | 10 | 206 | 12.4 | 264 | 15.4 | 1.28 | 781 | 7.4 | 3.79 |
| read | 50 | 1376 | 12 | 991 | 15.4 | 0.72 | 2279 | 7.8 | 1.66 |
| read | 100 | 2851 | 12.2 | 1937 | 16 | 0.68 | 2453 | 8.3 | 0.86 |
| create | 1 | 60 | 5.5 | 22 | 7 | 0.36 | 53 | 3.9 | 0.88 |
| create | 10 | 310 | 12.4 | 398 | 15.4 | 1.28 | 854 | 7.4 | 2.76 |
| create | 50 | 2084 | 12 | 1278 | 15.4 | 0.61 | 2413 | 7.8 | 1.16 |
| create | 100 | 4226 | 12.2 | 3060 | 16 | 0.72 | 3207 | 8.3 | 0.76 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

#### Per level, every operation together

| VUs | ConductionNL/openregister req/s | p50 / p95 / p99 ms | errors | 5xx | req/s 1st / 2nd half | maykinmedia/open-klant req/s | ratio | p95 ms | errors | req/s 1st / 2nd half | open-zaak/open-zaak req/s | ratio | p95 ms | errors | req/s 1st / 2nd half |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 22.1 | 45 / 59 / 60 | 0% | 0 | 22.1 / 22.17 | 28 | 0.79 | 114 | 0% | 28.3 / 27.7 | 15.5 | 1.43 | 103 | 0% | 15.67 / 15.27 |
| 10 | 49.7 | 195 / 294 / 311 | 0% | 0 | 49.7 / 49.77 | 61.4 | 0.81 | 445 | 0% | 62.2 / 60.6 | 29.7 | 1.67 | 864 | 0% | 30.17 / 29.3 |
| 50 | 48 | 1000 / 1800 / 2739 | 0% | 0 | 47.03 / 48.97 | 61.4 | 0.78 | 1493 | 0% | 61 / 61.8 | 31.3 | 1.54 | 2710 | 0% | 30.93 / 31.6 |
| 100 | 48.7 | 2059 / 3777 / 6453 | 0% | 0 | 47.13 / 50.33 | 64.1 | 0.76 | 3512 | 0% | 60 / 68.13 | 33.3 | 1.46 | 5963 | 0% | 31.9 / 34.77 |

Ratio: the component's req/s over the reference's; above 1 the component serves more. A level drops when its second half has 15% or fewer req/s than its first. "k6 suspect": k6 itself may have limited the load.

#### Capacity

The highest stepped request rate with p95 of every operation under 1000 ms, under 1% errors, at least 95% of the target rate reached.

| run | capacity req/s | component over this | how it ended |
|---|---|---|---|
| ConductionNL/openregister | 40 | - | 40 req/s; broke at 50 req/s: p95 of an operation at 1000 ms or more (reached 47.6 req/s, worst p95 1399 ms, 0% errors, 19 iterations dropped) |
| maykinmedia/open-klant | 60 | 0.67 | 60 req/s; broke at 80 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 67.3 req/s, worst p95 2809 ms, 0% errors, 96 iterations dropped) |
| open-zaak/open-zaak | 32 | 1.25 | 32 req/s; broke at 40 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 34.8 req/s, worst p95 2208 ms, 0% errors, 39 iterations dropped) |

#### Grade

| run | grade | response time | p95 at 1 user, stars per operation | load | Apdex at 10 users (T 200 ms) | stress, not graded: Apdex at 50 and 100 users |
|---|---|---|---|---|---|---|
| ConductionNL/openregister (documented lean entry, not graded) | would be: 3.9 | would be: 4.8 | list 49 ms 5, search 38 ms 5, read 40 ms 5, create 60 ms 4 | would be: 3 | 0.78 Fair | 50: 0.15 Unacceptable, 100: 0.02 Unacceptable |
| maykinmedia/open-klant | 3.5 | 4 | list 174 ms 3, search 10 ms 5, read 16 ms 5, create 22 ms 5 | 3 | 0.84 Fair | 50: 0.28 Unacceptable, 100: 0.08 Unacceptable |
| open-zaak/open-zaak | 2.5 | 3 | list 305 ms 2, search 36 ms 5, read 49 ms 5, create 53 ms 4 | 2 | 0.63 Poor | 50: 0.02 Unacceptable, 100: 0.00 Unacceptable |

Not published. Response time: stars per operation from its p95 at 1 user (5 at 50 ms or less, 4 at 100, 3 at 200, 2 at 500, 1 at 1000, 0 above). Load: the stars of the Apdex of every request at 10 users with T = 200 ms, failed requests counted frustrated, in the specification's bands (Excellent 5, Good 4, Fair 3, Poor 2, Unacceptable 1); * marks fewer than 100 requests. The virtual users send requests back to back, so 50 and 100 users measure saturation; their Apdex is shown, not graded. Operations, and response time with load, are combined by the mean, capped at the weakest part + 1.

#### Limits the runs ran into

- ConductionNL/openregister: no OOM kill, restart, logged limit, 5xx or lost request
- maykinmedia/open-klant: benchmark-maykinmedia-open-klant-celery was killed for memory (OOMKilled); benchmark-maykinmedia-open-klant-web: uWSGI listen queue full, 3 log line(s), first: {"source": "uwsgi", "type": "server", "timestamp": "2026-12-12T17:35:32+0000", "msg": "Sat Dec 12 17:35:32 2026 - *** uWSGI listen queue of socket \"127.0.0.1:45487\" (fd: 8) full !!! (101/100) ***", 
- open-zaak/open-zaak: no OOM kill, restart, logged limit, 5xx or lost request

### ConductionNL/dossiq against the references on the same machine

The component was not measured in this run; last earlier result: run 48992006049, 2026-12-12, refs/heads/main 337991aa735e.

- maykinmedia/open-klant: no result (the job failed or timed out).
- open-zaak/open-zaak: no result (the job failed or timed out).
