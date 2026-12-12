# Benchmark run 48991246037

Not reviewed. These results are not on the data branch.

Measuring jobs ran on ubuntu-24.04-arm, required CPU Neoverse-N2; the CPU each job got is in the tables.

Nextcloud config: default

A component this run did not measure has no figures here; the result an earlier run left is named in the last column only.

**Measured with the documented lean entry (not graded; official grade uses the default setup).** OpenRegister-based components and the baseline ran through OpenRegister's lean entry; the references ran as always.

## Nextcloud 34.0.6 + OpenRegister baseline

Runner: Neoverse-N2, 4 CPUs

Setup: nextcloud:34.0.6-apache with postgres:16.16-alpine, APCu local cache, Redis (redis:7.4.9-alpine) distributed cache and file locking (memcache.local \OC\Memcache\APCu, memcache.distributed \OC\Memcache\Redis, memcache.locking \OC\Memcache\Redis), firstrunwizard disabled, PgBouncer (edoburu/pgbouncer:v1.26.1-p0) in front of Postgres, transaction pooling, max_prepared_statements 200, default_pool_size 20, OPcache 256 MB, max_accelerated_files 50000, interned strings 64 MB, OpenRegister enabled with occ, rate limiter off, Nextcloud config: default

OpenRegister: main 2fa5dca7fd8c56870d04a6ef46c5196844523072

| endpoint | VUs | p95 ms | error rate | req/s | probe |
|---|---|---|---|---|---|
| /status.php | 1 | - | None | None | None |
| /status.php | 10 | - | None | None | None |
| /status.php | 50 | - | None | None | None |
| /status.php | 100 | - | None | None | None |
| /ocs/v2.php/cloud/capabilities?format=json | 1 | - | None | None | None |
| /ocs/v2.php/cloud/capabilities?format=json | 10 | - | None | None | None |
| /ocs/v2.php/cloud/capabilities?format=json | 50 | - | None | None | None |
| /ocs/v2.php/cloud/capabilities?format=json | 100 | - | None | None | None |
| /ocs/v2.php/cloud/user?format=json | 1 | - | None | None | None |
| /ocs/v2.php/cloud/user?format=json | 10 | - | None | None | None |
| /ocs/v2.php/cloud/user?format=json | 50 | - | None | None | None |
| /ocs/v2.php/cloud/user?format=json | 100 | - | None | None | None |
| /index.php/apps/openregister/api/registers | 1 | - | None | None | None |
| /index.php/apps/openregister/api/registers | 10 | - | None | None | None |
| /index.php/apps/openregister/api/registers | 50 | - | None | None | None |
| /index.php/apps/openregister/api/registers | 100 | - | None | None | None |

## Components

| component | ref | commit | scenario | p95 (ms) | error rate | Performance | rating | runner CPU | not measured | last earlier result (not this run) |
|---|---|---|---|---|---|---|---|---|---|---|
| https://github.com/ConductionNL/openregister | main | 2fa5dca7fd8c | openregister-objects | - | - | None | 4.7 -> 4.5 | Neoverse-N2 | the lean entry cannot be set up: this OpenRegister commit has no lean.php (/var/www/html/custom_apps/openregister/lean.php). | - |
| https://github.com/ConductionNL/dossiq | - | - | openregister-app-objects | - | - | - | 4.6 (unchanged) | Neoverse-V3 | not measured in this run (CPU guard: the job got a Neoverse-V3 runner, not Neoverse-N2) | run unknown, 2026-12-12, development 90c106b38274 |

### What was measured and why

| component | ref | why | setup | Nextcloud config |
|---|---|---|---|---|
| https://github.com/ConductionNL/openregister | main 2fa5dca7fd8c | the commit of its latest scan (main) | default | default |

### Login and sessions

| component | login | PHP sessions in Redis before / after the load |
|---|---|---|
| https://github.com/ConductionNL/openregister | - | - |
| https://github.com/ConductionNL/dossiq | - | - |
