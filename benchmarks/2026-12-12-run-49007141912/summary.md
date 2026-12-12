# Benchmark run 49007141912

Not reviewed. These results are not on the data branch.

Measuring jobs ran on ubuntu-24.04-arm, required CPU Neoverse-N2; the CPU each job got is in the tables.

Nextcloud config: default

A component this run did not measure has no figures here; the result an earlier run left is named in the last column only.

## Nextcloud 34.0.6 + OpenRegister baseline

Runner: Neoverse-N2, 4 CPUs

Setup: nextcloud:34.0.6-apache with postgres:16.16-alpine, APCu local cache, Redis (redis:7.4.9-alpine) distributed cache and file locking (memcache.local \OC\Memcache\APCu, memcache.distributed \OC\Memcache\Redis, memcache.locking \OC\Memcache\Redis), firstrunwizard disabled, PgBouncer (edoburu/pgbouncer:v1.26.1-p0) in front of Postgres, transaction pooling, max_prepared_statements 200, default_pool_size 20, OPcache 256 MB, max_accelerated_files 50000, interned strings 64 MB, OpenRegister enabled with occ, rate limiter off, Nextcloud config: default

OpenRegister: d05f21c92cfb477169b9e1938b7f75c5dfeaa499 d05f21c92cfb477169b9e1938b7f75c5dfeaa499

| endpoint | VUs | p95 ms | error rate | req/s | probe |
|---|---|---|---|---|---|
| /status.php | 1 | 12 | 0 | 85.0 | probe /status.php: 200, 170 bytes |
| /status.php | 10 | 100 | 0 | 165.7 | probe /status.php: 200, 170 bytes |
| /status.php | 50 | 503 | 0 | 155.9 | probe /status.php: 200, 170 bytes |
| /status.php | 100 | 992 | 0 | 150.3 | probe /status.php: 200, 170 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 1 | 74 | 0 | 13.9 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 10 | 383 | 0 | 31.0 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 50 | 2480 | 0 | 30.4 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 100 | 4714 | 0 | 30.8 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/user?format=json | 1 | 53 | 0 | 19.6 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /ocs/v2.php/cloud/user?format=json | 10 | 278 | 0 | 43.8 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /ocs/v2.php/cloud/user?format=json | 50 | 1917 | 0 | 41.1 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /ocs/v2.php/cloud/user?format=json | 100 | 4486 | 0 | 39.7 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /index.php/apps/openregister/api/registers | 1 | 53 | 0 | 19.3 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |
| /index.php/apps/openregister/api/registers | 10 | 283 | 0 | 42.6 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |
| /index.php/apps/openregister/api/registers | 50 | 2059 | 0 | 40.3 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |
| /index.php/apps/openregister/api/registers | 100 | 3993 | 0 | 40.9 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |

## Components

| component | ref | commit | scenario | p95 (ms) | error rate | Performance | rating | runner CPU | not measured | last earlier result (not this run) |
|---|---|---|---|---|---|---|---|---|---|---|
| https://github.com/ConductionNL/openregister | d05f21c92cfb477169b9e1938b7f75c5dfeaa499 | d05f21c92cfb | openregister-objects | list@1 48, search@1 38, read@1 39, create@1 56, list@10 261, search@10 199, read@10 204, create@10 296, list@50 1956, search@50 1491, read@50 1429, create@50 1911, list@100 4469, search@100 3059, read@100 3222, create@100 3931 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0, create@10 0, list@50 0, search@50 0, read@50 0, create@50 0, list@100 0, search@100 0, read@100 0, create@100 0 | 4.6 | 4.7 -> 4.5 | Neoverse-N2 |  | - |
| https://github.com/ConductionNL/dossiq | refs/heads/main (has no d05f21c92cfb477169b9e1938b7f75c5dfeaa499) | 397a5a8c915c | openregister-app-objects | list@1 62, search@1 48, read@1 50, create@1 103, list@10 313, search@10 263, read@10 284, create@10 538, list@50 4062, search@50 1738, read@50 1820, create@50 3410, list@100 8052, search@100 4459, read@100 4787, create@100 9557 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0, create@10 0, list@50 0, search@50 0, read@50 0, create@50 0, list@100 0, search@100 0, read@100 0, create@100 0 | 4.1 | 4.6 -> 4.4 | Neoverse-N2 |  | - |

### What was measured and why

