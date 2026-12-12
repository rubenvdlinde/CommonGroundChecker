# Benchmark run 49027587101

Not reviewed. These results are not on the data branch.

Measuring jobs ran on ubuntu-24.04-arm, required CPU Neoverse-N2; the CPU each job got is in the tables.

Nextcloud config: system:dbpersistent=true:boolean (not a default run: these results never count as one)

A component this run did not measure has no figures here; the result an earlier run left is named in the last column only.

## Nextcloud 34.0.6 + OpenRegister baseline

Runner: Neoverse-N2, 4 CPUs

Setup: nextcloud:34.0.6-apache with postgres:16.16-alpine, APCu local cache, Redis (redis:7.4.9-alpine) distributed cache and file locking (memcache.local \OC\Memcache\APCu, memcache.distributed \OC\Memcache\Redis, memcache.locking \OC\Memcache\Redis), firstrunwizard disabled, PgBouncer (edoburu/pgbouncer:v1.26.1-p0) in front of Postgres, transaction pooling, max_prepared_statements 200, default_pool_size 20, OPcache 256 MB, max_accelerated_files 50000, interned strings 64 MB, OpenRegister enabled with occ, rate limiter off, Nextcloud config: dbpersistent=true (system)

OpenRegister: df18724638c891f01f5d8dc958e1689474871a07 df18724638c891f01f5d8dc958e1689474871a07

| endpoint | VUs | p95 ms | error rate | req/s | probe |
|---|---|---|---|---|---|
| /status.php | 1 | 12 | 0 | 88.8 | probe /status.php: 200, 170 bytes |
| /status.php | 10 | 100 | 0 | 163.5 | probe /status.php: 200, 170 bytes |
| /status.php | 50 | 478 | 0 | 158.6 | probe /status.php: 200, 170 bytes |
| /status.php | 100 | 944 | 0 | 162.0 | probe /status.php: 200, 170 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 1 | 63 | 0 | 16.5 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 10 | 313 | 0 | 36.9 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 50 | 2245 | 0 | 34.6 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 100 | 4986 | 0 | 34.6 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/user?format=json | 1 | 47 | 0 | 21.8 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /ocs/v2.php/cloud/user?format=json | 10 | 256 | 0 | 49.2 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /ocs/v2.php/cloud/user?format=json | 50 | 1664 | 0 | 47.9 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /ocs/v2.php/cloud/user?format=json | 100 | 3147 | 0 | 46.9 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /index.php/apps/openregister/api/registers | 1 | 49 | 0 | 21.1 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |
| /index.php/apps/openregister/api/registers | 10 | 267 | 0 | 46.6 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |
| /index.php/apps/openregister/api/registers | 50 | 1632 | 0 | 43.4 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |
| /index.php/apps/openregister/api/registers | 100 | 3458 | 0 | 44.8 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |

## Components

| component | ref | commit | scenario | p95 (ms) | error rate | Performance | rating | runner CPU | not measured | last earlier result (not this run) |
|---|---|---|---|---|---|---|---|---|---|---|
| https://github.com/ConductionNL/openregister | df18724638c891f01f5d8dc958e1689474871a07 | df18724638c8 | openregister-objects | list@1 43, search@1 37, read@1 39, create@1 57, list@10 251, search@10 210, read@10 219, create@10 321, list@50 1889, search@50 1396, read@50 1504, create@50 2103, list@100 5578, search@100 3070, read@100 3098, create@100 4462 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0, create@10 0, list@50 0, search@50 0, read@50 0, create@50 0, list@100 0, search@100 0, read@100 0, create@100 0 | None | 4.7 -> 4.5 | Neoverse-N2 |  | - |
| https://github.com/ConductionNL/dossiq | refs/heads/main (has no df18724638c891f01f5d8dc958e1689474871a07) | a239d093b9b0 | openregister-app-objects | list@1 53, search@1 44, read@1 47, create@1 101, list@10 293, search@10 259, read@10 273, create@10 561, list@50 2945, search@50 1538, read@50 1697, create@50 3377, list@100 7178, search@100 3086, read@100 3332, create@100 5995 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0, create@10 0, list@50 0, search@50 0, read@50 0, create@50 0, list@100 0, search@100 0, read@100 0, create@100 0 | None | 4.6 -> 4.4 | Neoverse-N2 |  | - |

