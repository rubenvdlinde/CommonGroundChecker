# Benchmark run 49112007624

Not reviewed. These results are not on the data branch.

Measuring jobs ran on ubuntu-24.04-arm, required CPU Neoverse-N2; the CPU each job got is in the tables.

Nextcloud config: default

A component this run did not measure has no figures here; the result an earlier run left is named in the last column only.

**Measured with the documented lean entry (not graded; official grade uses the default setup).** OpenRegister-based components and the baseline ran through OpenRegister's lean entry; the references ran as always.

## Nextcloud 34.0.6 + OpenRegister baseline

Runner: Neoverse-N2, 4 CPUs

Setup: nextcloud:34.0.6-apache with postgres:16.16-alpine, APCu local cache, Redis (redis:7.4.9-alpine) distributed cache and file locking (memcache.local \OC\Memcache\APCu, memcache.distributed \OC\Memcache\Redis, memcache.locking \OC\Memcache\Redis), firstrunwizard disabled, PgBouncer (edoburu/pgbouncer:v1.26.1-p0) in front of Postgres, transaction pooling, max_prepared_statements 200, default_pool_size 20, OPcache 256 MB, max_accelerated_files 50000, interned strings 64 MB, OpenRegister enabled with occ, rate limiter off, Nextcloud config: default

OpenRegister: 0fb1583688fdf7769fb202de7ab9adde800f644c 0fb1583688fdf7769fb202de7ab9adde800f644c

| endpoint | VUs | p95 ms | error rate | req/s | probe |
|---|---|---|---|---|---|
| /status.php | 1 | 10 | 0 | 98.9 | probe /status.php: 200, 170 bytes |
| /status.php | 10 | 91 | 0 | 190.3 | probe /status.php: 200, 170 bytes |
| /status.php | 50 | 390 | 0 | 195.6 | probe /status.php: 200, 170 bytes |
| /status.php | 100 | 821 | 0 | 195.5 | probe /status.php: 200, 170 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 1 | 66 | 0 | 15.5 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 10 | 315 | 0 | 36.1 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 50 | 2075 | 0 | 34.8 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 100 | 5107 | 0 | 34.7 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/user?format=json | 1 | 52 | 0 | 20.3 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /ocs/v2.php/cloud/user?format=json | 10 | 285 | 0 | 42.0 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /ocs/v2.php/cloud/user?format=json | 50 | 2014 | 0 | 39.6 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /ocs/v2.php/cloud/user?format=json | 100 | 4402 | 0 | 41.7 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /index.php/apps/openregister/api/registers | 1 | 57 | 0 | 20.4 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |
| /index.php/apps/openregister/api/registers | 10 | 268 | 0 | 46.0 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |
| /index.php/apps/openregister/api/registers | 50 | 1835 | 0 | 44.2 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |
| /index.php/apps/openregister/api/registers | 100 | 3862 | 0 | 43.3 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |

## Components

| component | ref | commit | scenario | p95 (ms) | error rate | Performance | rating | runner CPU | not measured | last earlier result (not this run) |
|---|---|---|---|---|---|---|---|---|---|---|
| https://github.com/ConductionNL/openregister | 0fb1583688fdf7769fb202de7ab9adde800f644c | 0fb1583688fd | openregister-objects (documented lean entry, not graded) | list@1 27, search@1 26, read@1 28, create@1 53, list@10 149, search@10 148, read@10 158, create@10 276, list@50 944, search@50 874, read@50 906, create@50 1705, list@100 2179, search@100 1864, read@100 1911, create@100 3700 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0, create@10 0, list@50 0, search@50 0, read@50 0, create@50 0, list@100 0, search@100 0, read@100 0, create@100 0 | None | 4.7 -> 4.5 | Neoverse-N2 |  | - |

### What was measured and why

| component | ref | why | setup | Nextcloud config |
|---|---|---|---|---|
| https://github.com/ConductionNL/openregister | 0fb1583688fdf7769fb202de7ab9adde800f644c 0fb1583688fd | requested with --ref 0fb1583688fdf7769fb202de7ab9adde800f644c | documented lean entry (not graded; official grade uses the default setup) | default |

### Login and sessions

| component | login | PHP sessions in Redis before / after the load |
|---|---|---|
| https://github.com/ConductionNL/openregister | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | 1006 / 1006 |

