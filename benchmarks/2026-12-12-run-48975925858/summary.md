# Benchmark run 48975925858

Not reviewed. These results are not on the data branch.

Measuring jobs ran on ubuntu-24.04-arm, required CPU Neoverse-N2; the CPU each job got is in the tables.

## Nextcloud 34.0.6 + OpenRegister baseline

Runner: Neoverse-V3, 4 CPUs

Setup: nextcloud:34.0.6-apache with postgres:16.16-alpine, APCu local cache, Redis (redis:7.4.9-alpine) distributed cache and file locking (not checked), deployment levers not checked, OpenRegister enabled with occ, rate limiter off

OpenRegister: scanned commit -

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

| component | ref | commit | scenario | p95 (ms) | error rate | Performance | rating | runner CPU | not measured |
|---|---|---|---|---|---|---|---|---|---|
| https://github.com/ConductionNL/buildiq | development | a962186ed791 | openregister-app-objects | list@1 62, search@1 51, read@1 63, create@1 101, list@10 292, search@10 256, read@10 305, create@10 463, list@50 3551, search@50 1667, read@50 1978, create@50 2858, list@100 7596, search@100 3236, read@100 3938, create@100 5425 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0.004, create@10 0, list@50 0, search@50 0, read@50 0.013, create@50 0, list@100 0, search@100 0, read@100 0, create@100 0 | 4 | 4.8 -> 4.5 | Neoverse-N2 |  |
| https://github.com/ConductionNL/decidiq | development | 9553c33640eb | openregister-app-objects | list@1 72, search@1 56, read@1 64, create@1 106, list@10 343, search@10 269, read@10 303, create@10 473, list@50 4618, search@50 1831, read@50 2013, create@50 3040, list@100 7631, search@100 3801, read@100 4389, create@100 6205 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0.002, create@10 0, list@50 0, search@50 0, read@50 0.012, create@50 0, list@100 0, search@100 0, read@100 0.002, create@100 0 | 4 | 4.6 -> 4.4 | Neoverse-N2 |  |
| https://github.com/ConductionNL/dossiq | development | 90c106b38274 | openregister-app-objects | list@1 71, search@1 58, read@1 68, create@1 326, list@10 425, search@10 375, read@10 417, create@10 1862, list@50 28831, search@50 30000, read@50 30001, create@50 30001, list@100 30001, search@100 30000, read@100 30000 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0.004, create@10 0, list@50 0.056, search@50 0.061, read@50 0.2, create@50 0.493, list@100 0.99, search@100 1, read@100 1 | 3.2 | 4.6 -> 4.4 | Neoverse-N2 |  |
| https://github.com/ConductionNL/filinq | development | 0db22da4585e | openregister-app-objects | list@1 61, search@1 51, read@1 63, create@1 87, list@10 284, search@10 243, read@10 300, create@10 394, list@50 3662, search@50 1698, read@50 2038, create@50 2598, list@100 7280, search@100 3721, read@100 4277, create@100 5712 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0, create@10 0, list@50 0, search@50 0, read@50 0.002, create@50 0, list@100 0, search@100 0, read@100 0.002, create@100 0 | 4.2 | 4.6 -> 4.4 | Neoverse-N2 |  |
| https://github.com/ConductionNL/hermiq | development | 4261def96fb1 | openregister-app-objects | list@1 70, search@1 54, read@1 63, create@1 92, list@10 317, search@10 264, read@10 299, create@10 416, list@50 3352, search@50 1806, read@50 1950, create@50 2552, list@100 8064, search@100 3647, read@100 3802, create@100 5378 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0.002, create@10 0, list@50 0, search@50 0, read@50 0.015, create@50 0, list@100 0, search@100 0, read@100 0.002, create@100 0 | 4.1 | 4.4 -> 4.3 | Neoverse-N2 |  |
| https://github.com/ConductionNL/humaniq | development | 76b3c99117b7 | openregister-app-objects | list@1 69, search@1 54, read@1 62, create@1 444, list@10 424, search@10 363, read@10 406, create@10 2594, list@50 6514, search@50 3747, read@50 5082, create@50 12945, list@100 30001, search@100 30001, read@100 30001, create@100 30001 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0, create@10 0, list@50 0, search@50 0, read@50 0.005, create@50 0, list@100 0.164, search@100 0.282, read@100 0.254, create@100 0.404 | 3.4 | 4.6 -> 4.4 | Neoverse-N2 |  |
| https://github.com/ConductionNL/integriq | development | 441d42fbfc81 | openregister-app-objects | list@1 66, search@1 53, read@1 64, create@1 110, list@10 303, search@10 264, read@10 314, create@10 499, list@50 4465, search@50 1860, read@50 2146, create@50 3250, list@100 7862, search@100 4082, read@100 4641, create@100 7072 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0.006, create@10 0, list@50 0, search@50 0, read@50 0.01, create@50 0, list@100 0, search@100 0, read@100 0, create@100 0 | 3.9 | 4.4 -> 4.3 | Neoverse-N2 |  |
| https://github.com/ConductionNL/larpinq | development | 740727d10862 | openregister-app-objects | list@1 60, search@1 49, read@1 60, create@1 84, list@10 271, search@10 237, read@10 284, create@10 384, list@50 2500, search@50 1487, read@50 1786, create@50 2312, list@100 5858, search@100 3379, read@100 3840, create@100 5178 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0.003, create@10 0, list@50 0, search@50 0, read@50 0.002, create@50 0, list@100 0, search@100 0, read@100 0.002, create@100 0 | 4.2 | 4.7 -> 4.5 | Neoverse-N2 |  |
| https://github.com/ConductionNL/launchpad | main | 877fc8e491d5 | openregister-app-objects | list@1 58, search@1 48, read@1 59, create@1 78, list@10 270, search@10 216, read@10 280, create@10 362, list@50 2662, search@50 1551, read@50 1893, create@50 2390, list@100 6765, search@100 3409, read@100 3869, create@100 4806 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0, create@10 0, list@50 0, search@50 0, read@50 0.01, create@50 0, list@100 0, search@100 0, read@100 0.003, create@100 0 | 4.4 | 4.3 -> 4.2 | Neoverse-N2 |  |
| https://github.com/ConductionNL/learniq | development | 5ca90fe9517b | openregister-app-objects | list@1 65, search@1 55, read@1 66, create@1 97, list@10 299, search@10 265, read@10 314, create@10 462 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0, create@10 0 | None | 4.6 -> 4.5 | Neoverse-V3 |  |
| https://github.com/ConductionNL/opencatalogi | development | 20bd0f8b2a8b | openregister-app-objects | list@1 70, search@1 58, read@1 73, create@1 148, list@10 303, search@10 265, read@10 348, create@10 598, list@50 4644, search@50 1744, read@50 2084, create@50 3440, list@100 8599, search@100 3769, read@100 4868, create@100 7970 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0.008, create@10 0, list@50 0, search@50 0, read@50 0.009, create@50 0, list@100 0, search@100 0, read@100 0, create@100 0 | 3.7 | 4.5 -> 4.3 | Neoverse-N2 |  |
| https://github.com/ConductionNL/openregister | main | 2fa5dca7fd8c | openregister-objects | list@1 59, search@1 49, read@1 60, create@1 80, list@10 280, search@10 229, read@10 280, create@10 367, list@50 2581, search@50 1596, read@50 1943, create@50 2437, list@100 6266, search@100 3393, read@100 3872, create@100 4930 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0.006, create@10 0, list@50 0, search@50 0, read@50 0.007, create@50 0, list@100 0, search@100 0, read@100 0.002, create@100 0 | 4.1 | 4.7 -> 4.5 | Neoverse-N2 |  |
| https://github.com/ConductionNL/pipelinq | development | 6ad018249921 | openregister-app-objects | list@1 62, search@1 51, read@1 62, create@1 93, list@10 262, search@10 210, read@10 275, create@10 561, list@50 2903, search@50 1089, read@50 1454, create@50 6426, list@100 8762, search@100 3188, read@100 5295, create@100 10329 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0.003, create@10 0, list@50 0, search@50 0, read@50 0.005, create@50 0, list@100 0, search@100 0, read@100 0, create@100 0 | 4.1 | 4.5 -> 4.3 | Neoverse-N2 |  |
| https://github.com/ConductionNL/planninq | development | b4511c864eef | openregister-app-objects | list@1 66, search@1 51, read@1 59, create@1 92, list@10 309, search@10 251, read@10 290, create@10 425, list@50 2999, search@50 1604, read@50 1812, create@50 2622, list@100 7509, search@100 3341, read@100 3802, create@100 5434 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0.005, create@10 0, list@50 0, search@50 0, read@50 0.004, create@50 0, list@100 0, search@100 0, read@100 0, create@100 0 | 4 | 4.8 -> 4.5 | Neoverse-N2 |  |
| https://github.com/ConductionNL/portaliq | development | 8a7011755c1d | openregister-app-objects | list@1 58, search@1 47, read@1 57, create@1 159, list@10 250, search@10 206, read@10 272, create@10 624, list@50 2851, search@50 1432, read@50 1684, create@50 3800, list@100 7373, search@100 4038, read@100 4329, create@100 8189 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0.002, create@10 0, list@50 0, search@50 0, read@50 0.002, create@50 0, list@100 0, search@100 0, read@100 0, create@100 0 | 4.1 | 4.9 -> 4.6 | Neoverse-N2 |  |
| https://github.com/ConductionNL/stackiq | development | ad74826de1e8 | openregister-app-objects | list@1 65, search@1 52, read@1 65, create@1 142, list@10 282, search@10 232, read@10 292, create@10 567, list@50 3460, search@50 1581, read@50 1953, create@50 3055, list@100 7474, search@100 3187, read@100 3891, create@100 6105 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0, create@10 0, list@50 0, search@50 0, read@50 0.011, create@50 0, list@100 0, search@100 0, read@100 0, create@100 0 | 4.2 | 4.6 -> 4.4 | Neoverse-N2 |  |
| https://github.com/ConductionNL/thematiq | main | acfa25638443 | generic-openapi-get | list@1 42, list@10 229, list@50 1441, list@100 4215 | list@1 0, list@10 0, list@50 0, list@100 0.037 | 4.6 | 5 -> 4.8 | Neoverse-N2 |  |
| https://github.com/GPP-Woo/GPP-publicatiebank | 3.0.1 | de517f594f58 | generic-openapi-get | - | - | None | 2.9 -> 3 | Neoverse-N2 | the repository has no OpenAPI file to derive a scenario from. |
| https://github.com/maykinmedia/open-klant | 2.19.2 | ac8b824d1e00 | klantinteracties-partijen | list@1 177, search@1 9, read@1 16, create@1 21, list@10 530, search@10 186, read@10 257, create@10 401, list@50 1715, search@50 1181, read@50 1082, create@50 1203, list@100 3898, search@100 3291, read@100 1488, create@100 2995 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0, create@10 0, list@50 0, search@50 0, read@50 0, create@50 0, list@100 0, search@100 0, read@100 0, create@100 0 | 4.2 | 3.1 -> 3.3 | Neoverse-N2 |  |
| https://github.com/maykinmedia/open-object | 4.3.0 | 57c89ac26584 | generic-openapi-get | - | - | None | 3.4 -> 3.4 | Neoverse-N2 | no endpoint of the generic read answered 2xx with JSON holding data (/api/v2/objects: HTTP 401, /api/v2/objecttypes: HTTP 401, /api/v2/permissions: no data); nothing is seeded for a generic read, so the run would time errors or empty answers. |
| https://github.com/maykinmedia/open-vtb | 0.2.0 | 83972bfe288e | generic-openapi-get | - | - | None | 3.2 -> 3.2 | Neoverse-N2 | every endpoint of the generic read answered 401 and the repository's development configuration (setup_configuration) has no API credential (a token or a ZGW client) to log in with. |
| https://github.com/maykinmedia/referentielijsten | 0.7.5 | 27a6ac78f4c9 | generic-openapi-get | - | - | None | 3.3 -> 3.3 | Neoverse-N2 | no endpoint of the generic read answered 2xx with JSON holding data (/api/v1/tabellen: no data); nothing is seeded for a generic read, so the run would time errors or empty answers. |
| https://github.com/open-formulieren/open-forms | 4.1.0-alpha.3 | f1cf0ee90eb8 | generic-openapi-get | - | - | None | 2.9 -> 3 | Neoverse-N2 | no arm64 image: service clamav runs clamav/clamav:1.5, which is published for amd64 only, and the runner does not emulate. |
| https://github.com/open-zaak/open-notificaties | 1.17.0 | e119155f5353 | generic-openapi-get | - | - | None | 3.2 -> 3.2 | Neoverse-N2 | no arm64 image: service openzaak runs openzaak/open-zaak:latest, which is published for amd64 only, and the runner does not emulate. |
| https://github.com/open-zaak/open-zaak | 1.31.0 | 1e06c19d9a70 | zgw-zaken | list@1 224, search@1 30, read@1 41, create@1 43, list@10 770, search@10 472, read@10 591, create@10 696, list@50 2666, search@50 2097, read@50 1531, create@50 1927, list@100 5548, search@100 5093, read@100 1988, create@100 2548 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0, create@10 0, list@50 0, search@50 0, read@50 0, create@50 0, list@100 0, search@100 0, read@100 0, create@100 0 | 3.3 | 3.4 -> 3.4 | Neoverse-N2 |  |
| https://github.com/open-zaak/vng-selectielijst | 1.0.6 | e78d4ba9a1e7 | generic-openapi-get | - | - | None | 3.1 -> 3 | Neoverse-N2 | no endpoint of the generic read answered 2xx with JSON holding data (/api/v1/procestypen: no data, /api/v1/resultaattypeomschrijvingen: no data, /api/v1/resultaten: no data); nothing is seeded for a generic read, so the run would time errors or empty answers. |
| https://gitlab.com/digilab.overheid.nl/ecosystem/ftv/open-ftv | v0.10.0 | ff59dcd2bdd2 | generic-openapi-get | - | - | None | 2.7 -> 2.7 | Neoverse-N2 | no endpoint of the generic read answered 2xx with JSON holding data (/v1/attributes: not JSON, /v1/entities: not JSON, /v1/relations: not JSON); nothing is seeded for a generic read, so the run would time errors or empty answers. |
| https://gitlab.com/rinis-oss/fsc/open-fsc | v2.10.0 | 03d774ba450f | generic-openapi-get | - | - | None | 2.7 -> 2.7 | Neoverse-N2 | the deployment in docker-compose.yml did not become healthy: http://auth-inway-org-b:8181/ to answer did not happen within 900 s |

### Login and sessions

| component | login | PHP sessions in Redis before / after the load |
|---|---|---|
| https://github.com/ConductionNL/buildiq | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | 1007 / 3088 |
| https://github.com/ConductionNL/decidiq | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | 1007 / 2957 |
| https://github.com/ConductionNL/dossiq | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | 1007 / 1683 |
| https://github.com/ConductionNL/filinq | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | 1007 / 3212 |
| https://github.com/ConductionNL/hermiq | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | 1007 / 3125 |
| https://github.com/ConductionNL/humaniq | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | 1007 / 1799 |
| https://github.com/ConductionNL/integriq | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | 1007 / 2960 |
| https://github.com/ConductionNL/larpinq | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | 1007 / 3336 |
| https://github.com/ConductionNL/launchpad | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | 1007 / 3360 |
| https://github.com/ConductionNL/learniq | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | 1007 / 2002 |
| https://github.com/ConductionNL/opencatalogi | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | 1007 / 2778 |
| https://github.com/ConductionNL/openregister | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | 1005 / 3311 |
| https://github.com/ConductionNL/pipelinq | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | 1007 / 3112 |
| https://github.com/ConductionNL/planninq | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | 1007 / 3167 |
| https://github.com/ConductionNL/portaliq | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | 1007 / 2964 |
| https://github.com/ConductionNL/stackiq | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | 1007 / 2986 |
| https://github.com/ConductionNL/thematiq | Nextcloud app password of admin, created once per run (HTTP Basic, OCS-APIRequest) | 4 / 12112 |
| https://github.com/GPP-Woo/GPP-publicatiebank | - | - |
| https://github.com/maykinmedia/open-klant | API token from the repository's development configuration (Authorization: Token) | - |
| https://github.com/maykinmedia/open-object | API token from the repository's development configuration (Authorization: Token) | - |
| https://github.com/maykinmedia/open-vtb | none | - |
| https://github.com/maykinmedia/referentielijsten | none | - |
| https://github.com/open-formulieren/open-forms | - | - |
| https://github.com/open-zaak/open-notificaties | - | - |
| https://github.com/open-zaak/open-zaak | ZGW JWT (HS256) for client admin from the repository's development configuration | - |
| https://github.com/open-zaak/vng-selectielijst | none | - |
| https://gitlab.com/digilab.overheid.nl/ecosystem/ftv/open-ftv | none | - |
| https://gitlab.com/rinis-oss/fsc/open-fsc | - | - |

## Same machine: components against the references

### ConductionNL/buildiq against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/buildiq development a962186ed791, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

