# Benchmark run 49018381330

Not reviewed. These results are not on the data branch.

Measuring jobs ran on ubuntu-24.04-arm, required CPU Neoverse-N2; the CPU each job got is in the tables.

Nextcloud config: default

A component this run did not measure has no figures here; the result an earlier run left is named in the last column only.

## Nextcloud 34.0.6 + OpenRegister baseline

Runner: Neoverse-N2, 4 CPUs

Setup: nextcloud:34.0.6-apache with postgres:16.16-alpine, APCu local cache, Redis (redis:7.4.9-alpine) distributed cache and file locking (memcache.local \OC\Memcache\APCu, memcache.distributed \OC\Memcache\Redis, memcache.locking \OC\Memcache\Redis), firstrunwizard disabled, PgBouncer (edoburu/pgbouncer:v1.26.1-p0) in front of Postgres, transaction pooling, max_prepared_statements 200, default_pool_size 20, OPcache 256 MB, max_accelerated_files 50000, interned strings 64 MB, OpenRegister enabled with occ, rate limiter off, Nextcloud config: default

OpenRegister: 417e5c719474fae3183345672a0bc600d88b5b6c 417e5c719474fae3183345672a0bc600d88b5b6c

| endpoint | VUs | p95 ms | error rate | req/s | probe |
|---|---|---|---|---|---|
| /status.php | 1 | 12 | 0 | 84.3 | probe /status.php: 200, 170 bytes |
| /status.php | 10 | 100 | 0 | 159.9 | probe /status.php: 200, 170 bytes |
| /status.php | 50 | 587 | 0 | 152.9 | probe /status.php: 200, 170 bytes |
| /status.php | 100 | 1001 | 0 | 152.2 | probe /status.php: 200, 170 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 1 | 70 | 0 | 14.7 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 10 | 355 | 0 | 33.9 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 50 | 2380 | 0 | 31.3 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 100 | 5611 | 0 | 30.9 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/user?format=json | 1 | 53 | 0 | 19.1 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /ocs/v2.php/cloud/user?format=json | 10 | 276 | 0 | 44.1 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /ocs/v2.php/cloud/user?format=json | 50 | 2002 | 0 | 41.6 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /ocs/v2.php/cloud/user?format=json | 100 | 4330 | 0 | 40.9 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /index.php/apps/openregister/api/registers | 1 | 56 | 0 | 18.4 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |
| /index.php/apps/openregister/api/registers | 10 | 292 | 0 | 40.6 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |
| /index.php/apps/openregister/api/registers | 50 | 2125 | 0 | 38.4 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |
| /index.php/apps/openregister/api/registers | 100 | 4245 | 0 | 39.2 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |

## Components

| component | ref | commit | scenario | p95 (ms) | error rate | Performance | rating | runner CPU | not measured | last earlier result (not this run) |
|---|---|---|---|---|---|---|---|---|---|---|
| https://github.com/ConductionNL/openregister | 417e5c719474fae3183345672a0bc600d88b5b6c | 417e5c719474 | openregister-objects | list@1 45, search@1 40, read@1 41, create@1 58, list@10 242, search@10 206, read@10 209, create@10 302, list@50 1740, search@50 1464, read@50 1522, create@50 2003, list@100 4355, search@100 2948, read@100 2940, create@100 3994 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0, create@10 0, list@50 0, search@50 0, read@50 0, create@50 0, list@100 0, search@100 0, read@100 0, create@100 0 | 4.5 | 4.7 -> 4.5 | Neoverse-N2 |  | - |
| https://github.com/ConductionNL/dossiq | refs/heads/main (has no 417e5c719474fae3183345672a0bc600d88b5b6c) | fc2ee478eabb | openregister-app-objects | list@1 54, search@1 46, read@1 49, create@1 100, list@10 302, search@10 279, read@10 288, create@10 573, list@50 4636, search@50 1804, read@50 1908, create@50 3728, list@100 8348, search@100 3606, read@100 3784, create@100 7006 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0, create@10 0, list@50 0, search@50 0, read@50 0, create@50 0, list@100 0, search@100 0, read@100 0, create@100 0 | 4.1 | 4.6 -> 4.4 | Neoverse-N2 |  | - |

### What was measured and why

| component | ref | why | setup | Nextcloud config |
|---|---|---|---|---|
| https://github.com/ConductionNL/openregister | 417e5c719474fae3183345672a0bc600d88b5b6c 417e5c719474 | requested with --ref 417e5c719474fae3183345672a0bc600d88b5b6c | default | default |
| https://github.com/ConductionNL/dossiq | refs/heads/main fc2ee478eabb | requested 417e5c719474fae3183345672a0bc600d88b5b6c, which this repository does not have (no branch, tag or commit of that name); measured instead main: ConductionNL/dossiq develops on main (main-branch in ConductionNL/.github fleet-apps.json, ADR-122); its latest scan used development | default | default |

