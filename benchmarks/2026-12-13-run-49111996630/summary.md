# Benchmark run 49111996630

Not reviewed. These results are not on the data branch.

Measuring jobs ran on ubuntu-24.04-arm, required CPU Neoverse-N2; the CPU each job got is in the tables.

Nextcloud config: default

A component this run did not measure has no figures here; the result an earlier run left is named in the last column only.

## Nextcloud 34.0.6 + OpenRegister baseline

Runner: Neoverse-N2, 4 CPUs

Setup: nextcloud:34.0.6-apache with postgres:16.16-alpine, APCu local cache, Redis (redis:7.4.9-alpine) distributed cache and file locking (memcache.local \OC\Memcache\APCu, memcache.distributed \OC\Memcache\Redis, memcache.locking \OC\Memcache\Redis), firstrunwizard disabled, PgBouncer (edoburu/pgbouncer:v1.26.1-p0) in front of Postgres, transaction pooling, max_prepared_statements 200, default_pool_size 20, OPcache 256 MB, max_accelerated_files 50000, interned strings 64 MB, OpenRegister enabled with occ, rate limiter off, Nextcloud config: default

OpenRegister: 0fb1583688fdf7769fb202de7ab9adde800f644c 0fb1583688fdf7769fb202de7ab9adde800f644c

| endpoint | VUs | p95 ms | error rate | req/s | probe |
|---|---|---|---|---|---|
| /status.php | 1 | 10 | 0 | 106.4 | probe /status.php: 200, 170 bytes |
| /status.php | 10 | 89 | 0 | 200.5 | probe /status.php: 200, 170 bytes |
| /status.php | 50 | 401 | 0 | 191.6 | probe /status.php: 200, 170 bytes |
| /status.php | 100 | 806 | 0 | 184.4 | probe /status.php: 200, 170 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 1 | 71 | 0 | 14.9 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 10 | 331 | 0 | 34.9 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 50 | 2390 | 0 | 33.1 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 100 | 5183 | 0 | 32.4 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/user?format=json | 1 | 52 | 0 | 19.8 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /ocs/v2.php/cloud/user?format=json | 10 | 264 | 0 | 46.4 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /ocs/v2.php/cloud/user?format=json | 50 | 1722 | 0 | 44.0 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /ocs/v2.php/cloud/user?format=json | 100 | 3895 | 0 | 44.0 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /index.php/apps/openregister/api/registers | 1 | 51 | 0 | 20.4 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |
| /index.php/apps/openregister/api/registers | 10 | 269 | 0 | 45.1 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |
| /index.php/apps/openregister/api/registers | 50 | 1790 | 0 | 42.6 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |
| /index.php/apps/openregister/api/registers | 100 | 3709 | 0 | 42.2 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |

## Components

| component | ref | commit | scenario | p95 (ms) | error rate | Performance | rating | runner CPU | not measured | last earlier result (not this run) |
|---|---|---|---|---|---|---|---|---|---|---|
| https://github.com/ConductionNL/openregister | 0fb1583688fdf7769fb202de7ab9adde800f644c | 0fb1583688fd | openregister-objects | list@1 45, search@1 39, read@1 41, create@1 58, list@10 250, search@10 205, read@10 213, create@10 308, list@50 1837, search@50 1437, read@50 1522, create@50 2091, list@100 4739, search@100 3076, read@100 3185, create@100 4227 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0, create@10 0, list@50 0, search@50 0, read@50 0, create@50 0, list@100 0, search@100 0, read@100 0, create@100 0 | 4.5 | 4.7 -> 4.5 | Neoverse-N2 |  | - |

### What was measured and why

| component | ref | why | setup | Nextcloud config |
|---|---|---|---|---|
| https://github.com/ConductionNL/openregister | 0fb1583688fdf7769fb202de7ab9adde800f644c 0fb1583688fd | requested with --ref 0fb1583688fdf7769fb202de7ab9adde800f644c | default | default |

### Login and sessions

| component | login | PHP sessions in Redis before / after the load |
|---|---|---|
| https://github.com/ConductionNL/openregister | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | 1005 / 3832 |

## Same machine: components against the references

### ConductionNL/openregister against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/openregister 0fb1583688fdf7769fb202de7ab9adde800f644c 0fb1583688fd, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

| operation | VUs | ConductionNL/openregister p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 45 | 5.7 | 175 | 7.1 | 3.93 | 292 | 4 | 6.55 |
| list | 10 | 251 | 12.4 | 516 | 15.8 | 2.06 | 996 | 7.7 | 3.98 |
| list | 50 | 1837 | 11.9 | 1617 | 16.2 | 0.88 | 3150 | 7.9 | 1.71 |
| list | 100 | 4739 | 11.7 | 3832 | 16.2 | 0.81 | 6628 | 8.3 | 1.4 |
| search | 1 | 39 | 5.7 | 9 | 7.1 | 0.24 | 36 | 4 | 0.91 |
| search | 10 | 205 | 12.4 | 179 | 15.8 | 0.87 | 682 | 7.7 | 3.33 |
| search | 50 | 1437 | 11.9 | 1149 | 16.2 | 0.8 | 2517 | 7.9 | 1.75 |
| search | 100 | 3076 | 11.7 | 3204 | 16.2 | 1.04 | 5962 | 8.3 | 1.94 |
| read | 1 | 41 | 5.7 | 16 | 7.1 | 0.38 | 48 | 4 | 1.17 |
| read | 10 | 213 | 12.4 | 258 | 15.8 | 1.21 | 792 | 7.7 | 3.71 |
| read | 50 | 1522 | 11.9 | 985 | 16.2 | 0.65 | 2015 | 7.9 | 1.32 |
| read | 100 | 3185 | 11.7 | 1897 | 16.2 | 0.6 | 3286 | 8.3 | 1.03 |
| create | 1 | 58 | 5.7 | 21 | 7.1 | 0.36 | 50 | 4 | 0.87 |
| create | 10 | 308 | 12.4 | 394 | 15.8 | 1.28 | 862 | 7.7 | 2.8 |
| create | 50 | 2091 | 11.9 | 1194 | 16.2 | 0.57 | 2507 | 7.9 | 1.2 |
| create | 100 | 4227 | 11.7 | 2762 | 16.2 | 0.65 | 3526 | 8.3 | 0.83 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

