# Benchmark run 49118020588

Not reviewed. These results are not on the data branch.

Measuring jobs ran on ubuntu-24.04-arm, required CPU Neoverse-N2; the CPU each job got is in the tables.

Nextcloud config: default

A component this run did not measure has no figures here; the result an earlier run left is named in the last column only.

## Nextcloud 34.0.6 + OpenRegister baseline

Runner: Neoverse-N2, 4 CPUs

Setup: nextcloud:34.0.6-apache with postgres:16.16-alpine, APCu local cache, Redis (redis:7.4.9-alpine) distributed cache and file locking (memcache.local \OC\Memcache\APCu, memcache.distributed \OC\Memcache\Redis, memcache.locking \OC\Memcache\Redis), firstrunwizard disabled, PgBouncer (edoburu/pgbouncer:v1.26.1-p0) in front of Postgres, transaction pooling, max_prepared_statements 200, default_pool_size 20, OPcache 256 MB, max_accelerated_files 50000, interned strings 64 MB, OpenRegister enabled with occ, rate limiter off, Nextcloud config: default

OpenRegister: main 2fa5dca7fd8c56870d04a6ef46c5196844523072

| endpoint | VUs | p95 ms | error rate | req/s | probe |
|---|---|---|---|---|---|
| /status.php | 1 | 11 | 0 | 93.5 | probe /status.php: 200, 170 bytes |
| /status.php | 10 | 99 | 0 | 166.1 | probe /status.php: 200, 170 bytes |
| /status.php | 50 | 549 | 0 | 158.0 | probe /status.php: 200, 170 bytes |
| /status.php | 100 | 964 | 0 | 157.6 | probe /status.php: 200, 170 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 1 | 81 | 0 | 12.7 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 10 | 379 | 0 | 30.7 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 50 | 2773 | 0 | 29.2 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 100 | 5893 | 0 | 29.0 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/user?format=json | 1 | 52 | 0 | 19.7 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /ocs/v2.php/cloud/user?format=json | 10 | 273 | 0 | 44.7 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /ocs/v2.php/cloud/user?format=json | 50 | 1814 | 0 | 42.8 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /ocs/v2.php/cloud/user?format=json | 100 | 4120 | 0 | 41.4 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /index.php/apps/openregister/api/registers | 1 | 53 | 0 | 19.1 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |
| /index.php/apps/openregister/api/registers | 10 | 287 | 0 | 41.6 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |
| /index.php/apps/openregister/api/registers | 50 | 2073 | 0 | 40.7 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |
| /index.php/apps/openregister/api/registers | 100 | 3887 | 0 | 40.8 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |

## Components

| component | ref | commit | scenario | p95 (ms) | error rate | Performance | rating | runner CPU | not measured | last earlier result (not this run) |
|---|---|---|---|---|---|---|---|---|---|---|
| https://github.com/ConductionNL/thematiq | 86f46594dea9986f2135e7287d9747c19431930c | 86f46594dea9 | generic-openapi-get | - | - | None | 5 -> 4.8 | Neoverse-N2 | no endpoint of the generic read answered 2xx with JSON holding data (/index.php/apps/thematiq/api/v1/assistant-mark: HTTP 404, /index.php/apps/thematiq/api/v1/bell-count: HTTP 404, /index.php/apps/thematiq/api/v1/dark-logo: HTTP 404); nothing is seeded for a generic read, so the run would time errors or empty answers. | - |

### What was measured and why

| component | ref | why | setup | Nextcloud config |
|---|---|---|---|---|
| https://github.com/ConductionNL/thematiq | 86f46594dea9986f2135e7287d9747c19431930c 86f46594dea9 | requested with --ref 86f46594dea9986f2135e7287d9747c19431930c | default | default |

### Login and sessions

| component | login | PHP sessions in Redis before / after the load |
|---|---|---|
| https://github.com/ConductionNL/thematiq | Nextcloud app password of admin, created once per run (HTTP Basic, OCS-APIRequest) | - |
