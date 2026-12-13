# Benchmark run 49123643293

Not reviewed. These results are not on the data branch.

Measuring jobs ran on ubuntu-24.04-arm, required CPU Neoverse-N2; the CPU each job got is in the tables.

Nextcloud config: default

A component this run did not measure has no figures here; the result an earlier run left is named in the last column only.

## Nextcloud 34.0.6 + OpenRegister baseline

Runner: Neoverse-N2, 4 CPUs

Setup: nextcloud:34.0.6-apache with postgres:16.16-alpine, APCu local cache, Redis (redis:7.4.9-alpine) distributed cache and file locking (memcache.local \OC\Memcache\APCu, memcache.distributed \OC\Memcache\Redis, memcache.locking \OC\Memcache\Redis), firstrunwizard disabled, PgBouncer (edoburu/pgbouncer:v1.26.1-p0) in front of Postgres, transaction pooling, max_prepared_statements 200, default_pool_size 20, OPcache 256 MB, max_accelerated_files 50000, interned strings 64 MB, OpenRegister enabled with occ, rate limiter off, Nextcloud config: default

OpenRegister: 4aec97f6c4fe69d906cc71a7b2d995bbcab48f81 4aec97f6c4fe69d906cc71a7b2d995bbcab48f81

| endpoint | VUs | p95 ms | error rate | req/s | probe |
|---|---|---|---|---|---|
| /status.php | 1 | 9 | 0 | 119.0 | probe /status.php: 200, 170 bytes |
| /status.php | 10 | 85 | 0 | 218.0 | probe /status.php: 200, 170 bytes |
| /status.php | 50 | 392 | 0 | 195.4 | probe /status.php: 200, 170 bytes |
| /status.php | 100 | 809 | 0 | 198.0 | probe /status.php: 200, 170 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 1 | 65 | 0 | 15.9 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 10 | 315 | 0 | 36.0 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 50 | 2339 | 0 | 33.4 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 100 | 6007 | 0 | 35.1 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/user?format=json | 1 | 46 | 0 | 22.6 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /ocs/v2.php/cloud/user?format=json | 10 | 247 | 0 | 50.7 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /ocs/v2.php/cloud/user?format=json | 50 | 1599 | 0 | 49.1 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /ocs/v2.php/cloud/user?format=json | 100 | 3589 | 0 | 47.8 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /index.php/apps/openregister/api/registers | 1 | 46 | 0 | 22.6 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |
| /index.php/apps/openregister/api/registers | 10 | 257 | 0 | 49.0 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |
| /index.php/apps/openregister/api/registers | 50 | 1651 | 0 | 46.8 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |
| /index.php/apps/openregister/api/registers | 100 | 3385 | 0 | 46.2 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |

## Components

| component | ref | commit | scenario | p95 (ms) | error rate | Performance | rating | runner CPU | not measured | last earlier result (not this run) |
|---|---|---|---|---|---|---|---|---|---|---|
| https://github.com/ConductionNL/openregister | 4aec97f6c4fe69d906cc71a7b2d995bbcab48f81 | 4aec97f6c4fe | openregister-objects | list@1 47, search@1 41, read@1 43, create@1 61, list@10 252, search@10 212, read@10 220, create@10 317, list@50 2097, search@50 1629, read@50 1620, create@50 2227, list@100 4712, search@100 3027, read@100 3194, create@100 4428 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0, create@10 0, list@50 0, search@50 0, read@50 0, create@50 0, list@100 0, search@100 0, read@100 0, create@100 0 | 4.4 | 4.7 -> 4.5 | Neoverse-N2 |  | - |

### What was measured and why

| component | ref | why | setup | Nextcloud config |
|---|---|---|---|---|
| https://github.com/ConductionNL/openregister | 4aec97f6c4fe69d906cc71a7b2d995bbcab48f81 4aec97f6c4fe | requested with --ref 4aec97f6c4fe69d906cc71a7b2d995bbcab48f81 | default | default |

### Login and sessions

| component | login | PHP sessions in Redis before / after the load |
|---|---|---|
| https://github.com/ConductionNL/openregister | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | 1005 / 3769 |

## Same machine: components against the references

### ConductionNL/openregister against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/openregister 4aec97f6c4fe69d906cc71a7b2d995bbcab48f81 4aec97f6c4fe, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

| operation | VUs | ConductionNL/openregister p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 47 | 5.5 | 179 | 6.9 | 3.81 | 293 | 4.1 | 6.23 |
| list | 10 | 252 | 12.1 | 528 | 15.4 | 2.1 | 906 | 8.2 | 3.6 |
| list | 50 | 2097 | 11.6 | 1813 | 15 | 0.86 | 3153 | 8.3 | 1.5 |
| list | 100 | 4712 | 11.6 | 3989 | 15.7 | 0.85 | 6868 | 8.3 | 1.46 |
| search | 1 | 41 | 5.5 | 9 | 6.9 | 0.23 | 33 | 4.1 | 0.8 |
| search | 10 | 212 | 12.1 | 182 | 15.4 | 0.86 | 587 | 8.2 | 2.77 |
| search | 50 | 1629 | 11.6 | 1163 | 15 | 0.71 | 2539 | 8.3 | 1.56 |
| search | 100 | 3027 | 11.6 | 3395 | 15.7 | 1.12 | 5932 | 8.3 | 1.96 |
| read | 1 | 43 | 5.5 | 16 | 6.9 | 0.37 | 46 | 4.1 | 1.06 |
| read | 10 | 220 | 12.1 | 283 | 15.4 | 1.29 | 701 | 8.2 | 3.19 |
| read | 50 | 1620 | 11.6 | 1026 | 15 | 0.63 | 1887 | 8.3 | 1.16 |
| read | 100 | 3194 | 11.6 | 1853 | 15.7 | 0.58 | 2364 | 8.3 | 0.74 |
| create | 1 | 61 | 5.5 | 22 | 6.9 | 0.36 | 48 | 4.1 | 0.78 |
| create | 10 | 317 | 12.1 | 408 | 15.4 | 1.29 | 810 | 8.2 | 2.56 |
| create | 50 | 2227 | 11.6 | 1210 | 15 | 0.54 | 2229 | 8.3 | 1 |
| create | 100 | 4428 | 11.6 | 2800 | 15.7 | 0.63 | 3115 | 8.3 | 0.7 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