## Same machine: components against the references

### ConductionNL/openregister against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/openregister 0fb1583688fdf7769fb202de7ab9adde800f644c 0fb1583688fd, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

**Measured with the documented lean entry (not graded; official grade uses the default setup).**

Rule in the root .htaccess: `RewriteEngine On / RewriteRule ^/?(?:index\.php/)?apps/openregister/api/v2/objects/ /custom_apps/openregister/lean.php [QSA,END,E=HTTP_AUTHORIZATION:%{HTTP:Authorization}]`. Switches: `occ config:app:set openregister lean_api_enabled --value=1`, `occ config:app:set openregister lean_api_create --value=1`, `occ config:system:set openregister.lean_boot --value=true --type=boolean`.
Preflight: lean.php present, trusted domain nextcloud listed, data directory writable true, full-stack request: GET /index.php/apps/openregister/api/registers with the consumer JWT after the apps were enabled (the consumer probe). Probe: v2 answers as v1, X-OpenRegister-Entry lean-minimal.

| operation | lean-minimal | lean | full | no header | why not lean-minimal (X-OpenRegister-Lean-Reason) |
|---|---|---|---|---|---|
| list | 4141 | 0 | 0 | 0 | no reason header 4141 |
| search | 4131 | 0 | 0 | 0 | no reason header 4131 |
| read | 4131 | 0 | 0 | 0 | no reason header 4131 |
| create | 4131 | 0 | 0 | 0 | no reason header 4131 |

- list: 4141 lean-minimal, 0 lean (reason: no reason header 4141)
- search: 4131 lean-minimal, 0 lean (reason: no reason header 4131)
- read: 4131 lean-minimal, 0 lean (reason: no reason header 4131)
- create: 4131 lean-minimal, 0 lean (reason: no reason header 4131)

Answers with a lean header: 100%; not as the guide says: create: 4131 lean-minimal, 0 lean, 0 without the header (expected lean; reason: no reason header 4131).

| operation | VUs | ConductionNL/openregister p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 27 | 7.9 | 159 | 7.7 | 5.88 | 258 | 4.4 | 9.52 |
| list | 10 | 149 | 18.2 | 483 | 17.4 | 3.24 | 878 | 8.7 | 5.89 |
| list | 50 | 944 | 17.5 | 1613 | 17.4 | 1.71 | 2781 | 8.9 | 2.95 |
| list | 100 | 2179 | 17.6 | 3507 | 17.8 | 1.61 | 6104 | 9.9 | 2.8 |
| search | 1 | 26 | 7.9 | 8 | 7.7 | 0.32 | 32 | 4.4 | 1.22 |
| search | 10 | 148 | 18.2 | 147 | 17.4 | 1 | 601 | 8.7 | 4.07 |
| search | 50 | 874 | 17.5 | 1113 | 17.4 | 1.27 | 2245 | 8.9 | 2.57 |
| search | 100 | 1864 | 17.6 | 2954 | 17.8 | 1.58 | 5221 | 9.9 | 2.8 |
| read | 1 | 28 | 7.9 | 14 | 7.7 | 0.51 | 43 | 4.4 | 1.52 |
| read | 10 | 158 | 18.2 | 233 | 17.4 | 1.47 | 616 | 8.7 | 3.89 |
| read | 50 | 906 | 17.5 | 880 | 17.4 | 0.97 | 1680 | 8.9 | 1.85 |
| read | 100 | 1911 | 17.6 | 1504 | 17.8 | 0.79 | 2093 | 9.9 | 1.1 |
| create | 1 | 53 | 7.9 | 19 | 7.7 | 0.36 | 45 | 4.4 | 0.86 |
| create | 10 | 276 | 18.2 | 357 | 17.4 | 1.29 | 752 | 8.7 | 2.73 |
| create | 50 | 1705 | 17.5 | 1090 | 17.4 | 0.64 | 2204 | 8.9 | 1.29 |
| create | 100 | 3700 | 17.6 | 2413 | 17.8 | 0.65 | 2826 | 9.9 | 0.76 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

#### Per level, every operation together

