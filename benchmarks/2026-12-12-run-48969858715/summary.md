# Benchmark run 48969858715

Not reviewed. These results are not on the data branch.

Measuring jobs ran on ubuntu-24.04-arm, required CPU Neoverse-N2; the CPU each job got is in the tables.

## Nextcloud 34.0.6 + OpenRegister baseline

Runner: Neoverse-N2, 4 CPUs

Setup: nextcloud:34.0.6-apache with postgres:16.16-alpine, APCu local cache, Redis (redis:7.4.9-alpine) distributed cache and file locking (memcache.local \OC\Memcache\APCu, memcache.distributed \OC\Memcache\Redis, memcache.locking \OC\Memcache\Redis), firstrunwizard disabled, PgBouncer (edoburu/pgbouncer:v1.26.1-p0) in front of Postgres, transaction pooling, max_prepared_statements 200, default_pool_size 20, OPcache 256 MB, max_accelerated_files 50000, interned strings 64 MB, OpenRegister enabled with occ, rate limiter off

OpenRegister: main 2fa5dca7fd8c56870d04a6ef46c5196844523072

| endpoint | VUs | p95 ms | error rate | req/s | probe |
|---|---|---|---|---|---|
| /status.php | 1 | 12 | 0 | 87.5 | probe /status.php: 200, 170 bytes |
| /status.php | 10 | 99 | 0 | 165.8 | probe /status.php: 200, 170 bytes |
| /status.php | 50 | 503 | 0 | 155.4 | probe /status.php: 200, 170 bytes |
| /status.php | 100 | 969 | 0 | 154.5 | probe /status.php: 200, 170 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 1 | 81 | 0 | 12.7 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 10 | 374 | 0 | 31.1 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 50 | 2745 | 0 | 28.9 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 100 | 7124 | 0 | 27.7 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/user?format=json | 1 | 54 | 0 | 19.0 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /ocs/v2.php/cloud/user?format=json | 10 | 268 | 0 | 45.6 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /ocs/v2.php/cloud/user?format=json | 50 | 1650 | 0 | 44.8 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /ocs/v2.php/cloud/user?format=json | 100 | 3717 | 0 | 43.5 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /index.php/apps/openregister/api/registers | 1 | 51 | 0 | 20.4 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |
| /index.php/apps/openregister/api/registers | 10 | 275 | 0 | 44.2 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |
| /index.php/apps/openregister/api/registers | 50 | 2012 | 0 | 42.3 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |
| /index.php/apps/openregister/api/registers | 100 | 3688 | 0 | 42.0 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |

## Components

| component | ref | commit | scenario | p95 (ms) | error rate | Performance | rating | runner CPU | not measured |
|---|---|---|---|---|---|---|---|---|---|
| https://github.com/ConductionNL/openregister | main | 2fa5dca7fd8c | openregister-objects | list@1 59, search@1 48, read@1 60, create@1 79, list@10 290, search@10 248, read@10 296, create@10 378, list@50 2518, search@50 1575, read@50 1850, create@50 2354, list@100 6557, search@100 3087, read@100 3740, create@100 4600 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0, create@10 0, list@50 0, search@50 0, read@50 0.002, create@50 0, list@100 0, search@100 0, read@100 0.002, create@100 0 | 4.3 | 4.7 -> 4.5 | Neoverse-N2 |  |
| https://github.com/ConductionNL/dossiq | development | 90c106b38274 | openregister-app-objects | list@1 68, search@1 56, read@1 68, create@1 319, list@10 407, search@10 373, read@10 405, create@10 1886, list@50 21626, search@50 28180, read@50 30001, create@50 30001, list@100 30002, search@100 30001, read@100 30000, create@100 30001 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0.004, create@10 0, list@50 0.026, search@50 0.055, read@50 0.106, create@50 0.325, list@100 0.669, search@100 0.336, read@100 0.217, create@100 1 | 3.2 | 4.6 -> 4.4 | Neoverse-N2 |  |

### Login and sessions

| component | login | PHP sessions in Redis before / after the load |
|---|---|---|
| https://github.com/ConductionNL/openregister | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | 1005 / 3329 |
| https://github.com/ConductionNL/dossiq | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | 1007 / 1855 |

## Same machine: components against the references

### ConductionNL/openregister against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/openregister main 2fa5dca7fd8c, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