### What was measured and why

| component | ref | why | setup | Nextcloud config |
|---|---|---|---|---|
| https://github.com/ConductionNL/openregister | df18724638c891f01f5d8dc958e1689474871a07 df18724638c8 | requested with --ref df18724638c891f01f5d8dc958e1689474871a07 | default | dbpersistent=true (system) |
| https://github.com/ConductionNL/dossiq | refs/heads/main a239d093b9b0 | requested df18724638c891f01f5d8dc958e1689474871a07, which this repository does not have (no branch, tag or commit of that name); measured instead main: ConductionNL/dossiq develops on main (main-branch in ConductionNL/.github fleet-apps.json, ADR-122); its latest scan used development | default | dbpersistent=true (system) |

### Login and sessions

| component | login | PHP sessions in Redis before / after the load |
|---|---|---|
| https://github.com/ConductionNL/openregister | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | 1005 / 3817 |
| https://github.com/ConductionNL/dossiq | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | 1007 / 3167 |

## Same machine: components against the references

### ConductionNL/openregister against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/openregister df18724638c891f01f5d8dc958e1689474871a07 df18724638c8, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

Nextcloud config of ConductionNL/openregister: dbpersistent=true (system). Not a default run.

| operation | VUs | ConductionNL/openregister p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 43 | 5.9 | 180 | 7.2 | 4.18 | 273 | 4.4 | 6.35 |
| list | 10 | 251 | 12.3 | 504 | 16 | 2.01 | 884 | 8.2 | 3.53 |
| list | 50 | 1889 | 11.6 | 1891 | 15.9 | 1 | 3008 | 8.4 | 1.59 |
| list | 100 | 5578 | 11.5 | 3971 | 16.2 | 0.71 | 6269 | 9.7 | 1.12 |
| search | 1 | 37 | 5.9 | 9 | 7.2 | 0.24 | 31 | 4.4 | 0.84 |
| search | 10 | 210 | 12.3 | 178 | 16 | 0.85 | 589 | 8.2 | 2.8 |
| search | 50 | 1396 | 11.6 | 1315 | 15.9 | 0.94 | 2315 | 8.4 | 1.66 |
| search | 100 | 3070 | 11.5 | 3403 | 16.2 | 1.11 | 5680 | 9.7 | 1.85 |
| read | 1 | 39 | 5.9 | 15 | 7.2 | 0.38 | 43 | 4.4 | 1.09 |
| read | 10 | 219 | 12.3 | 262 | 16 | 1.19 | 742 | 8.2 | 3.38 |
| read | 50 | 1504 | 11.6 | 1020 | 15.9 | 0.68 | 1787 | 8.4 | 1.19 |
| read | 100 | 3098 | 11.5 | 1512 | 16.2 | 0.49 | 2238 | 9.7 | 0.72 |
| create | 1 | 57 | 5.9 | 20 | 7.2 | 0.35 | 46 | 4.4 | 0.82 |
| create | 10 | 321 | 12.3 | 405 | 16 | 1.26 | 813 | 8.2 | 2.53 |
| create | 50 | 2103 | 11.6 | 1253 | 15.9 | 0.6 | 2330 | 8.4 | 1.11 |
| create | 100 | 4462 | 11.5 | 2812 | 16.2 | 0.63 | 3105 | 9.7 | 0.7 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

#### Per level, every operation together