| operation | VUs | ConductionNL/buildiq p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 62 | 3.7 | 188 | 6.8 | 3.04 | 300 | 4 | 4.84 |
| list | 10 | 293 | 9.3 | 547 | 15.2 | 1.87 | 970 | 7.9 | 3.32 |
| list | 50 | 3551 | 9 | 1939 | 15.2 | 0.55 | 2933 | 8.1 | 0.83 |
| list | 100 | 7596 | 9.2 | 4013 | 16.1 | 0.53 | 6401 | 8.3 | 0.84 |
| search | 1 | 51 | 3.7 | 10 | 6.8 | 0.19 | 35 | 4 | 0.68 |
| search | 10 | 256 | 9.3 | 186 | 15.2 | 0.73 | 709 | 7.9 | 2.77 |
| search | 50 | 1667 | 9 | 1325 | 15.2 | 0.8 | 2410 | 8.1 | 1.45 |
| search | 100 | 3236 | 9.2 | 3388 | 16.1 | 1.05 | 5705 | 8.3 | 1.76 |
| read | 1 | 63 | 3.7 | 16 | 6.8 | 0.26 | 48 | 4 | 0.77 |
| read | 10 | 305 | 9.3 | 276 | 15.2 | 0.91 | 721 | 7.9 | 2.36 |
| read | 50 | 1978 | 9 | 1044 | 15.2 | 0.53 | 2038 | 8.1 | 1.03 |
| read | 100 | 3938 | 9.2 | 1642 | 16.1 | 0.42 | 2451 | 8.3 | 0.62 |
| create | 1 | 101 | 3.7 | 23 | 6.8 | 0.22 | 52 | 4 | 0.51 |
| create | 10 | 463 | 9.3 | 411 | 15.2 | 0.89 | 767 | 7.9 | 1.66 |
| create | 50 | 2859 | 9 | 1284 | 15.2 | 0.45 | 2563 | 8.1 | 0.9 |
| create | 100 | 5425 | 9.2 | 3011 | 16.1 | 0.56 | 3128 | 8.3 | 0.58 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

#### Per level, every operation together

| VUs | ConductionNL/buildiq req/s | p50 / p95 / p99 ms | errors | 5xx | req/s 1st / 2nd half | maykinmedia/open-klant req/s | ratio | p95 ms | errors | req/s 1st / 2nd half | open-zaak/open-zaak req/s | ratio | p95 ms | errors | req/s 1st / 2nd half |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 14.9 | 60 / 99 / 110 | 0% | 0 | 14.9 / 14.83 | 27.3 | 0.55 | 113 | 0% | 27.63 / 26.9 | 15.9 | 0.94 | 96 | 0% | 15.87 / 15.87 |
| 10 | 37.3 | 249 / 419 / 471 | 0.09% | 2 | 37.27 / 37.4 | 60.9 | 0.61 | 440 | 0% | 61.13 / 60.6 | 31.6 | 1.18 | 865 | 0% | 32.17 / 31.03 |
| 50 | 35.9 | 1332 / 2596 / 4952 | 0.32% | 7 | 34.83 / 37.03 | 60.7 | 0.59 | 1500 | 0% | 60.4 / 61.07 | 32.3 | 1.11 | 2694 | 0% | 31.5 / 33.03 |
| 100 | 36.7 | 2710 / 5024 / 8610 | 0% | 0 | 35.03 / 38.3 | 64.3 | 0.57 | 3549 | 0% | 58.9 / 69.63 | 33.3 | 1.1 | 5902 | 0% | 32.33 / 34.33 |

Ratio: the component's req/s over the reference's; above 1 the component serves more. A level drops when its second half has 15% or fewer req/s than its first. "k6 suspect": k6 itself may have limited the load.

#### Capacity

The highest stepped request rate with p95 of every operation under 1000 ms, under 1% errors, at least 95% of the target rate reached.

| run | capacity req/s | component over this | how it ended |
|---|---|---|---|
| ConductionNL/buildiq | 32 | - | 32 req/s; broke at 40 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 36.7 req/s, worst p95 1941 ms, 0% errors, 25 iterations dropped) |
| maykinmedia/open-klant | 60 | 0.53 | 60 req/s; broke at 80 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 68.4 req/s, worst p95 2489 ms, 0% errors, 88 iterations dropped) |
| open-zaak/open-zaak | 24 | 1.33 | 24 req/s; broke at 32 req/s: p95 of an operation at 1000 ms or more (reached 31.6 req/s, worst p95 1085 ms, 0% errors, 4 iterations dropped) |

#### Grade

| run | grade | response time | p95 at 1 user, stars per operation | load | Apdex at 10 users (T 200 ms) | stress, not graded: Apdex at 50 and 100 users |
|---|---|---|---|---|---|---|
| ConductionNL/buildiq | 2.9 | 3.8 | list 62 ms 4, search 51 ms 4, read 63 ms 4, create 101 ms 3 | 2 | 0.58 Poor | 50: 0.08 Unacceptable, 100: 0.02 Unacceptable |
| maykinmedia/open-klant | 3.5 | 4 | list 188 ms 3, search 10 ms 5, read 16 ms 5, create 23 ms 5 | 3 | 0.84 Fair | 50: 0.27 Unacceptable, 100: 0.07 Unacceptable |
| open-zaak/open-zaak | 2.5 | 3 | list 300 ms 2, search 35 ms 5, read 48 ms 5, create 52 ms 4 | 2 | 0.65 Poor | 50: 0.02 Unacceptable, 100: 0.00 Unacceptable |

Not published. Response time: stars per operation from its p95 at 1 user (5 at 50 ms or less, 4 at 100, 3 at 200, 2 at 500, 1 at 1000, 0 above). Load: the stars of the Apdex of every request at 10 users with T = 200 ms, failed requests counted frustrated, in the specification's bands (Excellent 5, Good 4, Fair 3, Poor 2, Unacceptable 1); * marks fewer than 100 requests. The virtual users send requests back to back, so 50 and 100 users measure saturation; their Apdex is shown, not graded. Operations, and response time with load, are combined by the mean, capped at the weakest part + 1.

#### Limits the runs ran into

- ConductionNL/buildiq: 2 5xx response(s) at 10 VUs; 7 5xx response(s) at 50 VUs
- maykinmedia/open-klant: benchmark-maykinmedia-open-klant-celery was killed for memory (OOMKilled); benchmark-maykinmedia-open-klant-web: uWSGI listen queue full, 2 log line(s), first: {"source": "uwsgi", "type": "server", "timestamp": "2026-12-12T13:15:30+0000", "msg": "Sat Dec 12 13:15:30 2026 - *** uWSGI listen queue of socket \"127.0.0.1:45905\" (fd: 8) full !!! (101/100) ***", 
- open-zaak/open-zaak: no OOM kill, restart, logged limit, 5xx or lost request

### ConductionNL/decidiq against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/decidiq development 9553c33640eb, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

| operation | VUs | ConductionNL/decidiq p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 73 | 3.5 | 184 | 7.1 | 2.54 | 296 | 4 | 4.08 |
| list | 10 | 343 | 8.8 | 527 | 15.4 | 1.54 | 932 | 8 | 2.72 |
| list | 50 | 4618 | 8.4 | 1710 | 15.5 | 0.37 | 3300 | 8.3 | 0.71 |
| list | 100 | 7631 | 8.6 | 4010 | 16.2 | 0.53 | 7221 | 8.3 | 0.95 |
| search | 1 | 56 | 3.5 | 9 | 7.1 | 0.17 | 35 | 4 | 0.62 |
| search | 10 | 269 | 8.8 | 184 | 15.4 | 0.68 | 625 | 8 | 2.32 |
| search | 50 | 1831 | 8.4 | 1142 | 15.5 | 0.62 | 2484 | 8.3 | 1.36 |
| search | 100 | 3801 | 8.6 | 3353 | 16.2 | 0.88 | 6256 | 8.3 | 1.65 |
| read | 1 | 64 | 3.5 | 16 | 7.1 | 0.24 | 48 | 4 | 0.75 |
| read | 10 | 303 | 8.8 | 272 | 15.4 | 0.9 | 778 | 8 | 2.56 |
| read | 50 | 2013 | 8.4 | 999 | 15.5 | 0.5 | 1792 | 8.3 | 0.89 |
| read | 100 | 4389 | 8.6 | 1676 | 16.2 | 0.38 | 2481 | 8.3 | 0.57 |
| create | 1 | 106 | 3.5 | 21 | 7.1 | 0.2 | 51 | 4 | 0.48 |
| create | 10 | 473 | 8.8 | 416 | 15.4 | 0.88 | 822 | 8 | 1.74 |
| create | 50 | 3040 | 8.4 | 1290 | 15.5 | 0.42 | 2241 | 8.3 | 0.74 |
| create | 100 | 6205 | 8.6 | 2849 | 16.2 | 0.46 | 3068 | 8.3 | 0.49 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

#### Per level, every operation together

| VUs | ConductionNL/decidiq req/s | p50 / p95 / p99 ms | errors | 5xx | req/s 1st / 2nd half | maykinmedia/open-klant req/s | ratio | p95 ms | errors | req/s 1st / 2nd half | open-zaak/open-zaak req/s | ratio | p95 ms | errors | req/s 1st / 2nd half |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 13.9 | 68 / 103 / 107 | 0% | 0 | 13.83 / 13.9 | 28.3 | 0.49 | 111 | 0% | 28.43 / 28.23 | 16.1 | 0.86 | 98 | 0% | 16.27 / 16 |
| 10 | 35.1 | 272 / 440 / 481 | 0.05% | 1 | 35.07 / 35.2 | 61.6 | 0.57 | 440 | 0% | 61.63 / 61.57 | 31.9 | 1.1 | 825 | 0% | 32.27 / 31.47 |
| 50 | 33.6 | 1420 / 2713 / 5102 | 0.3% | 6 | 32.67 / 34.53 | 61.9 | 0.54 | 1400 | 0% | 61.47 / 62.4 | 33.2 | 1.01 | 2815 | 0% | 33.87 / 32.53 |
| 100 | 34.5 | 2833 / 5622 / 9730 | 0.05% | 1 | 32.33 / 36.73 | 64.6 | 0.53 | 3494 | 0% | 59.8 / 69.4 | 33.3 | 1.04 | 6403 | 0% | 31.83 / 34.83 |

Ratio: the component's req/s over the reference's; above 1 the component serves more. A level drops when its second half has 15% or fewer req/s than its first. "k6 suspect": k6 itself may have limited the load.

#### Capacity

The highest stepped request rate with p95 of every operation under 1000 ms, under 1% errors, at least 95% of the target rate reached.

| run | capacity req/s | component over this | how it ended |
|---|---|---|---|
| ConductionNL/decidiq | 32 | - | 32 req/s; broke at 40 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 35.6 req/s, worst p95 2474 ms, 0% errors, 34 iterations dropped) |
| maykinmedia/open-klant | 60 | 0.53 | 60 req/s; broke at 80 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 67.6 req/s, worst p95 2441 ms, 0% errors, 93 iterations dropped) |
| open-zaak/open-zaak | 32 | 1 | 32 req/s; broke at 40 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 34.8 req/s, worst p95 2233 ms, 0% errors, 40 iterations dropped) |

#### Grade

| run | grade | response time | p95 at 1 user, stars per operation | load | Apdex at 10 users (T 200 ms) | stress, not graded: Apdex at 50 and 100 users |
|---|---|---|---|---|---|---|
| ConductionNL/decidiq | 2.9 | 3.8 | list 73 ms 4, search 56 ms 4, read 64 ms 4, create 106 ms 3 | 2 | 0.56 Poor | 50: 0.07 Unacceptable, 100: 0.02 Unacceptable |
| maykinmedia/open-klant | 3.5 | 4 | list 184 ms 3, search 9 ms 5, read 16 ms 5, create 21 ms 5 | 3 | 0.84 Fair | 50: 0.27 Unacceptable, 100: 0.08 Unacceptable |
| open-zaak/open-zaak | 2.5 | 3 | list 296 ms 2, search 35 ms 5, read 48 ms 5, create 51 ms 4 | 2 | 0.65 Poor | 50: 0.02 Unacceptable, 100: 0.00 Unacceptable |

Not published. Response time: stars per operation from its p95 at 1 user (5 at 50 ms or less, 4 at 100, 3 at 200, 2 at 500, 1 at 1000, 0 above). Load: the stars of the Apdex of every request at 10 users with T = 200 ms, failed requests counted frustrated, in the specification's bands (Excellent 5, Good 4, Fair 3, Poor 2, Unacceptable 1); * marks fewer than 100 requests. The virtual users send requests back to back, so 50 and 100 users measure saturation; their Apdex is shown, not graded. Operations, and response time with load, are combined by the mean, capped at the weakest part + 1.

#### Limits the runs ran into

- ConductionNL/decidiq: 1 5xx response(s) at 10 VUs; 6 5xx response(s) at 50 VUs; 1 5xx response(s) at 100 VUs
- maykinmedia/open-klant: benchmark-maykinmedia-open-klant-celery was killed for memory (OOMKilled); benchmark-maykinmedia-open-klant-celery stopped during the load (exited, exit 137); benchmark-maykinmedia-open-klant-web: uWSGI listen queue full, 5 log line(s), first: {"source": "uwsgi", "type": "server", "timestamp": "2026-12-12T13:14:50+0000", "msg": "Sat Dec 12 13:14:50 2026 - *** uWSGI listen queue of socket \"127.0.0.1:42421\" (fd: 8) full !!! (100/100) ***", 
- open-zaak/open-zaak: no OOM kill, restart, logged limit, 5xx or lost request

### ConductionNL/dossiq against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/dossiq development 90c106b38274, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

| operation | VUs | ConductionNL/dossiq p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 71 | 2 | 186 | 6.9 | 2.64 | 307 | 4 | 4.35 |
| list | 10 | 425 | 4.2 | 523 | 15.3 | 1.23 | 989 | 7.7 | 2.33 |
| list | 50 | 28831 | 1.8 | 1810 | 15.7 | 0.06 | 2901 | 8.3 | 0.1 |
| list | 100 | 30001 | 1.7 | 3788 | 16.2 | 0.13 | 6398 | 8.4 | 0.21 |
| search | 1 | 58 | 2 | 10 | 6.9 | 0.17 | 34 | 4 | 0.58 |
| search | 10 | 375 | 4.2 | 186 | 15.3 | 0.5 | 688 | 7.7 | 1.84 |
| search | 50 | 30001 | 1.7 | 1199 | 15.7 | 0.04 | 2391 | 8.3 | 0.08 |
| search | 100 | 30000 | 1.7 | 3188 | 16.2 | 0.11 | 5672 | 8.4 | 0.19 |
| read | 1 | 68 | 2 | 16 | 6.9 | 0.23 | 47 | 4 | 0.69 |
| read | 10 | 417 | 4.2 | 275 | 15.3 | 0.66 | 789 | 7.7 | 1.89 |
| read | 50 | 30001 | 1.5 | 989 | 15.7 | 0.03 | 2203 | 8.3 | 0.07 |
| read | 100 | 30001 | 0 | 1710 | 16.2 | 0.06 | 2293 | 8.4 | 0.08 |
| create | 1 | 326 | 2 | 22 | 6.9 | 0.07 | 49 | 4 | 0.15 |
| create | 10 | 1862 | 4.2 | 442 | 15.3 | 0.24 | 866 | 7.7 | 0.47 |
| create | 50 | 30001 | 1.1 | 1273 | 15.7 | 0.04 | 2201 | 8.3 | 0.07 |
| create | 100 | - | - | 2765 | 16.2 | - | 3101 | 8.4 | - |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

#### Per level, every operation together

| VUs | ConductionNL/dossiq req/s | p50 / p95 / p99 ms | errors | 5xx | req/s 1st / 2nd half | maykinmedia/open-klant req/s | ratio | p95 ms | errors | req/s 1st / 2nd half | open-zaak/open-zaak req/s | ratio | p95 ms | errors | req/s 1st / 2nd half |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 7.9 | 67 / 322 / 327 | 0% | 0 | 7.97 / 7.77 | 27.7 | 0.28 | 112 | 0% | 27.63 / 27.83 | 16.1 | 0.49 | 96 | 0% | 16.43 / 15.7 |
| 10 | 16.7 | 343 / 1701 / 1876 | 0.1% | 1 | 17.1 / 16.23 | 61.3 | 0.27 | 448 | 0% | 60.23 / 62.43 | 30.9 | 0.54 | 870 | 0% | 31.43 / 30.3 |
| 50 | 6.1 | 5216 / 30001 / 30001 | 17.36% | 4 | 8.43 / 3.67 drops 56% | 62.7 | 0.1 | 1412 | 0% | 62.6 / 62.87 | 33.1 | 0.18 | 2599 | 0% | 33.6 / 32.53 |
| 100 | 3.4 | 30000 / 30001 / 30001 | 99.5% | 0 | 3.37 / 3.33 | 64.9 | 0.05 | 3386 | 0% | 62.07 / 67.67 | 33.7 | 0.1 | 5914 | 0% | 32.63 / 34.83 |

Ratio: the component's req/s over the reference's; above 1 the component serves more. A level drops when its second half has 15% or fewer req/s than its first. "k6 suspect": k6 itself may have limited the load.

#### Capacity

The highest stepped request rate with p95 of every operation under 1000 ms, under 1% errors, at least 95% of the target rate reached.

| run | capacity req/s | component over this | how it ended |
|---|---|---|---|
| ConductionNL/dossiq | - | - | below the first step; broke at 4 req/s: p95 of an operation at 1000 ms or more, 1% or more errors, less than 95% of the target rate reached (reached 0.2 req/s, worst p95 30001 ms, 100% errors, 21 iterations dropped) |
| maykinmedia/open-klant | 60 | - | 60 req/s; broke at 80 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 68.7 req/s, worst p95 2265 ms, 0% errors, 86 iterations dropped) |
| open-zaak/open-zaak | 32 | - | 32 req/s; broke at 40 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 34.3 req/s, worst p95 2509 ms, 0% errors, 44 iterations dropped) |