#### Per level, every operation together

| VUs | ConductionNL/openregister req/s | p50 / p95 / p99 ms | errors | 5xx | req/s 1st / 2nd half | maykinmedia/open-klant req/s | ratio | p95 ms | errors | req/s 1st / 2nd half | open-zaak/open-zaak req/s | ratio | p95 ms | errors | req/s 1st / 2nd half |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 21.8 | 43 / 60 / 62 | 0% | 0 | 21.77 / 21.83 | 27.7 | 0.79 | 113 | 0% | 28 / 27.47 | 16.5 | 1.32 | 94 | 0% | 16.67 / 16.27 |
| 10 | 48.5 | 198 / 298 / 321 | 0% | 0 | 48.67 / 48.4 | 61.4 | 0.79 | 439 | 0% | 61.83 / 60.97 | 32.7 | 1.49 | 798 | 0% | 33.87 / 31.47 |
| 50 | 46.3 | 1008 / 1975 / 3135 | 0% | 0 | 45.27 / 47.27 | 59.9 | 0.77 | 1426 | 0% | 59.57 / 60.17 | 33.3 | 1.39 | 2706 | 0% | 33.63 / 32.9 |
| 100 | 46.4 | 2123 / 3988 / 6333 | 0% | 0 | 44.4 / 48.4 | 62.9 | 0.74 | 3510 | 0% | 58.83 / 66.9 | 33.3 | 1.39 | 6074 | 0% | 32.63 / 34.03 |

Ratio: the component's req/s over the reference's; above 1 the component serves more. A level drops when its second half has 15% or fewer req/s than its first. "k6 suspect": k6 itself may have limited the load.

#### Capacity

The highest stepped request rate with p95 of every operation under 1000 ms, under 1% errors, at least 95% of the target rate reached.

| run | capacity req/s | component over this | how it ended |
|---|---|---|---|
| ConductionNL/openregister | 40 | - | 40 req/s; broke at 50 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 47.5 req/s, worst p95 1427 ms, 0% errors, 19 iterations dropped) |
| maykinmedia/open-klant | 60 | 0.67 | 60 req/s; broke at 80 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 67.2 req/s, worst p95 2445 ms, 0% errors, 97 iterations dropped) |
| open-zaak/open-zaak | 32 | 1.25 | 32 req/s; broke at 40 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 35.3 req/s, worst p95 2145 ms, 0% errors, 35 iterations dropped) |

#### Grade

| run | grade | response time | p95 at 1 user, stars per operation | load | Apdex at 10 users (T 200 ms) | stress, not graded: Apdex at 50 and 100 users |
|---|---|---|---|---|---|---|
| ConductionNL/openregister | 3.9 | 4.8 | list 47 ms 5, search 41 ms 5, read 43 ms 5, create 61 ms 4 | 3 | 0.77 Fair | 50: 0.15 Unacceptable, 100: 0.02 Unacceptable |
| maykinmedia/open-klant | 3.5 | 4 | list 179 ms 3, search 9 ms 5, read 16 ms 5, create 22 ms 5 | 3 | 0.84 Fair | 50: 0.24 Unacceptable, 100: 0.07 Unacceptable |
| open-zaak/open-zaak | 2.5 | 3 | list 293 ms 2, search 33 ms 5, read 46 ms 5, create 48 ms 5 | 2 | 0.67 Poor | 50: 0.01 Unacceptable, 100: 0.00 Unacceptable |

Not published. Response time: stars per operation from its p95 at 1 user (5 at 50 ms or less, 4 at 100, 3 at 200, 2 at 500, 1 at 1000, 0 above). Load: the stars of the Apdex of every request at 10 users with T = 200 ms, failed requests counted frustrated, in the specification's bands (Excellent 5, Good 4, Fair 3, Poor 2, Unacceptable 1); * marks fewer than 100 requests. The virtual users send requests back to back, so 50 and 100 users measure saturation; their Apdex is shown, not graded. Operations, and response time with load, are combined by the mean, capped at the weakest part + 1.

#### Limits the runs ran into

- ConductionNL/openregister: no OOM kill, restart, logged limit, 5xx or lost request
- maykinmedia/open-klant: benchmark-maykinmedia-open-klant-celery was killed for memory (OOMKilled); benchmark-maykinmedia-open-klant-celery stopped during the load (exited, exit 137); benchmark-maykinmedia-open-klant-web: uWSGI listen queue full, 5 log line(s), first: {"source": "uwsgi", "type": "server", "timestamp": "2026-12-13T15:16:18+0000", "msg": "Sun Dec 13 15:16:18 2026 - *** uWSGI listen queue of socket \"127.0.0.1:43811\" (fd: 8) full !!! (100/100) ***", 
- open-zaak/open-zaak: no OOM kill, restart, logged limit, 5xx or lost request
