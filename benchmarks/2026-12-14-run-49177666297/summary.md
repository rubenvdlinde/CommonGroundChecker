# Benchmark run 49177666297

Not reviewed. These results are not on the data branch.

Measuring jobs ran on ubuntu-24.04-arm, required CPU Neoverse-N2; the CPU each job got is in the tables.

Nextcloud config: default

A component this run did not measure has no figures here; the result an earlier run left is named in the last column only.

## Nextcloud 34.0.6 + OpenRegister baseline

Runner: Neoverse-N2, 4 CPUs

Setup: nextcloud:34.0.6-apache with postgres:16.16-alpine, APCu local cache, Redis (redis:7.4.9-alpine) distributed cache and file locking (memcache.local \OC\Memcache\APCu, memcache.distributed \OC\Memcache\Redis, memcache.locking \OC\Memcache\Redis), firstrunwizard disabled, PgBouncer (edoburu/pgbouncer:v1.26.1-p0) in front of Postgres, transaction pooling, max_prepared_statements 200, default_pool_size 20, OPcache 256 MB, max_accelerated_files 50000, interned strings 64 MB, OpenRegister enabled with occ, rate limiter off, Nextcloud config: default

OpenRegister: a67155a3edceae205dd3947290804d438712717a a67155a3edceae205dd3947290804d438712717a

| endpoint | VUs | p95 ms | error rate | req/s | probe |
|---|---|---|---|---|---|
| /status.php | 1 | 9 | 0 | 117.5 | probe /status.php: 200, 170 bytes |
| /status.php | 10 | 88 | 0 | 214.1 | probe /status.php: 200, 170 bytes |
| /status.php | 50 | 401 | 0 | 201.5 | probe /status.php: 200, 170 bytes |
| /status.php | 100 | 796 | 0 | 198.6 | probe /status.php: 200, 170 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 1 | 63 | 0 | 16.4 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 10 | 303 | 0 | 38.2 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 50 | 2100 | 0 | 36.2 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 100 | 4477 | 0 | 36.8 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/user?format=json | 1 | 47 | 0 | 21.7 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /ocs/v2.php/cloud/user?format=json | 10 | 256 | 0 | 49.4 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /ocs/v2.php/cloud/user?format=json | 50 | 1701 | 0 | 47.2 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /ocs/v2.php/cloud/user?format=json | 100 | 3829 | 0 | 47.4 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /index.php/apps/openregister/api/registers | 1 | 46 | 0 | 22.4 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |
| /index.php/apps/openregister/api/registers | 10 | 260 | 0 | 48.5 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |
| /index.php/apps/openregister/api/registers | 50 | 1726 | 0 | 46.7 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |
| /index.php/apps/openregister/api/registers | 100 | 3526 | 0 | 45.8 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |

## Components

| component | ref | commit | scenario | p95 (ms) | error rate | Performance | rating | runner CPU | not measured | last earlier result (not this run) |
|---|---|---|---|---|---|---|---|---|---|---|
| https://github.com/ConductionNL/dossiq | refs/heads/main (has no a67155a3edceae205dd3947290804d438712717a) | 1dd368a5cb9e | openregister-app-objects | list@1 54, search@1 45, read@1 47, create@1 103, list@10 295, search@10 264, read@10 278, create@10 565, list@50 5115, search@50 1794, read@50 1899, create@50 3890, list@100 7009, search@100 3250, read@100 3467, create@100 6629 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0, create@10 0, list@50 0, search@50 0, read@50 0, create@50 0, list@100 0, search@100 0, read@100 0, create@100 0 | 4.2 | 4.6 -> 4.4 | Neoverse-N2 |  | - |

### What was measured and why

| component | ref | why | setup | Nextcloud config |
|---|---|---|---|---|
| https://github.com/ConductionNL/dossiq | refs/heads/main 1dd368a5cb9e | requested a67155a3edceae205dd3947290804d438712717a, which this repository does not have (no branch, tag or commit of that name); measured instead main: ConductionNL/dossiq develops on main (main-branch in ConductionNL/.github fleet-apps.json, ADR-122); its latest scan used development | default | default |

### Login and sessions

| component | login | PHP sessions in Redis before / after the load |
|---|---|---|
| https://github.com/ConductionNL/dossiq | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | 1007 / 3083 |

## Same machine: components against the references

### ConductionNL/dossiq against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/dossiq refs/heads/main 1dd368a5cb9e, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

| operation | VUs | ConductionNL/dossiq p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 54 | 4.3 | 186 | 7 | 3.46 | 265 | 4.4 | 4.92 |
| list | 10 | 295 | 8.9 | 553 | 14.8 | 1.87 | 844 | 8.5 | 2.86 |
| list | 50 | 5115 | 8.3 | 1785 | 15.4 | 0.35 | 2804 | 8.6 | 0.55 |
| list | 100 | 7009 | 8.9 | 4002 | 15.8 | 0.57 | 6015 | 8.9 | 0.86 |
| search | 1 | 45 | 4.3 | 10 | 7 | 0.21 | 31 | 4.4 | 0.69 |
| search | 10 | 264 | 8.9 | 180 | 14.8 | 0.68 | 578 | 8.5 | 2.19 |
| search | 50 | 1794 | 8.3 | 1169 | 15.4 | 0.65 | 2180 | 8.6 | 1.22 |
| search | 100 | 3250 | 8.9 | 3396 | 15.8 | 1.04 | 5636 | 8.9 | 1.73 |
| read | 1 | 47 | 4.3 | 16 | 7 | 0.34 | 43 | 4.4 | 0.9 |
| read | 10 | 278 | 8.9 | 294 | 14.8 | 1.06 | 679 | 8.5 | 2.45 |
| read | 50 | 1899 | 8.3 | 994 | 15.4 | 0.52 | 1843 | 8.6 | 0.97 |
| read | 100 | 3467 | 8.9 | 1489 | 15.8 | 0.43 | 2601 | 8.9 | 0.75 |
| create | 1 | 103 | 4.3 | 22 | 7 | 0.21 | 45 | 4.4 | 0.44 |
| create | 10 | 565 | 8.9 | 411 | 14.8 | 0.73 | 761 | 8.5 | 1.35 |
| create | 50 | 3890 | 8.3 | 1209 | 15.4 | 0.31 | 2186 | 8.6 | 0.56 |
| create | 100 | 6629 | 8.9 | 2980 | 15.8 | 0.45 | 3106 | 8.9 | 0.47 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

