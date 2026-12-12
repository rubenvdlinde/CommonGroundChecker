# Benchmark run 48992006049

Not reviewed. These results are not on the data branch.

Measuring jobs ran on ubuntu-24.04-arm, required CPU Neoverse-N2; the CPU each job got is in the tables.

Nextcloud config: default

A component this run did not measure has no figures here; the result an earlier run left is named in the last column only.

## Nextcloud 34.0.6 + OpenRegister baseline

Runner: Neoverse-N2, 4 CPUs

Setup: nextcloud:34.0.6-apache with postgres:16.16-alpine, APCu local cache, Redis (redis:7.4.9-alpine) distributed cache and file locking (memcache.local \OC\Memcache\APCu, memcache.distributed \OC\Memcache\Redis, memcache.locking \OC\Memcache\Redis), firstrunwizard disabled, PgBouncer (edoburu/pgbouncer:v1.26.1-p0) in front of Postgres, transaction pooling, max_prepared_statements 200, default_pool_size 20, OPcache 256 MB, max_accelerated_files 50000, interned strings 64 MB, OpenRegister enabled with occ, rate limiter off, Nextcloud config: default

OpenRegister: refs/heads/main 57c648279566c0e559903c908d3953587c90f180

| endpoint | VUs | p95 ms | error rate | req/s | probe |
|---|---|---|---|---|---|
| /status.php | 1 | 13 | 0 | 82.8 | probe /status.php: 200, 170 bytes |
| /status.php | 10 | 103 | 0 | 161.6 | probe /status.php: 200, 170 bytes |
| /status.php | 50 | 528 | 0 | 154.3 | probe /status.php: 200, 170 bytes |
| /status.php | 100 | 1092 | 0 | 153.4 | probe /status.php: 200, 170 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 1 | 73 | 0 | 14.2 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 10 | 370 | 0 | 32.4 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 50 | 2802 | 0 | 30.9 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 100 | 5284 | 0 | 30.9 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/user?format=json | 1 | 55 | 0 | 18.9 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /ocs/v2.php/cloud/user?format=json | 10 | 279 | 0 | 43.5 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /ocs/v2.php/cloud/user?format=json | 50 | 1730 | 0 | 41.0 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /ocs/v2.php/cloud/user?format=json | 100 | 3872 | 0 | 41.3 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /index.php/apps/openregister/api/registers | 1 | 53 | 0 | 19.2 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |
| /index.php/apps/openregister/api/registers | 10 | 284 | 0 | 42.3 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |
| /index.php/apps/openregister/api/registers | 50 | 1882 | 0 | 40.0 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |
| /index.php/apps/openregister/api/registers | 100 | 4100 | 0 | 40.4 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |

## Components

| component | ref | commit | scenario | p95 (ms) | error rate | Performance | rating | runner CPU | not measured | last earlier result (not this run) |
|---|---|---|---|---|---|---|---|---|---|---|
| https://github.com/ConductionNL/openregister | refs/heads/main | 57c648279566 | openregister-objects | list@1 57, search@1 45, read@1 47, create@1 69, list@10 311, search@10 272, read@10 280, create@10 399, list@50 3433, search@50 1745, read@50 1803, create@50 2544, list@100 6730, search@100 3822, read@100 3823, create@100 5395 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0, create@10 0, list@50 0, search@50 0, read@50 0, create@50 0, list@100 0, search@100 0, read@100 0, create@100 0 | 4.2 | 4.7 -> 4.5 | Neoverse-N2 |  | - |
| https://github.com/ConductionNL/dossiq | refs/heads/main | 337991aa735e | openregister-app-objects | list@1 60, search@1 47, read@1 49, create@1 105, list@10 309, search@10 272, read@10 280, create@10 562, list@50 3741, search@50 1604, read@50 1693, create@50 3396, list@100 12375, search@100 10347, read@100 9117, create@100 17976 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0, create@10 0, list@50 0, search@50 0, read@50 0, create@50 0, list@100 0, search@100 0.003, read@100 0, create@100 0.008 | 4.1 | 4.6 -> 4.4 | Neoverse-N2 |  | - |

### What was measured and why

| component | ref | why | setup | Nextcloud config |
|---|---|---|---|---|
| https://github.com/ConductionNL/openregister | refs/heads/main 57c648279566 | requested with --ref main | default | default |
| https://github.com/ConductionNL/dossiq | refs/heads/main 337991aa735e | requested with --ref main | default | default |

### Login and sessions

