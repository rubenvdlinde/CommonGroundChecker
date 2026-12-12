# Benchmark run 49001578294

Not reviewed. These results are not on the data branch.

Measuring jobs ran on ubuntu-24.04-arm, required CPU Neoverse-N2; the CPU each job got is in the tables.

Nextcloud config: default

A component this run did not measure has no figures here; the result an earlier run left is named in the last column only.

## Nextcloud 34.0.6 + OpenRegister baseline

Runner: Neoverse-N2, 4 CPUs

Setup: nextcloud:34.0.6-apache with postgres:16.16-alpine, APCu local cache, Redis (redis:7.4.9-alpine) distributed cache and file locking (memcache.local \OC\Memcache\APCu, memcache.distributed \OC\Memcache\Redis, memcache.locking \OC\Memcache\Redis), firstrunwizard disabled, PgBouncer (edoburu/pgbouncer:v1.26.1-p0) in front of Postgres, transaction pooling, max_prepared_statements 200, default_pool_size 20, OPcache 256 MB, max_accelerated_files 50000, interned strings 64 MB, OpenRegister enabled with occ, rate limiter off, Nextcloud config: default

OpenRegister: 4aefee359fd7b0d50ce1762d52b0176a1138d2d2 4aefee359fd7b0d50ce1762d52b0176a1138d2d2

| endpoint | VUs | p95 ms | error rate | req/s | probe |
|---|---|---|---|---|---|
| /status.php | 1 | 12 | 0 | 89.9 | probe /status.php: 200, 170 bytes |
| /status.php | 10 | 98 | 0 | 169.9 | probe /status.php: 200, 170 bytes |
| /status.php | 50 | 484 | 0 | 161.3 | probe /status.php: 200, 170 bytes |
| /status.php | 100 | 989 | 0 | 158.4 | probe /status.php: 200, 170 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 1 | 72 | 0 | 14.3 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 10 | 357 | 0 | 34.0 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 50 | 2594 | 0 | 31.6 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 100 | 5304 | 0 | 31.6 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/user?format=json | 1 | 53 | 0 | 19.6 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /ocs/v2.php/cloud/user?format=json | 10 | 277 | 0 | 44.3 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /ocs/v2.php/cloud/user?format=json | 50 | 1879 | 0 | 43.7 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /ocs/v2.php/cloud/user?format=json | 100 | 3857 | 0 | 43.6 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /index.php/apps/openregister/api/registers | 1 | 50 | 0 | 20.8 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |
| /index.php/apps/openregister/api/registers | 10 | 271 | 0 | 45.5 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |
| /index.php/apps/openregister/api/registers | 50 | 1820 | 0 | 43.2 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |
| /index.php/apps/openregister/api/registers | 100 | 3874 | 0 | 43.5 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |

## Components

| component | ref | commit | scenario | p95 (ms) | error rate | Performance | rating | runner CPU | not measured | last earlier result (not this run) |
|---|---|---|---|---|---|---|---|---|---|---|
| https://github.com/ConductionNL/openregister | 4aefee359fd7b0d50ce1762d52b0176a1138d2d2 | 4aefee359fd7 | openregister-objects | list@1 54, search@1 43, read@1 44, create@1 66, list@10 293, search@10 253, read@10 261, create@10 373, list@50 2510, search@50 1749, read@50 1791, create@50 2458, list@100 6289, search@100 3234, read@100 3257, create@100 4766 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0, create@10 0, list@50 0, search@50 0, read@50 0, create@50 0, list@100 0, search@100 0, read@100 0, create@100 0 | 4.3 | 4.7 -> 4.5 | Neoverse-N2 |  | - |
| https://github.com/ConductionNL/dossiq | - | - | openregister-app-objects | - | - | - | 4.6 (unchanged) | Neoverse-N2 | not measured in this run (the job failed or timed out before it measured) | run 48992006049, 2026-12-12, refs/heads/main 337991aa735e |

### What was measured and why