#### Per level, every operation together

| VUs | ConductionNL/dossiq req/s | p50 / p95 / p99 ms | errors | 5xx | req/s 1st / 2nd half | maykinmedia/open-klant req/s | ratio | p95 ms | errors | req/s 1st / 2nd half | open-zaak/open-zaak req/s | ratio | p95 ms | errors | req/s 1st / 2nd half |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 17.3 | 47 / 98 / 103 | 0% | 0 | 17.03 / 17.5 | 27.9 | 0.62 | 112 | 0% | 28.3 / 27.43 | 17.6 | 0.98 | 89 | 0% | 17.77 / 17.43 |
| 10 | 35.5 | 228 / 514 / 569 | 0% | 0 | 35.63 / 35.43 | 59.1 | 0.6 | 466 | 0% | 58.93 / 59.2 | 33.9 | 1.05 | 768 | 0% | 35.2 / 32.53 |
| 50 | 33.3 | 1303 / 3382 / 5448 | 0% | 0 | 32.33 / 34.2 | 61.7 | 0.54 | 1382 | 0% | 61.27 / 62.07 | 34.3 | 0.97 | 2392 | 0% | 33.9 / 34.77 |
| 100 | 35.7 | 2671 / 6010 / 8510 | 0% | 0 | 33.3 / 38.17 | 63 | 0.57 | 3539 | 0% | 58.47 / 67.53 | 35.7 | 1 | 5507 | 0% | 32.47 / 38.87 |

Ratio: the component's req/s over the reference's; above 1 the component serves more. A level drops when its second half has 15% or fewer req/s than its first. "k6 suspect": k6 itself may have limited the load.

#### Capacity

The highest stepped request rate with p95 of every operation under 1000 ms, under 1% errors, at least 95% of the target rate reached.

| run | capacity req/s | component over this | how it ended |
|---|---|---|---|
| ConductionNL/dossiq | 32 | - | 32 req/s; broke at 40 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 36.4 req/s, worst p95 2720 ms, 0% errors, 28 iterations dropped) |
| maykinmedia/open-klant | 60 | 0.53 | 60 req/s; broke at 80 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 67.3 req/s, worst p95 2553 ms, 0% errors, 96 iterations dropped) |
| open-zaak/open-zaak | 32 | 1 | 32 req/s; broke at 40 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 36.8 req/s, worst p95 1502 ms, 0% errors, 24 iterations dropped) |

#### Grade

| run | grade | response time | p95 at 1 user, stars per operation | load | Apdex at 10 users (T 200 ms) | stress, not graded: Apdex at 50 and 100 users |
|---|---|---|---|---|---|---|
| ConductionNL/dossiq | 3 | 4 | list 54 ms 4, search 45 ms 5, read 47 ms 5, create 103 ms 3 | 2 | 0.61 Poor | 50: 0.09 Unacceptable, 100: 0.01 Unacceptable |
| maykinmedia/open-klant | 3.5 | 4 | list 186 ms 3, search 10 ms 5, read 16 ms 5, create 22 ms 5 | 3 | 0.84 Fair | 50: 0.27 Unacceptable, 100: 0.06 Unacceptable |
| open-zaak/open-zaak | 2.5 | 3 | list 265 ms 2, search 31 ms 5, read 43 ms 5, create 45 ms 5 | 2 | 0.68 Poor | 50: 0.01 Unacceptable, 100: 0.02 Unacceptable |

Not published. Response time: stars per operation from its p95 at 1 user (5 at 50 ms or less, 4 at 100, 3 at 200, 2 at 500, 1 at 1000, 0 above). Load: the stars of the Apdex of every request at 10 users with T = 200 ms, failed requests counted frustrated, in the specification's bands (Excellent 5, Good 4, Fair 3, Poor 2, Unacceptable 1); * marks fewer than 100 requests. The virtual users send requests back to back, so 50 and 100 users measure saturation; their Apdex is shown, not graded. Operations, and response time with load, are combined by the mean, capped at the weakest part + 1.

#### Limits the runs ran into

- ConductionNL/dossiq: no OOM kill, restart, logged limit, 5xx or lost request
- maykinmedia/open-klant: benchmark-maykinmedia-open-klant-celery was killed for memory (OOMKilled); benchmark-maykinmedia-open-klant-celery stopped during the load (exited, exit 137); benchmark-maykinmedia-open-klant-web: uWSGI listen queue full, 4 log line(s), first: {"source": "uwsgi", "type": "server", "timestamp": "2026-12-13T23:46:36+0000", "msg": "Sun Dec 13 23:46:36 2026 - *** uWSGI listen queue of socket \"127.0.0.1:40925\" (fd: 8) full !!! (100/100) ***", 
- open-zaak/open-zaak: no OOM kill, restart, logged limit, 5xx or lost request