### Login and sessions

| component | login | PHP sessions in Redis before / after the load |
|---|---|---|
| https://github.com/ConductionNL/openregister | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | 1005 / 3885 |
| https://github.com/ConductionNL/dossiq | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | 1007 / 3031 |

## Same machine: components against the references

### ConductionNL/openregister against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/openregister 417e5c719474fae3183345672a0bc600d88b5b6c 417e5c719474, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

| operation | VUs | ConductionNL/openregister p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 45 | 5.8 | 169 | 7.4 | 3.76 | 243 | 4.5 | 5.39 |
| list | 10 | 242 | 12.6 | 488 | 16.9 | 2.02 | 830 | 9.1 | 3.44 |
| list | 50 | 1740 | 11.7 | 1555 | 17 | 0.89 | 2907 | 9.1 | 1.67 |
| list | 100 | 4355 | 12.3 | 3596 | 17.8 | 0.83 | 5485 | 10 | 1.26 |
| search | 1 | 40 | 5.8 | 9 | 7.4 | 0.22 | 31 | 4.5 | 0.78 |
| search | 10 | 206 | 12.6 | 160 | 16.9 | 0.78 | 581 | 9.1 | 2.83 |
| search | 50 | 1464 | 11.7 | 1001 | 17 | 0.68 | 2476 | 9.1 | 1.69 |
| search | 100 | 2948 | 12.3 | 2995 | 17.8 | 1.02 | 4929 | 10 | 1.67 |
| read | 1 | 41 | 5.8 | 15 | 7.4 | 0.36 | 42 | 4.5 | 1.02 |
| read | 10 | 209 | 12.6 | 220 | 16.9 | 1.05 | 627 | 9.1 | 2.99 |
| read | 50 | 1522 | 11.7 | 884 | 17 | 0.58 | 1598 | 9.1 | 1.05 |
| read | 100 | 2940 | 12.3 | 1700 | 17.8 | 0.58 | 2341 | 10 | 0.8 |
| create | 1 | 58 | 5.8 | 20 | 7.4 | 0.34 | 44 | 4.5 | 0.76 |
| create | 10 | 302 | 12.6 | 388 | 16.9 | 1.29 | 692 | 9.1 | 2.29 |
| create | 50 | 2003 | 11.7 | 1091 | 17 | 0.54 | 1981 | 9.1 | 0.99 |
| create | 100 | 3994 | 12.3 | 2617 | 17.8 | 0.66 | 3109 | 10 | 0.78 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

#### Per level, every operation together

| VUs | ConductionNL/openregister req/s | p50 / p95 / p99 ms | errors | 5xx | req/s 1st / 2nd half | maykinmedia/open-klant req/s | ratio | p95 ms | errors | req/s 1st / 2nd half | open-zaak/open-zaak req/s | ratio | p95 ms | errors | req/s 1st / 2nd half |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 23.1 | 41 / 56 / 59 | 0% | 0 | 23.6 / 22.53 | 29.5 | 0.78 | 112 | 0% | 29.27 / 29.67 | 18.1 | 1.28 | 90 | 0% | 18.03 / 18.1 |
| 10 | 50.5 | 193 / 289 / 304 | 0% | 0 | 50.53 / 50.53 | 67.6 | 0.75 | 398 | 0% | 68.27 / 66.93 | 36.5 | 1.39 | 732 | 0% | 35.73 / 37.2 |
| 50 | 46.7 | 1025 / 1797 / 2985 | 0% | 0 | 46.93 / 46.4 | 68.1 | 0.69 | 1213 | 0% | 68.17 / 68.1 | 36.4 | 1.28 | 2442 | 0% | 34.03 / 38.77 |
| 100 | 49 | 2030 / 3599 / 6526 | 0% | 0 | 46.57 / 51.43 | 71.3 | 0.69 | 3164 | 0% | 69.83 / 72.7 | 39.9 | 1.23 | 5009 | 0% | 36.5 / 43.23 |

Ratio: the component's req/s over the reference's; above 1 the component serves more. A level drops when its second half has 15% or fewer req/s than its first. "k6 suspect": k6 itself may have limited the load.

#### Capacity

The highest stepped request rate with p95 of every operation under 1000 ms, under 1% errors, at least 95% of the target rate reached.