| VUs | ConductionNL/openregister req/s | p50 / p95 / p99 ms | errors | 5xx | req/s 1st / 2nd half | maykinmedia/open-klant req/s | ratio | p95 ms | errors | req/s 1st / 2nd half | open-zaak/open-zaak req/s | ratio | p95 ms | errors | req/s 1st / 2nd half |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 23.5 | 40 / 55 / 57 | 0% | 0 | 23.53 / 23.4 | 28.7 | 0.82 | 110 | 0% | 28.53 / 28.8 | 17.4 | 1.35 | 89 | 0% | 17.43 / 17.37 |
| 10 | 49.1 | 196 / 299 / 327 | 0% | 0 | 50 / 48.27 | 63.9 | 0.77 | 418 | 0% | 64.1 / 63.63 | 32.8 | 1.5 | 801 | 0% | 34.47 / 31.13 |
| 50 | 46.2 | 1032 / 1798 / 3826 | 0% | 0 | 44.97 / 47.43 | 63.4 | 0.73 | 1499 | 0% | 63.37 / 63.43 | 33.5 | 1.38 | 2600 | 0% | 34.73 / 32.2 |
| 100 | 45.9 | 2141 / 3917 / 7472 | 0% | 0 | 43.73 / 48.13 | 64.9 | 0.71 | 3457 | 0% | 59.37 / 70.37 | 38.9 | 1.18 | 5681 | 0% | 33.73 / 44.13 |

Ratio: the component's req/s over the reference's; above 1 the component serves more. A level drops when its second half has 15% or fewer req/s than its first. "k6 suspect": k6 itself may have limited the load.

#### Capacity

The highest stepped request rate with p95 of every operation under 1000 ms, under 1% errors, at least 95% of the target rate reached.

| run | capacity req/s | component over this | how it ended |
|---|---|---|---|
| ConductionNL/openregister | 50 | - | 50 req/s; broke at 60 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 52.7 req/s, worst p95 2772 ms, 0% errors, 56 iterations dropped) |
| maykinmedia/open-klant | 60 | 0.83 | 60 req/s; broke at 80 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 68.3 req/s, worst p95 2186 ms, 0% errors, 89 iterations dropped) |
| open-zaak/open-zaak | 24 | 2.08 | 24 req/s; broke at 32 req/s: p95 of an operation at 1000 ms or more (reached 31.5 req/s, worst p95 1055 ms, 0% errors, 5 iterations dropped) |

#### Grade

| run | grade | response time | p95 at 1 user, stars per operation | load | Apdex at 10 users (T 200 ms) | stress, not graded: Apdex at 50 and 100 users |
|---|---|---|---|---|---|---|
| ConductionNL/openregister (dbpersistent=true (system), not graded) | would be: 3.9 | would be: 4.8 | list 43 ms 5, search 37 ms 5, read 39 ms 5, create 57 ms 4 | would be: 3 | 0.78 Fair | 50: 0.14 Unacceptable, 100: 0.03 Unacceptable |
| maykinmedia/open-klant | 4 | 4 | list 180 ms 3, search 9 ms 5, read 15 ms 5, create 20 ms 5 | 4 | 0.85 Good | 50: 0.29 Unacceptable, 100: 0.08 Unacceptable |
| open-zaak/open-zaak | 2.5 | 3 | list 273 ms 2, search 31 ms 5, read 43 ms 5, create 46 ms 5 | 2 | 0.67 Poor | 50: 0.02 Unacceptable, 100: 0.00 Unacceptable |

Not published. Response time: stars per operation from its p95 at 1 user (5 at 50 ms or less, 4 at 100, 3 at 200, 2 at 500, 1 at 1000, 0 above). Load: the stars of the Apdex of every request at 10 users with T = 200 ms, failed requests counted frustrated, in the specification's bands (Excellent 5, Good 4, Fair 3, Poor 2, Unacceptable 1); * marks fewer than 100 requests. The virtual users send requests back to back, so 50 and 100 users measure saturation; their Apdex is shown, not graded. Operations, and response time with load, are combined by the mean, capped at the weakest part + 1.

#### Limits the runs ran into