| component | login | PHP sessions in Redis before / after the load |
|---|---|---|
| https://github.com/ConductionNL/openregister | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | 1005 / 3285 |
| https://github.com/ConductionNL/dossiq | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | 1007 / 2909 |

## Same machine: components against the references

### ConductionNL/openregister against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/openregister refs/heads/main 57c648279566, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

| operation | VUs | ConductionNL/openregister p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 57 | 4.7 | 194 | 6.5 | 3.38 | 313 | 3.7 | 5.47 |
| list | 10 | 311 | 9.9 | 583 | 14.1 | 1.87 | 994 | 7.4 | 3.2 |
| list | 50 | 3433 | 9.4 | 2001 | 14.1 | 0.58 | 3301 | 7.9 | 0.96 |
| list | 100 | 6730 | 9.5 | 4443 | 14.6 | 0.66 | 6501 | 8.3 | 0.97 |
| search | 1 | 45 | 4.7 | 10 | 6.5 | 0.23 | 40 | 3.7 | 0.88 |
| search | 10 | 272 | 9.9 | 187 | 14.1 | 0.69 | 721 | 7.4 | 2.66 |
| search | 50 | 1745 | 9.4 | 1293 | 14.1 | 0.74 | 2619 | 7.9 | 1.5 |
| search | 100 | 3822 | 9.5 | 3684 | 14.6 | 0.96 | 5834 | 8.3 | 1.53 |
| read | 1 | 47 | 4.7 | 17 | 6.5 | 0.36 | 51 | 3.7 | 1.07 |
| read | 10 | 280 | 9.9 | 292 | 14.1 | 1.04 | 775 | 7.4 | 2.77 |
| read | 50 | 1803 | 9.4 | 1090 | 14.1 | 0.6 | 1991 | 7.9 | 1.1 |
| read | 100 | 3823 | 9.5 | 1779 | 14.6 | 0.47 | 2521 | 8.3 | 0.66 |
| create | 1 | 69 | 4.7 | 24 | 6.5 | 0.34 | 55 | 3.7 | 0.8 |
| create | 10 | 399 | 9.9 | 470 | 14.1 | 1.18 | 886 | 7.4 | 2.22 |
| create | 50 | 2544 | 9.4 | 1365 | 14.1 | 0.54 | 2525 | 7.9 | 0.99 |
| create | 100 | 5395 | 9.5 | 2987 | 14.6 | 0.55 | 3240 | 8.3 | 0.6 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

#### Per level, every operation together

| VUs | ConductionNL/openregister req/s | p50 / p95 / p99 ms | errors | 5xx | req/s 1st / 2nd half | maykinmedia/open-klant req/s | ratio | p95 ms | errors | req/s 1st / 2nd half | open-zaak/open-zaak req/s | ratio | p95 ms | errors | req/s 1st / 2nd half |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 18.9 | 53 / 68 / 70 | 0% | 0 | 19.07 / 18.8 | 26.1 | 0.73 | 117 | 0% | 26.07 / 26.07 | 14.6 | 1.3 | 105 | 0% | 14.43 / 14.77 |
| 10 | 39.6 | 246 / 372 / 404 | 0% | 0 | 39.3 / 39.9 | 56.2 | 0.7 | 485 | 0% | 56.3 / 56.1 | 29.6 | 1.34 | 886 | 0% | 29.6 / 29.6 |
| 50 | 37.5 | 1287 / 2394 / 5225 | 0% | 0 | 36.87 / 38.2 | 56.5 | 0.66 | 1567 | 0% | 54.43 / 58.5 | 31.6 | 1.19 | 2816 | 0% | 30.9 / 32.3 |
| 100 | 37.9 | 2650 / 4904 / 7673 | 0% | 0 | 36.17 / 39.57 | 58.5 | 0.65 | 3804 | 0% | 56.1 / 60.97 | 33.3 | 1.14 | 6001 | 0% | 31.83 / 34.83 |

Ratio: the component's req/s over the reference's; above 1 the component serves more. A level drops when its second half has 15% or fewer req/s than its first. "k6 suspect": k6 itself may have limited the load.

#### Capacity

The highest stepped request rate with p95 of every operation under 1000 ms, under 1% errors, at least 95% of the target rate reached.

| run | capacity req/s | component over this | how it ended |
|---|---|---|---|
| ConductionNL/openregister | 40 | - | 40 req/s; broke at 50 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 42.1 req/s, worst p95 3336 ms, 0% errors, 58 iterations dropped) |
| maykinmedia/open-klant | 60 | 0.67 | 60 req/s; broke at 80 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 64.5 req/s, worst p95 3547 ms, 0% errors, 110 iterations dropped) |
| open-zaak/open-zaak | 24 | 1.67 | 24 req/s; broke at 32 req/s: p95 of an operation at 1000 ms or more (reached 31.2 req/s, worst p95 1105 ms, 0% errors, 7 iterations dropped) |

