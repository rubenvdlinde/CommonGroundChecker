# Benchmark run 48958002242

Not reviewed. These results are not on the data branch.

Measuring jobs ran on ubuntu-24.04-arm, required CPU Neoverse-N2; the CPU each job got is in the tables.

## Nextcloud 34.0.6 + OpenRegister baseline

Runner: Neoverse-N2, 4 CPUs

Setup: nextcloud:34.0.6-apache with postgres:16.16-alpine, APCu local cache, Redis (redis:7.4.9-alpine) distributed cache and file locking (memcache.local \OC\Memcache\APCu, memcache.distributed \OC\Memcache\Redis, memcache.locking \OC\Memcache\Redis), firstrunwizard disabled, PgBouncer (edoburu/pgbouncer:v1.26.1-p0) in front of Postgres, transaction pooling, max_prepared_statements 200, default_pool_size 20, OPcache 256 MB, max_accelerated_files 50000, interned strings 64 MB, OpenRegister enabled with occ, rate limiter off

OpenRegister: main 2fa5dca7fd8c56870d04a6ef46c5196844523072

| endpoint | VUs | p95 ms | error rate | req/s | probe |
|---|---|---|---|---|---|
| /status.php | 1 | 12 | 0 | 34.1 | probe /status.php: 200, 170 bytes |
| /status.php | 10 | 98 | 0 | 63.9 | probe /status.php: 200, 170 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 1 | 80 | 0 | 4.8 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 10 | 372 | 0 | 11.6 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/user?format=json | 1 | 53 | 0 | 7.3 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /ocs/v2.php/cloud/user?format=json | 10 | 270 | 0 | 16.9 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /index.php/apps/openregister/api/registers | 1 | 52 | 0 | 7.5 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |
| /index.php/apps/openregister/api/registers | 10 | 278 | 0 | 16.2 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |

## Components

| component | ref | commit | scenario | p95 (ms) | error rate | Performance | rating | runner CPU | not measured |
|---|---|---|---|---|---|---|---|---|---|
| https://github.com/ConductionNL/openregister | main | 2fa5dca7fd8c | openregister-objects | list@1 63, search@1 51, read@1 63, create@1 84, list@10 254, search@10 202, read@10 253, create@10 316 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0.004, create@10 0 | 4.3 | 4.7 -> 4.5 | Neoverse-N2 |  |
| https://github.com/ConductionNL/opencatalogi | development | 20bd0f8b2a8b | openregister-app-objects | list@1 62, search@1 51, read@1 65, create@1 130, list@10 293, search@10 252, read@10 314, create@10 558 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0.002, create@10 0 | 4.1 | 4.5 -> 4.3 | Neoverse-N2 |  |
| https://github.com/ConductionNL/integriq | development | 441d42fbfc81 | openregister-app-objects | list@1 70, search@1 56, read@1 69, create@1 119, list@10 326, search@10 278, read@10 342, create@10 544 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0, create@10 0 | 4 | 4.4 -> 4.3 | Neoverse-N2 |  |
| https://github.com/ConductionNL/filinq | development | 0db22da4585e | openregister-app-objects | list@1 62, search@1 53, read@1 66, create@1 89, list@10 284, search@10 249, read@10 298, create@10 397 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0, create@10 0 | 4.2 | 4.6 -> 4.4 | Neoverse-N2 |  |
| https://github.com/ConductionNL/thematiq | main | acfa25638443 | generic-openapi-get | list@1 41, list@10 243 | list@1 0, list@10 0 | 4.5 | 5 -> 4.8 | Neoverse-N2 |  |
| https://github.com/ConductionNL/launchpad | main | 877fc8e491d5 | openregister-app-objects | list@1 56, search@1 46, read@1 57, create@1 76, list@10 271, search@10 220, read@10 284, create@10 364 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0.002, create@10 0 | 4.2 | 4.3 -> 4.2 | Neoverse-N2 |  |
| https://github.com/ConductionNL/stackiq | development | ad74826de1e8 | openregister-app-objects | list@1 62, search@1 50, read@1 63, create@1 137, list@10 291, search@10 252, read@10 313, create@10 587 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0, create@10 0 | 4.1 | 4.6 -> 4.4 | Neoverse-N2 |  |
| https://github.com/ConductionNL/larpinq | development | 740727d10862 | openregister-app-objects | list@1 72, search@1 60, read@1 74, create@1 103, list@10 308, search@10 276, read@10 343, create@10 457 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0.006, create@10 0 | 3.8 | 4.7 -> 4.4 | Neoverse-N2 |  |
| https://github.com/ConductionNL/dossiq | development | 90c106b38274 | openregister-app-objects | list@1 65, search@1 55, read@1 64, create@1 314, list@10 400, search@10 352, read@10 400, create@10 1858 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0.008, create@10 0 | 3.2 | 4.6 -> 4.4 | Neoverse-N2 |  |
| https://github.com/ConductionNL/pipelinq | development | 6ad018249921 | openregister-app-objects | list@1 59, search@1 49, read@1 59, create@1 91, list@10 241, search@10 198, read@10 263, create@10 548 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0, create@10 0 | 4.3 | 4.5 -> 4.4 | Neoverse-N2 |  |
| https://github.com/ConductionNL/learniq | development | 5ca90fe9517b | openregister-app-objects | list@1 65, search@1 55, read@1 66, create@1 97, list@10 299, search@10 265, read@10 314, create@10 462 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0, create@10 0 | 4.2 | 4.6 -> 4.4 | Neoverse-N2 |  |
| https://github.com/ConductionNL/portaliq | development | 8a7011755c1d | openregister-app-objects | list@1 60, search@1 49, read@1 60, create@1 166, list@10 258, search@10 210, read@10 277, create@10 662 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0.002, create@10 0 | 4.1 | 4.9 -> 4.6 | Neoverse-N2 |  |
| https://github.com/ConductionNL/decidiq | development | 9553c33640eb | openregister-app-objects | list@1 64, search@1 49, read@1 56, create@1 93, list@10 294, search@10 227, read@10 270, create@10 412 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0.003, create@10 0 | 4.2 | 4.6 -> 4.4 | Neoverse-N2 |  |
| https://github.com/ConductionNL/buildiq | development | a962186ed791 | openregister-app-objects | list@1 59, search@1 49, read@1 60, create@1 96, list@10 287, search@10 242, read@10 300, create@10 454 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0.003, create@10 0 | 4.1 | 4.8 -> 4.5 | Neoverse-N2 |  |
| https://github.com/ConductionNL/hermiq | development | 4261def96fb1 | openregister-app-objects | list@1 70, search@1 54, read@1 63, create@1 94, list@10 346, search@10 268, read@10 314, create@10 457 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0.004, create@10 0 | 3.9 | 4.4 -> 4.2 | Neoverse-N2 |  |
| https://github.com/ConductionNL/humaniq | development | 76b3c99117b7 | openregister-app-objects | list@1 68, search@1 52, read@1 60, create@1 425, list@10 421, search@10 366, read@10 429, create@10 2530 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0.01, create@10 0 | 3.1 | 4.6 -> 4.3 | Neoverse-N2 |  |
| https://github.com/ConductionNL/planninq | development | b4511c864eef | openregister-app-objects | list@1 64, search@1 50, read@1 58, create@1 90, list@10 296, search@10 241, read@10 285, create@10 404 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0.003, create@10 0 | 4.2 | 4.8 -> 4.6 | Neoverse-N2 |  |

### Login and sessions

| component | login | PHP sessions in Redis before / after the load |
|---|---|---|
| https://github.com/ConductionNL/openregister | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | 1005 / 2268 |
| https://github.com/ConductionNL/opencatalogi | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | 1007 / 1911 |
| https://github.com/ConductionNL/integriq | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | 1007 / 1890 |
| https://github.com/ConductionNL/filinq | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | 1007 / 2043 |
| https://github.com/ConductionNL/thematiq | Nextcloud app password of admin, created once per run (HTTP Basic, OCS-APIRequest) | 4 / 6321 |
| https://github.com/ConductionNL/launchpad | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | 1007 / 2166 |
| https://github.com/ConductionNL/stackiq | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | 1007 / 1908 |
| https://github.com/ConductionNL/larpinq | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | 1007 / 1962 |
| https://github.com/ConductionNL/dossiq | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | 1007 / 1515 |
| https://github.com/ConductionNL/pipelinq | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | 1007 / 2084 |
| https://github.com/ConductionNL/learniq | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | 1007 / 2002 |
| https://github.com/ConductionNL/portaliq | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | 1007 / 1889 |
| https://github.com/ConductionNL/decidiq | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | 1007 / 2070 |
| https://github.com/ConductionNL/buildiq | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | 1007 / 2049 |
| https://github.com/ConductionNL/hermiq | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | 1007 / 1967 |
| https://github.com/ConductionNL/humaniq | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | 1007 / 1416 |
| https://github.com/ConductionNL/planninq | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | 1007 / 2066 |

## Same machine: components against the references

### ConductionNL/openregister against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/openregister main 2fa5dca7fd8c, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

| operation | VUs | ConductionNL/openregister p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 63 | 4.7 | 171 | 7.4 | 2.69 | 243 | 4.3 | 3.84 |
| list | 10 | 255 | 11.9 | 488 | 16.7 | 1.92 | 848 | 8.8 | 3.33 |
| search | 1 | 51 | 4.7 | 9 | 7.4 | 0.17 | 34 | 4.3 | 0.66 |
| search | 10 | 202 | 11.9 | 170 | 16.7 | 0.84 | 544 | 8.8 | 2.69 |
| read | 1 | 63 | 4.7 | 15 | 7.4 | 0.24 | 46 | 4.3 | 0.74 |
| read | 10 | 253 | 11.9 | 244 | 16.7 | 0.96 | 675 | 8.8 | 2.67 |
| create | 1 | 84 | 4.7 | 20 | 7.4 | 0.24 | 49 | 4.3 | 0.59 |
| create | 10 | 316 | 11.9 | 388 | 16.7 | 1.23 | 704 | 8.8 | 2.23 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

### ConductionNL/opencatalogi against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/opencatalogi development 20bd0f8b2a8b, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

| operation | VUs | ConductionNL/opencatalogi p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 62 | 3.4 | 175 | 7.2 | 2.82 | 254 | 4.6 | 4.08 |
| list | 10 | 293 | 8.6 | 514 | 15.8 | 1.76 | 826 | 8.6 | 2.82 |
| search | 1 | 51 | 3.4 | 9 | 7.2 | 0.18 | 31 | 4.6 | 0.6 |
| search | 10 | 252 | 8.6 | 184 | 15.8 | 0.73 | 569 | 8.6 | 2.26 |
| read | 1 | 65 | 3.4 | 15 | 7.2 | 0.24 | 42 | 4.6 | 0.65 |
| read | 10 | 314 | 8.6 | 255 | 15.8 | 0.81 | 691 | 8.6 | 2.2 |
| create | 1 | 130 | 3.4 | 20 | 7.2 | 0.16 | 44 | 4.6 | 0.34 |
| create | 10 | 558 | 8.6 | 400 | 15.8 | 0.72 | 732 | 8.6 | 1.31 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

### ConductionNL/integriq against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/integriq development 441d42fbfc81, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

| operation | VUs | ConductionNL/integriq p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 70 | 3.3 | 184 | 6.8 | 2.64 | 269 | 4.1 | 3.85 |
| list | 10 | 326 | 8.3 | 568 | 15 | 1.74 | 921 | 7.9 | 2.82 |
| search | 1 | 57 | 3.3 | 10 | 6.8 | 0.17 | 34 | 4.1 | 0.6 |
| search | 10 | 278 | 8.3 | 166 | 15 | 0.6 | 584 | 7.9 | 2.1 |
| read | 1 | 69 | 3.3 | 16 | 6.8 | 0.24 | 47 | 4.1 | 0.68 |
| read | 10 | 342 | 8.3 | 293 | 15 | 0.86 | 707 | 7.9 | 2.07 |
| create | 1 | 119 | 3.3 | 22 | 6.8 | 0.19 | 50 | 4.1 | 0.42 |
| create | 10 | 545 | 8.3 | 403 | 15 | 0.74 | 824 | 7.9 | 1.51 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

### ConductionNL/filinq against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/filinq development 0db22da4585e, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

| operation | VUs | ConductionNL/filinq p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 62 | 3.8 | 164 | 7.4 | 2.65 | 268 | 4.3 | 4.34 |
| list | 10 | 284 | 9.8 | 488 | 16.5 | 1.72 | 920 | 8.3 | 3.24 |
| search | 1 | 53 | 3.8 | 9 | 7.4 | 0.17 | 32 | 4.3 | 0.6 |
| search | 10 | 249 | 9.8 | 176 | 16.5 | 0.71 | 624 | 8.3 | 2.5 |
| read | 1 | 66 | 3.8 | 15 | 7.4 | 0.22 | 44 | 4.3 | 0.67 |
| read | 10 | 298 | 9.8 | 243 | 16.5 | 0.82 | 724 | 8.3 | 2.43 |
| create | 1 | 89 | 3.8 | 19 | 7.4 | 0.22 | 46 | 4.3 | 0.52 |
| create | 10 | 397 | 9.8 | 383 | 16.5 | 0.96 | 782 | 8.3 | 1.97 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

### ConductionNL/thematiq against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/thematiq main acfa25638443, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

| operation | VUs | ConductionNL/thematiq p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 41 | 25.1 | 170 | 7.3 | 4.13 | 300 | 4.3 | 7.29 |
| list | 10 | 243 | 55.5 | 509 | 16.2 | 2.1 | 885 | 8.6 | 3.65 |
| search | 1 | - | - | 9 | 7.3 | - | 32 | 4.3 | - |
| search | 10 | - | - | 155 | 16.2 | - | 591 | 8.6 | - |
| read | 1 | - | - | 15 | 7.3 | - | 44 | 4.3 | - |
| read | 10 | - | - | 264 | 16.2 | - | 689 | 8.6 | - |
| create | 1 | - | - | 20 | 7.3 | - | 46 | 4.3 | - |
| create | 10 | - | - | 400 | 16.2 | - | 773 | 8.6 | - |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

### ConductionNL/launchpad against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/launchpad main 877fc8e491d5, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

| operation | VUs | ConductionNL/launchpad p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 56 | 4.4 | 173 | 7.3 | 3.09 | 282 | 4.3 | 5.04 |
| list | 10 | 271 | 10.7 | 495 | 16.1 | 1.82 | 859 | 8.6 | 3.17 |
| search | 1 | 46 | 4.4 | 9 | 7.3 | 0.19 | 32 | 4.3 | 0.68 |
| search | 10 | 220 | 10.7 | 179 | 16.1 | 0.81 | 590 | 8.6 | 2.68 |
| read | 1 | 57 | 4.4 | 15 | 7.3 | 0.26 | 43 | 4.3 | 0.77 |
| read | 10 | 284 | 10.7 | 279 | 16.1 | 0.98 | 732 | 8.6 | 2.58 |
| create | 1 | 76 | 4.4 | 20 | 7.3 | 0.26 | 46 | 4.3 | 0.6 |
| create | 10 | 365 | 10.7 | 396 | 16.1 | 1.09 | 802 | 8.6 | 2.2 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

### ConductionNL/stackiq against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/stackiq development ad74826de1e8, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

| operation | VUs | ConductionNL/stackiq p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 63 | 3.3 | 182 | 7.1 | 2.91 | 422 | 4 | 6.75 |
| list | 10 | 291 | 8.7 | 562 | 15 | 1.93 | 829 | 8.5 | 2.85 |
| search | 1 | 51 | 3.3 | 9 | 7.1 | 0.19 | 33 | 4 | 0.65 |
| search | 10 | 252 | 8.7 | 180 | 15 | 0.72 | 577 | 8.5 | 2.29 |
| read | 1 | 63 | 3.3 | 16 | 7.1 | 0.25 | 46 | 4 | 0.73 |
| read | 10 | 313 | 8.7 | 280 | 15 | 0.9 | 649 | 8.5 | 2.08 |
| create | 1 | 137 | 3.3 | 21 | 7.1 | 0.15 | 56 | 4 | 0.41 |
| create | 10 | 587 | 8.7 | 422 | 15 | 0.72 | 706 | 8.5 | 1.2 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

### ConductionNL/larpinq against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/larpinq development 740727d10862, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

| operation | VUs | ConductionNL/larpinq p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 72 | 3.6 | 189 | 6.8 | 2.64 | 290 | 4 | 4.06 |
| list | 10 | 308 | 8.8 | 560 | 14.9 | 1.82 | 962 | 7.8 | 3.13 |
| search | 1 | 60 | 3.6 | 10 | 6.8 | 0.17 | 35 | 4 | 0.59 |
| search | 10 | 276 | 8.8 | 193 | 14.9 | 0.7 | 707 | 7.8 | 2.56 |
| read | 1 | 74 | 3.6 | 17 | 6.8 | 0.23 | 49 | 4 | 0.65 |
| read | 10 | 343 | 8.8 | 278 | 14.9 | 0.81 | 733 | 7.8 | 2.14 |
| create | 1 | 103 | 3.6 | 23 | 6.8 | 0.22 | 52 | 4 | 0.51 |
| create | 10 | 457 | 8.8 | 431 | 14.9 | 0.94 | 841 | 7.8 | 1.84 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

### ConductionNL/dossiq against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/dossiq development 90c106b38274, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

| operation | VUs | ConductionNL/dossiq p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 65 | 2.1 | 170 | 7.4 | 2.59 | 263 | 4.4 | 4.02 |
| list | 10 | 400 | 4.4 | 500 | 16.7 | 1.25 | 814 | 8.5 | 2.03 |
| search | 1 | 55 | 2.1 | 9 | 7.4 | 0.17 | 31 | 4.4 | 0.56 |
| search | 10 | 352 | 4.4 | 169 | 16.7 | 0.48 | 599 | 8.5 | 1.7 |
| read | 1 | 64 | 2.1 | 15 | 7.4 | 0.23 | 44 | 4.4 | 0.69 |
| read | 10 | 400 | 4.4 | 259 | 16.7 | 0.65 | 628 | 8.5 | 1.57 |
| create | 1 | 314 | 2.1 | 20 | 7.4 | 0.06 | 45 | 4.4 | 0.14 |
| create | 10 | 1858 | 4.4 | 371 | 16.7 | 0.2 | 739 | 8.5 | 0.4 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

### ConductionNL/pipelinq against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/pipelinq development 6ad018249921, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

| operation | VUs | ConductionNL/pipelinq p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 59 | 4 | 161 | 7.6 | 2.73 | 255 | 4.5 | 4.32 |
| list | 10 | 241 | 10.1 | 486 | 17.2 | 2.02 | 827 | 9 | 3.43 |
| search | 1 | 49 | 4 | 9 | 7.6 | 0.18 | 31 | 4.5 | 0.63 |
| search | 10 | 198 | 10.1 | 156 | 17.2 | 0.79 | 585 | 9 | 2.95 |
| read | 1 | 59 | 4 | 14 | 7.6 | 0.24 | 43 | 4.5 | 0.72 |
| read | 10 | 263 | 10.1 | 228 | 17.2 | 0.87 | 603 | 9 | 2.3 |
| create | 1 | 91 | 4 | 19 | 7.6 | 0.21 | 44 | 4.5 | 0.49 |
| create | 10 | 548 | 10.1 | 344 | 17.2 | 0.63 | 699 | 9 | 1.28 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

### ConductionNL/learniq against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/learniq development 5ca90fe9517b, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

| operation | VUs | ConductionNL/learniq p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 65 | 3.8 | 158 | 6.9 | 2.43 | 286 | 4 | 4.4 |
| list | 10 | 299 | 9 | 542 | 15.4 | 1.82 | 910 | 8 | 3.05 |
| search | 1 | 55 | 3.8 | 10 | 6.9 | 0.17 | 34 | 4 | 0.63 |
| search | 10 | 265 | 9 | 187 | 15.4 | 0.7 | 684 | 8 | 2.58 |
| read | 1 | 66 | 3.8 | 16 | 6.9 | 0.24 | 48 | 4 | 0.73 |
| read | 10 | 314 | 9 | 278 | 15.4 | 0.88 | 705 | 8 | 2.24 |
| create | 1 | 97 | 3.8 | 22 | 6.9 | 0.22 | 50 | 4 | 0.51 |
| create | 10 | 462 | 9 | 412 | 15.4 | 0.89 | 834 | 8 | 1.8 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

### ConductionNL/portaliq against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/portaliq development 8a7011755c1d, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

| operation | VUs | ConductionNL/portaliq p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 60 | 3.2 | 163 | 7.6 | 2.7 | 241 | 4.6 | 4 |
| list | 10 | 258 | 8.5 | 490 | 17.2 | 1.9 | 783 | 9.3 | 3.04 |
| search | 1 | 49 | 3.2 | 9 | 7.6 | 0.18 | 30 | 4.6 | 0.61 |
| search | 10 | 210 | 8.5 | 136 | 17.2 | 0.65 | 477 | 9.3 | 2.27 |
| read | 1 | 60 | 3.2 | 15 | 7.6 | 0.24 | 42 | 4.6 | 0.69 |
| read | 10 | 277 | 8.5 | 222 | 17.2 | 0.8 | 596 | 9.3 | 2.15 |
| create | 1 | 166 | 3.2 | 20 | 7.6 | 0.12 | 43 | 4.6 | 0.26 |
| create | 10 | 662 | 8.5 | 374 | 17.2 | 0.57 | 647 | 9.3 | 0.98 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

### ConductionNL/decidiq against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/decidiq development 9553c33640eb, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

| operation | VUs | ConductionNL/decidiq p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 64 | 4 | 155 | 7.9 | 2.42 | 235 | 4.7 | 3.66 |
| list | 10 | 294 | 10 | 464 | 18.1 | 1.58 | 781 | 9.5 | 2.66 |
| search | 1 | 49 | 4 | 8 | 7.9 | 0.17 | 29 | 4.7 | 0.6 |
| search | 10 | 227 | 10 | 138 | 18.1 | 0.61 | 504 | 9.5 | 2.22 |
| read | 1 | 56 | 4 | 14 | 7.9 | 0.24 | 41 | 4.7 | 0.72 |
| read | 10 | 270 | 10 | 214 | 18.1 | 0.79 | 611 | 9.5 | 2.26 |
| create | 1 | 93 | 4 | 18 | 7.9 | 0.19 | 42 | 4.7 | 0.45 |
| create | 10 | 412 | 10 | 341 | 18.1 | 0.83 | 697 | 9.5 | 1.69 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

### ConductionNL/buildiq against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/buildiq development a962186ed791, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