| run | capacity req/s | component over this | how it ended |
|---|---|---|---|
| ConductionNL/openregister | 40 | - | 40 req/s; broke at 50 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 46.9 req/s, worst p95 1625 ms, 0% errors, 24 iterations dropped) |
| maykinmedia/open-klant | 60 | 0.67 | 60 req/s; broke at 80 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 70.8 req/s, worst p95 1895 ms, 0% errors, 70 iterations dropped) |
| open-zaak/open-zaak | 32 | 1.25 | 32 req/s; broke at 40 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 36.8 req/s, worst p95 1625 ms, 0% errors, 25 iterations dropped) |

#### Grade

| run | grade | response time | p95 at 1 user, stars per operation | load | Apdex at 10 users (T 200 ms) | stress, not graded: Apdex at 50 and 100 users |
|---|---|---|---|---|---|---|
| ConductionNL/openregister | 3.9 | 4.8 | list 45 ms 5, search 40 ms 5, read 41 ms 5, create 58 ms 4 | 3 | 0.81 Fair | 50: 0.15 Unacceptable, 100: 0.03 Unacceptable |
| maykinmedia/open-klant | 4 | 4 | list 169 ms 3, search 9 ms 5, read 15 ms 5, create 20 ms 5 | 4 | 0.86 Good | 50: 0.32 Unacceptable, 100: 0.12 Unacceptable |
| open-zaak/open-zaak | 3 | 3 | list 243 ms 2, search 31 ms 5, read 42 ms 5, create 44 ms 5 | 3 | 0.71 Fair | 50: 0.02 Unacceptable, 100: 0.00 Unacceptable |

Not published. Response time: stars per operation from its p95 at 1 user (5 at 50 ms or less, 4 at 100, 3 at 200, 2 at 500, 1 at 1000, 0 above). Load: the stars of the Apdex of every request at 10 users with T = 200 ms, failed requests counted frustrated, in the specification's bands (Excellent 5, Good 4, Fair 3, Poor 2, Unacceptable 1); * marks fewer than 100 requests. The virtual users send requests back to back, so 50 and 100 users measure saturation; their Apdex is shown, not graded. Operations, and response time with load, are combined by the mean, capped at the weakest part + 1.

#### Limits the runs ran into

- ConductionNL/openregister: no OOM kill, restart, logged limit, 5xx or lost request
- maykinmedia/open-klant: benchmark-maykinmedia-open-klant-celery was killed for memory (OOMKilled); benchmark-maykinmedia-open-klant-celery stopped during the load (exited, exit 137)
- open-zaak/open-zaak: no OOM kill, restart, logged limit, 5xx or lost request

### ConductionNL/dossiq against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/dossiq refs/heads/main fc2ee478eabb, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

| operation | VUs | ConductionNL/dossiq p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 54 | 4.3 | 181 | 7 | 3.34 | 294 | 4.1 | 5.42 |
| list | 10 | 302 | 8.7 | 559 | 14.7 | 1.85 | 911 | 7.9 | 3.02 |
| list | 50 | 4636 | 8.2 | 1885 | 15.6 | 0.41 | 3080 | 8 | 0.66 |
| list | 100 | 8348 | 8.5 | 3911 | 16.3 | 0.47 | 6518 | 8.3 | 0.78 |
| search | 1 | 46 | 4.3 | 10 | 7 | 0.21 | 34 | 4.1 | 0.75 |
| search | 10 | 279 | 8.7 | 195 | 14.7 | 0.7 | 577 | 7.9 | 2.07 |
| search | 50 | 1804 | 8.2 | 1316 | 15.6 | 0.73 | 2495 | 8 | 1.38 |
| search | 100 | 3606 | 8.5 | 3313 | 16.3 | 0.92 | 5779 | 8.3 | 1.6 |
| read | 1 | 49 | 4.3 | 16 | 7 | 0.33 | 47 | 4.1 | 0.97 |
| read | 10 | 288 | 8.7 | 289 | 14.7 | 1 | 734 | 7.9 | 2.55 |
| read | 50 | 1908 | 8.2 | 952 | 15.6 | 0.5 | 2197 | 8 | 1.15 |
| read | 100 | 3785 | 8.5 | 1359 | 16.3 | 0.36 | 2680 | 8.3 | 0.71 |
| create | 1 | 100 | 4.3 | 22 | 7 | 0.22 | 50 | 4.1 | 0.5 |
| create | 10 | 573 | 8.7 | 415 | 14.7 | 0.72 | 861 | 7.9 | 1.5 |
| create | 50 | 3728 | 8.2 | 1192 | 15.6 | 0.32 | 2418 | 8 | 0.65 |
| create | 100 | 7006 | 8.5 | 2861 | 16.3 | 0.41 | 3303 | 8.3 | 0.47 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

#### Per level, every operation together