#### Grade

| run | grade | response time | p95 at 1 user, stars per operation | load | Apdex at 10 users (T 200 ms) | stress, not graded: Apdex at 50 and 100 users |
|---|---|---|---|---|---|---|
| ConductionNL/openregister | 3 | 4.5 | list 57 ms 4, search 45 ms 5, read 47 ms 5, create 69 ms 4 | 2 | 0.59 Poor | 50: 0.10 Unacceptable, 100: 0.02 Unacceptable |
| maykinmedia/open-klant | 3.5 | 4 | list 194 ms 3, search 10 ms 5, read 17 ms 5, create 24 ms 5 | 3 | 0.82 Fair | 50: 0.22 Unacceptable, 100: 0.05 Unacceptable |
| open-zaak/open-zaak | 2.5 | 3 | list 313 ms 2, search 40 ms 5, read 51 ms 4, create 55 ms 4 | 2 | 0.61 Poor | 50: 0.02 Unacceptable, 100: 0.00 Unacceptable |

Not published. Response time: stars per operation from its p95 at 1 user (5 at 50 ms or less, 4 at 100, 3 at 200, 2 at 500, 1 at 1000, 0 above). Load: the stars of the Apdex of every request at 10 users with T = 200 ms, failed requests counted frustrated, in the specification's bands (Excellent 5, Good 4, Fair 3, Poor 2, Unacceptable 1); * marks fewer than 100 requests. The virtual users send requests back to back, so 50 and 100 users measure saturation; their Apdex is shown, not graded. Operations, and response time with load, are combined by the mean, capped at the weakest part + 1.

#### Limits the runs ran into

- ConductionNL/openregister: no OOM kill, restart, logged limit, 5xx or lost request
- maykinmedia/open-klant: benchmark-maykinmedia-open-klant-celery was killed for memory (OOMKilled); benchmark-maykinmedia-open-klant-web: uWSGI listen queue full, 8 log line(s), first: {"source": "uwsgi", "type": "server", "timestamp": "2026-12-12T16:48:35+0000", "msg": "Sat Dec 12 16:48:35 2026 - *** uWSGI listen queue of socket \"127.0.0.1:37745\" (fd: 8) full !!! (101/100) ***", 
- open-zaak/open-zaak: no OOM kill, restart, logged limit, 5xx or lost request

### ConductionNL/dossiq against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/dossiq refs/heads/main 337991aa735e, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

| operation | VUs | ConductionNL/dossiq p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 60 | 4 | 172 | 7.4 | 2.88 | 302 | 4.2 | 5.07 |
| list | 10 | 309 | 8.6 | 492 | 16.8 | 1.59 | 910 | 8.3 | 2.95 |
| list | 50 | 3741 | 8.7 | 1682 | 16.7 | 0.45 | 2875 | 8.7 | 0.77 |
| list | 100 | 12375 | 6.6 | 3699 | 16.6 | 0.3 | 5797 | 9.8 | 0.47 |
| search | 1 | 47 | 4 | 9 | 7.4 | 0.19 | 33 | 4.2 | 0.71 |
| search | 10 | 273 | 8.6 | 140 | 16.8 | 0.51 | 630 | 8.3 | 2.31 |
| search | 50 | 1604 | 8.7 | 1026 | 16.7 | 0.64 | 2331 | 8.7 | 1.45 |
| search | 100 | 10347 | 6.6 | 3160 | 16.6 | 0.31 | 5345 | 9.8 | 0.52 |
| read | 1 | 49 | 4 | 15 | 7.4 | 0.31 | 45 | 4.2 | 0.92 |
| read | 10 | 281 | 8.6 | 241 | 16.8 | 0.86 | 671 | 8.3 | 2.39 |
| read | 50 | 1693 | 8.7 | 912 | 16.7 | 0.54 | 1814 | 8.7 | 1.07 |
| read | 100 | 9117 | 6.6 | 1760 | 16.6 | 0.19 | 2877 | 9.8 | 0.32 |
| create | 1 | 105 | 4 | 20 | 7.4 | 0.19 | 47 | 4.2 | 0.45 |
| create | 10 | 562 | 8.6 | 384 | 16.8 | 0.68 | 782 | 8.3 | 1.39 |
| create | 50 | 3396 | 8.7 | 1105 | 16.7 | 0.33 | 2214 | 8.7 | 0.65 |
| create | 100 | 17976 | 6.6 | 2597 | 16.6 | 0.14 | 2955 | 9.8 | 0.16 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

#### Per level, every operation together

| VUs | ConductionNL/dossiq req/s | p50 / p95 / p99 ms | errors | 5xx | req/s 1st / 2nd half | maykinmedia/open-klant req/s | ratio | p95 ms | errors | req/s 1st / 2nd half | open-zaak/open-zaak req/s | ratio | p95 ms | errors | req/s 1st / 2nd half |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 15.9 | 55 / 103 / 106 | 0% | 0 | 16 / 15.87 | 29.6 | 0.54 | 110 | 0% | 29.03 / 30.17 | 16.8 | 0.95 | 93 | 0% | 16.83 / 16.77 |
| 10 | 34.5 | 250 / 508 / 568 | 0% | 0 | 34.47 / 34.6 | 67.1 | 0.51 | 398 | 0% | 67.07 / 67.07 | 33.3 | 1.04 | 786 | 0% | 34.1 / 32.57 |
| 50 | 34.7 | 1301 / 3080 / 5412 | 0% | 0 | 34.1 / 35.37 | 66.8 | 0.52 | 1282 | 0% | 66.27 / 67.33 | 34.7 | 1 | 2601 | 0% | 34.63 / 34.7 |
| 100 | 26.2 | 3023 / 13541 / 22216 | 0.25% | 0 | 27.07 / 25.33 | 66.3 | 0.4 | 3284 | 0% | 66.47 / 66.07 | 39.2 | 0.67 | 5450 | 0% | 34.27 / 44.13 |

Ratio: the component's req/s over the reference's; above 1 the component serves more. A level drops when its second half has 15% or fewer req/s than its first. "k6 suspect": k6 itself may have limited the load.

#### Capacity

The highest stepped request rate with p95 of every operation under 1000 ms, under 1% errors, at least 95% of the target rate reached.

| run | capacity req/s | component over this | how it ended |
|---|---|---|---|
| ConductionNL/dossiq | 32 | - | 32 req/s; broke at 40 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 35.2 req/s, worst p95 3659 ms, 0% errors, 36 iterations dropped) |
| maykinmedia/open-klant | 60 | 0.53 | 60 req/s; broke at 80 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 70.9 req/s, worst p95 2021 ms, 0% errors, 69 iterations dropped) |
| open-zaak/open-zaak | 32 | 1 | 32 req/s; broke at 40 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 35.6 req/s, worst p95 1961 ms, 0% errors, 34 iterations dropped) |

