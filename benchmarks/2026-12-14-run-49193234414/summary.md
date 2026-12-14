# Benchmark run 49193234414

Not reviewed. These results are not on the data branch.

Measuring jobs ran on ubuntu-24.04-arm, required CPU Neoverse-N2; the CPU each job got is in the tables.

Nextcloud config: default

A component this run did not measure has no figures here; the result an earlier run left is named in the last column only.

## Nextcloud 34.0.6 + OpenRegister baseline

Runner: Neoverse-N2, 4 CPUs

Setup: nextcloud:34.0.6-apache with postgres:16.16-alpine, APCu local cache, Redis (redis:7.4.9-alpine) distributed cache and file locking (memcache.local \OC\Memcache\APCu, memcache.distributed \OC\Memcache\Redis, memcache.locking \OC\Memcache\Redis), firstrunwizard disabled, PgBouncer (edoburu/pgbouncer:v1.26.1-p0) in front of Postgres, transaction pooling, max_prepared_statements 200, default_pool_size 20, OPcache 256 MB, max_accelerated_files 50000, interned strings 64 MB, OpenRegister enabled with occ, rate limiter off, Nextcloud config: default

OpenRegister: 1a2c431cdf2847d453befe971b2a082fb256a358 1a2c431cdf2847d453befe971b2a082fb256a358

| endpoint | VUs | p95 ms | error rate | req/s | probe |
|---|---|---|---|---|---|
| /status.php | 1 | 11 | 0 | 97.4 | probe /status.php: 200, 170 bytes |
| /status.php | 10 | 93 | 0 | 188.8 | probe /status.php: 200, 170 bytes |
| /status.php | 50 | 408 | 0 | 187.2 | probe /status.php: 200, 170 bytes |
| /status.php | 100 | 864 | 0 | 176.6 | probe /status.php: 200, 170 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 1 | 67 | 0 | 15.5 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 10 | 368 | 0 | 32.9 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 50 | 2759 | 0 | 28.6 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 100 | 5513 | 0 | 30.6 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/user?format=json | 1 | 55 | 0 | 19.3 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /ocs/v2.php/cloud/user?format=json | 10 | 261 | 0 | 47.5 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /ocs/v2.php/cloud/user?format=json | 50 | 1616 | 0 | 45.6 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /ocs/v2.php/cloud/user?format=json | 100 | 3793 | 0 | 44.7 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /index.php/apps/openregister/api/registers | 1 | 51 | 0 | 20.5 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |
| /index.php/apps/openregister/api/registers | 10 | 285 | 0 | 42.2 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |
| /index.php/apps/openregister/api/registers | 50 | 1938 | 0 | 41.1 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |
| /index.php/apps/openregister/api/registers | 100 | 3782 | 0 | 38.6 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |

## Components

| component | ref | commit | scenario | p95 (ms) | error rate | Performance | rating | runner CPU | not measured | last earlier result (not this run) |
|---|---|---|---|---|---|---|---|---|---|---|
| https://github.com/ConductionNL/thematiq | main (has no 1a2c431cdf2847d453befe971b2a082fb256a358) | acfa25638443 | generic-openapi-get | list@1 34, list@10 201, list@50 1418, list@100 3294 | list@1 0, list@10 0, list@50 0, list@100 0.035 | 4.8 | 5 -> 4.8 | Neoverse-N2 |  | - |

### What was measured and why

| component | ref | why | setup | Nextcloud config |
|---|---|---|---|---|
| https://github.com/ConductionNL/thematiq | main acfa25638443 | requested 1a2c431cdf2847d453befe971b2a082fb256a358, which this repository does not have (no branch, tag or commit of that name); measured instead the commit of its latest scan (main) | default | default |

### Login and sessions

| component | login | PHP sessions in Redis before / after the load |
|---|---|---|
| https://github.com/ConductionNL/thematiq | Nextcloud app password of admin, created once per run (HTTP Basic, OCS-APIRequest) | 4 / 13733 |

## Same machine: components against the references

### ConductionNL/thematiq against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/thematiq main acfa25638443, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

| operation | VUs | ConductionNL/thematiq p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 35 | 30 | 155 | 7.9 | 4.5 | 214 | 4.8 | 6.2 |
| list | 10 | 201 | 62.2 | 457 | 18.4 | 2.28 | 720 | 9.7 | 3.58 |
| list | 50 | 1418 | 59.9 | 1470 | 18.4 | 1.04 | 2524 | 9.8 | 1.78 |
| list | 100 | 3294 | 47.5 | 3496 | 18.2 | 1.06 | 5294 | 10 | 1.61 |
| search | 1 | - | - | 8 | 7.9 | - | 30 | 4.8 | - |
| search | 10 | - | - | 123 | 18.4 | - | 497 | 9.7 | - |
| search | 50 | - | - | 988 | 18.4 | - | 2022 | 9.8 | - |
| search | 100 | - | - | 2968 | 18.2 | - | 4749 | 10 | - |
| read | 1 | - | - | 14 | 7.9 | - | 40 | 4.8 | - |
| read | 10 | - | - | 218 | 18.4 | - | 553 | 9.7 | - |
| read | 50 | - | - | 853 | 18.4 | - | 1514 | 9.8 | - |
| read | 100 | - | - | 1408 | 18.2 | - | 2107 | 10 | - |
| create | 1 | - | - | 18 | 7.9 | - | 42 | 4.8 | - |
| create | 10 | - | - | 317 | 18.4 | - | 646 | 9.7 | - |
| create | 50 | - | - | 1031 | 18.4 | - | 1923 | 9.8 | - |
| create | 100 | - | - | 2454 | 18.2 | - | 2411 | 10 | - |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