#### Grade

| run | grade | response time | p95 at 1 user, stars per operation | load | Apdex at 10 users (T 200 ms) | stress, not graded: Apdex at 50 and 100 users |
|---|---|---|---|---|---|---|
| ConductionNL/dossiq | 2 | 3 | list 71 ms 4, search 58 ms 4, read 68 ms 4, create 326 ms 2 | 1 | 0.39 Unacceptable | 50: 0.09 Unacceptable, 100: 0.00 Unacceptable |
| maykinmedia/open-klant | 3.5 | 4 | list 186 ms 3, search 10 ms 5, read 16 ms 5, create 22 ms 5 | 3 | 0.84 Fair | 50: 0.28 Unacceptable, 100: 0.09 Unacceptable |
| open-zaak/open-zaak | 2.5 | 3 | list 307 ms 2, search 34 ms 5, read 47 ms 5, create 49 ms 5 | 2 | 0.63 Poor | 50: 0.01 Unacceptable, 100: 0.01 Unacceptable |

Not published. Response time: stars per operation from its p95 at 1 user (5 at 50 ms or less, 4 at 100, 3 at 200, 2 at 500, 1 at 1000, 0 above). Load: the stars of the Apdex of every request at 10 users with T = 200 ms, failed requests counted frustrated, in the specification's bands (Excellent 5, Good 4, Fair 3, Poor 2, Unacceptable 1); * marks fewer than 100 requests. The virtual users send requests back to back, so 50 and 100 users measure saturation; their Apdex is shown, not graded. Operations, and response time with load, are combined by the mean, capped at the weakest part + 1.

#### Limits the runs ran into

- ConductionNL/dossiq: benchmark-conductionnl-dossiq-nextcloud was killed for memory (OOMKilled); benchmark-conductionnl-dossiq-nextcloud: 6 process(es) killed for memory (cgroup oom_kill); benchmark-conductionnl-dossiq-nextcloud: Apache MaxRequestWorkers reached, 1 log line(s), first: [Sat Dec 12 12:57:14.531972 2026] [mpm_prefork:error] [pid 1:tid 1] AH00161: server reached MaxRequestWorkers setting, consider raising the MaxRequestWorkers setting; benchmark-conductionnl-dossiq-pgbouncer: PgBouncer pool wait timeout, 44 log line(s), first: 2026-12-12 12:59:38.358 UTC [1] LOG C-0xff158ef0cfe8: nextcloud/oc_admin@10.247.124.5:38772 closing because: query_wait_timeout (age=169s); 1 5xx response(s) at 10 VUs; 4 5xx response(s) at 50 VUs; 59 request(s) without a response (timeout or refused) at 50 VUs; 200 request(s) without a response (timeout or refused) at 100 VUs
- maykinmedia/open-klant: benchmark-maykinmedia-open-klant-celery was killed for memory (OOMKilled); benchmark-maykinmedia-open-klant-web: uWSGI listen queue full, 2 log line(s), first: {"source": "uwsgi", "type": "server", "timestamp": "2026-12-12T13:13:46+0000", "msg": "Sat Dec 12 13:13:46 2026 - *** uWSGI listen queue of socket \"127.0.0.1:38923\" (fd: 8) full !!! (100/100) ***", 
- open-zaak/open-zaak: no OOM kill, restart, logged limit, 5xx or lost request

### ConductionNL/filinq against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/filinq development 0db22da4585e, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

| operation | VUs | ConductionNL/filinq p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 61 | 4 | 168 | 7.5 | 2.76 | 274 | 4.3 | 4.51 |
| list | 10 | 284 | 9.9 | 494 | 16.4 | 1.74 | 898 | 8.5 | 3.16 |
| list | 50 | 3662 | 9.6 | 1632 | 16.9 | 0.45 | 3025 | 9 | 0.83 |
| list | 100 | 7280 | 9.6 | 3566 | 17.2 | 0.49 | 5817 | 9.9 | 0.8 |
| search | 1 | 51 | 4 | 9 | 7.5 | 0.17 | 32 | 4.3 | 0.62 |
| search | 10 | 243 | 9.9 | 174 | 16.4 | 0.71 | 624 | 8.5 | 2.56 |
| search | 50 | 1698 | 9.6 | 1071 | 16.9 | 0.63 | 2696 | 9 | 1.59 |
| search | 100 | 3721 | 9.6 | 3005 | 17.2 | 0.81 | 5204 | 9.9 | 1.4 |
| read | 1 | 63 | 4 | 15 | 7.5 | 0.23 | 44 | 4.3 | 0.7 |
| read | 10 | 300 | 9.9 | 260 | 16.4 | 0.87 | 720 | 8.5 | 2.4 |
| read | 50 | 2039 | 9.6 | 904 | 16.9 | 0.44 | 1962 | 9 | 0.96 |
| read | 100 | 4277 | 9.6 | 1794 | 17.2 | 0.42 | 2312 | 9.9 | 0.54 |
| create | 1 | 87 | 4 | 20 | 7.5 | 0.23 | 46 | 4.3 | 0.53 |
| create | 10 | 394 | 9.9 | 387 | 16.4 | 0.98 | 718 | 8.5 | 1.82 |
| create | 50 | 2599 | 9.6 | 1174 | 16.9 | 0.45 | 2016 | 9 | 0.78 |
| create | 100 | 5712 | 9.6 | 2798 | 17.2 | 0.49 | 2988 | 9.9 | 0.52 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

#### Per level, every operation together

| VUs | ConductionNL/filinq req/s | p50 / p95 / p99 ms | errors | 5xx | req/s 1st / 2nd half | maykinmedia/open-klant req/s | ratio | p95 ms | errors | req/s 1st / 2nd half | open-zaak/open-zaak req/s | ratio | p95 ms | errors | req/s 1st / 2nd half |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 15.9 | 59 / 85 / 87 | 0% | 0 | 15.87 / 15.87 | 29.8 | 0.53 | 110 | 0% | 30.03 / 29.57 | 17 | 0.93 | 92 | 0% | 16.97 / 17.03 |
| 10 | 39.7 | 241 / 371 / 396 | 0% | 0 | 39.43 / 40.03 | 65.5 | 0.61 | 405 | 0% | 66.03 / 65.03 | 34 | 1.17 | 785 | 0% | 34.43 / 33.57 |
| 50 | 38.2 | 1247 / 2322 / 5126 | 0.04% | 1 | 37.2 / 39.2 | 67.7 | 0.56 | 1290 | 0% | 67.57 / 67.9 | 35.8 | 1.07 | 2605 | 0% | 34.97 / 36.63 |
| 100 | 38.2 | 2597 / 4966 / 7854 | 0.04% | 1 | 35.87 / 40.53 | 68.9 | 0.55 | 3193 | 0% | 69.4 / 68.47 | 39.5 | 0.97 | 5306 | 0% | 34.57 / 44.5 |

Ratio: the component's req/s over the reference's; above 1 the component serves more. A level drops when its second half has 15% or fewer req/s than its first. "k6 suspect": k6 itself may have limited the load.

#### Capacity

The highest stepped request rate with p95 of every operation under 1000 ms, under 1% errors, at least 95% of the target rate reached.

| run | capacity req/s | component over this | how it ended |
|---|---|---|---|
| ConductionNL/filinq | 40 | - | 40 req/s; broke at 50 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 41.5 req/s, worst p95 3315 ms, 0% errors, 64 iterations dropped) |
| maykinmedia/open-klant | 60 | 0.67 | 60 req/s; broke at 80 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 71.1 req/s, worst p95 1812 ms, 0% errors, 67 iterations dropped) |
| open-zaak/open-zaak | 32 | 1.25 | 32 req/s; broke at 40 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 36.9 req/s, worst p95 1583 ms, 0% errors, 24 iterations dropped) |

#### Grade

| run | grade | response time | p95 at 1 user, stars per operation | load | Apdex at 10 users (T 200 ms) | stress, not graded: Apdex at 50 and 100 users |
|---|---|---|---|---|---|---|
| ConductionNL/filinq | 3 | 4 | list 61 ms 4, search 51 ms 4, read 63 ms 4, create 87 ms 4 | 2 | 0.60 Poor | 50: 0.10 Unacceptable, 100: 0.03 Unacceptable |
| maykinmedia/open-klant | 4 | 4 | list 168 ms 3, search 9 ms 5, read 15 ms 5, create 20 ms 5 | 4 | 0.85 Good | 50: 0.32 Unacceptable, 100: 0.11 Unacceptable |
| open-zaak/open-zaak | 2.5 | 3 | list 274 ms 2, search 32 ms 5, read 44 ms 5, create 46 ms 5 | 2 | 0.69 Poor | 50: 0.03 Unacceptable, 100: 0.00 Unacceptable |

Not published. Response time: stars per operation from its p95 at 1 user (5 at 50 ms or less, 4 at 100, 3 at 200, 2 at 500, 1 at 1000, 0 above). Load: the stars of the Apdex of every request at 10 users with T = 200 ms, failed requests counted frustrated, in the specification's bands (Excellent 5, Good 4, Fair 3, Poor 2, Unacceptable 1); * marks fewer than 100 requests. The virtual users send requests back to back, so 50 and 100 users measure saturation; their Apdex is shown, not graded. Operations, and response time with load, are combined by the mean, capped at the weakest part + 1.

#### Limits the runs ran into

- ConductionNL/filinq: 1 5xx response(s) at 50 VUs; 1 5xx response(s) at 100 VUs
- maykinmedia/open-klant: benchmark-maykinmedia-open-klant-celery was killed for memory (OOMKilled); benchmark-maykinmedia-open-klant-celery stopped during the load (exited, exit 137)
- open-zaak/open-zaak: no OOM kill, restart, logged limit, 5xx or lost request

### ConductionNL/hermiq against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/hermiq development 4261def96fb1, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

| operation | VUs | ConductionNL/hermiq p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 70 | 3.8 | 177 | 7.1 | 2.54 | 273 | 4.4 | 3.93 |
| list | 10 | 317 | 9.4 | 532 | 15.2 | 1.68 | 841 | 8.9 | 2.65 |
| list | 50 | 3352 | 9.1 | 1778 | 16.7 | 0.53 | 2993 | 9.1 | 0.89 |
| list | 100 | 8064 | 9.3 | 3687 | 16.9 | 0.46 | 5984 | 10 | 0.74 |
| search | 1 | 54 | 3.8 | 9 | 7.1 | 0.17 | 32 | 4.4 | 0.59 |
| search | 10 | 264 | 9.4 | 188 | 15.2 | 0.71 | 509 | 8.9 | 1.93 |
| search | 50 | 1806 | 9.1 | 1181 | 16.7 | 0.65 | 2495 | 9.1 | 1.38 |
| search | 100 | 3647 | 9.3 | 3098 | 16.9 | 0.85 | 5277 | 10 | 1.45 |
| read | 1 | 63 | 3.8 | 15 | 7.1 | 0.24 | 43 | 4.4 | 0.69 |
| read | 10 | 299 | 9.4 | 268 | 15.2 | 0.89 | 667 | 8.9 | 2.23 |
| read | 50 | 1951 | 9.1 | 891 | 16.7 | 0.46 | 1547 | 9.1 | 0.79 |
| read | 100 | 3802 | 9.3 | 1507 | 16.9 | 0.4 | 2065 | 10 | 0.54 |
| create | 1 | 93 | 3.8 | 20 | 7.1 | 0.22 | 45 | 4.4 | 0.49 |
| create | 10 | 416 | 9.4 | 411 | 15.2 | 0.99 | 713 | 8.9 | 1.71 |
| create | 50 | 2552 | 9.1 | 1103 | 16.7 | 0.43 | 2121 | 9.1 | 0.83 |
| create | 100 | 5378 | 9.3 | 2590 | 16.9 | 0.48 | 2893 | 10 | 0.54 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

#### Per level, every operation together

| VUs | ConductionNL/hermiq req/s | p50 / p95 / p99 ms | errors | 5xx | req/s 1st / 2nd half | maykinmedia/open-klant req/s | ratio | p95 ms | errors | req/s 1st / 2nd half | open-zaak/open-zaak req/s | ratio | p95 ms | errors | req/s 1st / 2nd half |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 15 | 63 / 90 / 93 | 0% | 0 | 14.93 / 15.07 | 28.4 | 0.53 | 111 | 0% | 28.07 / 28.73 | 17.5 | 0.86 | 90 | 0% | 17.67 / 17.27 |
| 10 | 37.4 | 264 / 391 / 421 | 0.04% | 1 | 37.07 / 37.73 | 60.8 | 0.62 | 448 | 0% | 62.73 / 58.87 | 35.4 | 1.06 | 713 | 0% | 35.9 / 34.9 |
| 50 | 36.3 | 1341 / 2383 / 4835 | 0.37% | 8 | 35.07 / 37.47 | 66.9 | 0.54 | 1372 | 0% | 64.47 / 69.27 | 36.3 | 1 | 2587 | 0% | 35.23 / 37.43 |
| 100 | 37.3 | 2699 / 4959 / 9439 | 0.04% | 1 | 34.97 / 39.7 | 67.4 | 0.55 | 3192 | 0% | 68.33 / 66.47 | 39.9 | 0.93 | 5400 | 0% | 35.13 / 44.73 |

Ratio: the component's req/s over the reference's; above 1 the component serves more. A level drops when its second half has 15% or fewer req/s than its first. "k6 suspect": k6 itself may have limited the load.

#### Capacity

The highest stepped request rate with p95 of every operation under 1000 ms, under 1% errors, at least 95% of the target rate reached.

| run | capacity req/s | component over this | how it ended |
|---|---|---|---|
| ConductionNL/hermiq | 32 | - | 32 req/s; broke at 40 req/s: p95 of an operation at 1000 ms or more (reached 38.5 req/s, worst p95 1146 ms, 0% errors, 12 iterations dropped) |
| maykinmedia/open-klant | 60 | 0.53 | 60 req/s; broke at 80 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 73.1 req/s, worst p95 1579 ms, 0% errors, 53 iterations dropped) |
| open-zaak/open-zaak | 32 | 1 | 32 req/s; broke at 40 req/s: p95 of an operation at 1000 ms or more (reached 38.5 req/s, worst p95 1140 ms, 0% errors, 12 iterations dropped) |

#### Grade

| run | grade | response time | p95 at 1 user, stars per operation | load | Apdex at 10 users (T 200 ms) | stress, not graded: Apdex at 50 and 100 users |
|---|---|---|---|---|---|---|
| ConductionNL/hermiq | 3 | 4 | list 70 ms 4, search 54 ms 4, read 63 ms 4, create 93 ms 4 | 2 | 0.56 Poor | 50: 0.08 Unacceptable, 100: 0.02 Unacceptable |
| maykinmedia/open-klant | 3.5 | 4 | list 177 ms 3, search 9 ms 5, read 15 ms 5, create 20 ms 5 | 3 | 0.83 Fair | 50: 0.32 Unacceptable, 100: 0.10 Unacceptable |
| open-zaak/open-zaak | 3 | 3 | list 273 ms 2, search 32 ms 5, read 43 ms 5, create 45 ms 5 | 3 | 0.70 Fair | 50: 0.05 Unacceptable, 100: 0.00 Unacceptable |

Not published. Response time: stars per operation from its p95 at 1 user (5 at 50 ms or less, 4 at 100, 3 at 200, 2 at 500, 1 at 1000, 0 above). Load: the stars of the Apdex of every request at 10 users with T = 200 ms, failed requests counted frustrated, in the specification's bands (Excellent 5, Good 4, Fair 3, Poor 2, Unacceptable 1); * marks fewer than 100 requests. The virtual users send requests back to back, so 50 and 100 users measure saturation; their Apdex is shown, not graded. Operations, and response time with load, are combined by the mean, capped at the weakest part + 1.

#### Limits the runs ran into

- ConductionNL/hermiq: 1 5xx response(s) at 10 VUs; 8 5xx response(s) at 50 VUs; 1 5xx response(s) at 100 VUs
- maykinmedia/open-klant: benchmark-maykinmedia-open-klant-celery was killed for memory (OOMKilled); benchmark-maykinmedia-open-klant-celery stopped during the load (exited, exit 137)
- open-zaak/open-zaak: no OOM kill, restart, logged limit, 5xx or lost request

### ConductionNL/humaniq against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/humaniq development 76b3c99117b7, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

