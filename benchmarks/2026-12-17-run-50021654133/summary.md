# Benchmark run 50021654133

Not reviewed. These results are not on the data branch.

Measuring jobs ran on ubuntu-24.04-arm, required CPU Neoverse-N2; the CPU each job got is in the tables.

Nextcloud config: default

A component this run did not measure has no figures here; the result an earlier run left is named in the last column only.

## Nextcloud 34.0.6 + OpenRegister baseline

Runner: Neoverse-N2, 4 CPUs

Setup: nextcloud:34.0.6-apache with postgres:16.16-alpine, APCu local cache, Redis (redis:7.4.9-alpine) distributed cache and file locking (memcache.local \OC\Memcache\APCu, memcache.distributed \OC\Memcache\Redis, memcache.locking \OC\Memcache\Redis), firstrunwizard disabled, PgBouncer (edoburu/pgbouncer:v1.26.1-p0) in front of Postgres, transaction pooling, max_prepared_statements 200, default_pool_size 20, OPcache 256 MB, max_accelerated_files 50000, interned strings 64 MB, OpenRegister enabled with occ, rate limiter off, Nextcloud config: default

OpenRegister: refs/heads/main ff73c7c2afe0a2b90c6b95fbeab3d67ab440b165

| endpoint | VUs | p95 ms | error rate | req/s | probe |
|---|---|---|---|---|---|
| /status.php | 1 | 10 | 0 | 105.7 | probe /status.php: 200, 170 bytes |
| /status.php | 10 | 88 | 0 | 200.8 | probe /status.php: 200, 170 bytes |
| /status.php | 50 | 414 | 0 | 190.8 | probe /status.php: 200, 170 bytes |
| /status.php | 100 | 818 | 0 | 190.9 | probe /status.php: 200, 170 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 1 | 71 | 0 | 14.8 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 10 | 375 | 0 | 31.7 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 50 | 2592 | 0 | 30.0 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 100 | 5099 | 0 | 30.1 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/user?format=json | 1 | 52 | 0 | 19.8 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /ocs/v2.php/cloud/user?format=json | 10 | 264 | 0 | 45.9 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /ocs/v2.php/cloud/user?format=json | 50 | 1991 | 0 | 42.6 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /ocs/v2.php/cloud/user?format=json | 100 | 4001 | 0 | 40.8 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /index.php/apps/openregister/api/registers | 1 | 54 | 0 | 19.1 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |
| /index.php/apps/openregister/api/registers | 10 | 292 | 0 | 40.8 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |
| /index.php/apps/openregister/api/registers | 50 | 1960 | 0 | 38.4 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |
| /index.php/apps/openregister/api/registers | 100 | 4194 | 0 | 39.9 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |

## Components

| component | ref | commit | scenario | p95 (ms) | error rate | Performance | rating | runner CPU | not measured | last earlier result (not this run) |
|---|---|---|---|---|---|---|---|---|---|---|
| https://github.com/ConductionNL/openregister | refs/heads/main | ff73c7c2afe0 | openregister-objects | list@1 47, search@1 40, read@1 42, create@1 61, list@10 219, search@10 201, read@10 206, create@10 301, list@50 1847, search@50 1514, read@50 1520, create@50 2186, list@100 3910, search@100 2639, read@100 2789, create@100 3791 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0, create@10 0, list@50 0, search@50 0, read@50 0, create@50 0, list@100 0, search@100 0, read@100 0, create@100 0 | 4.6 | 4.7 -> 4.5 | Neoverse-N2 |  | - |
| https://github.com/ConductionNL/launchpad | - | - | openregister-app-objects | - | - | - | 4.3 (unchanged) | Neoverse-V3 | not measured in this run (CPU guard: the job got a Neoverse-V3 runner, not Neoverse-N2) | run 49113299215, 2026-12-13, main 877fc8e491d5 |
| https://github.com/ConductionNL/thematiq | refs/heads/main | f06dbfcd2761 | generic-openapi-get | - | - | None | 5 -> 4.8 | Neoverse-N2 | no endpoint of the generic read answered 2xx with JSON holding data (/index.php/apps/thematiq/api/v1/assistant-mark: HTTP 404, /index.php/apps/thematiq/api/v1/bell-count: HTTP 404, /index.php/apps/thematiq/api/v1/dark-logo: HTTP 404); nothing is seeded for a generic read, so the run would time errors or empty answers. | - |