#### Per level, every operation together

| VUs | ConductionNL/thematiq req/s | p50 / p95 / p99 ms | errors | 5xx | req/s 1st / 2nd half | maykinmedia/open-klant req/s | ratio | p95 ms | errors | req/s 1st / 2nd half | open-zaak/open-zaak req/s | ratio | p95 ms | errors | req/s 1st / 2nd half |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 30 | 33 / 35 / 36 | 0% | 0 | 30 / 29.97 | 31.5 | 0.95 | 108 | 0% | 31.4 / 31.67 | 19.1 | 1.57 | 86 | 0% | 19 / 19.27 |
| 10 | 62.2 | 164 / 201 / 214 | 0% | 0 | 65.7 / 58.73 | 73.6 | 0.85 | 367 | 0% | 74.4 / 72.8 | 38.6 | 1.61 | 630 | 0% | 38.37 / 38.83 |
| 50 | 59.9 | 784 / 1418 / 1680 | 0% | 0 | 63.17 / 56.63 | 73.5 | 0.82 | 1207 | 0% | 72.53 / 74.4 | 39.3 | 1.52 | 2282 | 0% | 37.67 / 41 |
| 100 | 47.5 | 1598 / 3294 / 30001 | 3.51% | 0 | 62.23 / 32.83 drops 47% | 72.7 | 0.65 | 3088 | 0% | 70.83 / 74.63 | 40 | 1.19 | 4900 | 0% | 40.03 / 39.97 |

Ratio: the component's req/s over the reference's; above 1 the component serves more. A level drops when its second half has 15% or fewer req/s than its first. "k6 suspect": k6 itself may have limited the load.

#### Capacity

The highest stepped request rate with p95 of every operation under 1000 ms, under 1% errors, at least 95% of the target rate reached.

| run | capacity req/s | component over this | how it ended |
|---|---|---|---|
| ConductionNL/thematiq | - | - | below the first step; broke at 4 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 3.6 req/s, worst p95 7007 ms, 0% errors, 13 iterations dropped) |
| maykinmedia/open-klant | 60 | - | 60 req/s; broke at 80 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 75.9 req/s, worst p95 1193 ms, 0% errors, 32 iterations dropped) |
| open-zaak/open-zaak | 32 | - | 32 req/s; broke at 40 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 35.9 req/s, worst p95 1904 ms, 0% errors, 32 iterations dropped) |

#### Grade

| run | grade | response time | p95 at 1 user, stars per operation | load | Apdex at 10 users (T 200 ms) | stress, not graded: Apdex at 50 and 100 users |
|---|---|---|---|---|---|---|
| ConductionNL/thematiq | 5 | 5 | list 35 ms 5 | 5 | 0.97 Excellent | 50: 0.27 Unacceptable, 100: 0.05 Unacceptable |
| maykinmedia/open-klant | 4 | 4 | list 155 ms 3, search 8 ms 5, read 14 ms 5, create 18 ms 5 | 4 | 0.87 Good | 50: 0.36 Unacceptable, 100: 0.14 Unacceptable |
| open-zaak/open-zaak | 3 | 3 | list 214 ms 2, search 30 ms 5, read 40 ms 5, create 42 ms 5 | 3 | 0.73 Fair | 50: 0.04 Unacceptable, 100: 0.00 Unacceptable |

Not published. Response time: stars per operation from its p95 at 1 user (5 at 50 ms or less, 4 at 100, 3 at 200, 2 at 500, 1 at 1000, 0 above). Load: the stars of the Apdex of every request at 10 users with T = 200 ms, failed requests counted frustrated, in the specification's bands (Excellent 5, Good 4, Fair 3, Poor 2, Unacceptable 1); * marks fewer than 100 requests. The virtual users send requests back to back, so 50 and 100 users measure saturation; their Apdex is shown, not graded. Operations, and response time with load, are combined by the mean, capped at the weakest part + 1.

#### Limits the runs ran into

- ConductionNL/thematiq: benchmark-conductionnl-thematiq-nextcloud was killed for memory (OOMKilled); benchmark-conductionnl-thematiq-nextcloud: 10 process(es) killed for memory (cgroup oom_kill); 100 request(s) without a response (timeout or refused) at 100 VUs
- maykinmedia/open-klant: benchmark-maykinmedia-open-klant-celery was killed for memory (OOMKilled)
- open-zaak/open-zaak: no OOM kill, restart, logged limit, 5xx or lost request