| component | ref | why | setup | Nextcloud config |
|---|---|---|---|---|
| https://github.com/ConductionNL/openregister | 4aefee359fd7b0d50ce1762d52b0176a1138d2d2 4aefee359fd7 | requested with --ref 4aefee359fd7b0d50ce1762d52b0176a1138d2d2 | default | default |

### Login and sessions

| component | login | PHP sessions in Redis before / after the load |
|---|---|---|
| https://github.com/ConductionNL/openregister | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | 1005 / 3490 |
| https://github.com/ConductionNL/dossiq | - | - |

## Same machine: components against the references

### ConductionNL/openregister against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/openregister 4aefee359fd7b0d50ce1762d52b0176a1138d2d2 4aefee359fd7, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

| operation | VUs | ConductionNL/openregister p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 54 | 5 | 177 | 6.9 | 3.27 | 272 | 4.2 | 5.04 |
| list | 10 | 293 | 10.7 | 531 | 15.4 | 1.81 | 948 | 7.8 | 3.23 |
| list | 50 | 2510 | 10.4 | 1712 | 15.5 | 0.68 | 3213 | 8.2 | 1.28 |
| list | 100 | 6289 | 10.6 | 3866 | 16.2 | 0.61 | 7270 | 8.3 | 1.16 |
| search | 1 | 43 | 5 | 9 | 6.9 | 0.22 | 33 | 4.2 | 0.78 |
| search | 10 | 253 | 10.7 | 183 | 15.4 | 0.72 | 605 | 7.8 | 2.39 |
| search | 50 | 1749 | 10.4 | 1105 | 15.5 | 0.63 | 2594 | 8.2 | 1.48 |
| search | 100 | 3234 | 10.6 | 3206 | 16.2 | 0.99 | 5998 | 8.3 | 1.85 |
| read | 1 | 45 | 5 | 16 | 6.9 | 0.36 | 46 | 4.2 | 1.02 |
| read | 10 | 261 | 10.7 | 263 | 15.4 | 1 | 734 | 7.8 | 2.81 |
| read | 50 | 1791 | 10.4 | 981 | 15.5 | 0.55 | 1999 | 8.2 | 1.12 |
| read | 100 | 3257 | 10.6 | 1793 | 16.2 | 0.55 | 2451 | 8.3 | 0.75 |
| create | 1 | 66 | 5 | 22 | 6.9 | 0.33 | 50 | 4.2 | 0.75 |
| create | 10 | 373 | 10.7 | 406 | 15.4 | 1.09 | 769 | 7.8 | 2.06 |
| create | 50 | 2458 | 10.4 | 1219 | 15.5 | 0.5 | 2299 | 8.2 | 0.94 |
| create | 100 | 4766 | 10.6 | 2956 | 16.2 | 0.62 | 3143 | 8.3 | 0.66 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

#### Per level, every operation together

| VUs | ConductionNL/openregister req/s | p50 / p95 / p99 ms | errors | 5xx | req/s 1st / 2nd half | maykinmedia/open-klant req/s | ratio | p95 ms | errors | req/s 1st / 2nd half | open-zaak/open-zaak req/s | ratio | p95 ms | errors | req/s 1st / 2nd half |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 20 | 50 / 65 / 66 | 0% | 0 | 19.97 / 20.03 | 27.7 | 0.72 | 114 | 0% | 27.73 / 27.73 | 16.6 | 1.2 | 96 | 0% | 16.57 / 16.63 |
| 10 | 42.8 | 219 / 326 / 375 | 0% | 0 | 41.5 / 44.1 | 61.4 | 0.7 | 432 | 0% | 61.47 / 61.33 | 31.3 | 1.37 | 831 | 0% | 31.83 / 30.83 |
| 50 | 41.5 | 1151 / 2168 / 4494 | 0% | 0 | 41.1 / 41.83 | 61.8 | 0.67 | 1389 | 0% | 62.03 / 61.57 | 32.7 | 1.27 | 2741 | 0% | 33.43 / 32.03 |
| 100 | 42.5 | 2401 / 4261 / 8094 | 0% | 0 | 40.93 / 44.13 | 64.7 | 0.66 | 3401 | 0% | 62.23 / 67.1 | 33.3 | 1.28 | 6173 | 0% | 32.43 / 34.23 |

