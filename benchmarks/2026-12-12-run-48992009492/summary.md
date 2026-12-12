# Benchmark run 48992009492

Not reviewed. These results are not on the data branch.

Measuring jobs ran on ubuntu-24.04-arm, required CPU Neoverse-N2; the CPU each job got is in the tables.

Nextcloud config: default

A component this run did not measure has no figures here; the result an earlier run left is named in the last column only.

**Measured with the documented lean entry (not graded; official grade uses the default setup).** OpenRegister-based components and the baseline ran through OpenRegister's lean entry; the references ran as always.

## Nextcloud 34.0.6 + OpenRegister baseline

Runner: Neoverse-N2, 4 CPUs

Setup: nextcloud:34.0.6-apache with postgres:16.16-alpine, APCu local cache, Redis (redis:7.4.9-alpine) distributed cache and file locking (memcache.local \OC\Memcache\APCu, memcache.distributed \OC\Memcache\Redis, memcache.locking \OC\Memcache\Redis), firstrunwizard disabled, PgBouncer (edoburu/pgbouncer:v1.26.1-p0) in front of Postgres, transaction pooling, max_prepared_statements 200, default_pool_size 20, OPcache 256 MB, max_accelerated_files 50000, interned strings 64 MB, OpenRegister enabled with occ, rate limiter off, Nextcloud config: default

OpenRegister: refs/heads/main 4643e7ed05a1efac54aafce73c29884337365736

| endpoint | VUs | p95 ms | error rate | req/s | probe |
|---|---|---|---|---|---|
| /status.php | 1 | 13 | 0 | 78.0 | probe /status.php: 200, 170 bytes |
| /status.php | 10 | 100 | 0 | 160.4 | probe /status.php: 200, 170 bytes |
| /status.php | 50 | 518 | 0 | 156.9 | probe /status.php: 200, 170 bytes |
| /status.php | 100 | 1001 | 0 | 154.3 | probe /status.php: 200, 170 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 1 | 73 | 0 | 14.7 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 10 | 359 | 0 | 33.9 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 50 | 2547 | 0 | 32.1 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 100 | 5607 | 0 | 30.6 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/user?format=json | 1 | 55 | 0 | 19.1 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /ocs/v2.php/cloud/user?format=json | 10 | 268 | 0 | 45.9 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /ocs/v2.php/cloud/user?format=json | 50 | 1791 | 0 | 43.7 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /ocs/v2.php/cloud/user?format=json | 100 | 4178 | 0 | 42.3 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /index.php/apps/openregister/api/registers | 1 | 53 | 0 | 19.2 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |
| /index.php/apps/openregister/api/registers | 10 | 282 | 0 | 42.7 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |
| /index.php/apps/openregister/api/registers | 50 | 2106 | 0 | 39.7 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |
| /index.php/apps/openregister/api/registers | 100 | 4154 | 0 | 40.9 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |

## Components

| component | ref | commit | scenario | p95 (ms) | error rate | Performance | rating | runner CPU | not measured | last earlier result (not this run) |
|---|---|---|---|---|---|---|---|---|---|---|
| https://github.com/ConductionNL/openregister | refs/heads/main | 4643e7ed05a1 | openregister-objects | - | - | None | 4.7 -> 4.5 | Neoverse-N2 | the lean entry answers differently from v1: 0 results on v2, 5 on v1. | - |
| https://github.com/ConductionNL/dossiq | refs/heads/main | 337991aa735e | openregister-app-objects | - | - | None | 4.6 -> 4.5 | Neoverse-N2 | the lean entry answers differently from v1: 0 results on v2, 5 on v1. | - |

### What was measured and why

| component | ref | why | setup | Nextcloud config |
|---|---|---|---|---|
| https://github.com/ConductionNL/openregister | refs/heads/main 4643e7ed05a1 | requested with --ref main | default | default |
| https://github.com/ConductionNL/dossiq | refs/heads/main 337991aa735e | requested with --ref main | default | default |

### Login and sessions

| component | login | PHP sessions in Redis before / after the load |
|---|---|---|
| https://github.com/ConductionNL/openregister | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | - |
| https://github.com/ConductionNL/dossiq | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | - |
