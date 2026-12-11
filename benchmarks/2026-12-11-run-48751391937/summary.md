# Benchmark run 48751391937

Not reviewed. These results are not on the data branch.

Measuring jobs ran on ubuntu-24.04-arm, required CPU Neoverse-N2; the CPU each job got is in the tables.

## Nextcloud 34.0.6 + OpenRegister baseline

Runner: Neoverse-N2, 4 CPUs

Setup: nextcloud:34.0.6-apache with postgres:16.16-alpine, APCu local cache, Redis (redis:7.4.9-alpine) distributed cache and file locking (memcache.local \OC\Memcache\APCu, memcache.distributed \OC\Memcache\Redis, memcache.locking \OC\Memcache\Redis), OpenRegister enabled with occ, rate limiter off

| endpoint | VUs | p95 ms | error rate | req/s | probe |
|---|---|---|---|---|---|
| /status.php | 1 | 11 | 0 | 34.6 | probe /status.php: 200, 170 bytes |
| /status.php | 10 | 98 | 0 | 63.4 | probe /status.php: 200, 170 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 1 | 94 | 0 | 4.1 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 10 | 370 | 0 | 12.1 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/user?format=json | 1 | 64 | 0 | 6.1 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /ocs/v2.php/cloud/user?format=json | 10 | 272 | 0 | 16.8 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /index.php/apps/openregister/api/registers | 1 | 66 | 0 | 5.9 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |
| /index.php/apps/openregister/api/registers | 10 | 277 | 0 | 16.1 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |

## Components

| component | scenario | p95 (ms) | error rate | Performance | rating | runner CPU | not measured |
|---|---|---|---|---|---|---|---|
| https://github.com/ConductionNL/openregister | openregister-objects | list@1 105, search@1 76, read@1 94, create@1 134, list@10 392, search@10 304, read@10 374, create@10 459 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0, create@10 0 | 4 | 4.7 -> 4.5 | Neoverse-V3 |  |
| https://github.com/ConductionNL/opencatalogi | openregister-app-objects | list@1 106, search@1 81, read@1 110, create@1 193, list@10 373, search@10 300, read@10 395, create@10 678 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0, create@10 0 | 3.9 | 4.5 -> 4.3 | Neoverse-N2 |  |
| https://github.com/ConductionNL/dossiq | openregister-app-objects | list@1 126, search@1 97, read@1 122, create@1 420, list@10 595, search@10 490, read@10 619, create@10 2167 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0, create@10 0 | 3 | 4.6 -> 4.3 | Neoverse-N2 |  |
| https://github.com/ConductionNL/stackiq | openregister-app-objects | list@1 109, search@1 76, read@1 98, create@1 242, list@10 380, search@10 270, read@10 356, create@10 934 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0, create@10 0 | 3.8 | 4.6 -> 4.4 | Neoverse-N2 |  |
| https://github.com/ConductionNL/launchpad | openregister-app-objects | list@1 107, search@1 80, read@1 90, create@1 112, list@10 416, search@10 322, read@10 356, create@10 427 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0, create@10 0 | 4 | 4.3 -> 4.2 | Neoverse-N2 |  |
| https://github.com/ConductionNL/thematiq | generic-openapi-get | list@1 60, list@10 253 | list@1 0, list@10 0 | 4.4 | 5 -> 4.7 | Neoverse-N2 |  |
| https://github.com/ConductionNL/portaliq | openregister-app-objects | list@1 102, search@1 79, read@1 102, create@1 223, list@10 388, search@10 307, read@10 394, create@10 828 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0, create@10 0 | 3.7 | 4.9 -> 4.6 | Neoverse-N2 |  |

## Same machine: components against the references

### ConductionNL/openregister against the references on the same machine

CPU: Neoverse-N2

| operation | VUs | ConductionNL/openregister p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 105 | 2.6 | - | - | - | - | - | - |
| list | 10 | 392 | 8.1 | - | - | - | - | - | - |
| search | 1 | 76 | 2.6 | - | - | - | - | - | - |
| search | 10 | 304 | 8.1 | - | - | - | - | - | - |
| read | 1 | 95 | 2.6 | - | - | - | - | - | - |
| read | 10 | 374 | 8.1 | - | - | - | - | - | - |
| create | 1 | 134 | 2.6 | - | - | - | - | - | - |
| create | 10 | 459 | 8.1 | - | - | - | - | - | - |

Ratio: the reference's p95 over the component's; above 1 the component is faster.
- maykinmedia/open-klant: no result (the job failed or timed out).
- open-zaak/open-zaak: no result (the job failed or timed out).

### ConductionNL/opencatalogi against the references on the same machine

CPU: Neoverse-N2

| operation | VUs | ConductionNL/opencatalogi p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 106 | 2.1 | 184 | 7 | 1.73 | 301 | 4 | 2.83 |
| list | 10 | 373 | 7.1 | 546 | 14.7 | 1.46 | 919 | 8.1 | 2.46 |
| search | 1 | 81 | 2.1 | 9 | 7 | 0.12 | 34 | 4 | 0.42 |
| search | 10 | 300 | 7.1 | 198 | 14.7 | 0.66 | 620 | 8.1 | 2.07 |
| read | 1 | 110 | 2.1 | 16 | 7 | 0.14 | 47 | 4 | 0.43 |
| read | 10 | 395 | 7.1 | 287 | 14.7 | 0.73 | 755 | 8.1 | 1.91 |
| create | 1 | 193 | 2.1 | 21 | 7 | 0.11 | 50 | 4 | 0.26 |
| create | 10 | 678 | 7.1 | 447 | 14.7 | 0.66 | 845 | 8.1 | 1.25 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