Ratio: the component's req/s over the reference's; above 1 the component serves more. A level drops when its second half has 15% or fewer req/s than its first. "k6 suspect": k6 itself may have limited the load.

#### Capacity

The highest stepped request rate with p95 of every operation under 1000 ms, under 1% errors, at least 95% of the target rate reached.

| run | capacity req/s | component over this | how it ended |
|---|---|---|---|
| ConductionNL/openregister | 40 | - | 40 req/s; broke at 50 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 43.7 req/s, worst p95 2489 ms, 0% errors, 47 iterations dropped) |
| maykinmedia/open-klant | 60 | 0.67 | 60 req/s; broke at 80 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 68.4 req/s, worst p95 2245 ms, 0% errors, 88 iterations dropped) |
| open-zaak/open-zaak | 24 | 1.67 | 24 req/s; broke at 32 req/s: p95 of an operation at 1000 ms or more (reached 30.8 req/s, worst p95 1333 ms, 0% errors, 9 iterations dropped) |

#### Grade

| run | grade | response time | p95 at 1 user, stars per operation | load | Apdex at 10 users (T 200 ms) | stress, not graded: Apdex at 50 and 100 users |
|---|---|---|---|---|---|---|
| ConductionNL/openregister | 3 | 4.5 | list 54 ms 4, search 43 ms 5, read 45 ms 5, create 66 ms 4 | 2 | 0.64 Poor | 50: 0.13 Unacceptable, 100: 0.02 Unacceptable |
| maykinmedia/open-klant | 3.5 | 4 | list 177 ms 3, search 9 ms 5, read 16 ms 5, create 22 ms 5 | 3 | 0.84 Fair | 50: 0.26 Unacceptable, 100: 0.08 Unacceptable |
| open-zaak/open-zaak | 2.5 | 3 | list 272 ms 2, search 33 ms 5, read 46 ms 5, create 50 ms 5 | 2 | 0.65 Poor | 50: 0.01 Unacceptable, 100: 0.00 Unacceptable |

Not published. Response time: stars per operation from its p95 at 1 user (5 at 50 ms or less, 4 at 100, 3 at 200, 2 at 500, 1 at 1000, 0 above). Load: the stars of the Apdex of every request at 10 users with T = 200 ms, failed requests counted frustrated, in the specification's bands (Excellent 5, Good 4, Fair 3, Poor 2, Unacceptable 1); * marks fewer than 100 requests. The virtual users send requests back to back, so 50 and 100 users measure saturation; their Apdex is shown, not graded. Operations, and response time with load, are combined by the mean, capped at the weakest part + 1.

#### Limits the runs ran into

- ConductionNL/openregister: no OOM kill, restart, logged limit, 5xx or lost request
- maykinmedia/open-klant: benchmark-maykinmedia-open-klant-celery was killed for memory (OOMKilled); benchmark-maykinmedia-open-klant-web: uWSGI listen queue full, 2 log line(s), first: {"source": "uwsgi", "type": "server", "timestamp": "2026-12-12T17:35:23+0000", "msg": "Sat Dec 12 17:35:23 2026 - *** uWSGI listen queue of socket \"127.0.0.1:39421\" (fd: 8) full !!! (101/100) ***", 
- open-zaak/open-zaak: no OOM kill, restart, logged limit, 5xx or lost request

### ConductionNL/dossiq against the references on the same machine

The component was not measured in this run; last earlier result: run 48992006049, 2026-12-12, refs/heads/main 337991aa735e.

- maykinmedia/open-klant: no result (the job failed or timed out).
- open-zaak/open-zaak: no result (the job failed or timed out).