| operation | VUs | ConductionNL/openregister p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 59 | 4.2 | 173 | 7.2 | 2.94 | 281 | 4.2 | 4.77 |
| list | 10 | 290 | 10.2 | 534 | 15.8 | 1.84 | 911 | 8.1 | 3.14 |
| list | 50 | 2518 | 9.9 | 1729 | 16.1 | 0.69 | 3048 | 8.2 | 1.21 |
| list | 100 | 6557 | 10.4 | 3817 | 16.3 | 0.58 | 6169 | 8.3 | 0.94 |
| search | 1 | 49 | 4.2 | 9 | 7.2 | 0.19 | 33 | 4.2 | 0.68 |
| search | 10 | 248 | 10.2 | 182 | 15.8 | 0.73 | 631 | 8.1 | 2.55 |
| search | 50 | 1575 | 9.9 | 1099 | 16.1 | 0.7 | 2520 | 8.2 | 1.6 |
| search | 100 | 3087 | 10.4 | 3137 | 16.3 | 1.02 | 5610 | 8.3 | 1.82 |
| read | 1 | 60 | 4.2 | 16 | 7.2 | 0.26 | 46 | 4.2 | 0.77 |
| read | 10 | 296 | 10.2 | 276 | 15.8 | 0.94 | 755 | 8.1 | 2.55 |
| read | 50 | 1850 | 9.9 | 993 | 16.1 | 0.54 | 1828 | 8.2 | 0.99 |
| read | 100 | 3740 | 10.4 | 1651 | 16.3 | 0.44 | 2800 | 8.3 | 0.75 |
| create | 1 | 79 | 4.2 | 21 | 7.2 | 0.26 | 48 | 4.2 | 0.61 |
| create | 10 | 379 | 10.2 | 411 | 15.8 | 1.09 | 786 | 8.1 | 2.08 |
| create | 50 | 2354 | 9.9 | 1200 | 16.1 | 0.51 | 2342 | 8.2 | 0.99 |
| create | 100 | 4600 | 10.4 | 2816 | 16.3 | 0.61 | 3410 | 8.3 | 0.74 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

#### Per level, every operation together

| VUs | ConductionNL/openregister req/s | p50 / p95 / p99 ms | errors | 5xx | req/s 1st / 2nd half | maykinmedia/open-klant req/s | ratio | p95 ms | errors | req/s 1st / 2nd half | open-zaak/open-zaak req/s | ratio | p95 ms | errors | req/s 1st / 2nd half |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 16.9 | 57 / 78 / 79 | 0% | 0 | 17 / 16.73 | 28.7 | 0.59 | 111 | 0% | 28.83 / 28.5 | 16.6 | 1.02 | 99 | 0% | 16.7 / 16.5 |
| 10 | 40.6 | 240 / 354 / 384 | 0% | 0 | 40.53 / 40.67 | 63.3 | 0.64 | 431 | 0% | 65.4 / 61.27 | 32.3 | 1.26 | 806 | 0% | 33.57 / 30.97 |
| 50 | 39.7 | 1217 / 2165 / 4185 | 0.04% | 1 | 38.57 / 40.9 | 64.5 | 0.62 | 1376 | 0% | 64.2 / 64.73 | 32.9 | 1.21 | 2712 | 0% | 32.03 / 33.83 |
| 100 | 41.7 | 2412 / 4258 / 7850 | 0.04% | 1 | 40 / 43.33 | 65 | 0.64 | 3317 | 0% | 63.23 / 66.77 | 33.3 | 1.25 | 5741 | 0% | 32.53 / 34.13 |

Ratio: the component's req/s over the reference's; above 1 the component serves more. A level drops when its second half has 15% or fewer req/s than its first. "k6 suspect": k6 itself may have limited the load.

#### Capacity

The highest stepped request rate with p95 of every operation under 1000 ms, under 1% errors, at least 95% of the target rate reached.

| run | capacity req/s | component over this | how it ended |
|---|---|---|---|
| ConductionNL/openregister | 40 | - | 40 req/s; broke at 50 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 41.4 req/s, worst p95 3617 ms, 0% errors, 62 iterations dropped) |
| maykinmedia/open-klant | 60 | 0.67 | 60 req/s; broke at 80 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 68.8 req/s, worst p95 2172 ms, 0% errors, 84 iterations dropped) |
| open-zaak/open-zaak | 24 | 1.67 | 24 req/s; broke at 32 req/s: p95 of an operation at 1000 ms or more (reached 31.1 req/s, worst p95 1266 ms, 0% errors, 8 iterations dropped) |

#### Limits the runs ran into