| operation | VUs | ConductionNL/humaniq p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 69 | 1.7 | 166 | 7.5 | 2.42 | 241 | 4.4 | 3.51 |
| list | 10 | 425 | 3.4 | 469 | 17.4 | 1.11 | 807 | 8.9 | 1.9 |
| list | 50 | 6515 | 3.5 | 1488 | 17.4 | 0.23 | 2782 | 9.2 | 0.43 |
| list | 100 | 30001 | 2.4 | 3503 | 17.9 | 0.12 | 5895 | 10 | 0.2 |
| search | 1 | 54 | 1.7 | 9 | 7.5 | 0.17 | 31 | 4.4 | 0.58 |
| search | 10 | 363 | 3.4 | 131 | 17.4 | 0.36 | 577 | 8.9 | 1.59 |
| search | 50 | 3747 | 3.5 | 963 | 17.4 | 0.26 | 2380 | 9.2 | 0.64 |
| search | 100 | 30001 | 2.2 | 2944 | 17.9 | 0.1 | 5259 | 10 | 0.18 |
| read | 1 | 62 | 1.7 | 15 | 7.5 | 0.24 | 42 | 4.4 | 0.68 |
| read | 10 | 406 | 3.4 | 228 | 17.4 | 0.56 | 683 | 8.9 | 1.68 |
| read | 50 | 5082 | 3.5 | 969 | 17.4 | 0.19 | 1621 | 9.2 | 0.32 |
| read | 100 | 30001 | 2 | 1680 | 17.9 | 0.06 | 1944 | 10 | 0.06 |
| create | 1 | 444 | 1.7 | 20 | 7.5 | 0.05 | 45 | 4.4 | 0.1 |
| create | 10 | 2594 | 3.4 | 360 | 17.4 | 0.14 | 703 | 8.9 | 0.27 |
| create | 50 | 12945 | 3.3 | 1085 | 17.4 | 0.08 | 2120 | 9.2 | 0.16 |
| create | 100 | 30001 | 1.6 | 2601 | 17.9 | 0.09 | 2410 | 10 | 0.08 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

#### Per level, every operation together

| VUs | ConductionNL/humaniq req/s | p50 / p95 / p99 ms | errors | 5xx | req/s 1st / 2nd half | maykinmedia/open-klant req/s | ratio | p95 ms | errors | req/s 1st / 2nd half | open-zaak/open-zaak req/s | ratio | p95 ms | errors | req/s 1st / 2nd half |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 6.8 | 62 / 430 / 445 | 0% | 0 | 6.93 / 6.67 | 29.8 | 0.23 | 111 | 0% | 29.5 / 30.1 | 17.7 | 0.38 | 89 | 0% | 17.77 / 17.7 |
| 10 | 13.4 | 322 / 2384 / 2607 | 0% | 0 | 13.7 / 13.1 | 69.7 | 0.19 | 389 | 0% | 68.87 / 70.47 | 35.7 | 0.38 | 720 | 0% | 35.87 / 35.6 |
| 50 | 13.7 | 2843 / 10789 / 13195 | 0.12% | 1 | 14.03 / 13.37 | 69.7 | 0.2 | 1232 | 0% | 68.87 / 70.6 | 36.8 | 0.37 | 2399 | 0% | 35.13 / 38.47 |
| 100 | 8.2 | 14054 / 30001 / 30001 | 26.37% | 0 | 9.77 / 6.67 drops 32% | 71.5 | 0.12 | 3045 | 0% | 69.5 / 73.43 | 40 | 0.21 | 5394 | 0% | 37.1 / 42.9 |

Ratio: the component's req/s over the reference's; above 1 the component serves more. A level drops when its second half has 15% or fewer req/s than its first. "k6 suspect": k6 itself may have limited the load.

#### Capacity

The highest stepped request rate with p95 of every operation under 1000 ms, under 1% errors, at least 95% of the target rate reached.

| run | capacity req/s | component over this | how it ended |
|---|---|---|---|
| ConductionNL/humaniq | 8 | - | 8 req/s; broke at 12 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 11.3 req/s, worst p95 3195 ms, 0% errors, 6 iterations dropped) |
| maykinmedia/open-klant | 60 | 0.13 | 60 req/s; broke at 80 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 72.7 req/s, worst p95 1633 ms, 0% errors, 55 iterations dropped) |
| open-zaak/open-zaak | 32 | 0.25 | 32 req/s; broke at 40 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 37.2 req/s, worst p95 1477 ms, 0% errors, 22 iterations dropped) |

#### Grade

| run | grade | response time | p95 at 1 user, stars per operation | load | Apdex at 10 users (T 200 ms) | stress, not graded: Apdex at 50 and 100 users |
|---|---|---|---|---|---|---|
| ConductionNL/humaniq | 2 | 3 | list 69 ms 4, search 54 ms 4, read 62 ms 4, create 444 ms 2 | 1 | 0.39 Unacceptable | 50: 0.06 Unacceptable, 100: 0.05 Unacceptable |
| maykinmedia/open-klant | 4 | 4 | list 166 ms 3, search 9 ms 5, read 15 ms 5, create 20 ms 5 | 4 | 0.86 Good | 50: 0.33 Unacceptable, 100: 0.11 Unacceptable |
| open-zaak/open-zaak | 3 | 3 | list 241 ms 2, search 31 ms 5, read 42 ms 5, create 45 ms 5 | 3 | 0.71 Fair | 50: 0.04 Unacceptable, 100: 0.00 Unacceptable |

Not published. Response time: stars per operation from its p95 at 1 user (5 at 50 ms or less, 4 at 100, 3 at 200, 2 at 500, 1 at 1000, 0 above). Load: the stars of the Apdex of every request at 10 users with T = 200 ms, failed requests counted frustrated, in the specification's bands (Excellent 5, Good 4, Fair 3, Poor 2, Unacceptable 1); * marks fewer than 100 requests. The virtual users send requests back to back, so 50 and 100 users measure saturation; their Apdex is shown, not graded. Operations, and response time with load, are combined by the mean, capped at the weakest part + 1.

#### Limits the runs ran into

- ConductionNL/humaniq: benchmark-conductionnl-humaniq-nextcloud: Apache MaxRequestWorkers reached, 1 log line(s), first: [Sat Dec 12 12:56:46.666822 2026] [mpm_prefork:error] [pid 1:tid 1] AH00161: server reached MaxRequestWorkers setting, consider raising the MaxRequestWorkers setting; 1 5xx response(s) at 50 VUs; 130 request(s) without a response (timeout or refused) at 100 VUs
- maykinmedia/open-klant: benchmark-maykinmedia-open-klant-celery was killed for memory (OOMKilled)
- open-zaak/open-zaak: no OOM kill, restart, logged limit, 5xx or lost request

### ConductionNL/integriq against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/integriq development 441d42fbfc81, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

| operation | VUs | ConductionNL/integriq p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 66 | 3.5 | 184 | 7 | 2.8 | 298 | 4.1 | 4.53 |
| list | 10 | 303 | 8.8 | 536 | 15.4 | 1.77 | 913 | 8.1 | 3.01 |
| list | 50 | 4465 | 8.5 | 1812 | 15.4 | 0.41 | 3138 | 8.3 | 0.7 |
| list | 100 | 7862 | 8.5 | 3986 | 16.2 | 0.51 | 6316 | 8.5 | 0.8 |
| search | 1 | 53 | 3.5 | 9 | 7 | 0.18 | 33 | 4.1 | 0.62 |
| search | 10 | 264 | 8.8 | 185 | 15.4 | 0.7 | 602 | 8.1 | 2.28 |
| search | 50 | 1860 | 8.5 | 1219 | 15.4 | 0.66 | 2394 | 8.3 | 1.29 |
| search | 100 | 4083 | 8.5 | 3387 | 16.2 | 0.83 | 5586 | 8.5 | 1.37 |
| read | 1 | 64 | 3.5 | 16 | 7 | 0.25 | 45 | 4.1 | 0.7 |
| read | 10 | 314 | 8.8 | 253 | 15.4 | 0.8 | 699 | 8.1 | 2.22 |
| read | 50 | 2146 | 8.5 | 994 | 15.4 | 0.46 | 1793 | 8.3 | 0.84 |
| read | 100 | 4641 | 8.5 | 1392 | 16.2 | 0.3 | 2409 | 8.5 | 0.52 |
| create | 1 | 110 | 3.5 | 21 | 7 | 0.19 | 48 | 4.1 | 0.44 |
| create | 10 | 499 | 8.8 | 402 | 15.4 | 0.81 | 835 | 8.1 | 1.67 |
| create | 50 | 3250 | 8.5 | 1216 | 15.4 | 0.37 | 2426 | 8.3 | 0.75 |
| create | 100 | 7072 | 8.5 | 3057 | 16.2 | 0.43 | 3270 | 8.5 | 0.46 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

#### Per level, every operation together

| VUs | ConductionNL/integriq req/s | p50 / p95 / p99 ms | errors | 5xx | req/s 1st / 2nd half | maykinmedia/open-klant req/s | ratio | p95 ms | errors | req/s 1st / 2nd half | open-zaak/open-zaak req/s | ratio | p95 ms | errors | req/s 1st / 2nd half |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 14 | 63 / 109 / 111 | 0% | 0 | 14.03 / 13.97 | 28.1 | 0.5 | 112 | 0% | 28.27 / 27.87 | 16.5 | 0.85 | 94 | 0% | 16.6 / 16.33 |
| 10 | 35.1 | 263 / 470 / 502 | 0.14% | 3 | 34.97 / 35.3 | 61.4 | 0.57 | 439 | 0% | 61.63 / 61.17 | 32.2 | 1.09 | 829 | 0% | 33.1 / 31.3 |
| 50 | 33.9 | 1392 / 2837 / 5426 | 0.25% | 5 | 32.9 / 34.97 | 61.6 | 0.55 | 1401 | 0% | 60.93 / 62.27 | 33.2 | 1.02 | 2691 | 0% | 34.2 / 32.2 |
| 100 | 34 | 2861 / 6064 / 9151 | 0% | 0 | 31.9 / 36.1 | 64.8 | 0.52 | 3528 | 0% | 60.7 / 68.9 | 33.8 | 1.01 | 5792 | 0% | 32.97 / 34.63 |

Ratio: the component's req/s over the reference's; above 1 the component serves more. A level drops when its second half has 15% or fewer req/s than its first. "k6 suspect": k6 itself may have limited the load.

#### Capacity

The highest stepped request rate with p95 of every operation under 1000 ms, under 1% errors, at least 95% of the target rate reached.

| run | capacity req/s | component over this | how it ended |
|---|---|---|---|
| ConductionNL/integriq | 32 | - | 32 req/s; broke at 40 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 35.2 req/s, worst p95 2648 ms, 0% errors, 37 iterations dropped) |
| maykinmedia/open-klant | 60 | 0.53 | 60 req/s; broke at 80 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 67.5 req/s, worst p95 2484 ms, 0% errors, 94 iterations dropped) |
| open-zaak/open-zaak | 32 | 1 | 32 req/s; broke at 40 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 35.2 req/s, worst p95 2078 ms, 0% errors, 37 iterations dropped) |

#### Grade

| run | grade | response time | p95 at 1 user, stars per operation | load | Apdex at 10 users (T 200 ms) | stress, not graded: Apdex at 50 and 100 users |
|---|---|---|---|---|---|---|
| ConductionNL/integriq | 2.9 | 3.8 | list 66 ms 4, search 53 ms 4, read 64 ms 4, create 110 ms 3 | 2 | 0.56 Poor | 50: 0.08 Unacceptable, 100: 0.02 Unacceptable |
| maykinmedia/open-klant | 3.5 | 4 | list 184 ms 3, search 9 ms 5, read 16 ms 5, create 21 ms 5 | 3 | 0.84 Fair | 50: 0.27 Unacceptable, 100: 0.11 Unacceptable |
| open-zaak/open-zaak | 2.5 | 3 | list 298 ms 2, search 33 ms 5, read 45 ms 5, create 48 ms 5 | 2 | 0.65 Poor | 50: 0.01 Unacceptable, 100: 0.01 Unacceptable |

Not published. Response time: stars per operation from its p95 at 1 user (5 at 50 ms or less, 4 at 100, 3 at 200, 2 at 500, 1 at 1000, 0 above). Load: the stars of the Apdex of every request at 10 users with T = 200 ms, failed requests counted frustrated, in the specification's bands (Excellent 5, Good 4, Fair 3, Poor 2, Unacceptable 1); * marks fewer than 100 requests. The virtual users send requests back to back, so 50 and 100 users measure saturation; their Apdex is shown, not graded. Operations, and response time with load, are combined by the mean, capped at the weakest part + 1.

#### Limits the runs ran into

- ConductionNL/integriq: 3 5xx response(s) at 10 VUs; 5 5xx response(s) at 50 VUs
- maykinmedia/open-klant: benchmark-maykinmedia-open-klant-celery was killed for memory (OOMKilled); benchmark-maykinmedia-open-klant-celery stopped during the load (exited, exit 137); benchmark-maykinmedia-open-klant-web: uWSGI listen queue full, 3 log line(s), first: {"source": "uwsgi", "type": "server", "timestamp": "2026-12-12T13:15:01+0000", "msg": "Sat Dec 12 13:15:01 2026 - *** uWSGI listen queue of socket \"127.0.0.1:35017\" (fd: 8) full !!! (101/100) ***", 
- open-zaak/open-zaak: no OOM kill, restart, logged limit, 5xx or lost request

### ConductionNL/larpinq against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/larpinq development 740727d10862, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

| operation | VUs | ConductionNL/larpinq p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 60 | 4.2 | 167 | 7.2 | 2.78 | 281 | 4.2 | 4.66 |
| list | 10 | 271 | 10.4 | 504 | 16.4 | 1.86 | 871 | 8.7 | 3.21 |
| list | 50 | 2500 | 10.1 | 1674 | 16.5 | 0.67 | 2718 | 9 | 1.09 |
| list | 100 | 5858 | 10.3 | 3614 | 16.5 | 0.62 | 5969 | 10 | 1.02 |
| search | 1 | 49 | 4.2 | 9 | 7.2 | 0.19 | 34 | 4.2 | 0.69 |
| search | 10 | 237 | 10.4 | 146 | 16.4 | 0.62 | 544 | 8.7 | 2.3 |
| search | 50 | 1487 | 10.1 | 1089 | 16.5 | 0.73 | 2282 | 9 | 1.53 |
| search | 100 | 3379 | 10.3 | 3036 | 16.5 | 0.9 | 5396 | 10 | 1.6 |
| read | 1 | 60 | 4.2 | 16 | 7.2 | 0.26 | 46 | 4.2 | 0.77 |
| read | 10 | 284 | 10.4 | 250 | 16.4 | 0.88 | 604 | 8.7 | 2.13 |
| read | 50 | 1786 | 10.1 | 999 | 16.5 | 0.56 | 1972 | 9 | 1.1 |
| read | 100 | 3841 | 10.3 | 1993 | 16.5 | 0.52 | 2214 | 10 | 0.58 |
| create | 1 | 84 | 4.2 | 21 | 7.2 | 0.25 | 50 | 4.2 | 0.59 |
| create | 10 | 384 | 10.4 | 400 | 16.4 | 1.04 | 746 | 8.7 | 1.94 |
| create | 50 | 2312 | 10.1 | 1251 | 16.5 | 0.54 | 2202 | 9 | 0.95 |
| create | 100 | 5178 | 10.3 | 2699 | 16.5 | 0.52 | 3092 | 10 | 0.6 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

#### Per level, every operation together

| VUs | ConductionNL/larpinq req/s | p50 / p95 / p99 ms | errors | 5xx | req/s 1st / 2nd half | maykinmedia/open-klant req/s | ratio | p95 ms | errors | req/s 1st / 2nd half | open-zaak/open-zaak req/s | ratio | p95 ms | errors | req/s 1st / 2nd half |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 16.6 | 57 / 82 / 85 | 0% | 0 | 16.8 / 16.4 | 28.9 | 0.57 | 112 | 0% | 28.57 / 29.17 | 16.8 | 0.99 | 97 | 0% | 17.1 / 16.5 |
| 10 | 41.6 | 225 / 358 / 392 | 0.08% | 2 | 41.9 / 41.3 | 65.5 | 0.63 | 417 | 0% | 66.4 / 64.67 | 34.7 | 1.2 | 744 | 0% | 35.6 / 33.73 |
| 50 | 40.4 | 1202 / 2124 / 4650 | 0.04% | 1 | 39.47 / 41.33 | 65.8 | 0.61 | 1375 | 0% | 66.4 / 65.2 | 36 | 1.12 | 2489 | 0% | 35.47 / 36.53 |
| 100 | 41.3 | 2497 / 4585 / 6886 | 0.04% | 1 | 39.4 / 43.13 | 66 | 0.63 | 3273 | 0% | 68.9 / 63.1 | 39.9 | 1.04 | 5475 | 0% | 34.93 / 44.8 |

Ratio: the component's req/s over the reference's; above 1 the component serves more. A level drops when its second half has 15% or fewer req/s than its first. "k6 suspect": k6 itself may have limited the load.

#### Capacity

The highest stepped request rate with p95 of every operation under 1000 ms, under 1% errors, at least 95% of the target rate reached.

| run | capacity req/s | component over this | how it ended |
|---|---|---|---|
| ConductionNL/larpinq | 32 | - | 32 req/s; broke at 40 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 37.2 req/s, worst p95 1717 ms, 0% errors, 22 iterations dropped) |
| maykinmedia/open-klant | 60 | 0.53 | 60 req/s; broke at 80 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 70.8 req/s, worst p95 2021 ms, 0% errors, 70 iterations dropped) |
| open-zaak/open-zaak | 24 | 1.33 | 24 req/s; broke at 32 req/s: p95 of an operation at 1000 ms or more (reached 30.9 req/s, worst p95 1055 ms, 0% errors, 8 iterations dropped) |

#### Grade

| run | grade | response time | p95 at 1 user, stars per operation | load | Apdex at 10 users (T 200 ms) | stress, not graded: Apdex at 50 and 100 users |
|---|---|---|---|---|---|---|
| ConductionNL/larpinq | 3 | 4.3 | list 60 ms 4, search 49 ms 5, read 60 ms 4, create 84 ms 4 | 2 | 0.63 Poor | 50: 0.10 Unacceptable, 100: 0.02 Unacceptable |
| maykinmedia/open-klant | 4 | 4 | list 167 ms 3, search 9 ms 5, read 16 ms 5, create 21 ms 5 | 4 | 0.86 Good | 50: 0.30 Unacceptable, 100: 0.10 Unacceptable |
| open-zaak/open-zaak | 2.5 | 3 | list 281 ms 2, search 34 ms 5, read 46 ms 5, create 50 ms 5 | 2 | 0.69 Poor | 50: 0.03 Unacceptable, 100: 0.00 Unacceptable |

Not published. Response time: stars per operation from its p95 at 1 user (5 at 50 ms or less, 4 at 100, 3 at 200, 2 at 500, 1 at 1000, 0 above). Load: the stars of the Apdex of every request at 10 users with T = 200 ms, failed requests counted frustrated, in the specification's bands (Excellent 5, Good 4, Fair 3, Poor 2, Unacceptable 1); * marks fewer than 100 requests. The virtual users send requests back to back, so 50 and 100 users measure saturation; their Apdex is shown, not graded. Operations, and response time with load, are combined by the mean, capped at the weakest part + 1.

#### Limits the runs ran into

- ConductionNL/larpinq: 2 5xx response(s) at 10 VUs; 1 5xx response(s) at 50 VUs; 1 5xx response(s) at 100 VUs
- maykinmedia/open-klant: benchmark-maykinmedia-open-klant-celery was killed for memory (OOMKilled); benchmark-maykinmedia-open-klant-celery stopped during the load (exited, exit 137)
- open-zaak/open-zaak: no OOM kill, restart, logged limit, 5xx or lost request

### ConductionNL/launchpad against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/launchpad main 877fc8e491d5, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

| operation | VUs | ConductionNL/launchpad p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 58 | 4.3 | 172 | 7.4 | 2.97 | 284 | 4.3 | 4.9 |
| list | 10 | 270 | 10.7 | 493 | 16.3 | 1.83 | 838 | 8.5 | 3.11 |
| list | 50 | 2662 | 10.1 | 1608 | 16.1 | 0.6 | 2964 | 8.8 | 1.11 |
| list | 100 | 6765 | 10 | 3725 | 16.6 | 0.55 | 6174 | 9.8 | 0.91 |
| search | 1 | 48 | 4.3 | 9 | 7.4 | 0.18 | 32 | 4.3 | 0.68 |
| search | 10 | 217 | 10.7 | 166 | 16.3 | 0.77 | 575 | 8.5 | 2.66 |
| search | 50 | 1551 | 10.1 | 1009 | 16.1 | 0.65 | 2314 | 8.8 | 1.49 |
| search | 100 | 3409 | 10 | 3041 | 16.6 | 0.89 | 5577 | 9.8 | 1.64 |
| read | 1 | 59 | 4.3 | 15 | 7.4 | 0.25 | 44 | 4.3 | 0.75 |
| read | 10 | 280 | 10.7 | 229 | 16.3 | 0.82 | 697 | 8.5 | 2.49 |
| read | 50 | 1893 | 10.1 | 988 | 16.1 | 0.52 | 1788 | 8.8 | 0.94 |
| read | 100 | 3869 | 10 | 1620 | 16.6 | 0.42 | 2138 | 9.8 | 0.55 |
| create | 1 | 78 | 4.3 | 20 | 7.4 | 0.26 | 46 | 4.3 | 0.6 |
| create | 10 | 363 | 10.7 | 390 | 16.3 | 1.07 | 793 | 8.5 | 2.19 |
| create | 50 | 2390 | 10.1 | 1185 | 16.1 | 0.5 | 2311 | 8.8 | 0.97 |
| create | 100 | 4806 | 10 | 2660 | 16.6 | 0.55 | 2913 | 9.8 | 0.61 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

#### Per level, every operation together

| VUs | ConductionNL/launchpad req/s | p50 / p95 / p99 ms | errors | 5xx | req/s 1st / 2nd half | maykinmedia/open-klant req/s | ratio | p95 ms | errors | req/s 1st / 2nd half | open-zaak/open-zaak req/s | ratio | p95 ms | errors | req/s 1st / 2nd half |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 17.1 | 56 / 76 / 78 | 0% | 0 | 17.07 / 17.2 | 29.6 | 0.58 | 110 | 0% | 29.5 / 29.7 | 17 | 1.01 | 92 | 0% | 17 / 17 |
| 10 | 42.9 | 224 / 327 / 366 | 0% | 0 | 42.67 / 43.2 | 65.3 | 0.66 | 406 | 0% | 65.67 / 64.87 | 33.8 | 1.27 | 776 | 0% | 34.23 / 33.37 |
| 50 | 40.5 | 1195 / 2192 / 3929 | 0.25% | 6 | 39.5 / 41.43 | 64.4 | 0.63 | 1324 | 0% | 65.67 / 63.13 | 35.1 | 1.15 | 2590 | 0% | 34.77 / 35.37 |
| 100 | 40 | 2525 / 4501 / 7308 | 0.08% | 2 | 37.3 / 42.7 | 66.2 | 0.6 | 3196 | 0% | 66.27 / 66.13 | 39.3 | 1.02 | 5638 | 0% | 34.33 / 44.33 |

Ratio: the component's req/s over the reference's; above 1 the component serves more. A level drops when its second half has 15% or fewer req/s than its first. "k6 suspect": k6 itself may have limited the load.

#### Capacity

The highest stepped request rate with p95 of every operation under 1000 ms, under 1% errors, at least 95% of the target rate reached.

| run | capacity req/s | component over this | how it ended |
|---|---|---|---|
| ConductionNL/launchpad | 40 | - | 40 req/s; broke at 50 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 42.8 req/s, worst p95 2908 ms, 0% errors, 55 iterations dropped) |
| maykinmedia/open-klant | 60 | 0.67 | 60 req/s; broke at 80 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 70.3 req/s, worst p95 2024 ms, 0% errors, 74 iterations dropped) |
| open-zaak/open-zaak | 24 | 1.67 | 24 req/s; broke at 32 req/s: p95 of an operation at 1000 ms or more (reached 31.7 req/s, worst p95 1024 ms, 0% errors, 3 iterations dropped) |

#### Grade

| run | grade | response time | p95 at 1 user, stars per operation | load | Apdex at 10 users (T 200 ms) | stress, not graded: Apdex at 50 and 100 users |
|---|---|---|---|---|---|---|
| ConductionNL/launchpad | 3 | 4.3 | list 58 ms 4, search 48 ms 5, read 59 ms 4, create 78 ms 4 | 2 | 0.64 Poor | 50: 0.09 Unacceptable, 100: 0.02 Unacceptable |
| maykinmedia/open-klant | 4 | 4 | list 172 ms 3, search 9 ms 5, read 15 ms 5, create 20 ms 5 | 4 | 0.85 Good | 50: 0.28 Unacceptable, 100: 0.08 Unacceptable |
| open-zaak/open-zaak | 2.5 | 3 | list 284 ms 2, search 32 ms 5, read 44 ms 5, create 46 ms 5 | 2 | 0.68 Poor | 50: 0.02 Unacceptable, 100: 0.00 Unacceptable |

Not published. Response time: stars per operation from its p95 at 1 user (5 at 50 ms or less, 4 at 100, 3 at 200, 2 at 500, 1 at 1000, 0 above). Load: the stars of the Apdex of every request at 10 users with T = 200 ms, failed requests counted frustrated, in the specification's bands (Excellent 5, Good 4, Fair 3, Poor 2, Unacceptable 1); * marks fewer than 100 requests. The virtual users send requests back to back, so 50 and 100 users measure saturation; their Apdex is shown, not graded. Operations, and response time with load, are combined by the mean, capped at the weakest part + 1.

#### Limits the runs ran into

- ConductionNL/launchpad: 6 5xx response(s) at 50 VUs; 2 5xx response(s) at 100 VUs
- maykinmedia/open-klant: benchmark-maykinmedia-open-klant-celery was killed for memory (OOMKilled); benchmark-maykinmedia-open-klant-celery stopped during the load (exited, exit 137)
- open-zaak/open-zaak: no OOM kill, restart, logged limit, 5xx or lost request

### ConductionNL/learniq against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/learniq development 5ca90fe9517b

| operation | VUs | ConductionNL/learniq p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 65 | 3.8 | - | - | - | - | - | - |
| list | 10 | 299 | 9 | - | - | - | - | - | - |
| search | 1 | 55 | 3.8 | - | - | - | - | - | - |
| search | 10 | 265 | 9 | - | - | - | - | - | - |
| read | 1 | 66 | 3.8 | - | - | - | - | - | - |
| read | 10 | 314 | 9 | - | - | - | - | - | - |
| create | 1 | 97 | 3.8 | - | - | - | - | - | - |
| create | 10 | 462 | 9 | - | - | - | - | - | - |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

#### Limits the runs ran into

- ConductionNL/learniq: not read
- maykinmedia/open-klant: no result (the job failed or timed out).
- open-zaak/open-zaak: no result (the job failed or timed out).

### ConductionNL/opencatalogi against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/opencatalogi development 20bd0f8b2a8b, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

| operation | VUs | ConductionNL/opencatalogi p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 70 | 3.1 | 198 | 6.6 | 2.83 | 355 | 3.4 | 5.06 |
| list | 10 | 303 | 8 | 590 | 14 | 1.95 | 1024 | 7.1 | 3.38 |
| list | 50 | 4644 | 7.8 | 2032 | 14.4 | 0.44 | 3433 | 7.3 | 0.74 |
| list | 100 | 8599 | 7.7 | 4383 | 14.6 | 0.51 | 6886 | 8.3 | 0.8 |
| search | 1 | 58 | 3.1 | 10 | 6.6 | 0.17 | 41 | 3.4 | 0.72 |
| search | 10 | 265 | 8 | 203 | 14 | 0.77 | 756 | 7.1 | 2.85 |
| search | 50 | 1745 | 7.8 | 1333 | 14.4 | 0.76 | 2767 | 7.3 | 1.59 |
| search | 100 | 3769 | 7.7 | 3677 | 14.6 | 0.98 | 6239 | 8.3 | 1.66 |
| read | 1 | 73 | 3.1 | 17 | 6.6 | 0.24 | 56 | 3.4 | 0.77 |
| read | 10 | 349 | 8 | 300 | 14 | 0.86 | 852 | 7.1 | 2.45 |
| read | 50 | 2084 | 7.8 | 1091 | 14.4 | 0.52 | 2107 | 7.3 | 1.01 |
| read | 100 | 4868 | 7.7 | 1461 | 14.6 | 0.3 | 2736 | 8.3 | 0.56 |
| create | 1 | 148 | 3.1 | 24 | 6.6 | 0.16 | 62 | 3.4 | 0.42 |
| create | 10 | 598 | 8 | 442 | 14 | 0.74 | 969 | 7.1 | 1.62 |
| create | 50 | 3440 | 7.8 | 1404 | 14.4 | 0.41 | 2912 | 7.3 | 0.85 |
| create | 100 | 7970 | 7.7 | 3244 | 14.6 | 0.41 | 3499 | 8.3 | 0.44 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

#### Per level, every operation together

| VUs | ConductionNL/opencatalogi req/s | p50 / p95 / p99 ms | errors | 5xx | req/s 1st / 2nd half | maykinmedia/open-klant req/s | ratio | p95 ms | errors | req/s 1st / 2nd half | open-zaak/open-zaak req/s | ratio | p95 ms | errors | req/s 1st / 2nd half |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 12.2 | 67 / 144 / 149 | 0% | 0 | 12.43 / 11.97 | 26.3 | 0.46 | 117 | 0% | 26.03 / 26.63 | 13.5 | 0.9 | 109 | 0% | 13.27 / 13.8 |
| 10 | 32.1 | 268 / 565 / 600 | 0.21% | 4 | 32 / 32.27 | 55.9 | 0.57 | 487 | 0% | 56.9 / 54.97 | 28.5 | 1.13 | 952 | 0% | 28 / 28.93 |
| 50 | 31.3 | 1496 / 3130 / 5191 | 0.21% | 4 | 30.47 / 32.2 | 57.4 | 0.55 | 1618 | 0% | 55.73 / 59.07 | 29 | 1.08 | 3089 | 0% | 28.27 / 29.73 |
| 100 | 30.9 | 3050 / 6741 / 9729 | 0% | 0 | 29.7 / 32.03 | 58.4 | 0.53 | 3867 | 0% | 56.67 / 60.13 | 33.1 | 0.93 | 6333 | 0% | 30.23 / 36.03 |

Ratio: the component's req/s over the reference's; above 1 the component serves more. A level drops when its second half has 15% or fewer req/s than its first. "k6 suspect": k6 itself may have limited the load.

#### Capacity

The highest stepped request rate with p95 of every operation under 1000 ms, under 1% errors, at least 95% of the target rate reached.

| run | capacity req/s | component over this | how it ended |
|---|---|---|---|
| ConductionNL/opencatalogi | 24 | - | 24 req/s; broke at 32 req/s: p95 of an operation at 1000 ms or more (reached 30.8 req/s, worst p95 1308 ms, 0% errors, 10 iterations dropped) |
| maykinmedia/open-klant | 50 | 0.48 | 50 req/s; broke at 60 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 55.6 req/s, worst p95 1475 ms, 0% errors, 34 iterations dropped) |
| open-zaak/open-zaak | 24 | 1 | 24 req/s; broke at 32 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 30 req/s, worst p95 1436 ms, 0% errors, 15 iterations dropped) |

#### Grade

| run | grade | response time | p95 at 1 user, stars per operation | load | Apdex at 10 users (T 200 ms) | stress, not graded: Apdex at 50 and 100 users |
|---|---|---|---|---|---|---|
| ConductionNL/opencatalogi | 2.9 | 3.8 | list 70 ms 4, search 58 ms 4, read 73 ms 4, create 148 ms 3 | 2 | 0.56 Poor | 50: 0.05 Unacceptable, 100: 0.01 Unacceptable |
| maykinmedia/open-klant | 3.5 | 4 | list 198 ms 3, search 10 ms 5, read 17 ms 5, create 24 ms 5 | 3 | 0.82 Fair | 50: 0.24 Unacceptable, 100: 0.06 Unacceptable |
| open-zaak/open-zaak | 2.5 | 3 | list 355 ms 2, search 41 ms 5, read 56 ms 4, create 62 ms 4 | 2 | 0.60 Poor | 50: 0.01 Unacceptable, 100: 0.00 Unacceptable |

Not published. Response time: stars per operation from its p95 at 1 user (5 at 50 ms or less, 4 at 100, 3 at 200, 2 at 500, 1 at 1000, 0 above). Load: the stars of the Apdex of every request at 10 users with T = 200 ms, failed requests counted frustrated, in the specification's bands (Excellent 5, Good 4, Fair 3, Poor 2, Unacceptable 1); * marks fewer than 100 requests. The virtual users send requests back to back, so 50 and 100 users measure saturation; their Apdex is shown, not graded. Operations, and response time with load, are combined by the mean, capped at the weakest part + 1.

#### Limits the runs ran into

- ConductionNL/opencatalogi: 4 5xx response(s) at 10 VUs; 4 5xx response(s) at 50 VUs
- maykinmedia/open-klant: benchmark-maykinmedia-open-klant-celery was killed for memory (OOMKilled); benchmark-maykinmedia-open-klant-celery stopped during the load (exited, exit 137)
- open-zaak/open-zaak: no OOM kill, restart, logged limit, 5xx or lost request

### ConductionNL/openregister against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/openregister main 2fa5dca7fd8c, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