### What was measured and why

| component | ref | why | setup | Nextcloud config |
|---|---|---|---|---|
| https://github.com/ConductionNL/openregister | refs/heads/main ff73c7c2afe0 | requested with --ref main | default | default |
| https://github.com/ConductionNL/thematiq | refs/heads/main f06dbfcd2761 | requested with --ref main | default | default |

### Login and sessions

| component | login | PHP sessions in Redis before / after the load |
|---|---|---|
| https://github.com/ConductionNL/openregister | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | 1005 / 3904 |
| https://github.com/ConductionNL/launchpad | - | - |
| https://github.com/ConductionNL/thematiq | Nextcloud app password of admin, created once per run (HTTP Basic, OCS-APIRequest) | - |

## Same machine: components against the references

### ConductionNL/openregister against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/openregister refs/heads/main ff73c7c2afe0, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

| operation | VUs | ConductionNL/openregister p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 47 | 5.7 | 168 | 7.2 | 3.6 | 361 | 3 | 7.73 |
| list | 10 | 219 | 13 | 523 | 15.6 | 2.39 | 1409 | 6 | 6.44 |
| list | 50 | 1847 | 12.3 | 2995 | 12.1 | 1.62 | 3866 | 7.4 | 2.09 |
| list | 100 | 3911 | 12.6 | 6384 | 12.9 | 1.63 | 7160 | 8.3 | 1.83 |
| search | 1 | 40 | 5.7 | 9 | 7.2 | 0.23 | 55 | 3 | 1.37 |
| search | 10 | 201 | 13 | 177 | 15.6 | 0.88 | 720 | 6 | 3.58 |
| search | 50 | 1514 | 12.3 | 2009 | 12.1 | 1.33 | 3272 | 7.4 | 2.16 |
| search | 100 | 2639 | 12.6 | 5357 | 12.9 | 2.03 | 6490 | 8.3 | 2.46 |
| read | 1 | 42 | 5.7 | 16 | 7.2 | 0.37 | 76 | 3 | 1.82 |
| read | 10 | 206 | 13 | 277 | 15.6 | 1.34 | 863 | 6 | 4.18 |
| read | 50 | 1520 | 12.3 | 1277 | 12.1 | 0.84 | 2019 | 7.4 | 1.33 |
| read | 100 | 2789 | 12.6 | 1797 | 12.9 | 0.64 | 2443 | 8.3 | 0.88 |
| create | 1 | 61 | 5.7 | 21 | 7.2 | 0.35 | 79 | 3 | 1.3 |
| create | 10 | 301 | 13 | 408 | 15.6 | 1.36 | 1008 | 6 | 3.35 |
| create | 50 | 2186 | 12.3 | 1528 | 12.1 | 0.7 | 2582 | 7.4 | 1.18 |
| create | 100 | 3791 | 12.6 | 3275 | 12.9 | 0.86 | 2928 | 8.3 | 0.77 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

#### Per level, every operation together

| VUs | ConductionNL/openregister req/s | p50 / p95 / p99 ms | errors | 5xx | req/s 1st / 2nd half | maykinmedia/open-klant req/s | ratio | p95 ms | errors | req/s 1st / 2nd half | open-zaak/open-zaak req/s | ratio | p95 ms | errors | req/s 1st / 2nd half |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 22.8 | 41 / 57 / 62 | 0% | 0 | 22.3 / 23.3 | 28.7 | 0.79 | 114 | 0% | 28.7 / 28.77 | 11.9 | 1.92 | 172 | 0% | 10.43 / 13.3 |
| 10 | 51.9 | 189 / 284 / 304 | 0% | 0 | 51.27 / 52.6 | 62.2 | 0.83 | 428 | 0% | 63.17 / 61.23 | 23.9 | 2.18 | 1061 | 0% | 28.23 / 19.5 drops 31% |
| 50 | 49.1 | 962 / 1850 / 2591 | 0% | 0 | 47.93 / 50.2 | 48.4 | 1.01 | 2219 | 0% | 42.37 / 54.43 | 29.7 | 1.65 | 3272 | 0% | 27.97 / 31.5 |
| 100 | 50.2 | 2025 / 3496 / 6512 | 0% | 0 | 48.23 / 52.17 | 51.4 | 0.98 | 4727 | 0% | 43.83 / 58.97 | 33.3 | 1.51 | 6576 | 0% | 31.43 / 35.23 |

