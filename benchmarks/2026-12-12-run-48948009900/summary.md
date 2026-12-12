# Benchmark run 48948009900

Not reviewed. These results are not on the data branch.

Measuring jobs ran on ubuntu-24.04-arm, required CPU Neoverse-N2; the CPU each job got is in the tables.

## Nextcloud 34.0.6 + OpenRegister baseline

Runner: Neoverse-N2, 4 CPUs

Setup: nextcloud:34.0.6-apache with postgres:16.16-alpine, APCu local cache, Redis (redis:7.4.9-alpine) distributed cache and file locking (memcache.local \OC\Memcache\APCu, memcache.distributed \OC\Memcache\Redis, memcache.locking \OC\Memcache\Redis), firstrunwizard disabled, PgBouncer (edoburu/pgbouncer:v1.26.1-p0) in front of Postgres, transaction pooling, max_prepared_statements 200, default_pool_size 20, OPcache 256 MB, max_accelerated_files 50000, interned strings 64 MB, OpenRegister enabled with occ, rate limiter off

OpenRegister: main 2fa5dca7fd8c56870d04a6ef46c5196844523072

| endpoint | VUs | p95 ms | error rate | req/s | probe |
|---|---|---|---|---|---|
| /status.php | 1 | 11 | 0 | 34.7 | probe /status.php: 200, 170 bytes |
| /status.php | 10 | 99 | 0 | 63.4 | probe /status.php: 200, 170 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 1 | 83 | 0 | 4.7 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 10 | 387 | 0 | 11.1 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/user?format=json | 1 | 52 | 0 | 7.4 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /ocs/v2.php/cloud/user?format=json | 10 | 270 | 0 | 17.0 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /index.php/apps/openregister/api/registers | 1 | 52 | 0 | 7.4 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |
| /index.php/apps/openregister/api/registers | 10 | 279 | 0 | 16.1 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |

## Components

| component | ref | commit | scenario | p95 (ms) | error rate | Performance | rating | runner CPU | not measured |
|---|---|---|---|---|---|---|---|---|---|
| https://github.com/ConductionNL/openregister | main | 2fa5dca7fd8c | openregister-objects | list@1 62, search@1 51, read@1 63, create@1 84, list@10 294, search@10 244, read@10 298, create@10 389 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0.002, create@10 0 | 4.1 | 4.7 -> 4.5 | Neoverse-N2 |  |
| https://github.com/ConductionNL/dossiq | development | 90c106b38274 | openregister-app-objects | list@1 126, search@1 97, read@1 122, create@1 420, list@10 595, search@10 490, read@10 619, create@10 2167 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0, create@10 0 | None | 4.6 -> 4.5 | Neoverse-V3 |  |

### Login and sessions

| component | login | PHP sessions in Redis before / after the load |
|---|---|---|
| https://github.com/ConductionNL/openregister | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | 1005 / 2079 |
| https://github.com/ConductionNL/dossiq | Nextcloud app password of admin, created once per run (HTTP Basic, OCS-APIRequest) | - |

## Same machine: components against the references

### ConductionNL/openregister against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/openregister main 2fa5dca7fd8c, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

| operation | VUs | ConductionNL/openregister p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 62 | 4 | 186 | 6.8 | 2.99 | 268 | 4 | 4.29 |
| list | 10 | 294 | 9.9 | 562 | 14.6 | 1.91 | 992 | 7.8 | 3.37 |
| search | 1 | 51 | 4 | 10 | 6.8 | 0.2 | 35 | 4 | 0.69 |
| search | 10 | 244 | 9.9 | 180 | 14.6 | 0.74 | 635 | 7.8 | 2.6 |
| read | 1 | 63 | 4 | 17 | 6.8 | 0.26 | 48 | 4 | 0.76 |
| read | 10 | 298 | 9.9 | 286 | 14.6 | 0.96 | 756 | 7.8 | 2.53 |
| create | 1 | 84 | 4 | 23 | 6.8 | 0.27 | 52 | 4 | 0.62 |
| create | 10 | 389 | 9.9 | 410 | 14.6 | 1.05 | 771 | 7.8 | 1.98 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

### ConductionNL/dossiq against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/dossiq development 90c106b38274

| operation | VUs | ConductionNL/dossiq p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 126 | 1.4 | - | - | - | - | - | - |
| list | 10 | 595 | 3.4 | - | - | - | - | - | - |
| search | 1 | 97 | 1.4 | - | - | - | - | - | - |
| search | 10 | 490 | 3.4 | - | - | - | - | - | - |
| read | 1 | 122 | 1.4 | - | - | - | - | - | - |
| read | 10 | 619 | 3.4 | - | - | - | - | - | - |
| create | 1 | 420 | 1.4 | - | - | - | - | - | - |
| create | 10 | 2167 | 3.4 | - | - | - | - | - | - |

Ratio: the reference's p95 over the component's; above 1 the component is faster.
- maykinmedia/open-klant: no result (the job failed or timed out).
- open-zaak/open-zaak: no result (the job failed or timed out).