- ConductionNL/openregister: 1 5xx response(s) at 50 VUs; 1 5xx response(s) at 100 VUs
- maykinmedia/open-klant: benchmark-maykinmedia-open-klant-celery was killed for memory (OOMKilled); benchmark-maykinmedia-open-klant-celery stopped during the load (exited, exit 137); benchmark-maykinmedia-open-klant-web: uWSGI listen queue full, 2 log line(s), first: {"source": "uwsgi", "type": "server", "timestamp": "2026-12-12T12:08:45+0000", "msg": "Sat Dec 12 12:08:45 2026 - *** uWSGI listen queue of socket \"127.0.0.1:42579\" (fd: 8) full !!! (100/100) ***", 
- open-zaak/open-zaak: no OOM kill, restart, logged limit, 5xx or lost request

### ConductionNL/dossiq against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/dossiq development 90c106b38274, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

| operation | VUs | ConductionNL/dossiq p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 68 | 2 | 172 | 7.4 | 2.53 | 279 | 4.2 | 4.11 |
| list | 10 | 407 | 4.3 | 494 | 16.1 | 1.21 | 853 | 8.6 | 2.1 |
| list | 50 | 21626 | 1.9 | 1709 | 16.1 | 0.08 | 3210 | 8.3 | 0.15 |
| list | 100 | 30002 | 2 | 3685 | 16.5 | 0.12 | 6085 | 9.8 | 0.2 |
| search | 1 | 56 | 2 | 9 | 7.4 | 0.16 | 34 | 4.2 | 0.6 |
| search | 10 | 373 | 4.3 | 143 | 16.1 | 0.38 | 575 | 8.6 | 1.54 |
| search | 50 | 28180 | 1.8 | 1102 | 16.1 | 0.04 | 2444 | 8.3 | 0.09 |
| search | 100 | 30001 | 1.9 | 3108 | 16.5 | 0.1 | 5392 | 9.8 | 0.18 |
| read | 1 | 68 | 2 | 15 | 7.4 | 0.22 | 45 | 4.2 | 0.66 |
| read | 10 | 405 | 4.3 | 258 | 16.1 | 0.64 | 647 | 8.6 | 1.6 |
| read | 50 | 30001 | 1.6 | 974 | 16.1 | 0.03 | 1945 | 8.3 | 0.06 |
| read | 100 | 30001 | 1.5 | 1596 | 16.5 | 0.05 | 2177 | 9.8 | 0.07 |
| create | 1 | 319 | 2 | 20 | 7.4 | 0.06 | 46 | 4.2 | 0.15 |
| create | 10 | 1886 | 4.3 | 393 | 16.1 | 0.21 | 757 | 8.6 | 0.4 |
| create | 50 | 30001 | 1.3 | 1202 | 16.1 | 0.04 | 2429 | 8.3 | 0.08 |
| create | 100 | 30001 | 1 | 2652 | 16.5 | 0.09 | 2823 | 9.8 | 0.09 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

#### Per level, every operation together

| VUs | ConductionNL/dossiq req/s | p50 / p95 / p99 ms | errors | 5xx | req/s 1st / 2nd half | maykinmedia/open-klant req/s | ratio | p95 ms | errors | req/s 1st / 2nd half | open-zaak/open-zaak req/s | ratio | p95 ms | errors | req/s 1st / 2nd half |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 8.1 | 65 / 316 / 320 | 0% | 0 | 8.13 / 8 | 29.5 | 0.27 | 111 | 0% | 29.5 / 29.43 | 16.6 | 0.49 | 91 | 0% | 16.5 / 16.7 |
| 10 | 17.3 | 322 / 1718 / 1898 | 0.1% | 1 | 17.73 / 16.8 | 64.5 | 0.27 | 409 | 0% | 65.37 / 63.7 | 34.4 | 0.5 | 755 | 0% | 35 / 33.8 |
| 50 | 6.6 | 4037 / 30001 / 30001 | 11.17% | 2 | 8.77 / 4.37 drops 50% | 64.3 | 0.1 | 1370 | 0% | 63.9 / 64.63 | 33.1 | 0.2 | 2652 | 0% | 33.8 / 32.47 |
| 100 | 6.4 | 20735 / 30001 / 30003 | 51.43% | 10 | 4.43 / 8.4 | 66.1 | 0.1 | 3279 | 0% | 67.17 / 65.1 | 39.1 | 0.16 | 5595 | 0% | 33.33 / 44.8 |

Ratio: the component's req/s over the reference's; above 1 the component serves more. A level drops when its second half has 15% or fewer req/s than its first. "k6 suspect": k6 itself may have limited the load.

#### Capacity

The highest stepped request rate with p95 of every operation under 1000 ms, under 1% errors, at least 95% of the target rate reached.

| run | capacity req/s | component over this | how it ended |
|---|---|---|---|
| ConductionNL/dossiq | - | - | below the first step; broke at 4 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 1.6 req/s, worst p95 21799 ms, 0% errors, 14 iterations dropped) |
| maykinmedia/open-klant | 60 | - | 60 req/s; broke at 80 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 71.2 req/s, worst p95 1937 ms, 0% errors, 66 iterations dropped) |
| open-zaak/open-zaak | 24 | - | 24 req/s; broke at 32 req/s: p95 of an operation at 1000 ms or more (reached 30.8 req/s, worst p95 1147 ms, 0% errors, 10 iterations dropped) |

#### Limits the runs ran into

- ConductionNL/dossiq: benchmark-conductionnl-dossiq-nextcloud was killed for memory (OOMKilled); benchmark-conductionnl-dossiq-nextcloud: 84 process(es) killed for memory (cgroup oom_kill); benchmark-conductionnl-dossiq-nextcloud: Apache MaxRequestWorkers reached, 1 log line(s), first: [Sat Dec 12 11:50:55.551707 2026] [mpm_prefork:error] [pid 1:tid 1] AH00161: server reached MaxRequestWorkers setting, consider raising the MaxRequestWorkers setting; 1 5xx response(s) at 10 VUs; 2 5xx response(s) at 50 VUs; 42 request(s) without a response (timeout or refused) at 50 VUs; 10 5xx response(s) at 100 VUs; 188 request(s) without a response (timeout or refused) at 100 VUs
- maykinmedia/open-klant: benchmark-maykinmedia-open-klant-celery was killed for memory (OOMKilled)
- open-zaak/open-zaak: no OOM kill, restart, logged limit, 5xx or lost request