| VUs | ConductionNL/dossiq req/s | p50 / p95 / p99 ms | errors | 5xx | req/s 1st / 2nd half | maykinmedia/open-klant req/s | ratio | p95 ms | errors | req/s 1st / 2nd half | open-zaak/open-zaak req/s | ratio | p95 ms | errors | req/s 1st / 2nd half |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 17 | 48 / 98 / 100 | 0% | 0 | 17.1 / 16.9 | 28.1 | 0.6 | 114 | 0% | 28.47 / 27.8 | 16.2 | 1.05 | 97 | 0% | 16.4 / 16 |
| 10 | 34.8 | 244 / 517 / 579 | 0% | 0 | 36.43 / 33.17 | 58.9 | 0.59 | 467 | 0% | 59.4 / 58.33 | 31.4 | 1.11 | 847 | 0% | 33.27 / 29.53 |
| 50 | 32.9 | 1375 / 3338 / 5870 | 0% | 0 | 32.6 / 33.13 | 62.3 | 0.53 | 1500 | 0% | 60.57 / 64.1 | 32.1 | 1.02 | 2697 | 0% | 33.4 / 30.73 |
| 100 | 33.9 | 2721 / 6319 / 9795 | 0% | 0 | 32.43 / 35.43 | 65.1 | 0.52 | 3456 | 0% | 61.93 / 68.33 | 33.3 | 1.02 | 5989 | 0% | 31.63 / 35.03 |

Ratio: the component's req/s over the reference's; above 1 the component serves more. A level drops when its second half has 15% or fewer req/s than its first. "k6 suspect": k6 itself may have limited the load.

#### Capacity

The highest stepped request rate with p95 of every operation under 1000 ms, under 1% errors, at least 95% of the target rate reached.

| run | capacity req/s | component over this | how it ended |
|---|---|---|---|
| ConductionNL/dossiq | 32 | - | 32 req/s; broke at 40 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 34.9 req/s, worst p95 3378 ms, 0% errors, 39 iterations dropped) |
| maykinmedia/open-klant | 60 | 0.53 | 60 req/s; broke at 80 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 66.3 req/s, worst p95 3283 ms, 0% errors, 103 iterations dropped) |
| open-zaak/open-zaak | 32 | 1 | 32 req/s; broke at 40 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 33.5 req/s, worst p95 2560 ms, 0% errors, 50 iterations dropped) |

#### Grade

| run | grade | response time | p95 at 1 user, stars per operation | load | Apdex at 10 users (T 200 ms) | stress, not graded: Apdex at 50 and 100 users |
|---|---|---|---|---|---|---|
| ConductionNL/dossiq | 3 | 4.5 | list 54 ms 4, search 46 ms 5, read 49 ms 5, create 100 ms 4 | 2 | 0.59 Poor | 50: 0.08 Unacceptable, 100: 0.01 Unacceptable |
| maykinmedia/open-klant | 3.5 | 4 | list 181 ms 3, search 10 ms 5, read 16 ms 5, create 22 ms 5 | 3 | 0.83 Fair | 50: 0.28 Unacceptable, 100: 0.10 Unacceptable |
| open-zaak/open-zaak | 2.5 | 3 | list 294 ms 2, search 34 ms 5, read 47 ms 5, create 50 ms 4 | 2 | 0.64 Poor | 50: 0.02 Unacceptable, 100: 0.00 Unacceptable |

Not published. Response time: stars per operation from its p95 at 1 user (5 at 50 ms or less, 4 at 100, 3 at 200, 2 at 500, 1 at 1000, 0 above). Load: the stars of the Apdex of every request at 10 users with T = 200 ms, failed requests counted frustrated, in the specification's bands (Excellent 5, Good 4, Fair 3, Poor 2, Unacceptable 1); * marks fewer than 100 requests. The virtual users send requests back to back, so 50 and 100 users measure saturation; their Apdex is shown, not graded. Operations, and response time with load, are combined by the mean, capped at the weakest part + 1.

#### Limits the runs ran into

- ConductionNL/dossiq: no OOM kill, restart, logged limit, 5xx or lost request
- maykinmedia/open-klant: benchmark-maykinmedia-open-klant-celery was killed for memory (OOMKilled); benchmark-maykinmedia-open-klant-celery stopped during the load (exited, exit 137); benchmark-maykinmedia-open-klant-web: uWSGI listen queue full, 8 log line(s), first: {"source": "uwsgi", "type": "server", "timestamp": "2026-12-12T20:18:39+0000", "msg": "Sat Dec 12 20:18:39 2026 - *** uWSGI listen queue of socket \"127.0.0.1:43999\" (fd: 8) full !!! (100/100) ***", 
- open-zaak/open-zaak: no OOM kill, restart, logged limit, 5xx or lost request