#### Grade

| run | grade | response time | p95 at 1 user, stars per operation | load | Apdex at 10 users (T 200 ms) | stress, not graded: Apdex at 50 and 100 users |
|---|---|---|---|---|---|---|
| ConductionNL/dossiq | 3 | 4 | list 60 ms 4, search 47 ms 5, read 49 ms 5, create 105 ms 3 | 2 | 0.59 Poor | 50: 0.09 Unacceptable, 100: 0.07 Unacceptable |
| maykinmedia/open-klant | 4 | 4 | list 172 ms 3, search 9 ms 5, read 15 ms 5, create 20 ms 5 | 4 | 0.85 Good | 50: 0.31 Unacceptable, 100: 0.09 Unacceptable |
| open-zaak/open-zaak | 2.5 | 3 | list 302 ms 2, search 33 ms 5, read 45 ms 5, create 47 ms 5 | 2 | 0.67 Poor | 50: 0.02 Unacceptable, 100: 0.00 Unacceptable |

Not published. Response time: stars per operation from its p95 at 1 user (5 at 50 ms or less, 4 at 100, 3 at 200, 2 at 500, 1 at 1000, 0 above). Load: the stars of the Apdex of every request at 10 users with T = 200 ms, failed requests counted frustrated, in the specification's bands (Excellent 5, Good 4, Fair 3, Poor 2, Unacceptable 1); * marks fewer than 100 requests. The virtual users send requests back to back, so 50 and 100 users measure saturation; their Apdex is shown, not graded. Operations, and response time with load, are combined by the mean, capped at the weakest part + 1.

#### Limits the runs ran into

- ConductionNL/dossiq: 4 request(s) without a response (timeout or refused) at 100 VUs
- maykinmedia/open-klant: benchmark-maykinmedia-open-klant-celery was killed for memory (OOMKilled)
- open-zaak/open-zaak: no OOM kill, restart, logged limit, 5xx or lost request