| VUs | ConductionNL/openregister req/s | p50 / p95 / p99 ms | errors | 5xx | req/s 1st / 2nd half | maykinmedia/open-klant req/s | ratio | p95 ms | errors | req/s 1st / 2nd half | open-zaak/open-zaak req/s | ratio | p95 ms | errors | req/s 1st / 2nd half |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 31.5 | 26 / 51 / 53 | 0% | 0 | 31.07 / 31.87 | 30.8 | 1.02 | 108 | 0% | 30.97 / 30.63 | 17.4 | 1.81 | 91 | 0% | 17.37 / 17.43 |
| 10 | 72.9 | 110 / 260 / 277 | 0% | 0 | 72.4 / 73.33 | 69.5 | 1.05 | 390 | 0% | 70.5 / 68.57 | 34.6 | 2.11 | 764 | 0% | 35.53 / 33.67 |
| 50 | 69.8 | 616 / 1476 / 1882 | 0% | 0 | 69.37 / 70.23 | 69.7 | 1 | 1275 | 0% | 69.2 / 70.27 | 35.5 | 1.96 | 2485 | 0% | 34.73 / 36.33 |
| 100 | 70.4 | 1282 / 3088 / 4215 | 0% | 0 | 68.87 / 71.93 | 71.2 | 0.99 | 3116 | 0% | 69.83 / 72.57 | 39.5 | 1.78 | 5494 | 0% | 35.8 / 43.27 |

Ratio: the component's req/s over the reference's; above 1 the component serves more. A level drops when its second half has 15% or fewer req/s than its first. "k6 suspect": k6 itself may have limited the load.

#### Capacity

The highest stepped request rate with p95 of every operation under 1000 ms, under 1% errors, at least 95% of the target rate reached.

| run | capacity req/s | component over this | how it ended |
|---|---|---|---|
| ConductionNL/openregister | 60 | - | 60 req/s; broke at 80 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 69.9 req/s, worst p95 3497 ms, 0% errors, 77 iterations dropped) |
| maykinmedia/open-klant | 60 | 1 | 60 req/s; broke at 80 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 70.9 req/s, worst p95 1897 ms, 0% errors, 69 iterations dropped) |
| open-zaak/open-zaak | 32 | 1.88 | 32 req/s; broke at 40 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 36.8 req/s, worst p95 1577 ms, 0% errors, 25 iterations dropped) |

#### Grade

| run | grade | response time | p95 at 1 user, stars per operation | load | Apdex at 10 users (T 200 ms) | stress, not graded: Apdex at 50 and 100 users |
|---|---|---|---|---|---|---|
| ConductionNL/openregister (documented lean entry, not graded) | would be: 4.4 | would be: 4.8 | list 27 ms 5, search 26 ms 5, read 28 ms 5, create 53 ms 4 | would be: 4 | 0.89 Good | 50: 0.37 Unacceptable, 100: 0.09 Unacceptable |
| maykinmedia/open-klant | 4 | 4 | list 159 ms 3, search 8 ms 5, read 14 ms 5, create 19 ms 5 | 4 | 0.86 Good | 50: 0.33 Unacceptable, 100: 0.12 Unacceptable |
| open-zaak/open-zaak | 2.5 | 3 | list 258 ms 2, search 32 ms 5, read 43 ms 5, create 45 ms 5 | 2 | 0.68 Poor | 50: 0.02 Unacceptable, 100: 0.00 Unacceptable |

Not published. Response time: stars per operation from its p95 at 1 user (5 at 50 ms or less, 4 at 100, 3 at 200, 2 at 500, 1 at 1000, 0 above). Load: the stars of the Apdex of every request at 10 users with T = 200 ms, failed requests counted frustrated, in the specification's bands (Excellent 5, Good 4, Fair 3, Poor 2, Unacceptable 1); * marks fewer than 100 requests. The virtual users send requests back to back, so 50 and 100 users measure saturation; their Apdex is shown, not graded. Operations, and response time with load, are combined by the mean, capped at the weakest part + 1.

#### Limits the runs ran into

- ConductionNL/openregister: no OOM kill, restart, logged limit, 5xx or lost request
- maykinmedia/open-klant: benchmark-maykinmedia-open-klant-celery was killed for memory (OOMKilled); benchmark-maykinmedia-open-klant-celery stopped during the load (exited, exit 137)
- open-zaak/open-zaak: no OOM kill, restart, logged limit, 5xx or lost request