| component | ref | why | setup | Nextcloud config |
|---|---|---|---|---|
| https://github.com/ConductionNL/openregister | d05f21c92cfb477169b9e1938b7f75c5dfeaa499 d05f21c92cfb | requested with --ref d05f21c92cfb477169b9e1938b7f75c5dfeaa499 | default | default |
| https://github.com/ConductionNL/dossiq | refs/heads/main 397a5a8c915c | requested d05f21c92cfb477169b9e1938b7f75c5dfeaa499, which this repository does not have (no branch, tag or commit of that name); measured instead main: ConductionNL/dossiq develops on main (main-branch in ConductionNL/.github fleet-apps.json, ADR-122); its latest scan used development | default | default |

### Login and sessions

| component | login | PHP sessions in Redis before / after the load |
|---|---|---|
| https://github.com/ConductionNL/openregister | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | 1005 / 3911 |
| https://github.com/ConductionNL/dossiq | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | 1007 / 2999 |

## Same machine: components against the references

### ConductionNL/openregister against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/openregister d05f21c92cfb477169b9e1938b7f75c5dfeaa499 d05f21c92cfb, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

| operation | VUs | ConductionNL/openregister p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 48 | 5.9 | 165 | 7.6 | 3.45 | 227 | 4.5 | 4.75 |
| list | 10 | 261 | 12.7 | 474 | 17 | 1.81 | 785 | 9.2 | 3.01 |
| list | 50 | 1956 | 12 | 1490 | 17.6 | 0.76 | 2880 | 9.2 | 1.47 |
| list | 100 | 4469 | 12.3 | 3586 | 17.9 | 0.8 | 5776 | 10 | 1.29 |
| search | 1 | 38 | 5.9 | 9 | 7.6 | 0.24 | 31 | 4.5 | 0.81 |
| search | 10 | 199 | 12.7 | 149 | 17 | 0.75 | 527 | 9.2 | 2.65 |
| search | 50 | 1491 | 12 | 982 | 17.6 | 0.66 | 2279 | 9.2 | 1.53 |
| search | 100 | 3059 | 12.3 | 2935 | 17.9 | 0.96 | 5154 | 10 | 1.68 |
| read | 1 | 39 | 5.9 | 14 | 7.6 | 0.37 | 42 | 4.5 | 1.08 |
| read | 10 | 204 | 12.7 | 224 | 17 | 1.1 | 620 | 9.2 | 3.04 |
| read | 50 | 1429 | 12 | 893 | 17.6 | 0.62 | 1728 | 9.2 | 1.21 |
| read | 100 | 3222 | 12.3 | 1997 | 17.9 | 0.62 | 2301 | 10 | 0.71 |
| create | 1 | 56 | 5.9 | 19 | 7.6 | 0.34 | 44 | 4.5 | 0.77 |
| create | 10 | 297 | 12.7 | 388 | 17 | 1.31 | 647 | 9.2 | 2.18 |
| create | 50 | 1911 | 12 | 1087 | 17.6 | 0.57 | 2554 | 9.2 | 1.34 |
| create | 100 | 3931 | 12.3 | 2475 | 17.9 | 0.63 | 2686 | 10 | 0.68 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

#### Per level, every operation together

| VUs | ConductionNL/openregister req/s | p50 / p95 / p99 ms | errors | 5xx | req/s 1st / 2nd half | maykinmedia/open-klant req/s | ratio | p95 ms | errors | req/s 1st / 2nd half | open-zaak/open-zaak req/s | ratio | p95 ms | errors | req/s 1st / 2nd half |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 23.4 | 42 / 55 / 56 | 0% | 0 | 23.3 / 23.5 | 30.5 | 0.77 | 108 | 0% | 30.67 / 30.4 | 18.1 | 1.29 | 88 | 0% | 18.2 / 18.07 |
| 10 | 50.8 | 195 / 281 / 298 | 0% | 0 | 50.9 / 50.7 | 68.1 | 0.75 | 394 | 0% | 68.43 / 67.83 | 36.6 | 1.39 | 691 | 0% | 36.03 / 37.17 |
| 50 | 48.1 | 999 / 1774 / 2841 | 0% | 0 | 46.83 / 49.3 | 70.3 | 0.68 | 1208 | 0% | 68.6 / 71.93 | 36.7 | 1.31 | 2591 | 0% | 34.4 / 38.93 |
| 100 | 49.3 | 1977 / 3695 / 6478 | 0% | 0 | 47.07 / 51.47 | 71.4 | 0.69 | 3064 | 0% | 68.73 / 74.07 | 39.9 | 1.23 | 5340 | 0% | 37.4 / 42.47 |

Ratio: the component's req/s over the reference's; above 1 the component serves more. A level drops when its second half has 15% or fewer req/s than its first. "k6 suspect": k6 itself may have limited the load.

#### Capacity