- ConductionNL/openregister: no OOM kill, restart, logged limit, 5xx or lost request
- maykinmedia/open-klant: benchmark-maykinmedia-open-klant-celery was killed for memory (OOMKilled); benchmark-maykinmedia-open-klant-celery stopped during the load (exited, exit 137); benchmark-maykinmedia-open-klant-web: uWSGI listen queue full, 3 log line(s), first: {"source": "uwsgi", "type": "server", "timestamp": "2026-12-12T21:49:19+0000", "msg": "Sat Dec 12 21:49:19 2026 - *** uWSGI listen queue of socket \"127.0.0.1:45785\" (fd: 8) full !!! (101/100) ***", 
- open-zaak/open-zaak: no OOM kill, restart, logged limit, 5xx or lost request

### ConductionNL/dossiq against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/dossiq refs/heads/main a239d093b9b0, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

Nextcloud config of ConductionNL/dossiq: dbpersistent=true (system). Not a default run.

| operation | VUs | ConductionNL/dossiq p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 53 | 4.3 | 167 | 7.3 | 3.16 | 312 | 4.1 | 5.89 |
| list | 10 | 293 | 9.1 | 499 | 16.3 | 1.71 | 966 | 8 | 3.3 |
| list | 50 | 2945 | 9 | 1610 | 16.5 | 0.55 | 3304 | 8.3 | 1.12 |
| list | 100 | 7178 | 9.5 | 3922 | 16.2 | 0.55 | 6463 | 8.3 | 0.9 |
| search | 1 | 44 | 4.3 | 9 | 7.3 | 0.21 | 33 | 4.1 | 0.76 |
| search | 10 | 259 | 9.1 | 172 | 16.3 | 0.66 | 651 | 8 | 2.51 |
| search | 50 | 1538 | 9 | 1025 | 16.5 | 0.67 | 2699 | 8.3 | 1.76 |
| search | 100 | 3086 | 9.5 | 3311 | 16.2 | 1.07 | 5775 | 8.3 | 1.87 |
| read | 1 | 47 | 4.3 | 16 | 7.3 | 0.33 | 47 | 4.1 | 0.99 |
| read | 10 | 273 | 9.1 | 274 | 16.3 | 1 | 695 | 8 | 2.54 |
| read | 50 | 1697 | 9 | 982 | 16.5 | 0.58 | 1680 | 8.3 | 0.99 |
| read | 100 | 3332 | 9.5 | 1539 | 16.2 | 0.46 | 2418 | 8.3 | 0.73 |
| create | 1 | 101 | 4.3 | 21 | 7.3 | 0.21 | 48 | 4.1 | 0.48 |
| create | 10 | 561 | 9.1 | 392 | 16.3 | 0.7 | 840 | 8 | 1.5 |
| create | 50 | 3377 | 9 | 1173 | 16.5 | 0.35 | 2350 | 8.3 | 0.7 |
| create | 100 | 5995 | 9.5 | 2840 | 16.2 | 0.47 | 2938 | 8.3 | 0.49 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

#### Per level, every operation together

| VUs | ConductionNL/dossiq req/s | p50 / p95 / p99 ms | errors | 5xx | req/s 1st / 2nd half | maykinmedia/open-klant req/s | ratio | p95 ms | errors | req/s 1st / 2nd half | open-zaak/open-zaak req/s | ratio | p95 ms | errors | req/s 1st / 2nd half |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 17.3 | 47 / 98 / 102 | 0% | 0 | 17.47 / 17.2 | 29.1 | 0.59 | 114 | 0% | 29.63 / 28.63 | 16.3 | 1.06 | 96 | 0% | 16.27 / 16.4 |
| 10 | 36.2 | 224 / 508 / 571 | 0% | 0 | 35.57 / 36.83 | 65.1 | 0.56 | 411 | 0% | 66.3 / 63.83 | 32.1 | 1.13 | 819 | 0% | 32.5 / 31.63 |
| 50 | 36 | 1232 / 3054 / 4578 | 0% | 0 | 35 / 37 | 65.8 | 0.55 | 1323 | 0% | 65.4 / 66.2 | 33.2 | 1.08 | 2780 | 0% | 34.37 / 32.03 |
| 100 | 37.9 | 2497 / 5498 / 8011 | 0% | 0 | 36.37 / 39.37 | 64.7 | 0.59 | 3382 | 0% | 60.93 / 68.4 | 33.3 | 1.14 | 5976 | 0% | 32.33 / 34.33 |

Ratio: the component's req/s over the reference's; above 1 the component serves more. A level drops when its second half has 15% or fewer req/s than its first. "k6 suspect": k6 itself may have limited the load.

#### Capacity

The highest stepped request rate with p95 of every operation under 1000 ms, under 1% errors, at least 95% of the target rate reached.

| run | capacity req/s | component over this | how it ended |
|---|---|---|---|
| ConductionNL/dossiq | 32 | - | 32 req/s; broke at 40 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 37.2 req/s, worst p95 2104 ms, 0% errors, 22 iterations dropped) |
| maykinmedia/open-klant | 60 | 0.53 | 60 req/s; broke at 80 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 68.8 req/s, worst p95 2170 ms, 0% errors, 84 iterations dropped) |
| open-zaak/open-zaak | 32 | 1 | 32 req/s; broke at 40 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 33.5 req/s, worst p95 2871 ms, 0% errors, 50 iterations dropped) |

#### Grade

| run | grade | response time | p95 at 1 user, stars per operation | load | Apdex at 10 users (T 200 ms) | stress, not graded: Apdex at 50 and 100 users |
|---|---|---|---|---|---|---|
| ConductionNL/dossiq (dbpersistent=true (system), not graded) | would be: 3 | would be: 4 | list 53 ms 4, search 44 ms 5, read 47 ms 5, create 101 ms 3 | would be: 2 | 0.63 Poor | 50: 0.11 Unacceptable, 100: 0.02 Unacceptable |
| maykinmedia/open-klant | 4 | 4 | list 167 ms 3, search 9 ms 5, read 16 ms 5, create 21 ms 5 | 4 | 0.85 Good | 50: 0.29 Unacceptable, 100: 0.07 Unacceptable |
| open-zaak/open-zaak | 2.5 | 3 | list 312 ms 2, search 33 ms 5, read 47 ms 5, create 48 ms 5 | 2 | 0.66 Poor | 50: 0.03 Unacceptable, 100: 0.00 Unacceptable |

Not published. Response time: stars per operation from its p95 at 1 user (5 at 50 ms or less, 4 at 100, 3 at 200, 2 at 500, 1 at 1000, 0 above). Load: the stars of the Apdex of every request at 10 users with T = 200 ms, failed requests counted frustrated, in the specification's bands (Excellent 5, Good 4, Fair 3, Poor 2, Unacceptable 1); * marks fewer than 100 requests. The virtual users send requests back to back, so 50 and 100 users measure saturation; their Apdex is shown, not graded. Operations, and response time with load, are combined by the mean, capped at the weakest part + 1.

#### Limits the runs ran into

- ConductionNL/dossiq: no OOM kill, restart, logged limit, 5xx or lost request
- maykinmedia/open-klant: benchmark-maykinmedia-open-klant-celery was killed for memory (OOMKilled); benchmark-maykinmedia-open-klant-celery stopped during the load (exited, exit 137); benchmark-maykinmedia-open-klant-web: uWSGI listen queue full, 1 log line(s), first: {"source": "uwsgi", "type": "server", "timestamp": "2026-12-12T21:49:34+0000", "msg": "Sat Dec 12 21:49:34 2026 - *** uWSGI listen queue of socket \"127.0.0.1:34685\" (fd: 8) full !!! (100/100) ***", 
- open-zaak/open-zaak: no OOM kill, restart, logged limit, 5xx or lost request