| operation | VUs | ConductionNL/openregister p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 59 | 4.2 | 186 | 7 | 3.14 | 238 | 4.5 | 4.02 |
| list | 10 | 280 | 10.6 | 520 | 15.5 | 1.86 | 804 | 9.1 | 2.87 |
| list | 50 | 2581 | 9.9 | 1772 | 15.7 | 0.69 | 2800 | 9 | 1.08 |
| list | 100 | 6266 | 9.7 | 3884 | 16.2 | 0.62 | 6087 | 10 | 0.97 |
| search | 1 | 49 | 4.2 | 9 | 7 | 0.19 | 31 | 4.5 | 0.64 |
| search | 10 | 229 | 10.6 | 178 | 15.5 | 0.78 | 526 | 9.1 | 2.29 |
| search | 50 | 1596 | 9.9 | 1176 | 15.7 | 0.74 | 2277 | 9 | 1.43 |
| search | 100 | 3393 | 9.7 | 3216 | 16.2 | 0.95 | 5222 | 10 | 1.54 |
| read | 1 | 60 | 4.2 | 16 | 7 | 0.26 | 42 | 4.5 | 0.71 |
| read | 10 | 280 | 10.6 | 280 | 15.5 | 1 | 571 | 9.1 | 2.04 |
| read | 50 | 1943 | 9.9 | 1006 | 15.7 | 0.52 | 1797 | 9 | 0.93 |
| read | 100 | 3872 | 9.7 | 1893 | 16.2 | 0.49 | 2016 | 10 | 0.52 |
| create | 1 | 80 | 4.2 | 21 | 7 | 0.26 | 45 | 4.5 | 0.56 |
| create | 10 | 367 | 10.6 | 398 | 15.5 | 1.09 | 686 | 9.1 | 1.87 |
| create | 50 | 2437 | 9.9 | 1281 | 15.7 | 0.53 | 2168 | 9 | 0.89 |
| create | 100 | 4930 | 9.7 | 3004 | 16.2 | 0.61 | 2489 | 10 | 0.5 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

#### Per level, every operation together

| VUs | ConductionNL/openregister req/s | p50 / p95 / p99 ms | errors | 5xx | req/s 1st / 2nd half | maykinmedia/open-klant req/s | ratio | p95 ms | errors | req/s 1st / 2nd half | open-zaak/open-zaak req/s | ratio | p95 ms | errors | req/s 1st / 2nd half |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 16.9 | 57 / 77 / 81 | 0% | 0 | 16.83 / 16.9 | 27.9 | 0.6 | 111 | 0% | 28.17 / 27.7 | 17.9 | 0.94 | 90 | 0% | 18.2 / 17.67 |
| 10 | 42.2 | 227 / 334 / 376 | 0.16% | 4 | 41.87 / 42.53 | 61.9 | 0.68 | 433 | 0% | 62 / 61.87 | 36.5 | 1.16 | 689 | 0% | 36.93 / 36.13 |
| 50 | 39.6 | 1233 / 2201 / 4654 | 0.17% | 4 | 39 / 40.2 | 62.8 | 0.63 | 1404 | 0% | 61.83 / 63.77 | 36.1 | 1.1 | 2510 | 0% | 35.17 / 37.1 |
| 100 | 38.8 | 2607 / 4585 / 8625 | 0.04% | 1 | 37.2 / 40.4 | 64.7 | 0.6 | 3475 | 0% | 61.87 / 67.6 | 40 | 0.97 | 5297 | 0% | 35.47 / 44.53 |

Ratio: the component's req/s over the reference's; above 1 the component serves more. A level drops when its second half has 15% or fewer req/s than its first. "k6 suspect": k6 itself may have limited the load.

#### Capacity

The highest stepped request rate with p95 of every operation under 1000 ms, under 1% errors, at least 95% of the target rate reached.

| run | capacity req/s | component over this | how it ended |
|---|---|---|---|
| ConductionNL/openregister | 40 | - | 40 req/s; broke at 50 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 43.7 req/s, worst p95 2790 ms, 0% errors, 48 iterations dropped) |
| maykinmedia/open-klant | 60 | 0.67 | 60 req/s; broke at 80 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 71.9 req/s, worst p95 1741 ms, 0% errors, 62 iterations dropped) |
| open-zaak/open-zaak | 32 | 1.25 | 32 req/s; broke at 40 req/s: p95 of an operation at 1000 ms or more (reached 38.3 req/s, worst p95 1222 ms, 0% errors, 14 iterations dropped) |

#### Grade

| run | grade | response time | p95 at 1 user, stars per operation | load | Apdex at 10 users (T 200 ms) | stress, not graded: Apdex at 50 and 100 users |
|---|---|---|---|---|---|---|
| ConductionNL/openregister | 3 | 4.3 | list 59 ms 4, search 49 ms 5, read 60 ms 4, create 80 ms 4 | 2 | 0.63 Poor | 50: 0.11 Unacceptable, 100: 0.02 Unacceptable |
| maykinmedia/open-klant | 3.5 | 4 | list 186 ms 3, search 9 ms 5, read 16 ms 5, create 21 ms 5 | 3 | 0.84 Fair | 50: 0.28 Unacceptable, 100: 0.08 Unacceptable |
| open-zaak/open-zaak | 3 | 3 | list 238 ms 2, search 31 ms 5, read 42 ms 5, create 45 ms 5 | 3 | 0.71 Fair | 50: 0.05 Unacceptable, 100: 0.00 Unacceptable |

Not published. Response time: stars per operation from its p95 at 1 user (5 at 50 ms or less, 4 at 100, 3 at 200, 2 at 500, 1 at 1000, 0 above). Load: the stars of the Apdex of every request at 10 users with T = 200 ms, failed requests counted frustrated, in the specification's bands (Excellent 5, Good 4, Fair 3, Poor 2, Unacceptable 1); * marks fewer than 100 requests. The virtual users send requests back to back, so 50 and 100 users measure saturation; their Apdex is shown, not graded. Operations, and response time with load, are combined by the mean, capped at the weakest part + 1.

#### Limits the runs ran into

- ConductionNL/openregister: 4 5xx response(s) at 10 VUs; 4 5xx response(s) at 50 VUs; 1 5xx response(s) at 100 VUs
- maykinmedia/open-klant: benchmark-maykinmedia-open-klant-celery was killed for memory (OOMKilled); benchmark-maykinmedia-open-klant-celery stopped during the load (exited, exit 137)
- open-zaak/open-zaak: no OOM kill, restart, logged limit, 5xx or lost request

### ConductionNL/pipelinq against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/pipelinq development 6ad018249921, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

| operation | VUs | ConductionNL/pipelinq p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 62 | 3.9 | 169 | 7.4 | 2.74 | 255 | 4.4 | 4.13 |
| list | 10 | 262 | 9.6 | 489 | 16.7 | 1.87 | 819 | 8.7 | 3.12 |
| list | 50 | 2903 | 9.3 | 1594 | 16.8 | 0.55 | 3256 | 8.9 | 1.12 |
| list | 100 | 8762 | 8.5 | 3552 | 17.6 | 0.41 | 5841 | 10 | 0.67 |
| search | 1 | 51 | 3.9 | 9 | 7.4 | 0.17 | 32 | 4.4 | 0.63 |
| search | 10 | 210 | 9.6 | 172 | 16.7 | 0.82 | 606 | 8.7 | 2.89 |
| search | 50 | 1089 | 9.3 | 1067 | 16.8 | 0.98 | 2549 | 8.9 | 2.34 |
| search | 100 | 3188 | 8.5 | 2942 | 17.6 | 0.92 | 5195 | 10 | 1.63 |
| read | 1 | 62 | 3.9 | 15 | 7.4 | 0.24 | 43 | 4.4 | 0.7 |
| read | 10 | 275 | 9.6 | 233 | 16.7 | 0.85 | 625 | 8.7 | 2.27 |
| read | 50 | 1454 | 9.3 | 917 | 16.8 | 0.63 | 1612 | 8.9 | 1.11 |
| read | 100 | 5295 | 8.5 | 1519 | 17.6 | 0.29 | 2224 | 10 | 0.42 |
| create | 1 | 93 | 3.9 | 20 | 7.4 | 0.21 | 45 | 4.4 | 0.49 |
| create | 10 | 561 | 9.6 | 367 | 16.7 | 0.65 | 789 | 8.7 | 1.41 |
| create | 50 | 6427 | 9.3 | 1153 | 16.8 | 0.18 | 2290 | 8.9 | 0.36 |
| create | 100 | 10329 | 8.5 | 2529 | 17.6 | 0.24 | 2867 | 10 | 0.28 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

#### Per level, every operation together

| VUs | ConductionNL/pipelinq req/s | p50 / p95 / p99 ms | errors | 5xx | req/s 1st / 2nd half | maykinmedia/open-klant req/s | ratio | p95 ms | errors | req/s 1st / 2nd half | open-zaak/open-zaak req/s | ratio | p95 ms | errors | req/s 1st / 2nd half |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 15.4 | 60 / 92 / 93 | 0% | 0 | 15.43 / 15.37 | 29.5 | 0.52 | 109 | 0% | 29.37 / 29.57 | 17.4 | 0.89 | 91 | 0% | 17.5 / 17.3 |
| 10 | 38.5 | 211 / 493 / 569 | 0.09% | 2 | 38.3 / 38.63 | 66.8 | 0.58 | 403 | 0% | 66.1 / 67.5 | 34.9 | 1.1 | 736 | 0% | 35.83 / 33.9 |
| 50 | 37.3 | 884 / 4450 / 6737 | 0.13% | 3 | 36.53 / 38 | 67.3 | 0.55 | 1317 | 0% | 66.07 / 68.47 | 35.7 | 1.04 | 2692 | 0% | 34.8 / 36.67 |
| 100 | 34.1 | 2608 / 7944 / 11083 | 0% | 0 | 28.93 / 39.2 | 70.5 | 0.48 | 3047 | 0% | 68.93 / 72.13 | 39.8 | 0.86 | 5386 | 0% | 35.9 / 43.7 |

Ratio: the component's req/s over the reference's; above 1 the component serves more. A level drops when its second half has 15% or fewer req/s than its first. "k6 suspect": k6 itself may have limited the load.

#### Capacity

The highest stepped request rate with p95 of every operation under 1000 ms, under 1% errors, at least 95% of the target rate reached.

| run | capacity req/s | component over this | how it ended |
|---|---|---|---|
| ConductionNL/pipelinq | 32 | - | 32 req/s; broke at 40 req/s: p95 of an operation at 1000 ms or more (reached 38.3 req/s, worst p95 4019 ms, 0% errors, 14 iterations dropped) |
| maykinmedia/open-klant | 60 | 0.53 | 60 req/s; broke at 80 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 71.9 req/s, worst p95 1730 ms, 0% errors, 61 iterations dropped) |
| open-zaak/open-zaak | 32 | 1 | 32 req/s; broke at 40 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 36.7 req/s, worst p95 1624 ms, 0% errors, 25 iterations dropped) |

#### Grade

| run | grade | response time | p95 at 1 user, stars per operation | load | Apdex at 10 users (T 200 ms) | stress, not graded: Apdex at 50 and 100 users |
|---|---|---|---|---|---|---|
| ConductionNL/pipelinq | 3 | 4 | list 62 ms 4, search 51 ms 4, read 62 ms 4, create 93 ms 4 | 2 | 0.69 Poor | 50: 0.21 Unacceptable, 100: 0.02 Unacceptable |
| maykinmedia/open-klant | 4 | 4 | list 169 ms 3, search 9 ms 5, read 15 ms 5, create 20 ms 5 | 4 | 0.85 Good | 50: 0.32 Unacceptable, 100: 0.11 Unacceptable |
| open-zaak/open-zaak | 2.5 | 3 | list 255 ms 2, search 32 ms 5, read 43 ms 5, create 45 ms 5 | 2 | 0.68 Poor | 50: 0.04 Unacceptable, 100: 0.00 Unacceptable |

Not published. Response time: stars per operation from its p95 at 1 user (5 at 50 ms or less, 4 at 100, 3 at 200, 2 at 500, 1 at 1000, 0 above). Load: the stars of the Apdex of every request at 10 users with T = 200 ms, failed requests counted frustrated, in the specification's bands (Excellent 5, Good 4, Fair 3, Poor 2, Unacceptable 1); * marks fewer than 100 requests. The virtual users send requests back to back, so 50 and 100 users measure saturation; their Apdex is shown, not graded. Operations, and response time with load, are combined by the mean, capped at the weakest part + 1.

#### Limits the runs ran into

- ConductionNL/pipelinq: 2 5xx response(s) at 10 VUs; 3 5xx response(s) at 50 VUs
- maykinmedia/open-klant: benchmark-maykinmedia-open-klant-celery was killed for memory (OOMKilled); benchmark-maykinmedia-open-klant-celery stopped during the load (exited, exit 137)
- open-zaak/open-zaak: no OOM kill, restart, logged limit, 5xx or lost request

### ConductionNL/planninq against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/planninq development b4511c864eef, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

| operation | VUs | ConductionNL/planninq p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 66 | 3.8 | 171 | 7.3 | 2.6 | 286 | 4.2 | 4.35 |
| list | 10 | 309 | 9.5 | 482 | 16.6 | 1.56 | 913 | 8.3 | 2.96 |
| list | 50 | 2999 | 9.4 | 1526 | 16.9 | 0.51 | 2703 | 8.3 | 0.9 |
| list | 100 | 7509 | 9.6 | 3744 | 16.7 | 0.5 | 6061 | 9 | 0.81 |
| search | 1 | 51 | 3.8 | 9 | 7.3 | 0.18 | 33 | 4.2 | 0.63 |
| search | 10 | 251 | 9.5 | 179 | 16.6 | 0.71 | 633 | 8.3 | 2.52 |
| search | 50 | 1604 | 9.4 | 1000 | 16.9 | 0.62 | 2158 | 8.3 | 1.35 |
| search | 100 | 3341 | 9.6 | 3166 | 16.7 | 0.95 | 5501 | 9 | 1.65 |
| read | 1 | 59 | 3.8 | 15 | 7.3 | 0.25 | 44 | 4.2 | 0.74 |
| read | 10 | 290 | 9.5 | 248 | 16.6 | 0.85 | 699 | 8.3 | 2.41 |
| read | 50 | 1812 | 9.4 | 910 | 16.9 | 0.5 | 1905 | 8.3 | 1.05 |
| read | 100 | 3802 | 9.6 | 1249 | 16.7 | 0.33 | 2407 | 9 | 0.63 |
| create | 1 | 93 | 3.8 | 20 | 7.3 | 0.22 | 47 | 4.2 | 0.51 |
| create | 10 | 425 | 9.5 | 379 | 16.6 | 0.89 | 777 | 8.3 | 1.83 |
| create | 50 | 2622 | 9.4 | 1095 | 16.9 | 0.42 | 2178 | 8.3 | 0.83 |
| create | 100 | 5434 | 9.6 | 2902 | 16.7 | 0.53 | 3328 | 9 | 0.61 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

#### Per level, every operation together

| VUs | ConductionNL/planninq req/s | p50 / p95 / p99 ms | errors | 5xx | req/s 1st / 2nd half | maykinmedia/open-klant req/s | ratio | p95 ms | errors | req/s 1st / 2nd half | open-zaak/open-zaak req/s | ratio | p95 ms | errors | req/s 1st / 2nd half |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 15.3 | 62 / 91 / 93 | 0% | 0 | 15.27 / 15.27 | 29.3 | 0.52 | 110 | 0% | 29.47 / 29.07 | 16.8 | 0.91 | 92 | 0% | 16.97 / 16.63 |
| 10 | 38 | 252 / 397 / 440 | 0.13% | 3 | 37.8 / 38.2 | 66.5 | 0.57 | 403 | 0% | 66.2 / 66.73 | 33.2 | 1.14 | 797 | 0% | 33.73 / 32.67 |
| 50 | 37.6 | 1281 / 2343 / 4847 | 0.09% | 2 | 36.23 / 38.97 | 67.4 | 0.56 | 1219 | 0% | 65.93 / 68.87 | 33.3 | 1.13 | 2387 | 0% | 32.6 / 34.07 |
| 100 | 38.5 | 2537 / 4800 / 8121 | 0% | 0 | 37.37 / 39.7 | 66.7 | 0.58 | 3336 | 0% | 68.63 / 64.83 | 35.9 | 1.07 | 5547 | 0% | 33.13 / 38.73 |

Ratio: the component's req/s over the reference's; above 1 the component serves more. A level drops when its second half has 15% or fewer req/s than its first. "k6 suspect": k6 itself may have limited the load.

#### Capacity

The highest stepped request rate with p95 of every operation under 1000 ms, under 1% errors, at least 95% of the target rate reached.

| run | capacity req/s | component over this | how it ended |
|---|---|---|---|
| ConductionNL/planninq | 32 | - | 32 req/s; broke at 40 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 37.6 req/s, worst p95 1525 ms, 0% errors, 18 iterations dropped) |
| maykinmedia/open-klant | 60 | 0.53 | 60 req/s; broke at 80 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 72.4 req/s, worst p95 1655 ms, 0% errors, 58 iterations dropped) |
| open-zaak/open-zaak | 24 | 1.33 | 24 req/s; broke at 32 req/s: p95 of an operation at 1000 ms or more (reached 31.5 req/s, worst p95 1139 ms, 0% errors, 4 iterations dropped) |

#### Grade

| run | grade | response time | p95 at 1 user, stars per operation | load | Apdex at 10 users (T 200 ms) | stress, not graded: Apdex at 50 and 100 users |
|---|---|---|---|---|---|---|
| ConductionNL/planninq | 3 | 4 | list 66 ms 4, search 51 ms 4, read 59 ms 4, create 93 ms 4 | 2 | 0.58 Poor | 50: 0.09 Unacceptable, 100: 0.02 Unacceptable |
| maykinmedia/open-klant | 4 | 4 | list 171 ms 3, search 9 ms 5, read 15 ms 5, create 20 ms 5 | 4 | 0.85 Good | 50: 0.31 Unacceptable, 100: 0.12 Unacceptable |
| open-zaak/open-zaak | 2.5 | 3 | list 286 ms 2, search 33 ms 5, read 44 ms 5, create 47 ms 5 | 2 | 0.67 Poor | 50: 0.01 Unacceptable, 100: 0.02 Unacceptable |