The highest stepped request rate with p95 of every operation under 1000 ms, under 1% errors, at least 95% of the target rate reached.

| run | capacity req/s | component over this | how it ended |
|---|---|---|---|
| ConductionNL/openregister | 50 | - | 50 req/s; broke at 60 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 52.3 req/s, worst p95 2612 ms, 0% errors, 59 iterations dropped) |
| maykinmedia/open-klant | 60 | 0.83 | 60 req/s; broke at 80 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 72.3 req/s, worst p95 1629 ms, 0% errors, 58 iterations dropped) |
| open-zaak/open-zaak | 32 | 1.56 | 32 req/s; broke at 40 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 35.6 req/s, worst p95 1819 ms, 0% errors, 33 iterations dropped) |

#### Grade

| run | grade | response time | p95 at 1 user, stars per operation | load | Apdex at 10 users (T 200 ms) | stress, not graded: Apdex at 50 and 100 users |
|---|---|---|---|---|---|---|
| ConductionNL/openregister | 3.9 | 4.8 | list 48 ms 5, search 38 ms 5, read 39 ms 5, create 56 ms 4 | 3 | 0.79 Fair | 50: 0.16 Unacceptable, 100: 0.03 Unacceptable |
| maykinmedia/open-klant | 4 | 4 | list 165 ms 3, search 9 ms 5, read 14 ms 5, create 19 ms 5 | 4 | 0.85 Good | 50: 0.34 Unacceptable, 100: 0.11 Unacceptable |
| open-zaak/open-zaak | 3 | 3 | list 227 ms 2, search 31 ms 5, read 42 ms 5, create 44 ms 5 | 3 | 0.71 Fair | 50: 0.04 Unacceptable, 100: 0.00 Unacceptable |

Not published. Response time: stars per operation from its p95 at 1 user (5 at 50 ms or less, 4 at 100, 3 at 200, 2 at 500, 1 at 1000, 0 above). Load: the stars of the Apdex of every request at 10 users with T = 200 ms, failed requests counted frustrated, in the specification's bands (Excellent 5, Good 4, Fair 3, Poor 2, Unacceptable 1); * marks fewer than 100 requests. The virtual users send requests back to back, so 50 and 100 users measure saturation; their Apdex is shown, not graded. Operations, and response time with load, are combined by the mean, capped at the weakest part + 1.

#### Limits the runs ran into

- ConductionNL/openregister: no OOM kill, restart, logged limit, 5xx or lost request
- maykinmedia/open-klant: benchmark-maykinmedia-open-klant-celery was killed for memory (OOMKilled); benchmark-maykinmedia-open-klant-celery stopped during the load (exited, exit 137)
- open-zaak/open-zaak: no OOM kill, restart, logged limit, 5xx or lost request

### ConductionNL/dossiq against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/dossiq refs/heads/main 397a5a8c915c, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

| operation | VUs | ConductionNL/dossiq p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 62 | 4 | 167 | 7.6 | 2.72 | 266 | 4.4 | 4.32 |
| list | 10 | 313 | 8.8 | 484 | 17 | 1.55 | 835 | 8.8 | 2.67 |
| list | 50 | 4062 | 8.5 | 1651 | 17 | 0.41 | 2705 | 9 | 0.67 |
| list | 100 | 8052 | 7.9 | 3595 | 17.8 | 0.45 | 6054 | 9.8 | 0.75 |
| search | 1 | 48 | 4 | 9 | 7.6 | 0.19 | 31 | 4.4 | 0.65 |
| search | 10 | 263 | 8.8 | 155 | 17 | 0.59 | 571 | 8.8 | 2.17 |
| search | 50 | 1738 | 8.5 | 1098 | 17 | 0.63 | 2296 | 9 | 1.32 |
| search | 100 | 4459 | 7.9 | 3012 | 17.8 | 0.68 | 5407 | 9.8 | 1.21 |
| read | 1 | 50 | 4 | 14 | 7.6 | 0.29 | 43 | 4.4 | 0.85 |
| read | 10 | 284 | 8.8 | 237 | 17 | 0.84 | 685 | 8.8 | 2.41 |
| read | 50 | 1820 | 8.5 | 908 | 17 | 0.5 | 1726 | 9 | 0.95 |
| read | 100 | 4787 | 7.9 | 1578 | 17.8 | 0.33 | 2392 | 9.8 | 0.5 |
| create | 1 | 103 | 4 | 19 | 7.6 | 0.19 | 45 | 4.4 | 0.44 |
| create | 10 | 538 | 8.8 | 384 | 17 | 0.71 | 749 | 8.8 | 1.39 |
| create | 50 | 3410 | 8.5 | 1138 | 17 | 0.33 | 2119 | 9 | 0.62 |
| create | 100 | 9557 | 7.9 | 2638 | 17.8 | 0.28 | 3282 | 9.8 | 0.34 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