#### Per level, every operation together

| VUs | ConductionNL/openregister req/s | p50 / p95 / p99 ms | errors | 5xx | req/s 1st / 2nd half | maykinmedia/open-klant req/s | ratio | p95 ms | errors | req/s 1st / 2nd half | open-zaak/open-zaak req/s | ratio | p95 ms | errors | req/s 1st / 2nd half |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 22.6 | 42 / 57 / 58 | 0% | 0 | 22.63 / 22.57 | 28.4 | 0.8 | 111 | 0% | 28.57 / 28.23 | 16 | 1.41 | 97 | 0% | 16.2 / 15.8 |
| 10 | 49.5 | 195 / 293 / 312 | 0% | 0 | 49.63 / 49.3 | 63.3 | 0.78 | 429 | 0% | 63.27 / 63.27 | 30.7 | 1.61 | 864 | 0% | 31.8 / 29.53 |
| 50 | 47.4 | 1026 / 1840 / 3133 | 0% | 0 | 46.17 / 48.63 | 64.7 | 0.73 | 1375 | 0% | 63.7 / 65.63 | 31.6 | 1.5 | 2777 | 0% | 31.57 / 31.63 |
| 100 | 46.8 | 2113 / 3864 / 7032 | 0% | 0 | 45.37 / 48.23 | 64.7 | 0.72 | 3357 | 0% | 62.17 / 67.3 | 33.3 | 1.4 | 6064 | 0% | 31.6 / 35.07 |

Ratio: the component's req/s over the reference's; above 1 the component serves more. A level drops when its second half has 15% or fewer req/s than its first. "k6 suspect": k6 itself may have limited the load.

#### Capacity

The highest stepped request rate with p95 of every operation under 1000 ms, under 1% errors, at least 95% of the target rate reached.

| run | capacity req/s | component over this | how it ended |
|---|---|---|---|
| ConductionNL/openregister | 50 | - | 50 req/s; broke at 60 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 50.8 req/s, worst p95 3011 ms, 0% errors, 69 iterations dropped) |
| maykinmedia/open-klant | 60 | 0.83 | 60 req/s; broke at 80 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 68.5 req/s, worst p95 2237 ms, 0% errors, 87 iterations dropped) |
| open-zaak/open-zaak | 24 | 2.08 | 24 req/s; broke at 32 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 30 req/s, worst p95 1519 ms, 0% errors, 16 iterations dropped) |

#### Grade

| run | grade | response time | p95 at 1 user, stars per operation | load | Apdex at 10 users (T 200 ms) | stress, not graded: Apdex at 50 and 100 users |
|---|---|---|---|---|---|---|
| ConductionNL/openregister | 3.9 | 4.8 | list 45 ms 5, search 39 ms 5, read 41 ms 5, create 58 ms 4 | 3 | 0.79 Fair | 50: 0.16 Unacceptable, 100: 0.03 Unacceptable |
| maykinmedia/open-klant | 4 | 4 | list 175 ms 3, search 9 ms 5, read 16 ms 5, create 21 ms 5 | 4 | 0.85 Good | 50: 0.29 Unacceptable, 100: 0.08 Unacceptable |
| open-zaak/open-zaak | 2.5 | 3 | list 292 ms 2, search 36 ms 5, read 48 ms 5, create 50 ms 4 | 2 | 0.63 Poor | 50: 0.02 Unacceptable, 100: 0.00 Unacceptable |

Not published. Response time: stars per operation from its p95 at 1 user (5 at 50 ms or less, 4 at 100, 3 at 200, 2 at 500, 1 at 1000, 0 above). Load: the stars of the Apdex of every request at 10 users with T = 200 ms, failed requests counted frustrated, in the specification's bands (Excellent 5, Good 4, Fair 3, Poor 2, Unacceptable 1); * marks fewer than 100 requests. The virtual users send requests back to back, so 50 and 100 users measure saturation; their Apdex is shown, not graded. Operations, and response time with load, are combined by the mean, capped at the weakest part + 1.

#### Limits the runs ran into

- ConductionNL/openregister: no OOM kill, restart, logged limit, 5xx or lost request
- maykinmedia/open-klant: benchmark-maykinmedia-open-klant-celery was killed for memory (OOMKilled); benchmark-maykinmedia-open-klant-celery stopped during the load (exited, exit 137); benchmark-maykinmedia-open-klant-web: uWSGI listen queue full, 3 log line(s), first: {"source": "uwsgi", "type": "server", "timestamp": "2026-12-13T13:23:03+0000", "msg": "Sun Dec 13 13:23:03 2026 - *** uWSGI listen queue of socket \"127.0.0.1:35713\" (fd: 8) full !!! (100/100) ***", 
- open-zaak/open-zaak: no OOM kill, restart, logged limit, 5xx or lost request