Not published. Response time: stars per operation from its p95 at 1 user (5 at 50 ms or less, 4 at 100, 3 at 200, 2 at 500, 1 at 1000, 0 above). Load: the stars of the Apdex of every request at 10 users with T = 200 ms, failed requests counted frustrated, in the specification's bands (Excellent 5, Good 4, Fair 3, Poor 2, Unacceptable 1); * marks fewer than 100 requests. The virtual users send requests back to back, so 50 and 100 users measure saturation; their Apdex is shown, not graded. Operations, and response time with load, are combined by the mean, capped at the weakest part + 1.

#### Limits the runs ran into

- ConductionNL/planninq: 3 5xx response(s) at 10 VUs; 2 5xx response(s) at 50 VUs
- maykinmedia/open-klant: benchmark-maykinmedia-open-klant-celery was killed for memory (OOMKilled); benchmark-maykinmedia-open-klant-celery stopped during the load (exited, exit 137)
- open-zaak/open-zaak: no OOM kill, restart, logged limit, 5xx or lost request

### ConductionNL/portaliq against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/portaliq development 8a7011755c1d, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

| operation | VUs | ConductionNL/portaliq p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 58 | 3.3 | 161 | 7.7 | 2.8 | 250 | 4.6 | 4.34 |
| list | 10 | 250 | 8.9 | 459 | 17.9 | 1.84 | 810 | 9.3 | 3.24 |
| list | 50 | 2851 | 8.8 | 1474 | 18.4 | 0.52 | 2668 | 9.7 | 0.94 |
| list | 100 | 7373 | 8.5 | 3374 | 18.3 | 0.46 | 5503 | 10 | 0.75 |
| search | 1 | 47 | 3.3 | 8 | 7.7 | 0.18 | 30 | 4.6 | 0.64 |
| search | 10 | 206 | 8.9 | 136 | 17.9 | 0.66 | 514 | 9.3 | 2.49 |
| search | 50 | 1432 | 8.8 | 956 | 18.4 | 0.67 | 2019 | 9.7 | 1.41 |
| search | 100 | 4038 | 8.5 | 2852 | 18.3 | 0.71 | 4775 | 10 | 1.18 |
| read | 1 | 57 | 3.3 | 14 | 7.7 | 0.24 | 41 | 4.6 | 0.71 |
| read | 10 | 272 | 8.9 | 208 | 17.9 | 0.77 | 600 | 9.3 | 2.21 |
| read | 50 | 1684 | 8.8 | 807 | 18.4 | 0.48 | 1684 | 9.7 | 1 |
| read | 100 | 4329 | 8.5 | 1389 | 18.3 | 0.32 | 2087 | 10 | 0.48 |
| create | 1 | 159 | 3.3 | 18 | 7.7 | 0.11 | 43 | 4.6 | 0.27 |
| create | 10 | 625 | 8.9 | 344 | 17.9 | 0.55 | 681 | 9.3 | 1.09 |
| create | 50 | 3800 | 8.8 | 997 | 18.4 | 0.26 | 2073 | 9.7 | 0.55 |
| create | 100 | 8189 | 8.5 | 2496 | 18.3 | 0.3 | 2894 | 10 | 0.35 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

#### Per level, every operation together

| VUs | ConductionNL/portaliq req/s | p50 / p95 / p99 ms | errors | 5xx | req/s 1st / 2nd half | maykinmedia/open-klant req/s | ratio | p95 ms | errors | req/s 1st / 2nd half | open-zaak/open-zaak req/s | ratio | p95 ms | errors | req/s 1st / 2nd half |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 13 | 55 / 156 / 160 | 0% | 0 | 13.1 / 12.9 | 30.8 | 0.42 | 116 | 0% | 30.7 / 30.9 | 18.2 | 0.71 | 88 | 0% | 18.3 / 18.1 |
| 10 | 35.7 | 208 / 589 / 636 | 0.05% | 1 | 35.7 / 35.77 | 71.5 | 0.5 | 379 | 0% | 71.67 / 71.4 | 37 | 0.97 | 709 | 0% | 37.5 / 36.5 |
| 50 | 35.3 | 1175 / 3326 / 4396 | 0.05% | 1 | 34.7 / 35.97 | 73.5 | 0.48 | 1170 | 0% | 72.1 / 74.97 | 38.7 | 0.91 | 2314 | 0% | 35.7 / 41.77 |
| 100 | 33.9 | 2640 / 6748 / 9557 | 0% | 0 | 32.6 / 35.27 | 73.3 | 0.46 | 2950 | 0% | 71.2 / 75.47 | 40 | 0.85 | 5000 | 0% | 37.77 / 42.23 |

Ratio: the component's req/s over the reference's; above 1 the component serves more. A level drops when its second half has 15% or fewer req/s than its first. "k6 suspect": k6 itself may have limited the load.

#### Capacity

The highest stepped request rate with p95 of every operation under 1000 ms, under 1% errors, at least 95% of the target rate reached.

| run | capacity req/s | component over this | how it ended |
|---|---|---|---|
| ConductionNL/portaliq | 32 | - | 32 req/s; broke at 40 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 36.4 req/s, worst p95 2621 ms, 0% errors, 28 iterations dropped) |
| maykinmedia/open-klant | 60 | 0.53 | 60 req/s; broke at 80 req/s: p95 of an operation at 1000 ms or more (reached 76 req/s, worst p95 1221 ms, 0% errors, 31 iterations dropped) |
| open-zaak/open-zaak | 32 | 1 | 32 req/s; broke at 40 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 37.5 req/s, worst p95 1454 ms, 0% errors, 20 iterations dropped) |

#### Grade

| run | grade | response time | p95 at 1 user, stars per operation | load | Apdex at 10 users (T 200 ms) | stress, not graded: Apdex at 50 and 100 users |
|---|---|---|---|---|---|---|
| ConductionNL/portaliq | 3.5 | 4 | list 58 ms 4, search 47 ms 5, read 57 ms 4, create 159 ms 3 | 3 | 0.71 Fair | 50: 0.11 Unacceptable, 100: 0.02 Unacceptable |
| maykinmedia/open-klant | 4 | 4 | list 161 ms 3, search 8 ms 5, read 14 ms 5, create 18 ms 5 | 4 | 0.87 Good | 50: 0.36 Unacceptable, 100: 0.13 Unacceptable |
| open-zaak/open-zaak | 3 | 3 | list 250 ms 2, search 30 ms 5, read 41 ms 5, create 43 ms 5 | 3 | 0.71 Fair | 50: 0.03 Unacceptable, 100: 0.00 Unacceptable |

Not published. Response time: stars per operation from its p95 at 1 user (5 at 50 ms or less, 4 at 100, 3 at 200, 2 at 500, 1 at 1000, 0 above). Load: the stars of the Apdex of every request at 10 users with T = 200 ms, failed requests counted frustrated, in the specification's bands (Excellent 5, Good 4, Fair 3, Poor 2, Unacceptable 1); * marks fewer than 100 requests. The virtual users send requests back to back, so 50 and 100 users measure saturation; their Apdex is shown, not graded. Operations, and response time with load, are combined by the mean, capped at the weakest part + 1.

#### Limits the runs ran into

- ConductionNL/portaliq: 1 5xx response(s) at 10 VUs; 1 5xx response(s) at 50 VUs
- maykinmedia/open-klant: benchmark-maykinmedia-open-klant-celery was killed for memory (OOMKilled); benchmark-maykinmedia-open-klant-celery stopped during the load (exited, exit 137)
- open-zaak/open-zaak: no OOM kill, restart, logged limit, 5xx or lost request

### ConductionNL/stackiq against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/stackiq development ad74826de1e8, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

| operation | VUs | ConductionNL/stackiq p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 65 | 3.2 | 182 | 7 | 2.82 | 278 | 4.2 | 4.31 |
| list | 10 | 282 | 9 | 542 | 15.6 | 1.92 | 870 | 8.3 | 3.08 |
| list | 50 | 3460 | 8.8 | 1693 | 16 | 0.49 | 2863 | 8.4 | 0.83 |
| list | 100 | 7474 | 9 | 3814 | 16.4 | 0.51 | 6245 | 9.5 | 0.84 |
| search | 1 | 52 | 3.2 | 9 | 7 | 0.18 | 34 | 4.2 | 0.64 |
| search | 10 | 232 | 9 | 176 | 15.6 | 0.76 | 593 | 8.3 | 2.55 |
| search | 50 | 1581 | 8.8 | 1066 | 16 | 0.67 | 2378 | 8.4 | 1.5 |
| search | 100 | 3187 | 9 | 3118 | 16.4 | 0.98 | 5595 | 9.5 | 1.76 |
| read | 1 | 65 | 3.2 | 16 | 7 | 0.24 | 45 | 4.2 | 0.69 |
| read | 10 | 292 | 9 | 277 | 15.6 | 0.95 | 700 | 8.3 | 2.4 |
| read | 50 | 1953 | 8.8 | 988 | 16 | 0.51 | 1885 | 8.4 | 0.97 |
| read | 100 | 3891 | 9 | 1572 | 16.4 | 0.4 | 2334 | 9.5 | 0.6 |
| create | 1 | 142 | 3.2 | 21 | 7 | 0.15 | 47 | 4.2 | 0.33 |
| create | 10 | 567 | 9 | 402 | 15.6 | 0.71 | 798 | 8.3 | 1.41 |
| create | 50 | 3055 | 8.8 | 1184 | 16 | 0.39 | 2276 | 8.4 | 0.74 |
| create | 100 | 6105 | 9 | 2802 | 16.4 | 0.46 | 3101 | 9.5 | 0.51 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

#### Per level, every operation together

| VUs | ConductionNL/stackiq req/s | p50 / p95 / p99 ms | errors | 5xx | req/s 1st / 2nd half | maykinmedia/open-klant req/s | ratio | p95 ms | errors | req/s 1st / 2nd half | open-zaak/open-zaak req/s | ratio | p95 ms | errors | req/s 1st / 2nd half |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 12.8 | 62 / 140 / 143 | 0% | 0 | 12.67 / 12.93 | 28.1 | 0.46 | 112 | 0% | 28 / 28.13 | 16.8 | 0.76 | 94 | 0% | 16.93 / 16.67 |
| 10 | 35.8 | 233 / 513 / 574 | 0% | 0 | 35.73 / 35.87 | 62.5 | 0.57 | 440 | 0% | 62.3 / 62.63 | 33.2 | 1.08 | 788 | 0% | 33.87 / 32.53 |
| 50 | 35.1 | 1312 / 2748 / 4889 | 0.28% | 6 | 34.37 / 35.9 | 63.9 | 0.55 | 1366 | 0% | 63.67 / 64.07 | 33.6 | 1.05 | 2631 | 0% | 34.43 / 32.77 |
| 100 | 36.1 | 2725 / 5512 / 7907 | 0% | 0 | 35 / 37.27 | 65.5 | 0.55 | 3317 | 0% | 63.87 / 67.2 | 37.8 | 0.96 | 5599 | 0% | 33.7 / 41.9 |

Ratio: the component's req/s over the reference's; above 1 the component serves more. A level drops when its second half has 15% or fewer req/s than its first. "k6 suspect": k6 itself may have limited the load.

#### Capacity

The highest stepped request rate with p95 of every operation under 1000 ms, under 1% errors, at least 95% of the target rate reached.

| run | capacity req/s | component over this | how it ended |
|---|---|---|---|
| ConductionNL/stackiq | 32 | - | 32 req/s; broke at 40 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 36.9 req/s, worst p95 2138 ms, 0% errors, 24 iterations dropped) |
| maykinmedia/open-klant | 60 | 0.53 | 60 req/s; broke at 80 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 71.1 req/s, worst p95 1834 ms, 0% errors, 67 iterations dropped) |
| open-zaak/open-zaak | 32 | 1 | 32 req/s; broke at 40 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 36.9 req/s, worst p95 1583 ms, 0% errors, 24 iterations dropped) |

#### Grade

| run | grade | response time | p95 at 1 user, stars per operation | load | Apdex at 10 users (T 200 ms) | stress, not graded: Apdex at 50 and 100 users |
|---|---|---|---|---|---|---|
| ConductionNL/stackiq | 2.9 | 3.8 | list 65 ms 4, search 52 ms 4, read 65 ms 4, create 142 ms 3 | 2 | 0.63 Poor | 50: 0.08 Unacceptable, 100: 0.02 Unacceptable |
| maykinmedia/open-klant | 4 | 4 | list 182 ms 3, search 9 ms 5, read 16 ms 5, create 21 ms 5 | 4 | 0.85 Good | 50: 0.28 Unacceptable, 100: 0.09 Unacceptable |
| open-zaak/open-zaak | 2.5 | 3 | list 278 ms 2, search 34 ms 5, read 45 ms 5, create 47 ms 5 | 2 | 0.67 Poor | 50: 0.02 Unacceptable, 100: 0.00 Unacceptable |

Not published. Response time: stars per operation from its p95 at 1 user (5 at 50 ms or less, 4 at 100, 3 at 200, 2 at 500, 1 at 1000, 0 above). Load: the stars of the Apdex of every request at 10 users with T = 200 ms, failed requests counted frustrated, in the specification's bands (Excellent 5, Good 4, Fair 3, Poor 2, Unacceptable 1); * marks fewer than 100 requests. The virtual users send requests back to back, so 50 and 100 users measure saturation; their Apdex is shown, not graded. Operations, and response time with load, are combined by the mean, capped at the weakest part + 1.

#### Limits the runs ran into

- ConductionNL/stackiq: 6 5xx response(s) at 50 VUs
- maykinmedia/open-klant: benchmark-maykinmedia-open-klant-celery was killed for memory (OOMKilled); benchmark-maykinmedia-open-klant-celery stopped during the load (exited, exit 137)
- open-zaak/open-zaak: no OOM kill, restart, logged limit, 5xx or lost request

### ConductionNL/thematiq against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/thematiq main acfa25638443, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

| operation | VUs | ConductionNL/thematiq p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 42 | 24.9 | 168 | 7.4 | 3.98 | 300 | 4.1 | 7.12 |
| list | 10 | 229 | 54.3 | 499 | 16.5 | 2.18 | 917 | 7.8 | 4.01 |
| list | 50 | 1441 | 53.3 | 1634 | 16.6 | 1.13 | 3373 | 8.3 | 2.34 |
| list | 100 | 4215 | 44.7 | 3674 | 17.3 | 0.87 | 6314 | 8.7 | 1.5 |
| search | 1 | - | - | 9 | 7.4 | - | 33 | 4.1 | - |
| search | 10 | - | - | 176 | 16.5 | - | 701 | 7.8 | - |
| search | 50 | - | - | 1070 | 16.6 | - | 2475 | 8.3 | - |
| search | 100 | - | - | 3079 | 17.3 | - | 5985 | 8.7 | - |
| read | 1 | - | - | 15 | 7.4 | - | 46 | 4.1 | - |
| read | 10 | - | - | 217 | 16.5 | - | 769 | 7.8 | - |
| read | 50 | - | - | 912 | 16.6 | - | 1768 | 8.3 | - |
| read | 100 | - | - | 1785 | 17.3 | - | 2311 | 8.7 | - |
| create | 1 | - | - | 20 | 7.4 | - | 50 | 4.1 | - |
| create | 10 | - | - | 388 | 16.5 | - | 814 | 7.8 | - |
| create | 50 | - | - | 1107 | 16.6 | - | 2550 | 8.3 | - |
| create | 100 | - | - | 2306 | 17.3 | - | 2735 | 8.7 | - |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

#### Per level, every operation together

| VUs | ConductionNL/thematiq req/s | p50 / p95 / p99 ms | errors | 5xx | req/s 1st / 2nd half | maykinmedia/open-klant req/s | ratio | p95 ms | errors | req/s 1st / 2nd half | open-zaak/open-zaak req/s | ratio | p95 ms | errors | req/s 1st / 2nd half |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 24.9 | 40 / 42 / 43 | 0% | 0 | 25.17 / 24.63 | 29.5 | 0.84 | 116 | 0% | 29.37 / 29.7 | 16.5 | 1.51 | 94 | 0% | 16.43 / 16.5 |
| 10 | 54.3 | 187 / 229 / 269 | 0% | 0 | 56.67 / 51.87 | 65.9 | 0.82 | 408 | 0% | 66.77 / 64.97 | 31.3 | 1.73 | 823 | 0% | 32.2 / 30.47 |
| 50 | 53.3 | 908 / 1441 / 2007 | 0% | 0 | 55.1 / 51.57 | 66.3 | 0.8 | 1309 | 0% | 66.3 / 66.23 | 33.1 | 1.61 | 2781 | 0% | 33.93 / 32.33 |
| 100 | 44.7 | 1702 / 4215 / 30001 | 3.73% | 0 | 56.03 / 33.3 drops 41% | 69.3 | 0.64 | 3192 | 0% | 68.97 / 69.57 | 34.6 | 1.29 | 5817 | 0% | 33.27 / 35.93 |

Ratio: the component's req/s over the reference's; above 1 the component serves more. A level drops when its second half has 15% or fewer req/s than its first. "k6 suspect": k6 itself may have limited the load.

