# Benchmark run 48748281382

Not reviewed. These results are not on the data branch.

Measuring jobs ran on ubuntu-24.04-arm, required CPU Neoverse-N2; the CPU each job got is in the tables.

## Nextcloud 34.0.6 + OpenRegister baseline

Runner: Neoverse-N2, 4 CPUs

Setup: nextcloud:34.0.6-apache with postgres:16.16-alpine, APCu local cache, Redis (redis:7.4.9-alpine) distributed cache and file locking (memcache.local \OC\Memcache\APCu, memcache.distributed \OC\Memcache\Redis, memcache.locking \OC\Memcache\Redis), OpenRegister enabled with occ, rate limiter off

| endpoint | VUs | p95 ms | error rate | req/s | probe |
|---|---|---|---|---|---|
| /status.php | 1 | 13 | 0 | 30.4 | probe /status.php: 200, 170 bytes |
| /status.php | 10 | 103 | 0 | 58.2 | probe /status.php: 200, 170 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 1 | 101 | 0 | 3.8 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 10 | 422 | 0 | 10.5 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/user?format=json | 1 | 69 | 0 | 5.6 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /ocs/v2.php/cloud/user?format=json | 10 | 282 | 0 | 16.0 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /index.php/apps/openregister/api/registers | 1 | 66 | 0 | 5.8 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |
| /index.php/apps/openregister/api/registers | 10 | 295 | 0 | 15.1 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |

## Components

| component | scenario | p95 (ms) | error rate | Performance | rating | runner CPU | not measured |
|---|---|---|---|---|---|---|---|
| https://github.com/ConductionNL/openregister | openregister-objects | list@1 105, search@1 76, read@1 94, create@1 134, list@10 392, search@10 304, read@10 374, create@10 459 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0, create@10 0 | 4 | 4.7 -> 4.5 | Neoverse-N2 |  |

## Same machine: components against the references

### ConductionNL/openregister against the references on the same machine

CPU: Neoverse-N2

| operation | VUs | ConductionNL/openregister p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 105 | 2.6 | 166 | 7.6 | 1.58 | - | - | - |
| list | 10 | 392 | 8.1 | 494 | 16.8 | 1.26 | - | - | - |
| search | 1 | 76 | 2.6 | 9 | 7.6 | 0.12 | - | - | - |
| search | 10 | 304 | 8.1 | 161 | 16.8 | 0.53 | - | - | - |
| read | 1 | 95 | 2.6 | 14 | 7.6 | 0.15 | - | - | - |
| read | 10 | 374 | 8.1 | 230 | 16.8 | 0.61 | - | - | - |
| create | 1 | 134 | 2.6 | 19 | 7.6 | 0.14 | - | - | - |
| create | 10 | 459 | 8.1 | 373 | 16.8 | 0.81 | - | - | - |

Ratio: the reference's p95 over the component's; above 1 the component is faster.
- open-zaak/open-zaak: not measured: the deployment in docker-compose.yml could not be built or pulled: docker compose build failed (exit 1): ------  > [web_local internal] load metadata for docker.io/library/python:3.12-slim-trixie: ------ ------  > [web_local internal] load metadata for docker.io/library/node:26-trixie-slim: ------