### ConductionNL/dossiq against the references on the same machine

CPU: Neoverse-N2

| operation | VUs | ConductionNL/dossiq p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 126 | 1.4 | 182 | 7 | 1.44 | 324 | 4 | 2.58 |
| list | 10 | 595 | 3.4 | 523 | 15.5 | 0.88 | 968 | 7.8 | 1.63 |
| search | 1 | 97 | 1.4 | 10 | 7 | 0.1 | 34 | 4 | 0.35 |
| search | 10 | 490 | 3.4 | 186 | 15.5 | 0.38 | 710 | 7.8 | 1.45 |
| read | 1 | 122 | 1.4 | 16 | 7 | 0.13 | 49 | 4 | 0.4 |
| read | 10 | 619 | 3.4 | 267 | 15.5 | 0.43 | 719 | 7.8 | 1.16 |
| create | 1 | 420 | 1.4 | 22 | 7 | 0.05 | 52 | 4 | 0.12 |
| create | 10 | 2167 | 3.4 | 405 | 15.5 | 0.19 | 863 | 7.8 | 0.4 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

### ConductionNL/stackiq against the references on the same machine

CPU: Neoverse-N2

| operation | VUs | ConductionNL/stackiq p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 109 | 2 | 173 | 7.2 | 1.58 | 296 | 4.2 | 2.71 |
| list | 10 | 380 | 6.5 | 527 | 15.5 | 1.39 | 899 | 8.4 | 2.36 |
| search | 1 | 76 | 2 | 9 | 7.2 | 0.12 | 33 | 4.2 | 0.43 |
| search | 10 | 270 | 6.5 | 180 | 15.5 | 0.67 | 601 | 8.4 | 2.23 |
| read | 1 | 99 | 2 | 16 | 7.2 | 0.16 | 46 | 4.2 | 0.46 |
| read | 10 | 356 | 6.5 | 278 | 15.5 | 0.78 | 718 | 8.4 | 2.02 |
| create | 1 | 242 | 2 | 21 | 7.2 | 0.09 | 49 | 4.2 | 0.2 |
| create | 10 | 934 | 6.5 | 405 | 15.5 | 0.43 | 778 | 8.4 | 0.83 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

### ConductionNL/launchpad against the references on the same machine

CPU: Neoverse-N2

| operation | VUs | ConductionNL/launchpad p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 107 | 2.7 | 189 | 6.9 | 1.77 | 295 | 4.1 | 2.76 |
| list | 10 | 416 | 8.1 | 545 | 15.9 | 1.31 | 937 | 8.2 | 2.25 |
| search | 1 | 80 | 2.7 | 10 | 6.9 | 0.12 | 34 | 4.1 | 0.42 |
| search | 10 | 322 | 8.1 | 188 | 15.9 | 0.58 | 613 | 8.2 | 1.9 |
| read | 1 | 90 | 2.7 | 16 | 6.9 | 0.18 | 46 | 4.1 | 0.52 |
| read | 10 | 356 | 8.1 | 264 | 15.9 | 0.74 | 731 | 8.2 | 2.05 |
| create | 1 | 112 | 2.7 | 23 | 6.9 | 0.21 | 49 | 4.1 | 0.43 |
| create | 10 | 427 | 8.1 | 406 | 15.9 | 0.95 | 788 | 8.2 | 1.85 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

### ConductionNL/thematiq against the references on the same machine

CPU: Neoverse-N2

| operation | VUs | ConductionNL/thematiq p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 60 | 18.7 | 168 | 7.2 | 2.82 | 267 | 4.5 | 4.48 |
| list | 10 | 253 | 50.5 | 490 | 17 | 1.94 | 873 | 8.7 | 3.45 |
| search | 1 | - | - | 10 | 7.2 | - | 30 | 4.5 | - |
| search | 10 | - | - | 145 | 17 | - | 558 | 8.7 | - |
| read | 1 | - | - | 16 | 7.2 | - | 42 | 4.5 | - |
| read | 10 | - | - | 227 | 17 | - | 657 | 8.7 | - |
| create | 1 | - | - | 22 | 7.2 | - | 45 | 4.5 | - |
| create | 10 | - | - | 371 | 17 | - | 767 | 8.7 | - |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

### ConductionNL/portaliq against the references on the same machine

CPU: Neoverse-N2

| operation | VUs | ConductionNL/portaliq p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 102 | 2.1 | 130 | 7.7 | 1.28 | 240 | 4.6 | 2.36 |
| list | 10 | 388 | 6.5 | 463 | 17.7 | 1.19 | 757 | 9.4 | 1.95 |
| search | 1 | 79 | 2.1 | 8 | 7.7 | 0.11 | 30 | 4.6 | 0.38 |
| search | 10 | 307 | 6.5 | 134 | 17.7 | 0.44 | 511 | 9.4 | 1.66 |
| read | 1 | 102 | 2.1 | 14 | 7.7 | 0.14 | 41 | 4.6 | 0.41 |
| read | 10 | 394 | 6.5 | 224 | 17.7 | 0.57 | 658 | 9.4 | 1.67 |
| create | 1 | 223 | 2.1 | 19 | 7.7 | 0.08 | 44 | 4.6 | 0.2 |
| create | 10 | 828 | 6.5 | 353 | 17.7 | 0.43 | 641 | 9.4 | 0.77 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.