Ratio: the component's req/s over the reference's; above 1 the component serves more. A level drops when its second half has 15% or fewer req/s than its first. "k6 suspect": k6 itself may have limited the load.

#### Capacity

The highest stepped request rate with p95 of every operation under 1000 ms, under 1% errors, at least 95% of the target rate reached.

| run | capacity req/s | component over this | how it ended |
|---|---|---|---|
| ConductionNL/openregister | 50 | - | 50 req/s; broke at 60 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 52.3 req/s, worst p95 2485 ms, 0% errors, 59 iterations dropped) |
| maykinmedia/open-klant | 40 | 1.25 | 40 req/s; broke at 50 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 46.9 req/s, worst p95 1634 ms, 0% errors, 24 iterations dropped) |
| open-zaak/open-zaak | 32 | 1.56 | 32 req/s; broke at 40 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 27.8 req/s, worst p95 4326 ms, 0% errors, 85 iterations dropped) |

#### Grade

| run | grade | response time | p95 at 1 user, stars per operation | load | Apdex at 10 users (T 200 ms) | stress, not graded: Apdex at 50 and 100 users |
|---|---|---|---|---|---|---|
| ConductionNL/openregister | 3.9 | 4.8 | list 47 ms 5, search 40 ms 5, read 42 ms 5, create 61 ms 4 | 3 | 0.83 Fair | 50: 0.18 Unacceptable, 100: 0.03 Unacceptable |
| maykinmedia/open-klant | 3.5 | 4 | list 168 ms 3, search 9 ms 5, read 16 ms 5, create 21 ms 5 | 3 | 0.84 Fair | 50: 0.20 Unacceptable, 100: 0.05 Unacceptable |
| open-zaak/open-zaak | 2.5 | 3 | list 361 ms 2, search 55 ms 4, read 76 ms 4, create 79 ms 4 | 2 | 0.56 Poor | 50: 0.00 Unacceptable, 100: 0.00 Unacceptable |

Not published. Response time: stars per operation from its p95 at 1 user (5 at 50 ms or less, 4 at 100, 3 at 200, 2 at 500, 1 at 1000, 0 above). Load: the stars of the Apdex of every request at 10 users with T = 200 ms, failed requests counted frustrated, in the specification's bands (Excellent 5, Good 4, Fair 3, Poor 2, Unacceptable 1); * marks fewer than 100 requests. The virtual users send requests back to back, so 50 and 100 users measure saturation; their Apdex is shown, not graded. Operations, and response time with load, are combined by the mean, capped at the weakest part + 1.

#### Limits the runs ran into

- ConductionNL/openregister: no OOM kill, restart, logged limit, 5xx or lost request
- maykinmedia/open-klant: benchmark-maykinmedia-open-klant-celery was killed for memory (OOMKilled); benchmark-maykinmedia-open-klant-celery stopped during the load (exited, exit 137)
- open-zaak/open-zaak: no OOM kill, restart, logged limit, 5xx or lost request

### ConductionNL/launchpad against the references on the same machine

The component was not measured in this run; last earlier result: run 49113299215, 2026-12-13, main 877fc8e491d5.

- maykinmedia/open-klant: no result (the job failed or timed out).
- open-zaak/open-zaak: no result (the job failed or timed out).

### ConductionNL/thematiq against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/thematiq refs/heads/main f06dbfcd2761

The component was not measured: no endpoint of the generic read answered 2xx with JSON holding data (/index.php/apps/thematiq/api/v1/assistant-mark: HTTP 404, /index.php/apps/thematiq/api/v1/bell-count: HTTP 404, /index.php/apps/thematiq/api/v1/dark-logo: HTTP 404); nothing is seeded for a generic read, so the run would time errors or empty answers..

- maykinmedia/open-klant: no result (the job failed or timed out).
- open-zaak/open-zaak: no result (the job failed or timed out).