#### Capacity

The highest stepped request rate with p95 of every operation under 1000 ms, under 1% errors, at least 95% of the target rate reached.

| run | capacity req/s | component over this | how it ended |
|---|---|---|---|
| ConductionNL/thematiq | - | - | below the first step; broke at 4 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 3.7 req/s, worst p95 6665 ms, 0% errors, 11 iterations dropped) |
| maykinmedia/open-klant | 60 | - | 60 req/s; broke at 80 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 70.7 req/s, worst p95 1940 ms, 0% errors, 71 iterations dropped) |
| open-zaak/open-zaak | 24 | - | 24 req/s; broke at 32 req/s: p95 of an operation at 1000 ms or more (reached 31.3 req/s, worst p95 1107 ms, 0% errors, 6 iterations dropped) |

#### Grade

| run | grade | response time | p95 at 1 user, stars per operation | load | Apdex at 10 users (T 200 ms) | stress, not graded: Apdex at 50 and 100 users |
|---|---|---|---|---|---|---|
| ConductionNL/thematiq | 4.5 | 5 | list 42 ms 5 | 4 | 0.88 Good | 50: 0.18 Unacceptable, 100: 0.04 Unacceptable |
| maykinmedia/open-klant | 4 | 4 | list 168 ms 3, search 9 ms 5, read 15 ms 5, create 20 ms 5 | 4 | 0.85 Good | 50: 0.30 Unacceptable, 100: 0.12 Unacceptable |
| open-zaak/open-zaak | 2.5 | 3 | list 300 ms 2, search 33 ms 5, read 46 ms 5, create 50 ms 5 | 2 | 0.65 Poor | 50: 0.01 Unacceptable, 100: 0.01 Unacceptable |

Not published. Response time: stars per operation from its p95 at 1 user (5 at 50 ms or less, 4 at 100, 3 at 200, 2 at 500, 1 at 1000, 0 above). Load: the stars of the Apdex of every request at 10 users with T = 200 ms, failed requests counted frustrated, in the specification's bands (Excellent 5, Good 4, Fair 3, Poor 2, Unacceptable 1); * marks fewer than 100 requests. The virtual users send requests back to back, so 50 and 100 users measure saturation; their Apdex is shown, not graded. Operations, and response time with load, are combined by the mean, capped at the weakest part + 1.

#### Limits the runs ran into

- ConductionNL/thematiq: benchmark-conductionnl-thematiq-nextcloud was killed for memory (OOMKilled); benchmark-conductionnl-thematiq-nextcloud: 14 process(es) killed for memory (cgroup oom_kill); 100 request(s) without a response (timeout or refused) at 100 VUs
- maykinmedia/open-klant: benchmark-maykinmedia-open-klant-celery was killed for memory (OOMKilled)
- open-zaak/open-zaak: no OOM kill, restart, logged limit, 5xx or lost request

### GPP-Woo/GPP-publicatiebank against the references on the same machine

CPU: Neoverse-N2

Commits: GPP-Woo/GPP-publicatiebank 3.0.1 de517f594f58

The component was not measured: the repository has no OpenAPI file to derive a scenario from..

- maykinmedia/open-klant: no result (the job failed or timed out).
- open-zaak/open-zaak: no result (the job failed or timed out).

### maykinmedia/open-klant against the references on the same machine

CPU: Neoverse-N2

Commits: maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

| operation | VUs | maykinmedia/open-klant p95 ms | req/s | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|
| list | 1 | 177 | 7.1 | 297 | 4 | 1.68 |
| list | 10 | 530 | 15.9 | 839 | 8.4 | 1.58 |
| list | 50 | 1715 | 15.5 | 2906 | 8.8 | 1.69 |
| list | 100 | 3898 | 16.2 | 6474 | 8.3 | 1.66 |
| search | 1 | 9 | 7.1 | 34 | 4 | 3.7 |
| search | 10 | 186 | 15.9 | 562 | 8.4 | 3.01 |
| search | 50 | 1181 | 15.5 | 2305 | 8.8 | 1.95 |
| search | 100 | 3291 | 16.2 | 5906 | 8.3 | 1.79 |
| read | 1 | 16 | 7.1 | 47 | 4 | 2.97 |
| read | 10 | 257 | 15.9 | 700 | 8.4 | 2.72 |
| read | 50 | 1082 | 15.5 | 1687 | 8.8 | 1.56 |
| read | 100 | 1488 | 16.2 | 2382 | 8.3 | 1.6 |
| create | 1 | 21 | 7.1 | 50 | 4 | 2.4 |
| create | 10 | 401 | 15.9 | 819 | 8.4 | 2.04 |
| create | 50 | 1203 | 15.5 | 2282 | 8.8 | 1.9 |
| create | 100 | 2995 | 16.2 | 2873 | 8.3 | 0.96 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

#### Per level, every operation together

| VUs | maykinmedia/open-klant req/s | p50 / p95 / p99 ms | errors | 5xx | req/s 1st / 2nd half | open-zaak/open-zaak req/s | ratio | p95 ms | errors | req/s 1st / 2nd half |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 28.5 | 18 / 111 / 178 | 0% | 0 | 28.57 / 28.5 | 16.1 | 1.77 | 95 | 0% | 16.17 / 16.1 |
| 10 | 63.5 | 110 / 418 / 563 | 0% | 0 | 64.33 / 62.6 | 33.5 | 1.9 | 794 | 0% | 34.2 / 32.73 |
| 50 | 61.9 | 779 / 1410 / 1758 | 0% | 0 | 62.23 / 61.5 | 35.3 | 1.75 | 2584 | 0% | 34.77 / 35.77 |
| 100 | 64.9 | 1203 / 3478 / 3966 | 0% | 0 | 61.63 / 68.1 | 33.3 | 1.95 | 5990 | 0% | 32.77 / 33.9 |

Ratio: the component's req/s over the reference's; above 1 the component serves more. A level drops when its second half has 15% or fewer req/s than its first. "k6 suspect": k6 itself may have limited the load.

#### Capacity

The highest stepped request rate with p95 of every operation under 1000 ms, under 1% errors, at least 95% of the target rate reached.

| run | capacity req/s | component over this | how it ended |
|---|---|---|---|
| maykinmedia/open-klant | 60 | - | 60 req/s; broke at 80 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 69.1 req/s, worst p95 2247 ms, 0% errors, 83 iterations dropped) |
| open-zaak/open-zaak | 24 | 2.5 | 24 req/s; broke at 32 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 29.2 req/s, worst p95 1782 ms, 0% errors, 22 iterations dropped) |

#### Grade

| run | grade | response time | p95 at 1 user, stars per operation | load | Apdex at 10 users (T 200 ms) | stress, not graded: Apdex at 50 and 100 users |
|---|---|---|---|---|---|---|
| maykinmedia/open-klant | 4 | 4 | list 177 ms 3, search 9 ms 5, read 16 ms 5, create 21 ms 5 | 4 | 0.85 Good | 50: 0.27 Unacceptable, 100: 0.08 Unacceptable |
| open-zaak/open-zaak | 2.5 | 3 | list 297 ms 2, search 34 ms 5, read 47 ms 5, create 50 ms 4 | 2 | 0.68 Poor | 50: 0.03 Unacceptable, 100: 0.00 Unacceptable |

Not published. Response time: stars per operation from its p95 at 1 user (5 at 50 ms or less, 4 at 100, 3 at 200, 2 at 500, 1 at 1000, 0 above). Load: the stars of the Apdex of every request at 10 users with T = 200 ms, failed requests counted frustrated, in the specification's bands (Excellent 5, Good 4, Fair 3, Poor 2, Unacceptable 1); * marks fewer than 100 requests. The virtual users send requests back to back, so 50 and 100 users measure saturation; their Apdex is shown, not graded. Operations, and response time with load, are combined by the mean, capped at the weakest part + 1.

#### Limits the runs ran into

- maykinmedia/open-klant: benchmark-maykinmedia-open-klant-celery was killed for memory (OOMKilled); benchmark-maykinmedia-open-klant-web: uWSGI listen queue full, 2 log line(s), first: {"source": "uwsgi", "type": "server", "timestamp": "2026-12-12T13:45:12+0000", "msg": "Sat Dec 12 13:45:12 2026 - *** uWSGI listen queue of socket \"127.0.0.1:35795\" (fd: 8) full !!! (101/100) ***", 
- open-zaak/open-zaak: no OOM kill, restart, logged limit, 5xx or lost request

### maykinmedia/open-object against the references on the same machine

CPU: Neoverse-N2

Commits: maykinmedia/open-object 4.3.0 57c89ac26584

The component was not measured: no endpoint of the generic read answered 2xx with JSON holding data (/api/v2/objects: HTTP 401, /api/v2/objecttypes: HTTP 401, /api/v2/permissions: no data); nothing is seeded for a generic read, so the run would time errors or empty answers..

- maykinmedia/open-klant: no result (the job failed or timed out).
- open-zaak/open-zaak: no result (the job failed or timed out).

### maykinmedia/open-vtb against the references on the same machine

CPU: Neoverse-N2

Commits: maykinmedia/open-vtb 0.2.0 83972bfe288e

The component was not measured: every endpoint of the generic read answered 401 and the repository's development configuration (setup_configuration) has no API credential (a token or a ZGW client) to log in with..

- maykinmedia/open-klant: no result (the job failed or timed out).
- open-zaak/open-zaak: no result (the job failed or timed out).

### maykinmedia/referentielijsten against the references on the same machine

CPU: Neoverse-N2

Commits: maykinmedia/referentielijsten 0.7.5 27a6ac78f4c9

The component was not measured: no endpoint of the generic read answered 2xx with JSON holding data (/api/v1/tabellen: no data); nothing is seeded for a generic read, so the run would time errors or empty answers..

- maykinmedia/open-klant: no result (the job failed or timed out).
- open-zaak/open-zaak: no result (the job failed or timed out).

### open-formulieren/open-forms against the references on the same machine

CPU: Neoverse-N2

Commits: open-formulieren/open-forms 4.1.0-alpha.3 f1cf0ee90eb8

The component was not measured: no arm64 image: service clamav runs clamav/clamav:1.5, which is published for amd64 only, and the runner does not emulate..

- maykinmedia/open-klant: no result (the job failed or timed out).
- open-zaak/open-zaak: no result (the job failed or timed out).

### open-zaak/open-notificaties against the references on the same machine

CPU: Neoverse-N2

Commits: open-zaak/open-notificaties 1.17.0 e119155f5353

The component was not measured: no arm64 image: service openzaak runs openzaak/open-zaak:latest, which is published for amd64 only, and the runner does not emulate..

- maykinmedia/open-klant: no result (the job failed or timed out).
- open-zaak/open-zaak: no result (the job failed or timed out).

### open-zaak/open-zaak against the references on the same machine

CPU: Neoverse-N2

Commits: open-zaak/open-zaak 1.31.0 1e06c19d9a70, maykinmedia/open-klant 2.19.2 ac8b824d1e00

| operation | VUs | open-zaak/open-zaak p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|
| list | 1 | 224 | 4.6 | 162 | 7.6 | 0.72 |
| list | 10 | 770 | 9.4 | 485 | 17.5 | 0.63 |
| list | 50 | 2666 | 9.6 | 1538 | 17.9 | 0.58 |
| list | 100 | 5548 | 10 | 3526 | 18.1 | 0.64 |
| search | 1 | 30 | 4.6 | 9 | 7.6 | 0.29 |
| search | 10 | 472 | 9.4 | 124 | 17.5 | 0.26 |
| search | 50 | 2097 | 9.6 | 977 | 17.9 | 0.47 |
| search | 100 | 5093 | 10 | 3000 | 18.1 | 0.59 |
| read | 1 | 41 | 4.6 | 15 | 7.6 | 0.35 |
| read | 10 | 591 | 9.4 | 229 | 17.5 | 0.39 |
| read | 50 | 1531 | 9.6 | 879 | 17.9 | 0.57 |
| read | 100 | 1988 | 10 | 1539 | 18.1 | 0.77 |
| create | 1 | 43 | 4.6 | 19 | 7.6 | 0.45 |
| create | 10 | 696 | 9.4 | 368 | 17.5 | 0.53 |
| create | 50 | 1927 | 9.6 | 1055 | 17.9 | 0.55 |
| create | 100 | 2548 | 10 | 2522 | 18.1 | 0.99 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

#### Per level, every operation together

| VUs | open-zaak/open-zaak req/s | p50 / p95 / p99 ms | errors | 5xx | req/s 1st / 2nd half | maykinmedia/open-klant req/s | ratio | p95 ms | errors | req/s 1st / 2nd half |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 18.5 | 40 / 88 / 231 | 0% | 0 | 18.73 / 18.33 | 30.5 | 0.61 | 108 | 0% | 30.17 / 30.9 |
| 10 | 37.5 | 218 / 678 / 813 | 0% | 0 | 37.47 / 37.47 | 70 | 0.54 | 389 | 0% | 70.4 / 69.6 |
| 50 | 38.4 | 1203 / 2384 / 2785 | 0% | 0 | 35.67 / 41.13 | 71.5 | 0.54 | 1192 | 0% | 71.57 / 71.37 |
| 100 | 40 | 1997 / 5208 / 5659 | 0% | 0 | 37.7 / 42.3 | 72.4 | 0.55 | 3105 | 0% | 70.6 / 74.2 |

Ratio: the component's req/s over the reference's; above 1 the component serves more. A level drops when its second half has 15% or fewer req/s than its first. "k6 suspect": k6 itself may have limited the load.

#### Capacity

The highest stepped request rate with p95 of every operation under 1000 ms, under 1% errors, at least 95% of the target rate reached.

| run | capacity req/s | component over this | how it ended |
|---|---|---|---|
| open-zaak/open-zaak | 32 | - | 32 req/s; broke at 40 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 37.2 req/s, worst p95 1520 ms, 0% errors, 22 iterations dropped) |
| maykinmedia/open-klant | 60 | 0.53 | 60 req/s; broke at 80 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 71.7 req/s, worst p95 1879 ms, 0% errors, 63 iterations dropped) |

#### Grade

| run | grade | response time | p95 at 1 user, stars per operation | load | Apdex at 10 users (T 200 ms) | stress, not graded: Apdex at 50 and 100 users |
|---|---|---|---|---|---|---|
| open-zaak/open-zaak | 3 | 3 | list 224 ms 2, search 30 ms 5, read 41 ms 5, create 43 ms 5 | 3 | 0.70 Fair | 50: 0.03 Unacceptable, 100: 0.00 Unacceptable |
| maykinmedia/open-klant | 4 | 4 | list 162 ms 3, search 9 ms 5, read 15 ms 5, create 19 ms 5 | 4 | 0.86 Good | 50: 0.34 Unacceptable, 100: 0.16 Unacceptable |

Not published. Response time: stars per operation from its p95 at 1 user (5 at 50 ms or less, 4 at 100, 3 at 200, 2 at 500, 1 at 1000, 0 above). Load: the stars of the Apdex of every request at 10 users with T = 200 ms, failed requests counted frustrated, in the specification's bands (Excellent 5, Good 4, Fair 3, Poor 2, Unacceptable 1); * marks fewer than 100 requests. The virtual users send requests back to back, so 50 and 100 users measure saturation; their Apdex is shown, not graded. Operations, and response time with load, are combined by the mean, capped at the weakest part + 1.

#### Limits the runs ran into

- open-zaak/open-zaak: no OOM kill, restart, logged limit, 5xx or lost request
- maykinmedia/open-klant: benchmark-maykinmedia-open-klant-celery was killed for memory (OOMKilled); benchmark-maykinmedia-open-klant-celery stopped during the load (exited, exit 137)

### open-zaak/vng-selectielijst against the references on the same machine

CPU: Neoverse-N2

Commits: open-zaak/vng-selectielijst 1.0.6 e78d4ba9a1e7

The component was not measured: no endpoint of the generic read answered 2xx with JSON holding data (/api/v1/procestypen: no data, /api/v1/resultaattypeomschrijvingen: no data, /api/v1/resultaten: no data); nothing is seeded for a generic read, so the run would time errors or empty answers..

- maykinmedia/open-klant: no result (the job failed or timed out).
- open-zaak/open-zaak: no result (the job failed or timed out).

### digilab.overheid.nl/ecosystem/ftv/open-ftv against the references on the same machine

CPU: Neoverse-N2

Commits: digilab.overheid.nl/ecosystem/ftv/open-ftv v0.10.0 ff59dcd2bdd2

The component was not measured: no endpoint of the generic read answered 2xx with JSON holding data (/v1/attributes: not JSON, /v1/entities: not JSON, /v1/relations: not JSON); nothing is seeded for a generic read, so the run would time errors or empty answers..

- maykinmedia/open-klant: no result (the job failed or timed out).
- open-zaak/open-zaak: no result (the job failed or timed out).

### rinis-oss/fsc/open-fsc against the references on the same machine

CPU: Neoverse-N2

Commits: rinis-oss/fsc/open-fsc v2.10.0 03d774ba450f

The component was not measured: the deployment in docker-compose.yml did not become healthy: http://auth-inway-org-b:8181/ to answer did not happen within 900 s.

- maykinmedia/open-klant: no result (the job failed or timed out).
- open-zaak/open-zaak: no result (the job failed or timed out).
