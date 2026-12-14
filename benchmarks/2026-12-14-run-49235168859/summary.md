# Benchmark run 49235168859

Not reviewed. These results are not on the data branch.

Measuring jobs ran on ubuntu-24.04-arm, required CPU Neoverse-N2; the CPU each job got is in the tables.

Nextcloud config: default

A component this run did not measure has no figures here; the result an earlier run left is named in the last column only.

## Nextcloud 34.0.6 + OpenRegister baseline

Runner: Neoverse-N2, 4 CPUs

Setup: nextcloud:34.0.6-apache with postgres:16.16-alpine, APCu local cache, Redis (redis:7.4.9-alpine) distributed cache and file locking (memcache.local \OC\Memcache\APCu, memcache.distributed \OC\Memcache\Redis, memcache.locking \OC\Memcache\Redis), firstrunwizard disabled, PgBouncer (edoburu/pgbouncer:v1.26.1-p0) in front of Postgres, transaction pooling, max_prepared_statements 200, default_pool_size 20, OPcache 256 MB, max_accelerated_files 50000, interned strings 64 MB, OpenRegister enabled with occ, rate limiter off, Nextcloud config: default

OpenRegister: bd6ad9b618f58f74333b5660b6cb71348cf6bf9a bd6ad9b618f58f74333b5660b6cb71348cf6bf9a

| endpoint | VUs | p95 ms | error rate | req/s | probe |
|---|---|---|---|---|---|
| /status.php | 1 | 9 | 0 | 114.7 | probe /status.php: 200, 170 bytes |
| /status.php | 10 | 88 | 0 | 210.8 | probe /status.php: 200, 170 bytes |
| /status.php | 50 | 398 | 0 | 194.4 | probe /status.php: 200, 170 bytes |
| /status.php | 100 | 887 | 0 | 190.5 | probe /status.php: 200, 170 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 1 | 68 | 0 | 15.2 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 10 | 350 | 0 | 34.3 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 50 | 2438 | 0 | 32.4 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 100 | 5337 | 0 | 32.3 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/user?format=json | 1 | 52 | 0 | 19.6 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /ocs/v2.php/cloud/user?format=json | 10 | 267 | 0 | 45.6 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /ocs/v2.php/cloud/user?format=json | 50 | 1713 | 0 | 43.9 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /ocs/v2.php/cloud/user?format=json | 100 | 3597 | 0 | 44.0 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /index.php/apps/openregister/api/registers | 1 | 50 | 0 | 20.6 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |
| /index.php/apps/openregister/api/registers | 10 | 269 | 0 | 45.8 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |
| /index.php/apps/openregister/api/registers | 50 | 1872 | 0 | 42.6 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |
| /index.php/apps/openregister/api/registers | 100 | 4381 | 0 | 42.9 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |

## Components

| component | ref | commit | scenario | p95 (ms) | error rate | Performance | rating | runner CPU | not measured | last earlier result (not this run) |
|---|---|---|---|---|---|---|---|---|---|---|
| https://github.com/ConductionNL/openregister | bd6ad9b618f58f74333b5660b6cb71348cf6bf9a | bd6ad9b618f5 | openregister-objects | list@1 44, search@1 38, read@1 40, create@1 58, list@10 222, search@10 203, read@10 209, create@10 301, list@50 1836, search@50 1408, read@50 1470, create@50 2076, list@100 4403, search@100 3018, read@100 2992, create@100 4322 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0, create@10 0, list@50 0, search@50 0, read@50 0, create@50 0, list@100 0, search@100 0, read@100 0, create@100 0 | 4.6 | 4.7 -> 4.5 | Neoverse-N2 |  | - |

### What was measured and why

| component | ref | why | setup | Nextcloud config |
|---|---|---|---|---|
| https://github.com/ConductionNL/openregister | bd6ad9b618f58f74333b5660b6cb71348cf6bf9a bd6ad9b618f5 | requested with --ref bd6ad9b618f58f74333b5660b6cb71348cf6bf9a | default | default |

### Login and sessions

| component | login | PHP sessions in Redis before / after the load |
|---|---|---|
| https://github.com/ConductionNL/openregister | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | 1005 / 3857 |

## Same machine: components against the references

### ConductionNL/openregister against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/openregister bd6ad9b618f58f74333b5660b6cb71348cf6bf9a bd6ad9b618f5, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

| operation | VUs | ConductionNL/openregister p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 44 | 5.8 | 172 | 7.3 | 3.88 | 286 | 4.2 | 6.47 |
| list | 10 | 222 | 12.8 | 505 | 16.4 | 2.28 | 940 | 7.9 | 4.24 |
| list | 50 | 1836 | 11.8 | 1783 | 16.5 | 0.97 | 3095 | 8 | 1.69 |
| list | 100 | 4403 | 11.7 | 3828 | 16.3 | 0.87 | 5968 | 9.4 | 1.36 |
| search | 1 | 39 | 5.8 | 9 | 7.3 | 0.24 | 34 | 4.2 | 0.88 |
| search | 10 | 203 | 12.8 | 160 | 16.4 | 0.79 | 671 | 7.9 | 3.31 |
| search | 50 | 1408 | 11.8 | 1150 | 16.5 | 0.82 | 2532 | 8 | 1.8 |
| search | 100 | 3018 | 11.7 | 3202 | 16.3 | 1.06 | 5333 | 9.4 | 1.77 |
| read | 1 | 40 | 5.8 | 15 | 7.3 | 0.37 | 46 | 4.2 | 1.13 |
| read | 10 | 209 | 12.8 | 247 | 16.4 | 1.18 | 771 | 7.9 | 3.68 |
| read | 50 | 1470 | 11.8 | 926 | 16.5 | 0.63 | 2292 | 8 | 1.56 |
| read | 100 | 2992 | 11.7 | 1751 | 16.3 | 0.59 | 2404 | 9.4 | 0.8 |
| create | 1 | 58 | 5.8 | 20 | 7.3 | 0.35 | 50 | 4.2 | 0.86 |
| create | 10 | 301 | 12.8 | 398 | 16.4 | 1.32 | 800 | 7.9 | 2.66 |
| create | 50 | 2076 | 11.8 | 1162 | 16.5 | 0.56 | 2480 | 8 | 1.19 |
| create | 100 | 4323 | 11.7 | 2779 | 16.3 | 0.64 | 3258 | 9.4 | 0.75 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