#### Per level, every operation together

| VUs | ConductionNL/dossiq req/s | p50 / p95 / p99 ms | errors | 5xx | req/s 1st / 2nd half | maykinmedia/open-klant req/s | ratio | p95 ms | errors | req/s 1st / 2nd half | open-zaak/open-zaak req/s | ratio | p95 ms | errors | req/s 1st / 2nd half |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 16.1 | 54 / 100 / 103 | 0% | 0 | 16.2 / 15.93 | 30.3 | 0.53 | 109 | 0% | 30.57 / 29.97 | 17.6 | 0.91 | 90 | 0% | 17.7 / 17.5 |
| 10 | 35.3 | 254 / 498 / 547 | 0% | 0 | 34.77 / 35.77 | 67.9 | 0.52 | 399 | 0% | 68.9 / 66.97 | 35.1 | 1 | 738 | 0% | 35.17 / 35.1 |
| 50 | 34.1 | 1330 / 3100 / 4869 | 0% | 0 | 32.9 / 35.23 | 68.1 | 0.5 | 1323 | 0% | 68.03 / 68.1 | 36.1 | 0.94 | 2398 | 0% | 34.97 / 37.3 |
| 100 | 31.5 | 2864 / 7335 / 11422 | 0% | 0 | 29.63 / 33.3 | 71 | 0.44 | 3094 | 0% | 69.37 / 72.63 | 39.3 | 0.8 | 5522 | 0% | 34.17 / 44.5 |

Ratio: the component's req/s over the reference's; above 1 the component serves more. A level drops when its second half has 15% or fewer req/s than its first. "k6 suspect": k6 itself may have limited the load.

#### Capacity

The highest stepped request rate with p95 of every operation under 1000 ms, under 1% errors, at least 95% of the target rate reached.

| run | capacity req/s | component over this | how it ended |
|---|---|---|---|
| ConductionNL/dossiq | 32 | - | 32 req/s; broke at 40 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 36.9 req/s, worst p95 2176 ms, 0% errors, 24 iterations dropped) |
| maykinmedia/open-klant | 60 | 0.53 | 60 req/s; broke at 80 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 71.3 req/s, worst p95 1967 ms, 0% errors, 66 iterations dropped) |
| open-zaak/open-zaak | 32 | 1 | 32 req/s; broke at 40 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 36.9 req/s, worst p95 1656 ms, 0% errors, 24 iterations dropped) |

#### Grade

| run | grade | response time | p95 at 1 user, stars per operation | load | Apdex at 10 users (T 200 ms) | stress, not graded: Apdex at 50 and 100 users |
|---|---|---|---|---|---|---|
| ConductionNL/dossiq | 3 | 4 | list 62 ms 4, search 48 ms 5, read 50 ms 4, create 103 ms 3 | 2 | 0.59 Poor | 50: 0.09 Unacceptable, 100: 0.03 Unacceptable |
| maykinmedia/open-klant | 4 | 4 | list 167 ms 3, search 9 ms 5, read 14 ms 5, create 19 ms 5 | 4 | 0.86 Good | 50: 0.32 Unacceptable, 100: 0.11 Unacceptable |
| open-zaak/open-zaak | 2.5 | 3 | list 266 ms 2, search 31 ms 5, read 43 ms 5, create 45 ms 5 | 2 | 0.69 Poor | 50: 0.02 Unacceptable, 100: 0.00 Unacceptable |

Not published. Response time: stars per operation from its p95 at 1 user (5 at 50 ms or less, 4 at 100, 3 at 200, 2 at 500, 1 at 1000, 0 above). Load: the stars of the Apdex of every request at 10 users with T = 200 ms, failed requests counted frustrated, in the specification's bands (Excellent 5, Good 4, Fair 3, Poor 2, Unacceptable 1); * marks fewer than 100 requests. The virtual users send requests back to back, so 50 and 100 users measure saturation; their Apdex is shown, not graded. Operations, and response time with load, are combined by the mean, capped at the weakest part + 1.

#### Limits the runs ran into

- ConductionNL/dossiq: no OOM kill, restart, logged limit, 5xx or lost request
- maykinmedia/open-klant: benchmark-maykinmedia-open-klant-celery was killed for memory (OOMKilled); benchmark-maykinmedia-open-klant-celery stopped during the load (exited, exit 137)
- open-zaak/open-zaak: no OOM kill, restart, logged limit, 5xx or lost request