| operation | VUs | ConductionNL/buildiq p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 59 | 4 | 180 | 7.1 | 3.02 | 256 | 4.5 | 4.31 |
| list | 10 | 287 | 9.6 | 509 | 16 | 1.77 | 818 | 9 | 2.85 |
| search | 1 | 49 | 4 | 9 | 7.1 | 0.19 | 31 | 4.5 | 0.63 |
| search | 10 | 242 | 9.6 | 176 | 16 | 0.72 | 521 | 9 | 2.15 |
| read | 1 | 60 | 4 | 15 | 7.1 | 0.26 | 42 | 4.5 | 0.7 |
| read | 10 | 300 | 9.6 | 269 | 16 | 0.89 | 603 | 9 | 2.01 |
| create | 1 | 96 | 4 | 21 | 7.1 | 0.22 | 44 | 4.5 | 0.46 |
| create | 10 | 454 | 9.6 | 395 | 16 | 0.87 | 698 | 9 | 1.54 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

### ConductionNL/hermiq against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/hermiq development 4261def96fb1, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

| operation | VUs | ConductionNL/hermiq p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 70 | 3.7 | 177 | 7.1 | 2.52 | 290 | 4.2 | 4.12 |
| list | 10 | 346 | 8.9 | 516 | 15.9 | 1.49 | 849 | 8.5 | 2.46 |
| search | 1 | 54 | 3.7 | 10 | 7.1 | 0.18 | 33 | 4.2 | 0.6 |
| search | 10 | 268 | 8.9 | 170 | 15.9 | 0.63 | 564 | 8.5 | 2.11 |
| read | 1 | 63 | 3.7 | 16 | 7.1 | 0.25 | 44 | 4.2 | 0.7 |
| read | 10 | 315 | 8.9 | 269 | 15.9 | 0.86 | 683 | 8.5 | 2.17 |
| create | 1 | 94 | 3.7 | 23 | 7.1 | 0.24 | 47 | 4.2 | 0.51 |
| create | 10 | 457 | 8.9 | 395 | 15.9 | 0.87 | 796 | 8.5 | 1.74 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

### ConductionNL/humaniq against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/humaniq development 76b3c99117b7, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

| operation | VUs | ConductionNL/humaniq p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 68 | 1.7 | 172 | 7.4 | 2.55 | 266 | 4.4 | 3.94 |
| list | 10 | 421 | 3.4 | 496 | 16.5 | 1.18 | 872 | 8.8 | 2.07 |
| search | 1 | 52 | 1.7 | 9 | 7.4 | 0.17 | 31 | 4.4 | 0.59 |
| search | 10 | 366 | 3.4 | 177 | 16.5 | 0.48 | 570 | 8.8 | 1.56 |
| read | 1 | 60 | 1.7 | 15 | 7.4 | 0.25 | 42 | 4.4 | 0.7 |
| read | 10 | 429 | 3.4 | 241 | 16.5 | 0.56 | 604 | 8.8 | 1.41 |
| create | 1 | 425 | 1.7 | 20 | 7.4 | 0.05 | 44 | 4.4 | 0.1 |
| create | 10 | 2530 | 3.4 | 388 | 16.5 | 0.15 | 775 | 8.8 | 0.31 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

### ConductionNL/planninq against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/planninq development b4511c864eef, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

| operation | VUs | ConductionNL/planninq p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 64 | 4 | 160 | 7.6 | 2.5 | 261 | 4.4 | 4.09 |
| list | 10 | 296 | 9.9 | 470 | 17.1 | 1.59 | 806 | 9 | 2.72 |
| search | 1 | 50 | 4 | 9 | 7.6 | 0.17 | 31 | 4.4 | 0.63 |
| search | 10 | 241 | 9.9 | 176 | 17.1 | 0.73 | 553 | 9 | 2.3 |
| read | 1 | 58 | 4 | 14 | 7.6 | 0.25 | 43 | 4.4 | 0.74 |
| read | 10 | 285 | 9.9 | 239 | 17.1 | 0.84 | 620 | 9 | 2.18 |
| create | 1 | 90 | 4 | 19 | 7.6 | 0.21 | 45 | 4.4 | 0.5 |
| create | 10 | 404 | 9.9 | 374 | 17.1 | 0.93 | 784 | 9 | 1.94 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.