#### Per level, every operation together

| VUs | ConductionNL/openregister req/s | p50 / p95 / p99 ms | errors | 5xx | req/s 1st / 2nd half | maykinmedia/open-klant req/s | ratio | p95 ms | errors | req/s 1st / 2nd half | open-zaak/open-zaak req/s | ratio | p95 ms | errors | req/s 1st / 2nd half |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 23 | 41 / 56 / 58 | 0% | 0 | 23.13 / 22.87 | 29 | 0.79 | 110 | 0% | 28.87 / 29.13 | 16.7 | 1.38 | 96 | 0% | 16.87 / 16.47 |
| 10 | 51.3 | 191 / 285 / 303 | 0% | 0 | 50.43 / 52.1 | 65.5 | 0.78 | 413 | 0% | 66.73 / 64.33 | 31.4 | 1.63 | 834 | 0% | 32.37 / 30.43 |
| 50 | 47.1 | 1017 / 1800 / 3556 | 0% | 0 | 46.37 / 47.9 | 66.1 | 0.71 | 1382 | 0% | 65.47 / 66.8 | 32 | 1.47 | 2791 | 0% | 31.43 / 32.57 |
| 100 | 46.7 | 2175 / 3855 / 6087 | 0% | 0 | 44.3 / 49.03 | 65.2 | 0.72 | 3368 | 0% | 66.23 / 64.17 | 37.7 | 1.24 | 5515 | 0% | 34.03 / 41.3 |

Ratio: the component's req/s over the reference's; above 1 the component serves more. A level drops when its second half has 15% or fewer req/s than its first. "k6 suspect": k6 itself may have limited the load.

#### Capacity

The highest stepped request rate with p95 of every operation under 1000 ms, under 1% errors, at least 95% of the target rate reached.

| run | capacity req/s | component over this | how it ended |
|---|---|---|---|
| ConductionNL/openregister | 40 | - | 40 req/s; broke at 50 req/s: p95 of an operation at 1000 ms or more (reached 48.4 req/s, worst p95 1252 ms, 0% errors, 13 iterations dropped) |
| maykinmedia/open-klant | 60 | 0.67 | 60 req/s; broke at 80 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 68.9 req/s, worst p95 2179 ms, 0% errors, 84 iterations dropped) |
| open-zaak/open-zaak | 24 | 1.67 | 24 req/s; broke at 32 req/s: p95 of an operation at 1000 ms or more (reached 31.2 req/s, worst p95 1056 ms, 0% errors, 7 iterations dropped) |

#### Grade

| run | grade | response time | p95 at 1 user, stars per operation | load | Apdex at 10 users (T 200 ms) | stress, not graded: Apdex at 50 and 100 users |
|---|---|---|---|---|---|---|
| ConductionNL/openregister | 3.9 | 4.8 | list 44 ms 5, search 39 ms 5, read 40 ms 5, create 58 ms 4 | 3 | 0.82 Fair | 50: 0.14 Unacceptable, 100: 0.02 Unacceptable |
| maykinmedia/open-klant | 4 | 4 | list 172 ms 3, search 9 ms 5, read 15 ms 5, create 20 ms 5 | 4 | 0.85 Good | 50: 0.30 Unacceptable, 100: 0.10 Unacceptable |
| open-zaak/open-zaak | 2.5 | 3 | list 286 ms 2, search 34 ms 5, read 46 ms 5, create 50 ms 5 | 2 | 0.65 Poor | 50: 0.02 Unacceptable, 100: 0.00 Unacceptable |

Not published. Response time: stars per operation from its p95 at 1 user (5 at 50 ms or less, 4 at 100, 3 at 200, 2 at 500, 1 at 1000, 0 above). Load: the stars of the Apdex of every request at 10 users with T = 200 ms, failed requests counted frustrated, in the specification's bands (Excellent 5, Good 4, Fair 3, Poor 2, Unacceptable 1); * marks fewer than 100 requests. The virtual users send requests back to back, so 50 and 100 users measure saturation; their Apdex is shown, not graded. Operations, and response time with load, are combined by the mean, capped at the weakest part + 1.

#### Limits the runs ran into

- ConductionNL/openregister: no OOM kill, restart, logged limit, 5xx or lost request
- maykinmedia/open-klant: benchmark-maykinmedia-open-klant-celery was killed for memory (OOMKilled); benchmark-maykinmedia-open-klant-celery stopped during the load (exited, exit 137)
- open-zaak/open-zaak: no OOM kill, restart, logged limit, 5xx or lost request
