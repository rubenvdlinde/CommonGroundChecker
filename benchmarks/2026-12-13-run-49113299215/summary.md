# Benchmark run 49113299215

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
| /status.php | 1 | 12 | 0 | 87.4 | probe /status.php: 200, 170 bytes |
| /status.php | 10 | 99 | 0 | 159.9 | probe /status.php: 200, 170 bytes |
| /status.php | 50 | 515 | 0 | 154.5 | probe /status.php: 200, 170 bytes |
| /status.php | 100 | 997 | 0 | 154.8 | probe /status.php: 200, 170 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 1 | 85 | 0 | 12.3 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 10 | 389 | 0 | 30.0 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 50 | 2915 | 0 | 28.6 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 100 | 6263 | 0 | 29.0 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/user?format=json | 1 | 54 | 0 | 19.8 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /ocs/v2.php/cloud/user?format=json | 10 | 268 | 0 | 46.0 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /ocs/v2.php/cloud/user?format=json | 50 | 1829 | 0 | 41.3 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /ocs/v2.php/cloud/user?format=json | 100 | 4075 | 0 | 43.0 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /index.php/apps/openregister/api/registers | 1 | 53 | 0 | 19.7 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |
| /index.php/apps/openregister/api/registers | 10 | 279 | 0 | 44.0 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |
| /index.php/apps/openregister/api/registers | 50 | 1958 | 0 | 40.9 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |
| /index.php/apps/openregister/api/registers | 100 | 3928 | 0 | 41.0 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |

## Components

| component | ref | commit | scenario | p95 (ms) | error rate | Performance | rating | runner CPU | not measured | last earlier result (not this run) |
|---|---|---|---|---|---|---|---|---|---|---|
| https://github.com/ConductionNL/buildiq | refs/heads/main | c2d226c65ded | openregister-app-objects | list@1 58, search@1 48, read@1 60, create@1 96, list@10 272, search@10 226, read@10 282, create@10 412, list@50 2880, search@50 1564, read@50 1791, create@50 2627, list@100 6786, search@100 3422, read@100 4016, create@100 5472 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0.003, create@10 0, list@50 0, search@50 0, read@50 0.005, create@50 0, list@100 0, search@100 0, read@100 0, create@100 0 | 4.2 | 4.8 -> 4.5 | Neoverse-N2 |  | - |
| https://github.com/ConductionNL/decidiq | refs/heads/main | d3add9cfe1b6 | openregister-app-objects | list@1 71, search@1 55, read@1 64, create@1 105, list@10 318, search@10 270, read@10 300, create@10 480, list@50 4224, search@50 1862, read@50 2030, create@50 3242, list@100 7602, search@100 3618, read@100 3933, create@100 5920 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0, create@10 0, list@50 0, search@50 0, read@50 0.004, create@50 0, list@100 0, search@100 0, read@100 0, create@100 0 | 4.2 | 4.6 -> 4.4 | Neoverse-N2 |  | - |
| https://github.com/ConductionNL/dossiq | refs/heads/main | 9c2b4d8ea755 | openregister-app-objects | list@1 69, search@1 57, read@1 69, create@1 141, list@10 310, search@10 265, read@10 316, create@10 597, list@50 5280, search@50 1699, read@50 2294, create@50 3804, list@100 8949, search@100 5463, read@100 5937, create@100 12419 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0.002, create@10 0, list@50 0, search@50 0, read@50 0.006, create@50 0, list@100 0, search@100 0, read@100 0, create@100 0 | 4 | 4.6 -> 4.4 | Neoverse-N2 |  | - |
| https://github.com/ConductionNL/filinq | refs/heads/main | 0b954a0bb0b9 | openregister-app-objects | list@1 66, search@1 55, read@1 69, create@1 96, list@10 301, search@10 259, read@10 340, create@10 417, list@50 3524, search@50 1841, read@50 2129, create@50 2826, list@100 6624, search@100 3560, read@100 4469, create@100 5737 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0, create@10 0, list@50 0, search@50 0, read@50 0, create@50 0, list@100 0, search@100 0, read@100 0, create@100 0 | 4.2 | 4.6 -> 4.4 | Neoverse-N2 |  | - |
| https://github.com/ConductionNL/hermiq | refs/heads/main | 9aa3ab881ea0 | openregister-app-objects | list@1 71, search@1 56, read@1 65, create@1 95, list@10 335, search@10 260, read@10 300, create@10 423, list@50 3971, search@50 1758, read@50 2040, create@50 2741, list@100 7207, search@100 3520, read@100 4026, create@100 5405 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0.005, create@10 0, list@50 0, search@50 0, read@50 0, create@50 0, list@100 0, search@100 0, read@100 0, create@100 0 | 3.9 | 4.4 -> 4.2 | Neoverse-N2 |  | - |
| https://github.com/ConductionNL/humaniq | refs/heads/main | f7e6c4b38f67 | openregister-app-objects | list@1 63, search@1 49, read@1 57, create@1 87, list@10 291, search@10 222, read@10 277, create@10 385, list@50 2531, search@50 1601, read@50 1805, create@50 2570, list@100 6023, search@100 3346, read@100 3774, create@100 4895 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0.003, create@10 0, list@50 0, search@50 0, read@50 0.008, create@50 0, list@100 0, search@100 0, read@100 0, create@100 0 | 4.2 | 4.6 -> 4.4 | Neoverse-N2 |  | - |
| https://github.com/ConductionNL/integriq | refs/heads/main | a8a8195a42f9 | openregister-app-objects | list@1 63, search@1 51, read@1 61, create@1 106, list@10 294, search@10 237, read@10 295, create@10 468, list@50 3358, search@50 1581, read@50 1916, create@50 2807, list@100 7738, search@100 4409, read@100 4413, create@100 7325 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0.002, create@10 0, list@50 0, search@50 0, read@50 0.006, create@50 0, list@100 0, search@100 0, read@100 0.004, create@100 0 | 4.1 | 4.4 -> 4.3 | Neoverse-N2 |  | - |
| https://github.com/ConductionNL/keepiq | refs/heads/main | 0ce732738d2f | generic-openapi-get | list@1 45, list@10 250, list@50 1538, list@100 7628 | list@1 0, list@10 0, list@50 0, list@100 0.042 | 4.4 | 4.6 -> 4.5 | Neoverse-N2 |  | - |
| https://github.com/ConductionNL/larpinq | refs/heads/main | 81428c787993 | openregister-app-objects | list@1 65, search@1 57, read@1 67, create@1 97, list@10 265, search@10 213, read@10 274, create@10 370, list@50 2834, search@50 1523, read@50 1980, create@50 2523, list@100 5315, search@100 3210, read@100 3773, create@100 4946 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0.002, create@10 0, list@50 0, search@50 0, read@50 0.007, create@50 0, list@100 0, search@100 0, read@100 0, create@100 0 | 4.3 | 4.7 -> 4.5 | Neoverse-N2 |  | - |
| https://github.com/ConductionNL/launchpad | main | 877fc8e491d5 | openregister-app-objects | list@1 60, search@1 49, read@1 61, create@1 80, list@10 282, search@10 232, read@10 291, create@10 380, list@50 2698, search@50 1678, read@50 1931, create@50 2436, list@100 7159, search@100 3334, read@100 4014, create@100 5100 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0.003, create@10 0, list@50 0, search@50 0, read@50 0.005, create@50 0, list@100 0, search@100 0, read@100 0, create@100 0 | 4.2 | 4.3 -> 4.2 | Neoverse-N2 |  | - |
| https://github.com/ConductionNL/learniq | refs/heads/main | eb44251e4b33 | openregister-app-objects | list@1 62, search@1 51, read@1 62, create@1 92, list@10 276, search@10 228, read@10 274, create@10 390, list@50 2319, search@50 1570, read@50 1779, create@50 2562, list@100 8254, search@100 3233, read@100 3811, create@100 5350 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0, create@10 0, list@50 0, search@50 0, read@50 0.005, create@50 0, list@100 0, search@100 0, read@100 0, create@100 0 | 4.3 | 4.6 -> 4.5 | Neoverse-N2 |  | - |
| https://github.com/ConductionNL/opencatalogi | refs/heads/main | 686d6ed29719 | openregister-app-objects | list@1 69, search@1 56, read@1 72, create@1 103, list@10 303, search@10 261, read@10 344, create@10 465, list@50 3485, search@50 1873, read@50 2368, create@50 2948, list@100 7970, search@100 3823, read@100 4316, create@100 6328 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0, create@10 0, list@50 0, search@50 0, read@50 0.004, create@50 0, list@100 0, search@100 0, read@100 0, create@100 0 | 4.2 | 4.5 -> 4.3 | Neoverse-N2 |  | - |
| https://github.com/ConductionNL/openregister | main | 2fa5dca7fd8c | openregister-objects | list@1 56, search@1 46, read@1 57, create@1 76, list@10 270, search@10 217, read@10 276, create@10 353, list@50 2461, search@50 1530, read@50 1798, create@50 2218, list@100 6058, search@100 3117, read@100 3783, create@100 4908 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0.005, create@10 0, list@50 0, search@50 0, read@50 0.005, create@50 0, list@100 0, search@100 0, read@100 0, create@100 0 | 4.2 | 4.7 -> 4.5 | Neoverse-N2 |  | - |
| https://github.com/ConductionNL/pipelinq | refs/heads/main | 28f63dcd873d | openregister-app-objects | list@1 59, search@1 48, read@1 59, create@1 90, list@10 241, search@10 196, read@10 251, create@10 552, list@50 1893, search@50 954, read@50 1344, create@50 4427, list@100 8036, search@100 4293, read@100 5630, create@100 8768 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0.005, create@10 0, list@50 0, search@50 0, read@50 0.002, create@50 0, list@100 0, search@100 0, read@100 0, create@100 0 | 4.1 | 4.5 -> 4.3 | Neoverse-N2 |  | - |
| https://github.com/ConductionNL/planninq | refs/heads/main | cdd8abf76568 | openregister-app-objects | list@1 65, search@1 50, read@1 58, create@1 91, list@10 290, search@10 226, read@10 272, create@10 389, list@50 2402, search@50 1628, read@50 1762, create@50 2401, list@100 6447, search@100 3284, read@100 3476, create@100 5057 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0, create@10 0, list@50 0, search@50 0, read@50 0.002, create@50 0, list@100 0, search@100 0, read@100 0, create@100 0 | 4.3 | 4.8 -> 4.6 | Neoverse-N2 |  | - |
| https://github.com/ConductionNL/portaliq | refs/heads/main | 669637942389 | openregister-app-objects | list@1 61, search@1 50, read@1 61, create@1 144, list@10 288, search@10 238, read@10 296, create@10 611, list@50 4836, search@50 1668, read@50 1958, create@50 3972, list@100 8808, search@100 4533, read@100 5188, create@100 9515 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0.004, create@10 0, list@50 0, search@50 0, read@50 0.004, create@50 0, list@100 0, search@100 0, read@100 0, create@100 0 | 4 | 4.9 -> 4.6 | Neoverse-N2 |  | - |
| https://github.com/ConductionNL/shillinq | refs/heads/main | 224b76b5bbfa | generic-openapi-get | - | - | None | 4.6 -> 4.5 | Neoverse-N2 | no endpoint of the generic read answered 2xx with JSON holding data (/index.php/apps/shillinq/api/v1/accountant/dashboard: no data, /index.php/apps/shillinq/api/v1/accounts: HTTP 404, /index.php/apps/shillinq/api/v1/accounts/hierarchy: HTTP 404); nothing is seeded for a generic read, so the run would time errors or empty answers. | - |
| https://github.com/ConductionNL/stackiq | refs/heads/main | 99a370f0b272 | openregister-app-objects | list@1 60, search@1 49, read@1 60, create@1 192, list@10 234, search@10 194, read@10 245, create@10 694, list@50 3223, search@50 1444, read@50 1713, create@50 3733, list@100 7332, search@100 3124, read@100 4481, create@100 6869 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0.004, create@10 0, list@50 0, search@50 0, read@50 0.006, create@50 0, list@100 0, search@100 0, read@100 0, create@100 0 | 4.1 | 4.6 -> 4.4 | Neoverse-N2 |  | - |
| https://github.com/ConductionNL/thematiq | main | acfa25638443 | generic-openapi-get | list@1 41, list@10 219, list@50 1396, list@100 4391 | list@1 0, list@10 0, list@50 0, list@100 0.037 | 4.6 | 5 -> 4.8 | Neoverse-N2 |  | - |
| https://github.com/ConductionNL/versioniq | refs/heads/main | a3c01c0118dd | generic-openapi-get | - | - | None | 4.7 -> 4.5 | Neoverse-N2 | no endpoint of the generic read answered 2xx with JSON holding data (/ocs/v2.php/apps/versioniq/api/v1/openapi.json: HTTP 404); nothing is seeded for a generic read, so the run would time errors or empty answers. | - |
| https://github.com/GPP-Woo/GPP-publicatiebank | 3.0.1 | de517f594f58 | generic-openapi-get | - | - | None | 2.9 -> 3 | Neoverse-N2 | the repository has no OpenAPI file to derive a scenario from. | - |
| https://github.com/maykinmedia/open-klant | 2.19.2 | ac8b824d1e00 | klantinteracties-partijen | list@1 161, search@1 9, read@1 14, create@1 19, list@10 480, search@10 164, read@10 222, create@10 370, list@50 1500, search@50 1011, read@50 890, create@50 1070, list@100 3603, search@100 3074, read@100 1286, create@100 2710 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0, create@10 0, list@50 0, search@50 0, read@50 0, create@50 0, list@100 0, search@100 0, read@100 0, create@100 0 | 4.3 | 3.1 -> 3.3 | Neoverse-N2 |  | - |
| https://github.com/maykinmedia/open-object | 4.3.0 | 57c89ac26584 | generic-openapi-get | - | - | None | 3.4 -> 3.4 | Neoverse-N2 | no endpoint of the generic read answered 2xx with JSON holding data (/api/v2/objects: HTTP 401, /api/v2/objecttypes: HTTP 401, /api/v2/permissions: no data); nothing is seeded for a generic read, so the run would time errors or empty answers. | - |
| https://github.com/maykinmedia/open-vtb | 0.2.0 | 83972bfe288e | generic-openapi-get | - | - | None | 3.2 -> 3.2 | Neoverse-N2 | every endpoint of the generic read answered 401 and the repository's development configuration (setup_configuration) has no API credential (a token or a ZGW client) to log in with. | - |
| https://github.com/maykinmedia/referentielijsten | 0.7.5 | 27a6ac78f4c9 | generic-openapi-get | - | - | None | 3.3 -> 3.3 | Neoverse-N2 | no endpoint of the generic read answered 2xx with JSON holding data (/api/v1/tabellen: no data); nothing is seeded for a generic read, so the run would time errors or empty answers. | - |
| https://github.com/open-formulieren/open-forms | 4.1.0-alpha.3 | f1cf0ee90eb8 | generic-openapi-get | - | - | None | 2.9 -> 3 | Neoverse-N2 | no arm64 image: service clamav runs clamav/clamav:1.5, which is published for amd64 only, and the runner does not emulate. | - |
| https://github.com/open-zaak/open-notificaties | 1.17.0 | e119155f5353 | generic-openapi-get | - | - | None | 3.2 -> 3.2 | Neoverse-N2 | no arm64 image: service openzaak runs openzaak/open-zaak:latest, which is published for amd64 only, and the runner does not emulate. | - |
| https://github.com/open-zaak/open-zaak | 1.31.0 | 1e06c19d9a70 | zgw-zaken | list@1 284, search@1 32, read@1 43, create@1 46, list@10 870, search@10 596, read@10 702, create@10 801, list@50 2913, search@50 2501, read@50 1816, create@50 2288, list@100 5966, search@100 5328, read@100 2997, create@100 3730 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0, create@10 0, list@50 0, search@50 0, read@50 0, create@50 0, list@100 0, search@100 0, read@100 0, create@100 0 | 3 | 3.4 -> 3.3 | Neoverse-N2 |  | - |
| https://github.com/open-zaak/vng-selectielijst | 1.0.6 | e78d4ba9a1e7 | generic-openapi-get | - | - | None | 3.1 -> 3 | Neoverse-N2 | no endpoint of the generic read answered 2xx with JSON holding data (/api/v1/procestypen: no data, /api/v1/resultaattypeomschrijvingen: no data, /api/v1/resultaten: no data); nothing is seeded for a generic read, so the run would time errors or empty answers. | - |
| https://gitlab.com/digilab.overheid.nl/ecosystem/ftv/open-ftv | v0.10.0 | ff59dcd2bdd2 | generic-openapi-get | - | - | None | 2.7 -> 2.7 | Neoverse-N2 | no endpoint of the generic read answered 2xx with JSON holding data (/v1/attributes: not JSON, /v1/entities: not JSON, /v1/relations: not JSON); nothing is seeded for a generic read, so the run would time errors or empty answers. | - |
| https://gitlab.com/rinis-oss/fsc/open-fsc | v2.10.0 | 03d774ba450f | generic-openapi-get | - | - | None | 2.7 -> 2.7 | Neoverse-N2 | the deployment in docker-compose.yml did not become healthy: http://auth-inway-org-b:8181/ to answer did not happen within 900 s | - |

### What was measured and why

| component | ref | why | setup | Nextcloud config |
|---|---|---|---|---|
| https://github.com/ConductionNL/buildiq | refs/heads/main c2d226c65ded | main: ConductionNL/buildiq develops on main (main-branch in ConductionNL/.github fleet-apps.json, ADR-122); its latest scan used development | default | default |
| https://github.com/ConductionNL/decidiq | refs/heads/main d3add9cfe1b6 | main: ConductionNL/decidiq develops on main (main-branch in ConductionNL/.github fleet-apps.json, ADR-122); its latest scan used development | default | default |
| https://github.com/ConductionNL/dossiq | refs/heads/main 9c2b4d8ea755 | main: ConductionNL/dossiq develops on main (main-branch in ConductionNL/.github fleet-apps.json, ADR-122); its latest scan used development | default | default |
| https://github.com/ConductionNL/filinq | refs/heads/main 0b954a0bb0b9 | main: ConductionNL/filinq develops on main (main-branch in ConductionNL/.github fleet-apps.json, ADR-122); its latest scan used development | default | default |
| https://github.com/ConductionNL/hermiq | refs/heads/main 9aa3ab881ea0 | main: ConductionNL/hermiq develops on main (main-branch in ConductionNL/.github fleet-apps.json, ADR-122); its latest scan used development | default | default |
| https://github.com/ConductionNL/humaniq | refs/heads/main f7e6c4b38f67 | main: ConductionNL/humaniq develops on main (main-branch in ConductionNL/.github fleet-apps.json, ADR-122); its latest scan used development | default | default |
| https://github.com/ConductionNL/integriq | refs/heads/main a8a8195a42f9 | main: ConductionNL/integriq develops on main (main-branch in ConductionNL/.github fleet-apps.json, ADR-122); its latest scan used development | default | default |
| https://github.com/ConductionNL/keepiq | refs/heads/main 0ce732738d2f | main: ConductionNL/keepiq develops on main (main-branch in ConductionNL/.github fleet-apps.json, ADR-122); its latest scan used development | default | default |
| https://github.com/ConductionNL/larpinq | refs/heads/main 81428c787993 | main: ConductionNL/larpinq develops on main (main-branch in ConductionNL/.github fleet-apps.json, ADR-122); its latest scan used development | default | default |
| https://github.com/ConductionNL/launchpad | main 877fc8e491d5 | the commit of its latest scan (main) | default | default |
| https://github.com/ConductionNL/learniq | refs/heads/main eb44251e4b33 | main: ConductionNL/learniq develops on main (main-branch in ConductionNL/.github fleet-apps.json, ADR-122); its latest scan used development | default | default |
| https://github.com/ConductionNL/opencatalogi | refs/heads/main 686d6ed29719 | main: ConductionNL/opencatalogi develops on main (main-branch in ConductionNL/.github fleet-apps.json, ADR-122); its latest scan used development | default | default |
| https://github.com/ConductionNL/openregister | main 2fa5dca7fd8c | the commit of its latest scan (main) | default | default |
| https://github.com/ConductionNL/pipelinq | refs/heads/main 28f63dcd873d | main: ConductionNL/pipelinq develops on main (main-branch in ConductionNL/.github fleet-apps.json, ADR-122); its latest scan used development | default | default |
| https://github.com/ConductionNL/planninq | refs/heads/main cdd8abf76568 | main: ConductionNL/planninq develops on main (main-branch in ConductionNL/.github fleet-apps.json, ADR-122); its latest scan used development | default | default |
| https://github.com/ConductionNL/portaliq | refs/heads/main 669637942389 | main: ConductionNL/portaliq develops on main (main-branch in ConductionNL/.github fleet-apps.json, ADR-122); its latest scan used development | default | default |
| https://github.com/ConductionNL/shillinq | refs/heads/main 224b76b5bbfa | main: ConductionNL/shillinq develops on main (main-branch in ConductionNL/.github fleet-apps.json, ADR-122); its latest scan used development | default | default |
| https://github.com/ConductionNL/stackiq | refs/heads/main 99a370f0b272 | main: ConductionNL/stackiq develops on main (main-branch in ConductionNL/.github fleet-apps.json, ADR-122); its latest scan used development | default | default |
| https://github.com/ConductionNL/thematiq | main acfa25638443 | the commit of its latest scan (main) | default | default |
| https://github.com/ConductionNL/versioniq | refs/heads/main a3c01c0118dd | main: ConductionNL/versioniq develops on main (main-branch in ConductionNL/.github fleet-apps.json, ADR-122); its latest scan used development | default | default |
| https://github.com/GPP-Woo/GPP-publicatiebank | 3.0.1 de517f594f58 | the commit of its latest scan (3.0.1) | default | default |
| https://github.com/maykinmedia/open-klant | 2.19.2 ac8b824d1e00 | the commit of its latest scan (2.19.2) | default | default |
| https://github.com/maykinmedia/open-object | 4.3.0 57c89ac26584 | the commit of its latest scan (4.3.0) | default | default |
| https://github.com/maykinmedia/open-vtb | 0.2.0 83972bfe288e | the commit of its latest scan (0.2.0) | default | default |
| https://github.com/maykinmedia/referentielijsten | 0.7.5 27a6ac78f4c9 | the commit of its latest scan (0.7.5) | default | default |
| https://github.com/open-formulieren/open-forms | 4.1.0-alpha.3 f1cf0ee90eb8 | the commit of its latest scan (4.1.0-alpha.3) | default | default |
| https://github.com/open-zaak/open-notificaties | 1.17.0 e119155f5353 | the commit of its latest scan (1.17.0) | default | default |
| https://github.com/open-zaak/open-zaak | 1.31.0 1e06c19d9a70 | the commit of its latest scan (1.31.0) | default | default |
| https://github.com/open-zaak/vng-selectielijst | 1.0.6 e78d4ba9a1e7 | the commit of its latest scan (1.0.6) | default | default |
| https://gitlab.com/digilab.overheid.nl/ecosystem/ftv/open-ftv | v0.10.0 ff59dcd2bdd2 | the commit of its latest scan (v0.10.0) | default | default |
| https://gitlab.com/rinis-oss/fsc/open-fsc | v2.10.0 03d774ba450f | the commit of its latest scan (v2.10.0) | default | default |

### Login and sessions

| component | login | PHP sessions in Redis before / after the load |
|---|---|---|
| https://github.com/ConductionNL/buildiq | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | 1007 / 3242 |
| https://github.com/ConductionNL/decidiq | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | 1007 / 2977 |
| https://github.com/ConductionNL/dossiq | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | 1007 / 2729 |
| https://github.com/ConductionNL/filinq | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | 1007 / 3051 |
| https://github.com/ConductionNL/hermiq | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | 1007 / 3085 |
| https://github.com/ConductionNL/humaniq | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | 1007 / 3311 |
| https://github.com/ConductionNL/integriq | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | 1007 / 3077 |
| https://github.com/ConductionNL/keepiq | Nextcloud app password of admin, created once per run (HTTP Basic, OCS-APIRequest) | 4 / 11189 |
| https://github.com/ConductionNL/larpinq | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | 1007 / 3372 |
| https://github.com/ConductionNL/launchpad | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | 1007 / 3291 |
| https://github.com/ConductionNL/learniq | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | 1007 / 3268 |
| https://github.com/ConductionNL/opencatalogi | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | 1007 / 2986 |
| https://github.com/ConductionNL/openregister | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | 1005 / 3417 |
| https://github.com/ConductionNL/pipelinq | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | 1007 / 3226 |
| https://github.com/ConductionNL/planninq | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | 1007 / 3295 |
| https://github.com/ConductionNL/portaliq | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | 1007 / 2832 |
| https://github.com/ConductionNL/shillinq | Nextcloud app password of admin, created once per run (HTTP Basic, OCS-APIRequest) | - |
| https://github.com/ConductionNL/stackiq | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | 1007 / 2877 |
| https://github.com/ConductionNL/thematiq | Nextcloud app password of admin, created once per run (HTTP Basic, OCS-APIRequest) | 4 / 12319 |
| https://github.com/ConductionNL/versioniq | Nextcloud app password of admin, created once per run (HTTP Basic, OCS-APIRequest) | - |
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

Commits: ConductionNL/buildiq refs/heads/main c2d226c65ded, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

| operation | VUs | ConductionNL/buildiq p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 58 | 4 | 170 | 7.3 | 2.92 | 266 | 4.4 | 4.57 |
| list | 10 | 272 | 10.2 | 517 | 16.2 | 1.9 | 810 | 8.9 | 2.98 |
| list | 50 | 2880 | 9.6 | 1754 | 16.4 | 0.61 | 3073 | 9 | 1.07 |
| list | 100 | 6787 | 9.7 | 3711 | 17.4 | 0.55 | 5792 | 9.9 | 0.85 |
| search | 1 | 48 | 4 | 9 | 7.3 | 0.19 | 32 | 4.4 | 0.65 |
| search | 10 | 226 | 10.2 | 173 | 16.2 | 0.77 | 584 | 8.9 | 2.59 |
| search | 50 | 1564 | 9.6 | 1188 | 16.4 | 0.76 | 2193 | 9 | 1.4 |
| search | 100 | 3422 | 9.7 | 3127 | 17.4 | 0.91 | 5095 | 9.9 | 1.49 |
| read | 1 | 60 | 4 | 15 | 7.3 | 0.25 | 43 | 4.4 | 0.72 |
| read | 10 | 282 | 10.2 | 240 | 16.2 | 0.85 | 645 | 8.9 | 2.29 |
| read | 50 | 1791 | 9.6 | 969 | 16.4 | 0.54 | 1697 | 9 | 0.95 |
| read | 100 | 4016 | 9.7 | 1673 | 17.4 | 0.42 | 2303 | 9.9 | 0.57 |
| create | 1 | 96 | 4 | 20 | 7.3 | 0.21 | 45 | 4.4 | 0.47 |
| create | 10 | 412 | 10.2 | 388 | 16.2 | 0.94 | 745 | 8.9 | 1.81 |
| create | 50 | 2627 | 9.6 | 1164 | 16.4 | 0.44 | 2118 | 9 | 0.81 |
| create | 100 | 5472 | 9.7 | 2555 | 17.4 | 0.47 | 3209 | 9.9 | 0.59 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

#### Per level, every operation together

| VUs | ConductionNL/buildiq req/s | p50 / p95 / p99 ms | errors | 5xx | req/s 1st / 2nd half | maykinmedia/open-klant req/s | ratio | p95 ms | errors | req/s 1st / 2nd half | open-zaak/open-zaak req/s | ratio | p95 ms | errors | req/s 1st / 2nd half |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 15.8 | 56 / 93 / 96 | 0% | 0 | 15.83 / 15.77 | 29 | 0.54 | 110 | 0% | 28.73 / 29.27 | 17.5 | 0.9 | 90 | 0% | 17.6 / 17.47 |
| 10 | 40.7 | 224 / 390 / 418 | 0.08% | 2 | 40.57 / 40.9 | 64.9 | 0.63 | 418 | 0% | 64.97 / 64.9 | 35.6 | 1.14 | 729 | 0% | 36.3 / 34.9 |
| 50 | 38.5 | 1220 / 2333 / 5086 | 0.13% | 3 | 37.67 / 39.4 | 65.7 | 0.59 | 1363 | 0% | 64.5 / 66.83 | 36 | 1.07 | 2468 | 0% | 34.87 / 37.13 |
| 100 | 38.9 | 2583 / 4876 / 7745 | 0% | 0 | 37 / 40.87 | 69.4 | 0.56 | 3248 | 0% | 68.77 / 70.03 | 39.5 | 0.99 | 5280 | 0% | 34.57 / 44.37 |

Ratio: the component's req/s over the reference's; above 1 the component serves more. A level drops when its second half has 15% or fewer req/s than its first. "k6 suspect": k6 itself may have limited the load.

#### Capacity

The highest stepped request rate with p95 of every operation under 1000 ms, under 1% errors, at least 95% of the target rate reached.

| run | capacity req/s | component over this | how it ended |
|---|---|---|---|
| ConductionNL/buildiq | 40 | - | 40 req/s; broke at 50 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 42.8 req/s, worst p95 3028 ms, 0% errors, 54 iterations dropped) |
| maykinmedia/open-klant | 60 | 0.67 | 60 req/s; broke at 80 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 71.2 req/s, worst p95 1947 ms, 0% errors, 67 iterations dropped) |
| open-zaak/open-zaak | 32 | 1.25 | 32 req/s; broke at 40 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 37.2 req/s, worst p95 1427 ms, 0% errors, 22 iterations dropped) |

#### Grade

| run | grade | response time | p95 at 1 user, stars per operation | load | Apdex at 10 users (T 200 ms) | stress, not graded: Apdex at 50 and 100 users |
|---|---|---|---|---|---|---|
| ConductionNL/buildiq | 3 | 4.3 | list 58 ms 4, search 48 ms 5, read 60 ms 4, create 96 ms 4 | 2 | 0.65 Poor | 50: 0.10 Unacceptable, 100: 0.02 Unacceptable |
| maykinmedia/open-klant | 4 | 4 | list 170 ms 3, search 9 ms 5, read 15 ms 5, create 20 ms 5 | 4 | 0.86 Good | 50: 0.30 Unacceptable, 100: 0.11 Unacceptable |
| open-zaak/open-zaak | 3 | 3 | list 266 ms 2, search 32 ms 5, read 43 ms 5, create 45 ms 5 | 3 | 0.70 Fair | 50: 0.01 Unacceptable, 100: 0.00 Unacceptable |

Not published. Response time: stars per operation from its p95 at 1 user (5 at 50 ms or less, 4 at 100, 3 at 200, 2 at 500, 1 at 1000, 0 above). Load: the stars of the Apdex of every request at 10 users with T = 200 ms, failed requests counted frustrated, in the specification's bands (Excellent 5, Good 4, Fair 3, Poor 2, Unacceptable 1); * marks fewer than 100 requests. The virtual users send requests back to back, so 50 and 100 users measure saturation; their Apdex is shown, not graded. Operations, and response time with load, are combined by the mean, capped at the weakest part + 1.

#### Limits the runs ran into

- ConductionNL/buildiq: 2 5xx response(s) at 10 VUs; 3 5xx response(s) at 50 VUs
- maykinmedia/open-klant: benchmark-maykinmedia-open-klant-celery was killed for memory (OOMKilled); benchmark-maykinmedia-open-klant-celery stopped during the load (exited, exit 137)
- open-zaak/open-zaak: no OOM kill, restart, logged limit, 5xx or lost request

### ConductionNL/decidiq against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/decidiq refs/heads/main d3add9cfe1b6, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

| operation | VUs | ConductionNL/decidiq p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 71 | 3.5 | 171 | 7.5 | 2.4 | 292 | 4.1 | 4.12 |
| list | 10 | 318 | 8.8 | 501 | 16.5 | 1.57 | 934 | 8.2 | 2.94 |
| list | 50 | 4224 | 8.5 | 1567 | 16.5 | 0.37 | 2776 | 8.6 | 0.66 |
| list | 100 | 7602 | 8.7 | 3774 | 16.6 | 0.5 | 6016 | 9.5 | 0.79 |
| search | 1 | 55 | 3.5 | 9 | 7.5 | 0.17 | 33 | 4.1 | 0.59 |
| search | 10 | 270 | 8.8 | 162 | 16.5 | 0.6 | 582 | 8.2 | 2.16 |
| search | 50 | 1863 | 8.5 | 1000 | 16.5 | 0.54 | 2229 | 8.6 | 1.2 |
| search | 100 | 3618 | 8.7 | 3189 | 16.6 | 0.88 | 5305 | 9.5 | 1.47 |
| read | 1 | 64 | 3.5 | 15 | 7.5 | 0.23 | 47 | 4.1 | 0.73 |
| read | 10 | 300 | 8.8 | 252 | 16.5 | 0.84 | 688 | 8.2 | 2.29 |
| read | 50 | 2031 | 8.5 | 996 | 16.5 | 0.49 | 1875 | 8.6 | 0.92 |
| read | 100 | 3933 | 8.7 | 1315 | 16.6 | 0.33 | 2295 | 9.5 | 0.58 |
| create | 1 | 105 | 3.5 | 20 | 7.5 | 0.19 | 49 | 4.1 | 0.46 |
| create | 10 | 480 | 8.8 | 383 | 16.5 | 0.8 | 806 | 8.2 | 1.68 |
| create | 50 | 3242 | 8.5 | 1192 | 16.5 | 0.37 | 2247 | 8.6 | 0.69 |
| create | 100 | 5920 | 8.7 | 2700 | 16.6 | 0.46 | 3935 | 9.5 | 0.66 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

#### Per level, every operation together

| VUs | ConductionNL/decidiq req/s | p50 / p95 / p99 ms | errors | 5xx | req/s 1st / 2nd half | maykinmedia/open-klant req/s | ratio | p95 ms | errors | req/s 1st / 2nd half | open-zaak/open-zaak req/s | ratio | p95 ms | errors | req/s 1st / 2nd half |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 14.1 | 66 / 103 / 106 | 0% | 0 | 14 / 14.13 | 29.8 | 0.47 | 109 | 0% | 29.77 / 29.83 | 16.5 | 0.85 | 94 | 0% | 16.3 / 16.63 |
| 10 | 35.3 | 268 / 441 / 490 | 0% | 0 | 34.8 / 35.73 | 66.1 | 0.53 | 415 | 0% | 66 / 66.13 | 32.7 | 1.08 | 808 | 0% | 33.53 / 31.8 |
| 50 | 33.9 | 1397 / 2869 / 5295 | 0.1% | 2 | 32.93 / 34.8 | 65.8 | 0.51 | 1310 | 0% | 65.27 / 66.33 | 34.3 | 0.99 | 2528 | 0% | 34.8 / 33.87 |
| 100 | 34.6 | 2896 / 5509 / 8267 | 0% | 0 | 32.77 / 36.43 | 66.4 | 0.52 | 3327 | 0% | 68.1 / 64.7 | 38.1 | 0.91 | 5478 | 0% | 33.5 / 42.63 |

Ratio: the component's req/s over the reference's; above 1 the component serves more. A level drops when its second half has 15% or fewer req/s than its first. "k6 suspect": k6 itself may have limited the load.

#### Capacity

The highest stepped request rate with p95 of every operation under 1000 ms, under 1% errors, at least 95% of the target rate reached.

| run | capacity req/s | component over this | how it ended |
|---|---|---|---|
| ConductionNL/decidiq | 32 | - | 32 req/s; broke at 40 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 36.3 req/s, worst p95 2247 ms, 0% errors, 29 iterations dropped) |
| maykinmedia/open-klant | 60 | 0.53 | 60 req/s; broke at 80 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 70.1 req/s, worst p95 2004 ms, 0% errors, 75 iterations dropped) |
| open-zaak/open-zaak | 24 | 1.33 | 24 req/s; broke at 32 req/s: p95 of an operation at 1000 ms or more (reached 31.1 req/s, worst p95 1205 ms, 0% errors, 8 iterations dropped) |

#### Grade

| run | grade | response time | p95 at 1 user, stars per operation | load | Apdex at 10 users (T 200 ms) | stress, not graded: Apdex at 50 and 100 users |
|---|---|---|---|---|---|---|
| ConductionNL/decidiq | 2.9 | 3.8 | list 71 ms 4, search 55 ms 4, read 64 ms 4, create 105 ms 3 | 2 | 0.55 Poor | 50: 0.08 Unacceptable, 100: 0.01 Unacceptable |
| maykinmedia/open-klant | 4 | 4 | list 171 ms 3, search 9 ms 5, read 15 ms 5, create 20 ms 5 | 4 | 0.86 Good | 50: 0.30 Unacceptable, 100: 0.11 Unacceptable |
| open-zaak/open-zaak | 2.5 | 3 | list 292 ms 2, search 33 ms 5, read 47 ms 5, create 49 ms 5 | 2 | 0.65 Poor | 50: 0.02 Unacceptable, 100: 0.00 Unacceptable |

Not published. Response time: stars per operation from its p95 at 1 user (5 at 50 ms or less, 4 at 100, 3 at 200, 2 at 500, 1 at 1000, 0 above). Load: the stars of the Apdex of every request at 10 users with T = 200 ms, failed requests counted frustrated, in the specification's bands (Excellent 5, Good 4, Fair 3, Poor 2, Unacceptable 1); * marks fewer than 100 requests. The virtual users send requests back to back, so 50 and 100 users measure saturation; their Apdex is shown, not graded. Operations, and response time with load, are combined by the mean, capped at the weakest part + 1.

#### Limits the runs ran into

- ConductionNL/decidiq: 2 5xx response(s) at 50 VUs
- maykinmedia/open-klant: benchmark-maykinmedia-open-klant-celery was killed for memory (OOMKilled); benchmark-maykinmedia-open-klant-celery stopped during the load (exited, exit 137)
- open-zaak/open-zaak: no OOM kill, restart, logged limit, 5xx or lost request

### ConductionNL/dossiq against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/dossiq refs/heads/main 9c2b4d8ea755, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

| operation | VUs | ConductionNL/dossiq p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 69 | 3.2 | 169 | 7.4 | 2.47 | 247 | 4.3 | 3.59 |
| list | 10 | 310 | 8.1 | 483 | 16.4 | 1.56 | 819 | 8.7 | 2.64 |
| list | 50 | 5280 | 7.9 | 1683 | 15.9 | 0.32 | 2773 | 8.6 | 0.53 |
| list | 100 | 8949 | 6.4 | 3882 | 16.5 | 0.43 | 6143 | 9.1 | 0.69 |
| search | 1 | 57 | 3.2 | 9 | 7.4 | 0.16 | 33 | 4.3 | 0.58 |
| search | 10 | 265 | 8.1 | 174 | 16.4 | 0.65 | 531 | 8.7 | 2 |
| search | 50 | 1699 | 7.9 | 1161 | 15.9 | 0.68 | 2305 | 8.6 | 1.36 |
| search | 100 | 5463 | 6.4 | 3312 | 16.5 | 0.61 | 5582 | 9.1 | 1.02 |
| read | 1 | 69 | 3.2 | 15 | 7.4 | 0.22 | 47 | 4.3 | 0.68 |
| read | 10 | 316 | 8.1 | 249 | 16.4 | 0.79 | 685 | 8.7 | 2.17 |
| read | 50 | 2295 | 7.9 | 1064 | 15.9 | 0.46 | 1900 | 8.6 | 0.83 |
| read | 100 | 5937 | 6.4 | 1594 | 16.5 | 0.27 | 2576 | 9.1 | 0.43 |
| create | 1 | 141 | 3.2 | 21 | 7.4 | 0.14 | 48 | 4.3 | 0.34 |
| create | 10 | 597 | 8.1 | 388 | 16.4 | 0.65 | 770 | 8.7 | 1.29 |
| create | 50 | 3804 | 7.9 | 1268 | 15.9 | 0.33 | 2287 | 8.6 | 0.6 |
| create | 100 | 12419 | 6.4 | 2561 | 16.5 | 0.21 | 3246 | 9.1 | 0.26 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

#### Per level, every operation together

| VUs | ConductionNL/dossiq req/s | p50 / p95 / p99 ms | errors | 5xx | req/s 1st / 2nd half | maykinmedia/open-klant req/s | ratio | p95 ms | errors | req/s 1st / 2nd half | open-zaak/open-zaak req/s | ratio | p95 ms | errors | req/s 1st / 2nd half |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 12.7 | 64 / 137 / 142 | 0% | 0 | 12.93 / 12.53 | 29.6 | 0.43 | 117 | 0% | 29.63 / 29.57 | 17.1 | 0.75 | 93 | 0% | 16.83 / 17.3 |
| 10 | 32.4 | 264 / 559 / 603 | 0.05% | 1 | 32.07 / 32.73 | 65.4 | 0.5 | 406 | 0% | 67.27 / 63.53 | 34.7 | 0.93 | 747 | 0% | 34.63 / 34.83 |
| 50 | 31.4 | 1395 / 3438 / 6093 | 0.16% | 3 | 31.33 / 31.47 | 63.4 | 0.5 | 1392 | 0% | 63.23 / 63.57 | 34.5 | 0.91 | 2500 | 0% | 34.47 / 34.6 |
| 100 | 25.7 | 3721 / 8941 / 14020 | 0% | 0 | 25.1 / 26.23 | 65.9 | 0.39 | 3400 | 0% | 62.9 / 68.83 | 36.3 | 0.71 | 5595 | 0% | 32.67 / 40 |

Ratio: the component's req/s over the reference's; above 1 the component serves more. A level drops when its second half has 15% or fewer req/s than its first. "k6 suspect": k6 itself may have limited the load.

#### Capacity

The highest stepped request rate with p95 of every operation under 1000 ms, under 1% errors, at least 95% of the target rate reached.

| run | capacity req/s | component over this | how it ended |
|---|---|---|---|
| ConductionNL/dossiq | 32 | - | 32 req/s; broke at 40 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 33.2 req/s, worst p95 3908 ms, 0% errors, 51 iterations dropped) |
| maykinmedia/open-klant | 60 | 0.53 | 60 req/s; broke at 80 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 70.8 req/s, worst p95 1916 ms, 0% errors, 69 iterations dropped) |
| open-zaak/open-zaak | 24 | 1.33 | 24 req/s; broke at 32 req/s: p95 of an operation at 1000 ms or more (reached 31.2 req/s, worst p95 1056 ms, 0% errors, 7 iterations dropped) |

#### Grade

| run | grade | response time | p95 at 1 user, stars per operation | load | Apdex at 10 users (T 200 ms) | stress, not graded: Apdex at 50 and 100 users |
|---|---|---|---|---|---|---|
| ConductionNL/dossiq | 2.9 | 3.8 | list 69 ms 4, search 57 ms 4, read 69 ms 4, create 141 ms 3 | 2 | 0.56 Poor | 50: 0.07 Unacceptable, 100: 0.02 Unacceptable |
| maykinmedia/open-klant | 4 | 4 | list 169 ms 3, search 9 ms 5, read 15 ms 5, create 21 ms 5 | 4 | 0.85 Good | 50: 0.28 Unacceptable, 100: 0.10 Unacceptable |
| open-zaak/open-zaak | 2.5 | 3 | list 247 ms 2, search 33 ms 5, read 47 ms 5, create 48 ms 5 | 2 | 0.69 Poor | 50: 0.02 Unacceptable, 100: 0.01 Unacceptable |

Not published. Response time: stars per operation from its p95 at 1 user (5 at 50 ms or less, 4 at 100, 3 at 200, 2 at 500, 1 at 1000, 0 above). Load: the stars of the Apdex of every request at 10 users with T = 200 ms, failed requests counted frustrated, in the specification's bands (Excellent 5, Good 4, Fair 3, Poor 2, Unacceptable 1); * marks fewer than 100 requests. The virtual users send requests back to back, so 50 and 100 users measure saturation; their Apdex is shown, not graded. Operations, and response time with load, are combined by the mean, capped at the weakest part + 1.

#### Limits the runs ran into

- ConductionNL/dossiq: 1 5xx response(s) at 10 VUs; 3 5xx response(s) at 50 VUs
- maykinmedia/open-klant: benchmark-maykinmedia-open-klant-celery was killed for memory (OOMKilled)
- open-zaak/open-zaak: no OOM kill, restart, logged limit, 5xx or lost request

### ConductionNL/filinq against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/filinq refs/heads/main 0b954a0bb0b9, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

| operation | VUs | ConductionNL/filinq p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 66 | 3.6 | 180 | 7.1 | 2.73 | 279 | 4.2 | 4.23 |
| list | 10 | 301 | 9.2 | 533 | 15.4 | 1.77 | 869 | 8.5 | 2.89 |
| list | 50 | 3524 | 8.9 | 1780 | 15.2 | 0.5 | 3063 | 8.4 | 0.87 |
| list | 100 | 6624 | 9 | 3990 | 15 | 0.6 | 6216 | 8.3 | 0.94 |
| search | 1 | 55 | 3.6 | 9 | 7.1 | 0.17 | 33 | 4.2 | 0.59 |
| search | 10 | 259 | 9.2 | 176 | 15.4 | 0.68 | 594 | 8.5 | 2.29 |
| search | 50 | 1841 | 8.9 | 1177 | 15.2 | 0.64 | 2326 | 8.4 | 1.26 |
| search | 100 | 3560 | 9 | 3339 | 15 | 0.94 | 5620 | 8.3 | 1.58 |
| read | 1 | 69 | 3.6 | 16 | 7.1 | 0.23 | 44 | 4.2 | 0.64 |
| read | 10 | 340 | 9.2 | 293 | 15.4 | 0.86 | 687 | 8.5 | 2.02 |
| read | 50 | 2129 | 8.9 | 1019 | 15.2 | 0.48 | 1816 | 8.4 | 0.85 |
| read | 100 | 4469 | 9 | 1637 | 15 | 0.37 | 3080 | 8.3 | 0.69 |
| create | 1 | 96 | 3.6 | 21 | 7.1 | 0.22 | 47 | 4.2 | 0.49 |
| create | 10 | 417 | 9.2 | 419 | 15.4 | 1 | 779 | 8.5 | 1.87 |
| create | 50 | 2826 | 8.9 | 1212 | 15.2 | 0.43 | 2298 | 8.4 | 0.81 |
| create | 100 | 5737 | 9 | 2979 | 15 | 0.52 | 3388 | 8.3 | 0.59 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

#### Per level, every operation together

| VUs | ConductionNL/filinq req/s | p50 / p95 / p99 ms | errors | 5xx | req/s 1st / 2nd half | maykinmedia/open-klant req/s | ratio | p95 ms | errors | req/s 1st / 2nd half | open-zaak/open-zaak req/s | ratio | p95 ms | errors | req/s 1st / 2nd half |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 14.5 | 65 / 93 / 96 | 0% | 0 | 14.63 / 14.43 | 28.3 | 0.51 | 112 | 0% | 28.17 / 28.37 | 16.9 | 0.86 | 92 | 0% | 16.87 / 16.87 |
| 10 | 36.6 | 267 / 394 / 422 | 0% | 0 | 35.93 / 37.27 | 61.4 | 0.6 | 439 | 0% | 62.2 / 60.6 | 33.9 | 1.08 | 781 | 0% | 34.73 / 33 |
| 50 | 35.6 | 1357 / 2498 / 4851 | 0% | 0 | 34.83 / 36.37 | 60.7 | 0.59 | 1433 | 0% | 60.27 / 61.2 | 33.7 | 1.06 | 2611 | 0% | 34.73 / 32.6 |
| 100 | 36 | 2880 / 5220 / 8084 | 0% | 0 | 33.6 / 38.4 | 59.9 | 0.6 | 3585 | 0% | 58.5 / 61.23 | 33.3 | 1.08 | 5659 | 0% | 32.73 / 33.93 |

Ratio: the component's req/s over the reference's; above 1 the component serves more. A level drops when its second half has 15% or fewer req/s than its first. "k6 suspect": k6 itself may have limited the load.

#### Capacity

The highest stepped request rate with p95 of every operation under 1000 ms, under 1% errors, at least 95% of the target rate reached.

| run | capacity req/s | component over this | how it ended |
|---|---|---|---|
| ConductionNL/filinq | 32 | - | 32 req/s; broke at 40 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 37.2 req/s, worst p95 1714 ms, 0% errors, 22 iterations dropped) |
| maykinmedia/open-klant | 60 | 0.53 | 60 req/s; broke at 80 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 67.3 req/s, worst p95 2456 ms, 0% errors, 96 iterations dropped) |
| open-zaak/open-zaak | 24 | 1.33 | 24 req/s; broke at 32 req/s: p95 of an operation at 1000 ms or more (reached 31.1 req/s, worst p95 1071 ms, 0% errors, 8 iterations dropped) |

#### Grade

| run | grade | response time | p95 at 1 user, stars per operation | load | Apdex at 10 users (T 200 ms) | stress, not graded: Apdex at 50 and 100 users |
|---|---|---|---|---|---|---|
| ConductionNL/filinq | 3 | 4 | list 66 ms 4, search 55 ms 4, read 69 ms 4, create 96 ms 4 | 2 | 0.56 Poor | 50: 0.08 Unacceptable, 100: 0.02 Unacceptable |
| maykinmedia/open-klant | 3.5 | 4 | list 180 ms 3, search 9 ms 5, read 16 ms 5, create 21 ms 5 | 3 | 0.84 Fair | 50: 0.26 Unacceptable, 100: 0.06 Unacceptable |
| open-zaak/open-zaak | 2.5 | 3 | list 279 ms 2, search 33 ms 5, read 44 ms 5, create 47 ms 5 | 2 | 0.69 Poor | 50: 0.01 Unacceptable, 100: 0.00 Unacceptable |

Not published. Response time: stars per operation from its p95 at 1 user (5 at 50 ms or less, 4 at 100, 3 at 200, 2 at 500, 1 at 1000, 0 above). Load: the stars of the Apdex of every request at 10 users with T = 200 ms, failed requests counted frustrated, in the specification's bands (Excellent 5, Good 4, Fair 3, Poor 2, Unacceptable 1); * marks fewer than 100 requests. The virtual users send requests back to back, so 50 and 100 users measure saturation; their Apdex is shown, not graded. Operations, and response time with load, are combined by the mean, capped at the weakest part + 1.

#### Limits the runs ran into

- ConductionNL/filinq: no OOM kill, restart, logged limit, 5xx or lost request
- maykinmedia/open-klant: benchmark-maykinmedia-open-klant-celery was killed for memory (OOMKilled); benchmark-maykinmedia-open-klant-celery stopped during the load (exited, exit 137); benchmark-maykinmedia-open-klant-web: uWSGI listen queue full, 4 log line(s), first: {"source": "uwsgi", "type": "server", "timestamp": "2026-12-13T13:38:02+0000", "msg": "Sun Dec 13 13:38:02 2026 - *** uWSGI listen queue of socket \"127.0.0.1:34361\" (fd: 8) full !!! (100/100) ***", 
- open-zaak/open-zaak: no OOM kill, restart, logged limit, 5xx or lost request

### ConductionNL/hermiq against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/hermiq refs/heads/main 9aa3ab881ea0, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

| operation | VUs | ConductionNL/hermiq p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 71 | 3.6 | 176 | 7.3 | 2.49 | 286 | 4.1 | 4.05 |
| list | 10 | 335 | 9.2 | 532 | 15.6 | 1.59 | 896 | 8.2 | 2.68 |
| list | 50 | 3971 | 8.9 | 1795 | 15.7 | 0.45 | 2769 | 8.5 | 0.7 |
| list | 100 | 7207 | 9.2 | 3769 | 16.6 | 0.52 | 6064 | 9.2 | 0.84 |
| search | 1 | 56 | 3.6 | 9 | 7.3 | 0.17 | 33 | 4.1 | 0.59 |
| search | 10 | 260 | 9.2 | 186 | 15.6 | 0.72 | 603 | 8.2 | 2.32 |
| search | 50 | 1758 | 8.9 | 1167 | 15.7 | 0.66 | 2265 | 8.5 | 1.29 |
| search | 100 | 3520 | 9.2 | 3164 | 16.6 | 0.9 | 5410 | 9.2 | 1.54 |
| read | 1 | 65 | 3.6 | 15 | 7.3 | 0.24 | 45 | 4.1 | 0.7 |
| read | 10 | 300 | 9.2 | 273 | 15.6 | 0.91 | 699 | 8.2 | 2.33 |
| read | 50 | 2040 | 8.9 | 976 | 15.7 | 0.48 | 1802 | 8.5 | 0.88 |
| read | 100 | 4026 | 9.2 | 1925 | 16.6 | 0.48 | 2298 | 9.2 | 0.57 |
| create | 1 | 95 | 3.6 | 20 | 7.3 | 0.21 | 48 | 4.1 | 0.51 |
| create | 10 | 423 | 9.2 | 397 | 15.6 | 0.94 | 819 | 8.2 | 1.94 |
| create | 50 | 2741 | 8.9 | 1209 | 15.7 | 0.44 | 2191 | 8.5 | 0.8 |
| create | 100 | 5405 | 9.2 | 2689 | 16.6 | 0.5 | 3613 | 9.2 | 0.67 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

#### Per level, every operation together

| VUs | ConductionNL/hermiq req/s | p50 / p95 / p99 ms | errors | 5xx | req/s 1st / 2nd half | maykinmedia/open-klant req/s | ratio | p95 ms | errors | req/s 1st / 2nd half | open-zaak/open-zaak req/s | ratio | p95 ms | errors | req/s 1st / 2nd half |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 14.5 | 65 / 93 / 95 | 0% | 0 | 14.6 / 14.47 | 29 | 0.5 | 110 | 0% | 28.83 / 29.17 | 16.5 | 0.88 | 93 | 0% | 16.6 / 16.47 |
| 10 | 36.7 | 267 / 394 / 440 | 0.14% | 3 | 36.63 / 36.83 | 62.4 | 0.59 | 436 | 0% | 62.9 / 61.9 | 32.6 | 1.13 | 798 | 0% | 33.47 / 31.73 |
| 50 | 35.7 | 1338 / 2462 / 5714 | 0% | 0 | 34.8 / 36.67 | 62.9 | 0.57 | 1416 | 0% | 62.1 / 63.77 | 33.9 | 1.05 | 2475 | 0% | 34.53 / 33.2 |
| 100 | 36.9 | 2727 / 5004 / 7970 | 0% | 0 | 35.53 / 38.33 | 66.2 | 0.56 | 3328 | 0% | 65.6 / 66.8 | 36.9 | 1 | 5509 | 0% | 33.53 / 40.2 |

Ratio: the component's req/s over the reference's; above 1 the component serves more. A level drops when its second half has 15% or fewer req/s than its first. "k6 suspect": k6 itself may have limited the load.

#### Capacity

The highest stepped request rate with p95 of every operation under 1000 ms, under 1% errors, at least 95% of the target rate reached.

| run | capacity req/s | component over this | how it ended |
|---|---|---|---|
| ConductionNL/hermiq | 32 | - | 32 req/s; broke at 40 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 37.1 req/s, worst p95 1705 ms, 0% errors, 23 iterations dropped) |
| maykinmedia/open-klant | 60 | 0.53 | 60 req/s; broke at 80 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 68.8 req/s, worst p95 2279 ms, 0% errors, 85 iterations dropped) |
| open-zaak/open-zaak | 32 | 1 | 32 req/s; broke at 40 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 35.2 req/s, worst p95 2068 ms, 0% errors, 36 iterations dropped) |

#### Grade

| run | grade | response time | p95 at 1 user, stars per operation | load | Apdex at 10 users (T 200 ms) | stress, not graded: Apdex at 50 and 100 users |
|---|---|---|---|---|---|---|
| ConductionNL/hermiq | 3 | 4 | list 71 ms 4, search 56 ms 4, read 65 ms 4, create 95 ms 4 | 2 | 0.56 Poor | 50: 0.08 Unacceptable, 100: 0.02 Unacceptable |
| maykinmedia/open-klant | 3.5 | 4 | list 176 ms 3, search 9 ms 5, read 15 ms 5, create 20 ms 5 | 3 | 0.84 Fair | 50: 0.28 Unacceptable, 100: 0.08 Unacceptable |
| open-zaak/open-zaak | 2.5 | 3 | list 286 ms 2, search 33 ms 5, read 45 ms 5, create 48 ms 5 | 2 | 0.67 Poor | 50: 0.02 Unacceptable, 100: 0.00 Unacceptable |

Not published. Response time: stars per operation from its p95 at 1 user (5 at 50 ms or less, 4 at 100, 3 at 200, 2 at 500, 1 at 1000, 0 above). Load: the stars of the Apdex of every request at 10 users with T = 200 ms, failed requests counted frustrated, in the specification's bands (Excellent 5, Good 4, Fair 3, Poor 2, Unacceptable 1); * marks fewer than 100 requests. The virtual users send requests back to back, so 50 and 100 users measure saturation; their Apdex is shown, not graded. Operations, and response time with load, are combined by the mean, capped at the weakest part + 1.

#### Limits the runs ran into

- ConductionNL/hermiq: 3 5xx response(s) at 10 VUs
- maykinmedia/open-klant: benchmark-maykinmedia-open-klant-celery was killed for memory (OOMKilled); benchmark-maykinmedia-open-klant-celery stopped during the load (exited, exit 137); benchmark-maykinmedia-open-klant-web: uWSGI listen queue full, 2 log line(s), first: {"source": "uwsgi", "type": "server", "timestamp": "2026-12-13T13:36:33+0000", "msg": "Sun Dec 13 13:36:33 2026 - *** uWSGI listen queue of socket \"127.0.0.1:43659\" (fd: 8) full !!! (100/100) ***", 
- open-zaak/open-zaak: no OOM kill, restart, logged limit, 5xx or lost request

### ConductionNL/humaniq against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/humaniq refs/heads/main f7e6c4b38f67, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

| operation | VUs | ConductionNL/humaniq p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 63 | 4.1 | 160 | 7.7 | 2.55 | 257 | 4.3 | 4.09 |
| list | 10 | 291 | 10.3 | 463 | 17.8 | 1.59 | 805 | 9 | 2.77 |
| list | 50 | 2531 | 10 | 1491 | 17.7 | 0.59 | 2902 | 9.2 | 1.15 |
| list | 100 | 6023 | 10.1 | 3431 | 18.1 | 0.57 | 5681 | 10 | 0.94 |
| search | 1 | 49 | 4.1 | 9 | 7.7 | 0.17 | 32 | 4.3 | 0.65 |
| search | 10 | 222 | 10.3 | 143 | 17.8 | 0.65 | 519 | 9 | 2.34 |
| search | 50 | 1601 | 10 | 1002 | 17.7 | 0.63 | 2382 | 9.2 | 1.49 |
| search | 100 | 3346 | 10.1 | 2873 | 18.1 | 0.86 | 5194 | 10 | 1.55 |
| read | 1 | 57 | 4.1 | 14 | 7.7 | 0.25 | 44 | 4.3 | 0.77 |
| read | 10 | 277 | 10.3 | 241 | 17.8 | 0.87 | 663 | 9 | 2.39 |
| read | 50 | 1805 | 10 | 888 | 17.7 | 0.49 | 1684 | 9.2 | 0.93 |
| read | 100 | 3774 | 10.1 | 1768 | 18.1 | 0.47 | 2044 | 10 | 0.54 |
| create | 1 | 87 | 4.1 | 19 | 7.7 | 0.21 | 46 | 4.3 | 0.53 |
| create | 10 | 385 | 10.3 | 349 | 17.8 | 0.91 | 715 | 9 | 1.86 |
| create | 50 | 2570 | 10 | 1084 | 17.7 | 0.42 | 2019 | 9.2 | 0.79 |
| create | 100 | 4895 | 10.1 | 2472 | 18.1 | 0.5 | 2596 | 10 | 0.53 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

#### Per level, every operation together

| VUs | ConductionNL/humaniq req/s | p50 / p95 / p99 ms | errors | 5xx | req/s 1st / 2nd half | maykinmedia/open-klant req/s | ratio | p95 ms | errors | req/s 1st / 2nd half | open-zaak/open-zaak req/s | ratio | p95 ms | errors | req/s 1st / 2nd half |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 16.3 | 58 / 86 / 87 | 0% | 0 | 16.3 / 16.23 | 30.7 | 0.53 | 108 | 0% | 30.3 / 31.17 | 17.2 | 0.95 | 91 | 0% | 17.1 / 17.3 |
| 10 | 41.2 | 229 / 366 / 391 | 0.08% | 2 | 40.97 / 41.43 | 71 | 0.58 | 387 | 0% | 71.77 / 70.23 | 35.9 | 1.15 | 727 | 0% | 36.1 / 35.77 |
| 50 | 40.1 | 1193 / 2251 / 4604 | 0.21% | 5 | 38.97 / 41.17 | 70.7 | 0.57 | 1206 | 0% | 70.87 / 70.6 | 36.9 | 1.09 | 2496 | 0% | 35.53 / 38.33 |
| 100 | 40.5 | 2473 / 4492 / 7167 | 0% | 0 | 38.7 / 42.37 | 72.3 | 0.56 | 2981 | 0% | 70.77 / 73.9 | 39.9 | 1.02 | 5291 | 0% | 36.7 / 43.17 |

Ratio: the component's req/s over the reference's; above 1 the component serves more. A level drops when its second half has 15% or fewer req/s than its first. "k6 suspect": k6 itself may have limited the load.

#### Capacity

The highest stepped request rate with p95 of every operation under 1000 ms, under 1% errors, at least 95% of the target rate reached.

| run | capacity req/s | component over this | how it ended |
|---|---|---|---|
| ConductionNL/humaniq | 40 | - | 40 req/s; broke at 50 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 42.1 req/s, worst p95 3190 ms, 0% errors, 60 iterations dropped) |
| maykinmedia/open-klant | 60 | 0.67 | 60 req/s; broke at 80 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 75.3 req/s, worst p95 1285 ms, 0% errors, 36 iterations dropped) |
| open-zaak/open-zaak | 32 | 1.25 | 32 req/s; broke at 40 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 36.1 req/s, worst p95 1749 ms, 0% errors, 30 iterations dropped) |

#### Grade

| run | grade | response time | p95 at 1 user, stars per operation | load | Apdex at 10 users (T 200 ms) | stress, not graded: Apdex at 50 and 100 users |
|---|---|---|---|---|---|---|
| ConductionNL/humaniq | 3 | 4.3 | list 63 ms 4, search 49 ms 5, read 57 ms 4, create 87 ms 4 | 2 | 0.63 Poor | 50: 0.10 Unacceptable, 100: 0.02 Unacceptable |
| maykinmedia/open-klant | 4 | 4 | list 160 ms 3, search 9 ms 5, read 14 ms 5, create 19 ms 5 | 4 | 0.87 Good | 50: 0.34 Unacceptable, 100: 0.12 Unacceptable |
| open-zaak/open-zaak | 3 | 3 | list 257 ms 2, search 32 ms 5, read 44 ms 5, create 46 ms 5 | 3 | 0.70 Fair | 50: 0.03 Unacceptable, 100: 0.00 Unacceptable |

Not published. Response time: stars per operation from its p95 at 1 user (5 at 50 ms or less, 4 at 100, 3 at 200, 2 at 500, 1 at 1000, 0 above). Load: the stars of the Apdex of every request at 10 users with T = 200 ms, failed requests counted frustrated, in the specification's bands (Excellent 5, Good 4, Fair 3, Poor 2, Unacceptable 1); * marks fewer than 100 requests. The virtual users send requests back to back, so 50 and 100 users measure saturation; their Apdex is shown, not graded. Operations, and response time with load, are combined by the mean, capped at the weakest part + 1.

#### Limits the runs ran into

- ConductionNL/humaniq: 2 5xx response(s) at 10 VUs; 5 5xx response(s) at 50 VUs
- maykinmedia/open-klant: benchmark-maykinmedia-open-klant-celery was killed for memory (OOMKilled); benchmark-maykinmedia-open-klant-celery stopped during the load (exited, exit 137)
- open-zaak/open-zaak: no OOM kill, restart, logged limit, 5xx or lost request

### ConductionNL/integriq against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/integriq refs/heads/main a8a8195a42f9, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

| operation | VUs | ConductionNL/integriq p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 63 | 3.7 | 177 | 7.2 | 2.81 | 266 | 4.4 | 4.21 |
| list | 10 | 294 | 9.4 | 517 | 15.8 | 1.76 | 851 | 8.7 | 2.89 |
| list | 50 | 3358 | 9.1 | 1832 | 15.6 | 0.55 | 2700 | 9.1 | 0.8 |
| list | 100 | 7738 | 9 | 3921 | 16.2 | 0.51 | 5780 | 10 | 0.75 |
| search | 1 | 51 | 3.7 | 9 | 7.2 | 0.19 | 31 | 4.4 | 0.62 |
| search | 10 | 237 | 9.4 | 171 | 15.8 | 0.72 | 553 | 8.7 | 2.33 |
| search | 50 | 1581 | 9.1 | 1269 | 15.6 | 0.8 | 2094 | 9.1 | 1.32 |
| search | 100 | 4409 | 9 | 3288 | 16.2 | 0.75 | 5166 | 10 | 1.17 |
| read | 1 | 61 | 3.7 | 16 | 7.2 | 0.26 | 43 | 4.4 | 0.71 |
| read | 10 | 295 | 9.4 | 273 | 15.8 | 0.92 | 588 | 8.7 | 1.99 |
| read | 50 | 1916 | 9.1 | 996 | 15.6 | 0.52 | 1713 | 9.1 | 0.89 |
| read | 100 | 4413 | 9 | 1380 | 16.2 | 0.31 | 2352 | 10 | 0.53 |
| create | 1 | 106 | 3.7 | 21 | 7.2 | 0.19 | 45 | 4.4 | 0.43 |
| create | 10 | 468 | 9.4 | 399 | 15.8 | 0.85 | 776 | 8.7 | 1.66 |
| create | 50 | 2807 | 9.1 | 1222 | 15.6 | 0.44 | 2165 | 9.1 | 0.77 |
| create | 100 | 7325 | 9 | 2898 | 16.2 | 0.4 | 3063 | 10 | 0.42 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

#### Per level, every operation together

| VUs | ConductionNL/integriq req/s | p50 / p95 / p99 ms | errors | 5xx | req/s 1st / 2nd half | maykinmedia/open-klant req/s | ratio | p95 ms | errors | req/s 1st / 2nd half | open-zaak/open-zaak req/s | ratio | p95 ms | errors | req/s 1st / 2nd half |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 14.7 | 60 / 104 / 107 | 0% | 0 | 14.57 / 14.77 | 28.7 | 0.51 | 112 | 0% | 28.7 / 28.63 | 17.4 | 0.84 | 90 | 0% | 17.33 / 17.47 |
| 10 | 37.4 | 243 / 431 / 472 | 0.04% | 1 | 37.43 / 37.37 | 63 | 0.59 | 421 | 0% | 63.03 / 62.97 | 34.9 | 1.07 | 731 | 0% | 35.27 / 34.47 |
| 50 | 36.2 | 1303 / 2563 / 4803 | 0.14% | 3 | 35.83 / 36.57 | 62.5 | 0.58 | 1401 | 0% | 61.63 / 63.3 | 36.3 | 1 | 2372 | 0% | 35.27 / 37.27 |
| 100 | 35.9 | 2627 / 6117 / 10636 | 0.09% | 2 | 32.07 / 39.8 | 64.7 | 0.56 | 3450 | 0% | 59.77 / 69.57 | 39.9 | 0.9 | 5204 | 0% | 35.93 / 43.8 |

Ratio: the component's req/s over the reference's; above 1 the component serves more. A level drops when its second half has 15% or fewer req/s than its first. "k6 suspect": k6 itself may have limited the load.

#### Capacity

The highest stepped request rate with p95 of every operation under 1000 ms, under 1% errors, at least 95% of the target rate reached.

| run | capacity req/s | component over this | how it ended |
|---|---|---|---|
| ConductionNL/integriq | 32 | - | 32 req/s; broke at 40 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 35.7 req/s, worst p95 2467 ms, 0% errors, 33 iterations dropped) |
| maykinmedia/open-klant | 60 | 0.53 | 60 req/s; broke at 80 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 70.4 req/s, worst p95 2037 ms, 0% errors, 73 iterations dropped) |
| open-zaak/open-zaak | 32 | 1 | 32 req/s; broke at 40 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 36.9 req/s, worst p95 1544 ms, 0% errors, 24 iterations dropped) |

#### Grade

| run | grade | response time | p95 at 1 user, stars per operation | load | Apdex at 10 users (T 200 ms) | stress, not graded: Apdex at 50 and 100 users |
|---|---|---|---|---|---|---|
| ConductionNL/integriq | 2.9 | 3.8 | list 63 ms 4, search 51 ms 4, read 61 ms 4, create 106 ms 3 | 2 | 0.61 Poor | 50: 0.09 Unacceptable, 100: 0.03 Unacceptable |
| maykinmedia/open-klant | 4 | 4 | list 177 ms 3, search 9 ms 5, read 16 ms 5, create 21 ms 5 | 4 | 0.85 Good | 50: 0.28 Unacceptable, 100: 0.08 Unacceptable |
| open-zaak/open-zaak | 2.5 | 3 | list 266 ms 2, search 31 ms 5, read 43 ms 5, create 45 ms 5 | 2 | 0.69 Poor | 50: 0.02 Unacceptable, 100: 0.00 Unacceptable |

Not published. Response time: stars per operation from its p95 at 1 user (5 at 50 ms or less, 4 at 100, 3 at 200, 2 at 500, 1 at 1000, 0 above). Load: the stars of the Apdex of every request at 10 users with T = 200 ms, failed requests counted frustrated, in the specification's bands (Excellent 5, Good 4, Fair 3, Poor 2, Unacceptable 1); * marks fewer than 100 requests. The virtual users send requests back to back, so 50 and 100 users measure saturation; their Apdex is shown, not graded. Operations, and response time with load, are combined by the mean, capped at the weakest part + 1.

#### Limits the runs ran into

- ConductionNL/integriq: 1 5xx response(s) at 10 VUs; 3 5xx response(s) at 50 VUs; 2 5xx response(s) at 100 VUs
- maykinmedia/open-klant: benchmark-maykinmedia-open-klant-celery was killed for memory (OOMKilled); benchmark-maykinmedia-open-klant-celery stopped during the load (exited, exit 137)
- open-zaak/open-zaak: no OOM kill, restart, logged limit, 5xx or lost request

### ConductionNL/keepiq against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/keepiq refs/heads/main 0ce732738d2f, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

| operation | VUs | ConductionNL/keepiq p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 45 | 22.9 | 184 | 7 | 4.1 | 301 | 3.9 | 6.71 |
| list | 10 | 250 | 52.3 | 523 | 15.7 | 2.09 | 942 | 7.6 | 3.76 |
| list | 50 | 1538 | 49.8 | 1685 | 15.9 | 1.1 | 3004 | 8.1 | 1.95 |
| list | 100 | 7628 | 39.9 | 3858 | 16.4 | 0.51 | 6125 | 8.5 | 0.8 |
| search | 1 | - | - | 9 | 7 | - | 35 | 3.9 | - |
| search | 10 | - | - | 182 | 15.7 | - | 686 | 7.6 | - |
| search | 50 | - | - | 1103 | 15.9 | - | 2392 | 8.1 | - |
| search | 100 | - | - | 3237 | 16.4 | - | 5669 | 8.5 | - |
| read | 1 | - | - | 16 | 7 | - | 49 | 3.9 | - |
| read | 10 | - | - | 270 | 15.7 | - | 792 | 7.6 | - |
| read | 50 | - | - | 997 | 15.9 | - | 2108 | 8.1 | - |
| read | 100 | - | - | 1914 | 16.4 | - | 2528 | 8.5 | - |
| create | 1 | - | - | 21 | 7 | - | 53 | 3.9 | - |
| create | 10 | - | - | 407 | 15.7 | - | 850 | 7.6 | - |
| create | 50 | - | - | 1196 | 15.9 | - | 2469 | 8.1 | - |
| create | 100 | - | - | 2735 | 16.4 | - | 3261 | 8.5 | - |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

#### Per level, every operation together

| VUs | ConductionNL/keepiq req/s | p50 / p95 / p99 ms | errors | 5xx | req/s 1st / 2nd half | maykinmedia/open-klant req/s | ratio | p95 ms | errors | req/s 1st / 2nd half | open-zaak/open-zaak req/s | ratio | p95 ms | errors | req/s 1st / 2nd half |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 22.9 | 43 / 45 / 50 | 0% | 0 | 22.77 / 22.93 | 28.1 | 0.81 | 112 | 0% | 27.63 / 28.63 | 15.4 | 1.48 | 98 | 0% | 15.47 / 15.33 |
| 10 | 52.3 | 191 / 250 / 285 | 0% | 0 | 53.8 / 50.83 | 62.8 | 0.83 | 442 | 0% | 62.93 / 62.67 | 30.5 | 1.72 | 865 | 0% | 31.33 / 29.6 |
| 50 | 49.8 | 991 / 1538 / 2186 | 0% | 0 | 50.97 / 48.6 | 63.5 | 0.78 | 1378 | 0% | 64.17 / 62.9 | 32.4 | 1.54 | 2692 | 0% | 32.17 / 32.63 |
| 100 | 39.9 | 1950 / 7628 / 30001 | 4.18% | 0 | 50.2 / 29.6 drops 41% | 65.5 | 0.61 | 3317 | 0% | 65.67 / 65.27 | 34.1 | 1.17 | 5703 | 0% | 32.8 / 35.33 |

Ratio: the component's req/s over the reference's; above 1 the component serves more. A level drops when its second half has 15% or fewer req/s than its first. "k6 suspect": k6 itself may have limited the load.

#### Capacity

The highest stepped request rate with p95 of every operation under 1000 ms, under 1% errors, at least 95% of the target rate reached.

| run | capacity req/s | component over this | how it ended |
|---|---|---|---|
| ConductionNL/keepiq | - | - | below the first step; broke at 4 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 2.6 req/s, worst p95 19812 ms, 0% errors, 38 iterations dropped) |
| maykinmedia/open-klant | 60 | - | 60 req/s; broke at 80 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 69.2 req/s, worst p95 2231 ms, 0% errors, 82 iterations dropped) |
| open-zaak/open-zaak | 32 | - | 32 req/s; broke at 40 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 34.5 req/s, worst p95 2116 ms, 0% errors, 41 iterations dropped) |

#### Grade

| run | grade | response time | p95 at 1 user, stars per operation | load | Apdex at 10 users (T 200 ms) | stress, not graded: Apdex at 50 and 100 users |
|---|---|---|---|---|---|---|
| ConductionNL/keepiq | 4.5 | 5 | list 45 ms 5 | 4 | 0.85 Good | 50: 0.16 Unacceptable, 100: 0.02 Unacceptable |
| maykinmedia/open-klant | 3.5 | 4 | list 184 ms 3, search 9 ms 5, read 16 ms 5, create 21 ms 5 | 3 | 0.84 Fair | 50: 0.28 Unacceptable, 100: 0.10 Unacceptable |
| open-zaak/open-zaak | 2.5 | 3 | list 301 ms 2, search 35 ms 5, read 49 ms 5, create 53 ms 4 | 2 | 0.63 Poor | 50: 0.02 Unacceptable, 100: 0.01 Unacceptable |

Not published. Response time: stars per operation from its p95 at 1 user (5 at 50 ms or less, 4 at 100, 3 at 200, 2 at 500, 1 at 1000, 0 above). Load: the stars of the Apdex of every request at 10 users with T = 200 ms, failed requests counted frustrated, in the specification's bands (Excellent 5, Good 4, Fair 3, Poor 2, Unacceptable 1); * marks fewer than 100 requests. The virtual users send requests back to back, so 50 and 100 users measure saturation; their Apdex is shown, not graded. Operations, and response time with load, are combined by the mean, capped at the weakest part + 1.

#### Limits the runs ran into

- ConductionNL/keepiq: benchmark-conductionnl-keepiq-nextcloud was killed for memory (OOMKilled); benchmark-conductionnl-keepiq-nextcloud: 9 process(es) killed for memory (cgroup oom_kill); 100 request(s) without a response (timeout or refused) at 100 VUs
- maykinmedia/open-klant: benchmark-maykinmedia-open-klant-celery was killed for memory (OOMKilled); benchmark-maykinmedia-open-klant-web: uWSGI listen queue full, 1 log line(s), first: {"source": "uwsgi", "type": "server", "timestamp": "2026-12-13T13:31:02+0000", "msg": "Sun Dec 13 13:31:02 2026 - *** uWSGI listen queue of socket \"127.0.0.1:43511\" (fd: 8) full !!! (100/100) ***", 
- open-zaak/open-zaak: no OOM kill, restart, logged limit, 5xx or lost request

### ConductionNL/larpinq against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/larpinq refs/heads/main 81428c787993, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

| operation | VUs | ConductionNL/larpinq p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 65 | 4.3 | 167 | 7.4 | 2.57 | 265 | 4.4 | 4.09 |
| list | 10 | 265 | 11 | 497 | 16.6 | 1.87 | 822 | 8.9 | 3.1 |
| list | 50 | 2834 | 9.8 | 1562 | 17.1 | 0.55 | 2831 | 9.2 | 1 |
| list | 100 | 5315 | 10.4 | 3613 | 17.8 | 0.68 | 5703 | 10 | 1.07 |
| search | 1 | 57 | 4.3 | 9 | 7.4 | 0.15 | 32 | 4.4 | 0.55 |
| search | 10 | 213 | 11 | 171 | 16.6 | 0.8 | 510 | 8.9 | 2.39 |
| search | 50 | 1523 | 9.8 | 985 | 17.1 | 0.65 | 2208 | 9.2 | 1.45 |
| search | 100 | 3210 | 10.4 | 2984 | 17.8 | 0.93 | 5182 | 10 | 1.61 |
| read | 1 | 67 | 4.3 | 15 | 7.4 | 0.22 | 44 | 4.4 | 0.66 |
| read | 10 | 274 | 11 | 242 | 16.6 | 0.88 | 699 | 8.9 | 2.55 |
| read | 50 | 1980 | 9.8 | 897 | 17.1 | 0.45 | 1665 | 9.2 | 0.84 |
| read | 100 | 3773 | 10.4 | 1824 | 17.8 | 0.48 | 2352 | 10 | 0.62 |
| create | 1 | 97 | 4.3 | 20 | 7.4 | 0.2 | 46 | 4.4 | 0.47 |
| create | 10 | 370 | 11 | 386 | 16.6 | 1.04 | 717 | 8.9 | 1.94 |
| create | 50 | 2523 | 9.8 | 1091 | 17.1 | 0.43 | 2006 | 9.2 | 0.8 |
| create | 100 | 4946 | 10.4 | 2667 | 17.8 | 0.54 | 2834 | 10 | 0.57 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

#### Per level, every operation together

| VUs | ConductionNL/larpinq req/s | p50 / p95 / p99 ms | errors | 5xx | req/s 1st / 2nd half | maykinmedia/open-klant req/s | ratio | p95 ms | errors | req/s 1st / 2nd half | open-zaak/open-zaak req/s | ratio | p95 ms | errors | req/s 1st / 2nd half |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 17.1 | 54 / 79 / 100 | 0% | 0 | 17.57 / 16.57 | 29.7 | 0.57 | 109 | 0% | 29.63 / 29.83 | 17.5 | 0.97 | 90 | 0% | 17.27 / 17.8 |
| 10 | 43.8 | 215 / 334 / 373 | 0.04% | 1 | 43.5 / 44.1 | 66.5 | 0.66 | 404 | 0% | 66.37 / 66.7 | 35.6 | 1.23 | 729 | 0% | 35.2 / 36 |
| 50 | 39 | 1233 / 2273 / 4121 | 0.17% | 4 | 36.6 / 41.4 | 68.5 | 0.57 | 1251 | 0% | 67.7 / 69.23 | 36.7 | 1.06 | 2394 | 0% | 35.4 / 37.93 |
| 100 | 41.5 | 2476 / 4431 / 6820 | 0% | 0 | 40.67 / 42.27 | 71.1 | 0.58 | 3176 | 0% | 70.13 / 72.13 | 39.9 | 1.04 | 5204 | 0% | 36.63 / 43.1 |

Ratio: the component's req/s over the reference's; above 1 the component serves more. A level drops when its second half has 15% or fewer req/s than its first. "k6 suspect": k6 itself may have limited the load.

#### Capacity

The highest stepped request rate with p95 of every operation under 1000 ms, under 1% errors, at least 95% of the target rate reached.

| run | capacity req/s | component over this | how it ended |
|---|---|---|---|
| ConductionNL/larpinq | 40 | - | 40 req/s; broke at 50 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 43.2 req/s, worst p95 2832 ms, 0% errors, 52 iterations dropped) |
| maykinmedia/open-klant | 60 | 0.67 | 60 req/s; broke at 80 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 71.3 req/s, worst p95 1865 ms, 0% errors, 65 iterations dropped) |
| open-zaak/open-zaak | 32 | 1.25 | 32 req/s; broke at 40 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 37.6 req/s, worst p95 1397 ms, 0% errors, 19 iterations dropped) |

#### Grade

| run | grade | response time | p95 at 1 user, stars per operation | load | Apdex at 10 users (T 200 ms) | stress, not graded: Apdex at 50 and 100 users |
|---|---|---|---|---|---|---|
| ConductionNL/larpinq | 3 | 4 | list 65 ms 4, search 57 ms 4, read 67 ms 4, create 97 ms 4 | 2 | 0.67 Poor | 50: 0.10 Unacceptable, 100: 0.02 Unacceptable |
| maykinmedia/open-klant | 4 | 4 | list 167 ms 3, search 9 ms 5, read 15 ms 5, create 20 ms 5 | 4 | 0.86 Good | 50: 0.32 Unacceptable, 100: 0.12 Unacceptable |
| open-zaak/open-zaak | 3 | 3 | list 265 ms 2, search 32 ms 5, read 44 ms 5, create 46 ms 5 | 3 | 0.71 Fair | 50: 0.04 Unacceptable, 100: 0.00 Unacceptable |

Not published. Response time: stars per operation from its p95 at 1 user (5 at 50 ms or less, 4 at 100, 3 at 200, 2 at 500, 1 at 1000, 0 above). Load: the stars of the Apdex of every request at 10 users with T = 200 ms, failed requests counted frustrated, in the specification's bands (Excellent 5, Good 4, Fair 3, Poor 2, Unacceptable 1); * marks fewer than 100 requests. The virtual users send requests back to back, so 50 and 100 users measure saturation; their Apdex is shown, not graded. Operations, and response time with load, are combined by the mean, capped at the weakest part + 1.

#### Limits the runs ran into

- ConductionNL/larpinq: 1 5xx response(s) at 10 VUs; 4 5xx response(s) at 50 VUs
- maykinmedia/open-klant: benchmark-maykinmedia-open-klant-celery was killed for memory (OOMKilled); benchmark-maykinmedia-open-klant-celery stopped during the load (exited, exit 137)
- open-zaak/open-zaak: no OOM kill, restart, logged limit, 5xx or lost request

### ConductionNL/launchpad against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/launchpad main 877fc8e491d5, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

| operation | VUs | ConductionNL/launchpad p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 60 | 4.2 | 166 | 7.2 | 2.78 | 287 | 4.1 | 4.83 |
| list | 10 | 282 | 10.4 | 516 | 15.7 | 1.83 | 900 | 8.1 | 3.19 |
| list | 50 | 2698 | 9.9 | 1650 | 16.5 | 0.61 | 2837 | 8.3 | 1.05 |
| list | 100 | 7159 | 9.6 | 3587 | 17.8 | 0.5 | 6125 | 8.4 | 0.86 |
| search | 1 | 49 | 4.2 | 9 | 7.2 | 0.19 | 33 | 4.1 | 0.68 |
| search | 10 | 232 | 10.4 | 181 | 15.7 | 0.78 | 654 | 8.1 | 2.82 |
| search | 50 | 1678 | 9.9 | 1080 | 16.5 | 0.64 | 2262 | 8.3 | 1.35 |
| search | 100 | 3335 | 9.6 | 2961 | 17.8 | 0.89 | 5504 | 8.4 | 1.65 |
| read | 1 | 61 | 4.2 | 15 | 7.2 | 0.25 | 47 | 4.1 | 0.78 |
| read | 10 | 291 | 10.4 | 259 | 15.7 | 0.89 | 734 | 8.1 | 2.52 |
| read | 50 | 1931 | 9.9 | 932 | 16.5 | 0.48 | 1890 | 8.3 | 0.98 |
| read | 100 | 4014 | 9.6 | 1910 | 17.8 | 0.48 | 2716 | 8.4 | 0.68 |
| create | 1 | 80 | 4.2 | 20 | 7.2 | 0.25 | 49 | 4.1 | 0.61 |
| create | 10 | 380 | 10.4 | 407 | 15.7 | 1.07 | 802 | 8.1 | 2.11 |
| create | 50 | 2436 | 9.9 | 1185 | 16.5 | 0.49 | 2366 | 8.3 | 0.97 |
| create | 100 | 5100 | 9.6 | 2562 | 17.8 | 0.5 | 3214 | 8.4 | 0.63 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

#### Per level, every operation together

| VUs | ConductionNL/launchpad req/s | p50 / p95 / p99 ms | errors | 5xx | req/s 1st / 2nd half | maykinmedia/open-klant req/s | ratio | p95 ms | errors | req/s 1st / 2nd half | open-zaak/open-zaak req/s | ratio | p95 ms | errors | req/s 1st / 2nd half |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 16.9 | 57 / 78 / 80 | 0% | 0 | 16.73 / 17 | 28.9 | 0.58 | 110 | 0% | 29.3 / 28.43 | 16.3 | 1.04 | 94 | 0% | 16.03 / 16.5 |
| 10 | 41.5 | 233 / 345 / 385 | 0.08% | 2 | 41.2 / 41.73 | 62.6 | 0.66 | 429 | 0% | 62.03 / 63.17 | 32.4 | 1.28 | 798 | 0% | 33.03 / 31.77 |
| 50 | 39.6 | 1228 / 2204 / 4912 | 0.13% | 3 | 38.03 / 41.17 | 66.1 | 0.6 | 1328 | 0% | 64.33 / 67.8 | 33.3 | 1.19 | 2500 | 0% | 34.03 / 32.63 |
| 100 | 38.5 | 2626 / 4661 / 8229 | 0% | 0 | 36.8 / 40.13 | 71.1 | 0.54 | 3100 | 0% | 69.13 / 73 | 33.5 | 1.15 | 5667 | 0% | 33.03 / 33.9 |

Ratio: the component's req/s over the reference's; above 1 the component serves more. A level drops when its second half has 15% or fewer req/s than its first. "k6 suspect": k6 itself may have limited the load.

#### Capacity

The highest stepped request rate with p95 of every operation under 1000 ms, under 1% errors, at least 95% of the target rate reached.

| run | capacity req/s | component over this | how it ended |
|---|---|---|---|
| ConductionNL/launchpad | 40 | - | 40 req/s; broke at 50 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 42.8 req/s, worst p95 2973 ms, 0% errors, 55 iterations dropped) |
| maykinmedia/open-klant | 60 | 0.67 | 60 req/s; broke at 80 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 67.6 req/s, worst p95 2459 ms, 0% errors, 94 iterations dropped) |
| open-zaak/open-zaak | 32 | 1.25 | 32 req/s; broke at 40 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 34.1 req/s, worst p95 2316 ms, 0% errors, 45 iterations dropped) |

#### Grade

| run | grade | response time | p95 at 1 user, stars per operation | load | Apdex at 10 users (T 200 ms) | stress, not graded: Apdex at 50 and 100 users |
|---|---|---|---|---|---|---|
| ConductionNL/launchpad | 3 | 4.3 | list 60 ms 4, search 49 ms 5, read 61 ms 4, create 80 ms 4 | 2 | 0.62 Poor | 50: 0.11 Unacceptable, 100: 0.02 Unacceptable |
| maykinmedia/open-klant | 3.5 | 4 | list 166 ms 3, search 9 ms 5, read 15 ms 5, create 20 ms 5 | 3 | 0.84 Fair | 50: 0.31 Unacceptable, 100: 0.11 Unacceptable |
| open-zaak/open-zaak | 2.5 | 3 | list 287 ms 2, search 33 ms 5, read 47 ms 5, create 49 ms 5 | 2 | 0.67 Poor | 50: 0.01 Unacceptable, 100: 0.00 Unacceptable |

Not published. Response time: stars per operation from its p95 at 1 user (5 at 50 ms or less, 4 at 100, 3 at 200, 2 at 500, 1 at 1000, 0 above). Load: the stars of the Apdex of every request at 10 users with T = 200 ms, failed requests counted frustrated, in the specification's bands (Excellent 5, Good 4, Fair 3, Poor 2, Unacceptable 1); * marks fewer than 100 requests. The virtual users send requests back to back, so 50 and 100 users measure saturation; their Apdex is shown, not graded. Operations, and response time with load, are combined by the mean, capped at the weakest part + 1.

#### Limits the runs ran into

- ConductionNL/launchpad: 2 5xx response(s) at 10 VUs; 3 5xx response(s) at 50 VUs
- maykinmedia/open-klant: benchmark-maykinmedia-open-klant-celery was killed for memory (OOMKilled); benchmark-maykinmedia-open-klant-celery stopped during the load (exited, exit 137); benchmark-maykinmedia-open-klant-web: uWSGI listen queue full, 2 log line(s), first: {"source": "uwsgi", "type": "server", "timestamp": "2026-12-13T13:37:29+0000", "msg": "Sun Dec 13 13:37:29 2026 - *** uWSGI listen queue of socket \"127.0.0.1:40465\" (fd: 8) full !!! (101/100) ***", 
- open-zaak/open-zaak: no OOM kill, restart, logged limit, 5xx or lost request

### ConductionNL/learniq against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/learniq refs/heads/main eb44251e4b33, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

| operation | VUs | ConductionNL/learniq p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 63 | 4 | 195 | 6.6 | 3.12 | 316 | 3.9 | 5.05 |
| list | 10 | 276 | 10.4 | 604 | 13.7 | 2.19 | 996 | 7.5 | 3.61 |
| list | 50 | 2319 | 10 | 1992 | 14 | 0.86 | 3407 | 7.4 | 1.47 |
| list | 100 | 8254 | 9.7 | 4384 | 14.7 | 0.53 | 6758 | 8.3 | 0.82 |
| search | 1 | 51 | 4 | 10 | 6.6 | 0.2 | 35 | 3.9 | 0.69 |
| search | 10 | 228 | 10.4 | 204 | 13.7 | 0.89 | 668 | 7.5 | 2.93 |
| search | 50 | 1570 | 10 | 1427 | 14 | 0.91 | 2710 | 7.4 | 1.73 |
| search | 100 | 3233 | 9.7 | 3809 | 14.7 | 1.18 | 6008 | 8.3 | 1.86 |
| read | 1 | 63 | 4 | 17 | 6.6 | 0.28 | 50 | 3.9 | 0.8 |
| read | 10 | 274 | 10.4 | 306 | 13.7 | 1.12 | 809 | 7.5 | 2.96 |
| read | 50 | 1779 | 10 | 1102 | 14 | 0.62 | 2093 | 7.4 | 1.18 |
| read | 100 | 3811 | 9.7 | 1555 | 14.7 | 0.41 | 2600 | 8.3 | 0.68 |
| create | 1 | 92 | 4 | 24 | 6.6 | 0.26 | 53 | 3.9 | 0.58 |
| create | 10 | 390 | 10.4 | 470 | 13.7 | 1.21 | 917 | 7.5 | 2.35 |
| create | 50 | 2562 | 10 | 1422 | 14 | 0.56 | 2834 | 7.4 | 1.11 |
| create | 100 | 5350 | 9.7 | 3321 | 14.7 | 0.62 | 3073 | 8.3 | 0.57 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

#### Per level, every operation together

| VUs | ConductionNL/learniq req/s | p50 / p95 / p99 ms | errors | 5xx | req/s 1st / 2nd half | maykinmedia/open-klant req/s | ratio | p95 ms | errors | req/s 1st / 2nd half | open-zaak/open-zaak req/s | ratio | p95 ms | errors | req/s 1st / 2nd half |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 16.1 | 57 / 89 / 92 | 0% | 0 | 15.63 / 16.5 | 26.4 | 0.61 | 115 | 0% | 26.17 / 26.63 | 15.4 | 1.04 | 100 | 0% | 15.37 / 15.43 |
| 10 | 41.6 | 223 / 368 / 394 | 0% | 0 | 41.1 / 42.1 | 54.9 | 0.76 | 500 | 0% | 55.7 / 54.17 | 29.9 | 1.39 | 901 | 0% | 31.07 / 28.8 |
| 50 | 40.1 | 1184 / 2315 / 4361 | 0.12% | 3 | 39.33 / 40.8 | 56.1 | 0.71 | 1607 | 0% | 55.17 / 56.97 | 29.7 | 1.35 | 3017 | 0% | 29.57 / 29.77 |
| 100 | 38.8 | 2561 / 4909 / 8663 | 0% | 0 | 37.23 / 40.37 | 58.6 | 0.66 | 3986 | 0% | 57.07 / 60.13 | 33.3 | 1.16 | 6207 | 0% | 31.1 / 35.57 |

Ratio: the component's req/s over the reference's; above 1 the component serves more. A level drops when its second half has 15% or fewer req/s than its first. "k6 suspect": k6 itself may have limited the load.

#### Capacity

The highest stepped request rate with p95 of every operation under 1000 ms, under 1% errors, at least 95% of the target rate reached.

| run | capacity req/s | component over this | how it ended |
|---|---|---|---|
| ConductionNL/learniq | 40 | - | 40 req/s; broke at 50 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 39.9 req/s, worst p95 4136 ms, 0% errors, 64 iterations dropped) |
| maykinmedia/open-klant | 50 | 0.8 | 50 req/s; broke at 60 req/s: p95 of an operation at 1000 ms or more (reached 58.7 req/s, worst p95 1033 ms, 0% errors, 11 iterations dropped) |
| open-zaak/open-zaak | 24 | 1.67 | 24 req/s; broke at 32 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 30.1 req/s, worst p95 1411 ms, 0% errors, 14 iterations dropped) |

#### Grade

| run | grade | response time | p95 at 1 user, stars per operation | load | Apdex at 10 users (T 200 ms) | stress, not graded: Apdex at 50 and 100 users |
|---|---|---|---|---|---|---|
| ConductionNL/learniq | 3 | 4 | list 63 ms 4, search 51 ms 4, read 63 ms 4, create 92 ms 4 | 2 | 0.64 Poor | 50: 0.09 Unacceptable, 100: 0.02 Unacceptable |
| maykinmedia/open-klant | 3.5 | 4 | list 195 ms 3, search 10 ms 5, read 17 ms 5, create 24 ms 5 | 3 | 0.82 Fair | 50: 0.23 Unacceptable, 100: 0.06 Unacceptable |
| open-zaak/open-zaak | 2.5 | 3 | list 316 ms 2, search 35 ms 5, read 50 ms 4, create 53 ms 4 | 2 | 0.63 Poor | 50: 0.01 Unacceptable, 100: 0.00 Unacceptable |

Not published. Response time: stars per operation from its p95 at 1 user (5 at 50 ms or less, 4 at 100, 3 at 200, 2 at 500, 1 at 1000, 0 above). Load: the stars of the Apdex of every request at 10 users with T = 200 ms, failed requests counted frustrated, in the specification's bands (Excellent 5, Good 4, Fair 3, Poor 2, Unacceptable 1); * marks fewer than 100 requests. The virtual users send requests back to back, so 50 and 100 users measure saturation; their Apdex is shown, not graded. Operations, and response time with load, are combined by the mean, capped at the weakest part + 1.

#### Limits the runs ran into

- ConductionNL/learniq: 3 5xx response(s) at 50 VUs
- maykinmedia/open-klant: benchmark-maykinmedia-open-klant-celery was killed for memory (OOMKilled)
- open-zaak/open-zaak: no OOM kill, restart, logged limit, 5xx or lost request

### ConductionNL/opencatalogi against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/opencatalogi refs/heads/main 686d6ed29719, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

| operation | VUs | ConductionNL/opencatalogi p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 69 | 3.6 | 178 | 7 | 2.59 | 289 | 4 | 4.21 |
| list | 10 | 303 | 9 | 506 | 15.4 | 1.67 | 994 | 7.8 | 3.28 |
| list | 50 | 3485 | 8.7 | 1738 | 15.7 | 0.5 | 3103 | 8.1 | 0.89 |
| list | 100 | 7970 | 8.4 | 4046 | 16.1 | 0.51 | 6439 | 8.3 | 0.81 |
| search | 1 | 56 | 3.6 | 10 | 7 | 0.18 | 35 | 4 | 0.63 |
| search | 10 | 261 | 9 | 187 | 15.4 | 0.72 | 709 | 7.8 | 2.71 |
| search | 50 | 1873 | 8.7 | 1104 | 15.7 | 0.59 | 2582 | 8.1 | 1.38 |
| search | 100 | 3823 | 8.4 | 3433 | 16.1 | 0.9 | 5793 | 8.3 | 1.52 |
| read | 1 | 72 | 3.6 | 17 | 7 | 0.23 | 49 | 4 | 0.67 |
| read | 10 | 345 | 9 | 282 | 15.4 | 0.82 | 697 | 7.8 | 2.02 |
| read | 50 | 2368 | 8.7 | 1005 | 15.7 | 0.42 | 2014 | 8.1 | 0.85 |
| read | 100 | 4316 | 8.4 | 1635 | 16.1 | 0.38 | 2593 | 8.3 | 0.6 |
| create | 1 | 103 | 3.6 | 24 | 7 | 0.23 | 51 | 4 | 0.5 |
| create | 10 | 465 | 9 | 394 | 15.4 | 0.85 | 840 | 7.8 | 1.81 |
| create | 50 | 2948 | 8.7 | 1232 | 15.7 | 0.42 | 2383 | 8.1 | 0.81 |
| create | 100 | 6328 | 8.4 | 2918 | 16.1 | 0.46 | 3132 | 8.3 | 0.49 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

#### Per level, every operation together

| VUs | ConductionNL/opencatalogi req/s | p50 / p95 / p99 ms | errors | 5xx | req/s 1st / 2nd half | maykinmedia/open-klant req/s | ratio | p95 ms | errors | req/s 1st / 2nd half | open-zaak/open-zaak req/s | ratio | p95 ms | errors | req/s 1st / 2nd half |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 14.4 | 65 / 96 / 104 | 0% | 0 | 14.4 / 14.4 | 28.1 | 0.51 | 114 | 0% | 27.9 / 28.23 | 15.9 | 0.9 | 97 | 0% | 16.03 / 15.83 |
| 10 | 35.8 | 271 / 416 / 471 | 0% | 0 | 35.47 / 36.13 | 61.7 | 0.58 | 424 | 0% | 62.37 / 61.1 | 31.2 | 1.15 | 854 | 0% | 32.33 / 30.07 |
| 50 | 34.8 | 1337 / 2661 / 5009 | 0.1% | 2 | 34.43 / 35.17 | 62.9 | 0.55 | 1402 | 0% | 61.6 / 64.27 | 32.2 | 1.08 | 2766 | 0% | 32.27 / 32.13 |
| 100 | 33.4 | 2954 / 5681 / 8712 | 0% | 0 | 31.2 / 35.6 | 64.4 | 0.52 | 3540 | 0% | 58.77 / 70.03 | 33.3 | 1 | 5976 | 0% | 32.03 / 34.63 |

Ratio: the component's req/s over the reference's; above 1 the component serves more. A level drops when its second half has 15% or fewer req/s than its first. "k6 suspect": k6 itself may have limited the load.

#### Capacity

The highest stepped request rate with p95 of every operation under 1000 ms, under 1% errors, at least 95% of the target rate reached.

| run | capacity req/s | component over this | how it ended |
|---|---|---|---|
| ConductionNL/opencatalogi | 32 | - | 32 req/s; broke at 40 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 37.1 req/s, worst p95 1882 ms, 0% errors, 23 iterations dropped) |
| maykinmedia/open-klant | 60 | 0.53 | 60 req/s; broke at 80 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 68.1 req/s, worst p95 2331 ms, 0% errors, 90 iterations dropped) |
| open-zaak/open-zaak | 24 | 1.33 | 24 req/s; broke at 32 req/s: p95 of an operation at 1000 ms or more (reached 30.5 req/s, worst p95 1349 ms, 0% errors, 12 iterations dropped) |

#### Grade

| run | grade | response time | p95 at 1 user, stars per operation | load | Apdex at 10 users (T 200 ms) | stress, not graded: Apdex at 50 and 100 users |
|---|---|---|---|---|---|---|
| ConductionNL/opencatalogi | 2.9 | 3.8 | list 69 ms 4, search 56 ms 4, read 72 ms 4, create 103 ms 3 | 2 | 0.56 Poor | 50: 0.08 Unacceptable, 100: 0.02 Unacceptable |
| maykinmedia/open-klant | 3.5 | 4 | list 178 ms 3, search 10 ms 5, read 17 ms 5, create 24 ms 5 | 3 | 0.84 Fair | 50: 0.28 Unacceptable, 100: 0.07 Unacceptable |
| open-zaak/open-zaak | 2.5 | 3 | list 289 ms 2, search 35 ms 5, read 49 ms 5, create 51 ms 4 | 2 | 0.64 Poor | 50: 0.02 Unacceptable, 100: 0.00 Unacceptable |

Not published. Response time: stars per operation from its p95 at 1 user (5 at 50 ms or less, 4 at 100, 3 at 200, 2 at 500, 1 at 1000, 0 above). Load: the stars of the Apdex of every request at 10 users with T = 200 ms, failed requests counted frustrated, in the specification's bands (Excellent 5, Good 4, Fair 3, Poor 2, Unacceptable 1); * marks fewer than 100 requests. The virtual users send requests back to back, so 50 and 100 users measure saturation; their Apdex is shown, not graded. Operations, and response time with load, are combined by the mean, capped at the weakest part + 1.

#### Limits the runs ran into

- ConductionNL/opencatalogi: 2 5xx response(s) at 50 VUs
- maykinmedia/open-klant: benchmark-maykinmedia-open-klant-celery was killed for memory (OOMKilled); benchmark-maykinmedia-open-klant-web: uWSGI listen queue full, 2 log line(s), first: {"source": "uwsgi", "type": "server", "timestamp": "2026-12-13T14:21:00+0000", "msg": "Sun Dec 13 14:21:00 2026 - *** uWSGI listen queue of socket \"127.0.0.1:35057\" (fd: 8) full !!! (100/100) ***", 
- open-zaak/open-zaak: no OOM kill, restart, logged limit, 5xx or lost request

### ConductionNL/openregister against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/openregister main 2fa5dca7fd8c, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

| operation | VUs | ConductionNL/openregister p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 57 | 4.4 | 173 | 7.3 | 3.06 | 270 | 4.3 | 4.79 |
| list | 10 | 270 | 11 | 510 | 16.5 | 1.89 | 901 | 8.5 | 3.34 |
| list | 50 | 2461 | 10.4 | 1582 | 16.6 | 0.64 | 2752 | 8.4 | 1.12 |
| list | 100 | 6058 | 10.4 | 3679 | 16.6 | 0.61 | 6206 | 8.9 | 1.02 |
| search | 1 | 46 | 4.4 | 9 | 7.3 | 0.2 | 32 | 4.3 | 0.7 |
| search | 10 | 217 | 11 | 162 | 16.5 | 0.75 | 567 | 8.5 | 2.61 |
| search | 50 | 1530 | 10.4 | 1009 | 16.6 | 0.66 | 2218 | 8.4 | 1.45 |
| search | 100 | 3117 | 10.4 | 3110 | 16.6 | 1 | 5703 | 8.9 | 1.83 |
| read | 1 | 57 | 4.4 | 15 | 7.3 | 0.26 | 44 | 4.3 | 0.76 |
| read | 10 | 276 | 11 | 248 | 16.5 | 0.9 | 651 | 8.5 | 2.36 |
| read | 50 | 1798 | 10.4 | 926 | 16.6 | 0.51 | 1924 | 8.4 | 1.07 |
| read | 100 | 3783 | 10.4 | 1647 | 16.6 | 0.44 | 2388 | 8.9 | 0.63 |
| create | 1 | 77 | 4.4 | 21 | 7.3 | 0.27 | 46 | 4.3 | 0.6 |
| create | 10 | 353 | 11 | 370 | 16.5 | 1.05 | 787 | 8.5 | 2.23 |
| create | 50 | 2218 | 10.4 | 1109 | 16.6 | 0.5 | 2362 | 8.4 | 1.07 |
| create | 100 | 4908 | 10.4 | 2687 | 16.6 | 0.55 | 3089 | 8.9 | 0.63 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

#### Per level, every operation together

| VUs | ConductionNL/openregister req/s | p50 / p95 / p99 ms | errors | 5xx | req/s 1st / 2nd half | maykinmedia/open-klant req/s | ratio | p95 ms | errors | req/s 1st / 2nd half | open-zaak/open-zaak req/s | ratio | p95 ms | errors | req/s 1st / 2nd half |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 17.4 | 55 / 75 / 77 | 0% | 0 | 17.43 / 17.37 | 29.1 | 0.6 | 112 | 0% | 29.23 / 28.9 | 17 | 1.02 | 91 | 0% | 17.1 / 16.9 |
| 10 | 43.8 | 219 / 320 / 359 | 0.11% | 3 | 43.9 / 43.7 | 65.9 | 0.66 | 415 | 0% | 65.93 / 65.93 | 33.9 | 1.29 | 781 | 0% | 34.97 / 32.9 |
| 50 | 41.6 | 1175 / 2035 / 4609 | 0.12% | 3 | 40.83 / 42.37 | 66.4 | 0.63 | 1282 | 0% | 66.17 / 66.63 | 33.6 | 1.24 | 2459 | 0% | 34.3 / 32.9 |
| 100 | 41.4 | 2401 / 4388 / 8575 | 0% | 0 | 39.9 / 42.9 | 66.5 | 0.62 | 3263 | 0% | 67.37 / 65.57 | 35.5 | 1.17 | 5735 | 0% | 33.03 / 38.03 |

Ratio: the component's req/s over the reference's; above 1 the component serves more. A level drops when its second half has 15% or fewer req/s than its first. "k6 suspect": k6 itself may have limited the load.

#### Capacity

The highest stepped request rate with p95 of every operation under 1000 ms, under 1% errors, at least 95% of the target rate reached.

| run | capacity req/s | component over this | how it ended |
|---|---|---|---|
| ConductionNL/openregister | 40 | - | 40 req/s; broke at 50 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 42.8 req/s, worst p95 3176 ms, 0% errors, 55 iterations dropped) |
| maykinmedia/open-klant | 60 | 0.67 | 60 req/s; broke at 80 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 70 req/s, worst p95 2067 ms, 0% errors, 76 iterations dropped) |
| open-zaak/open-zaak | 24 | 1.67 | 24 req/s; broke at 32 req/s: p95 of an operation at 1000 ms or more (reached 31.3 req/s, worst p95 1023 ms, 0% errors, 6 iterations dropped) |

#### Grade

| run | grade | response time | p95 at 1 user, stars per operation | load | Apdex at 10 users (T 200 ms) | stress, not graded: Apdex at 50 and 100 users |
|---|---|---|---|---|---|---|
| ConductionNL/openregister | 3 | 4.3 | list 57 ms 4, search 46 ms 5, read 57 ms 4, create 77 ms 4 | 2 | 0.66 Poor | 50: 0.12 Unacceptable, 100: 0.02 Unacceptable |
| maykinmedia/open-klant | 4 | 4 | list 173 ms 3, search 9 ms 5, read 15 ms 5, create 21 ms 5 | 4 | 0.86 Good | 50: 0.31 Unacceptable, 100: 0.09 Unacceptable |
| open-zaak/open-zaak | 2.5 | 3 | list 270 ms 2, search 32 ms 5, read 44 ms 5, create 46 ms 5 | 2 | 0.68 Poor | 50: 0.01 Unacceptable, 100: 0.02 Unacceptable |

Not published. Response time: stars per operation from its p95 at 1 user (5 at 50 ms or less, 4 at 100, 3 at 200, 2 at 500, 1 at 1000, 0 above). Load: the stars of the Apdex of every request at 10 users with T = 200 ms, failed requests counted frustrated, in the specification's bands (Excellent 5, Good 4, Fair 3, Poor 2, Unacceptable 1); * marks fewer than 100 requests. The virtual users send requests back to back, so 50 and 100 users measure saturation; their Apdex is shown, not graded. Operations, and response time with load, are combined by the mean, capped at the weakest part + 1.

#### Limits the runs ran into

- ConductionNL/openregister: 3 5xx response(s) at 10 VUs; 3 5xx response(s) at 50 VUs
- maykinmedia/open-klant: benchmark-maykinmedia-open-klant-celery was killed for memory (OOMKilled); benchmark-maykinmedia-open-klant-web: uWSGI listen queue full, 1 log line(s), first: {"source": "uwsgi", "type": "server", "timestamp": "2026-12-13T14:20:35+0000", "msg": "Sun Dec 13 14:20:35 2026 - *** uWSGI listen queue of socket \"127.0.0.1:44347\" (fd: 8) full !!! (101/100) ***", 
- open-zaak/open-zaak: no OOM kill, restart, logged limit, 5xx or lost request

### ConductionNL/pipelinq against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/pipelinq refs/heads/main 28f63dcd873d, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

| operation | VUs | ConductionNL/pipelinq p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 59 | 4 | 158 | 7.7 | 2.68 | 317 | 4.7 | 5.36 |
| list | 10 | 241 | 10.2 | 431 | 18.2 | 1.79 | 733 | 9.4 | 3.04 |
| list | 50 | 1893 | 10.1 | 1513 | 18 | 0.8 | 2843 | 9.1 | 1.5 |
| list | 100 | 8036 | 8.8 | 3356 | 18.3 | 0.42 | 5504 | 10 | 0.68 |
| search | 1 | 48 | 4 | 8 | 7.7 | 0.16 | 29 | 4.7 | 0.61 |
| search | 10 | 196 | 10.2 | 129 | 18.2 | 0.66 | 504 | 9.4 | 2.58 |
| search | 50 | 955 | 10.1 | 1003 | 18 | 1.05 | 2325 | 9.1 | 2.44 |
| search | 100 | 4293 | 8.8 | 2792 | 18.3 | 0.65 | 4981 | 10 | 1.16 |
| read | 1 | 59 | 4 | 14 | 7.7 | 0.23 | 41 | 4.7 | 0.69 |
| read | 10 | 251 | 10.2 | 214 | 18.2 | 0.85 | 597 | 9.4 | 2.38 |
| read | 50 | 1344 | 10.1 | 819 | 18 | 0.61 | 1812 | 9.1 | 1.35 |
| read | 100 | 5630 | 8.8 | 1474 | 18.3 | 0.26 | 2038 | 10 | 0.36 |
| create | 1 | 90 | 4 | 18 | 7.7 | 0.2 | 42 | 4.7 | 0.47 |
| create | 10 | 552 | 10.2 | 339 | 18.2 | 0.61 | 680 | 9.4 | 1.23 |
| create | 50 | 4427 | 10.1 | 1050 | 18 | 0.24 | 2583 | 9.1 | 0.58 |
| create | 100 | 8768 | 8.8 | 2503 | 18.3 | 0.29 | 2494 | 10 | 0.28 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

#### Per level, every operation together

| VUs | ConductionNL/pipelinq req/s | p50 / p95 / p99 ms | errors | 5xx | req/s 1st / 2nd half | maykinmedia/open-klant req/s | ratio | p95 ms | errors | req/s 1st / 2nd half | open-zaak/open-zaak req/s | ratio | p95 ms | errors | req/s 1st / 2nd half |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 16.1 | 57 / 88 / 90 | 0% | 0 | 16.07 / 16.2 | 30.8 | 0.52 | 107 | 0% | 30.7 / 30.9 | 18.7 | 0.86 | 86 | 0% | 18.43 / 18.9 |
| 10 | 40.8 | 197 / 490 / 565 | 0.12% | 3 | 40.6 / 41 | 72.7 | 0.56 | 370 | 0% | 74.03 / 71.43 | 37.6 | 1.09 | 666 | 0% | 37.53 / 37.67 |
| 50 | 40.2 | 821 / 3627 / 5360 | 0.04% | 1 | 39.23 / 41.17 | 72 | 0.56 | 1204 | 0% | 71.27 / 72.73 | 36.4 | 1.1 | 2546 | 0% | 34.67 / 38.13 |
| 100 | 35.1 | 2305 / 6820 / 12397 | 0% | 0 | 28.8 / 41.33 | 73.3 | 0.48 | 2896 | 0% | 71.03 / 75.63 | 40 | 0.88 | 5083 | 0% | 38.2 / 41.8 |

Ratio: the component's req/s over the reference's; above 1 the component serves more. A level drops when its second half has 15% or fewer req/s than its first. "k6 suspect": k6 itself may have limited the load.

#### Capacity

The highest stepped request rate with p95 of every operation under 1000 ms, under 1% errors, at least 95% of the target rate reached.

| run | capacity req/s | component over this | how it ended |
|---|---|---|---|
| ConductionNL/pipelinq | 40 | - | 40 req/s; broke at 50 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 42.3 req/s, worst p95 4839 ms, 0% errors, 58 iterations dropped) |
| maykinmedia/open-klant | 60 | 0.67 | 60 req/s; broke at 80 req/s: p95 of an operation at 1000 ms or more (reached 76.4 req/s, worst p95 1130 ms, 0% errors, 27 iterations dropped) |
| open-zaak/open-zaak | 32 | 1.25 | 32 req/s; broke at 40 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 36.8 req/s, worst p95 1592 ms, 0% errors, 25 iterations dropped) |

#### Grade

| run | grade | response time | p95 at 1 user, stars per operation | load | Apdex at 10 users (T 200 ms) | stress, not graded: Apdex at 50 and 100 users |
|---|---|---|---|---|---|---|
| ConductionNL/pipelinq | 3.7 | 4.3 | list 59 ms 4, search 48 ms 5, read 59 ms 4, create 90 ms 4 | 3 | 0.77 Fair | 50: 0.24 Unacceptable, 100: 0.01 Unacceptable |
| maykinmedia/open-klant | 4 | 4 | list 158 ms 3, search 8 ms 5, read 14 ms 5, create 18 ms 5 | 4 | 0.87 Good | 50: 0.34 Unacceptable, 100: 0.12 Unacceptable |
| open-zaak/open-zaak | 3 | 3 | list 317 ms 2, search 29 ms 5, read 41 ms 5, create 42 ms 5 | 3 | 0.71 Fair | 50: 0.04 Unacceptable, 100: 0.00 Unacceptable |

Not published. Response time: stars per operation from its p95 at 1 user (5 at 50 ms or less, 4 at 100, 3 at 200, 2 at 500, 1 at 1000, 0 above). Load: the stars of the Apdex of every request at 10 users with T = 200 ms, failed requests counted frustrated, in the specification's bands (Excellent 5, Good 4, Fair 3, Poor 2, Unacceptable 1); * marks fewer than 100 requests. The virtual users send requests back to back, so 50 and 100 users measure saturation; their Apdex is shown, not graded. Operations, and response time with load, are combined by the mean, capped at the weakest part + 1.

#### Limits the runs ran into

- ConductionNL/pipelinq: 3 5xx response(s) at 10 VUs; 1 5xx response(s) at 50 VUs
- maykinmedia/open-klant: benchmark-maykinmedia-open-klant-celery was killed for memory (OOMKilled); benchmark-maykinmedia-open-klant-celery stopped during the load (exited, exit 137)
- open-zaak/open-zaak: no OOM kill, restart, logged limit, 5xx or lost request

### ConductionNL/planninq against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/planninq refs/heads/main cdd8abf76568, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

| operation | VUs | ConductionNL/planninq p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 65 | 3.9 | 170 | 7.4 | 2.62 | 272 | 4.4 | 4.19 |
| list | 10 | 290 | 10.3 | 510 | 16.5 | 1.76 | 867 | 8.6 | 2.99 |
| list | 50 | 2402 | 10 | 1608 | 17.4 | 0.67 | 2884 | 8.7 | 1.2 |
| list | 100 | 6447 | 10.1 | 3451 | 18.1 | 0.54 | 6059 | 9 | 0.94 |
| search | 1 | 50 | 3.9 | 9 | 7.4 | 0.18 | 32 | 4.4 | 0.63 |
| search | 10 | 226 | 10.3 | 166 | 16.5 | 0.73 | 573 | 8.6 | 2.53 |
| search | 50 | 1628 | 10 | 1009 | 17.4 | 0.62 | 2339 | 8.7 | 1.44 |
| search | 100 | 3284 | 10.1 | 2882 | 18.1 | 0.88 | 5363 | 9 | 1.63 |
| read | 1 | 58 | 3.9 | 15 | 7.4 | 0.26 | 43 | 4.4 | 0.74 |
| read | 10 | 272 | 10.3 | 251 | 16.5 | 0.92 | 679 | 8.6 | 2.5 |
| read | 50 | 1762 | 10 | 880 | 17.4 | 0.5 | 1797 | 8.7 | 1.02 |
| read | 100 | 3476 | 10.1 | 1324 | 18.1 | 0.38 | 2475 | 9 | 0.71 |
| create | 1 | 91 | 3.9 | 20 | 7.4 | 0.22 | 45 | 4.4 | 0.49 |
| create | 10 | 389 | 10.3 | 372 | 16.5 | 0.96 | 735 | 8.6 | 1.89 |
| create | 50 | 2401 | 10 | 1079 | 17.4 | 0.45 | 2124 | 8.7 | 0.88 |
| create | 100 | 5057 | 10.1 | 2590 | 18.1 | 0.51 | 3358 | 9 | 0.66 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

#### Per level, every operation together

| VUs | ConductionNL/planninq req/s | p50 / p95 / p99 ms | errors | 5xx | req/s 1st / 2nd half | maykinmedia/open-klant req/s | ratio | p95 ms | errors | req/s 1st / 2nd half | open-zaak/open-zaak req/s | ratio | p95 ms | errors | req/s 1st / 2nd half |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 15.7 | 60 / 89 / 92 | 0% | 0 | 15.73 / 15.73 | 29.4 | 0.54 | 109 | 0% | 29.4 / 29.4 | 17.6 | 0.89 | 90 | 0% | 17.7 / 17.5 |
| 10 | 41.1 | 229 / 365 / 392 | 0% | 0 | 41.07 / 41.07 | 66.1 | 0.62 | 409 | 0% | 66.27 / 65.87 | 34.2 | 1.2 | 747 | 0% | 34.43 / 33.97 |
| 50 | 40.1 | 1217 / 2201 / 4134 | 0.04% | 1 | 38.9 / 41.37 | 69.4 | 0.58 | 1288 | 0% | 67.7 / 71.1 | 34.6 | 1.16 | 2567 | 0% | 34.97 / 34.23 |
| 100 | 40.5 | 2493 / 4664 / 7501 | 0% | 0 | 38.73 / 42.2 | 72.5 | 0.56 | 2999 | 0% | 71.27 / 73.8 | 36.1 | 1.12 | 5535 | 0% | 33.53 / 38.73 |

Ratio: the component's req/s over the reference's; above 1 the component serves more. A level drops when its second half has 15% or fewer req/s than its first. "k6 suspect": k6 itself may have limited the load.

#### Capacity

The highest stepped request rate with p95 of every operation under 1000 ms, under 1% errors, at least 95% of the target rate reached.

| run | capacity req/s | component over this | how it ended |
|---|---|---|---|
| ConductionNL/planninq | 40 | - | 40 req/s; broke at 50 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 42 req/s, worst p95 3391 ms, 0% errors, 60 iterations dropped) |
| maykinmedia/open-klant | 60 | 0.67 | 60 req/s; broke at 80 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 71.5 req/s, worst p95 1790 ms, 0% errors, 65 iterations dropped) |
| open-zaak/open-zaak | 24 | 1.67 | 24 req/s; broke at 32 req/s: p95 of an operation at 1000 ms or more (reached 31.3 req/s, worst p95 1182 ms, 0% errors, 6 iterations dropped) |

#### Grade

| run | grade | response time | p95 at 1 user, stars per operation | load | Apdex at 10 users (T 200 ms) | stress, not graded: Apdex at 50 and 100 users |
|---|---|---|---|---|---|---|
| ConductionNL/planninq | 3 | 4.3 | list 65 ms 4, search 50 ms 5, read 58 ms 4, create 91 ms 4 | 2 | 0.62 Poor | 50: 0.10 Unacceptable, 100: 0.02 Unacceptable |
| maykinmedia/open-klant | 4 | 4 | list 170 ms 3, search 9 ms 5, read 15 ms 5, create 20 ms 5 | 4 | 0.86 Good | 50: 0.33 Unacceptable, 100: 0.14 Unacceptable |
| open-zaak/open-zaak | 2.5 | 3 | list 272 ms 2, search 32 ms 5, read 43 ms 5, create 45 ms 5 | 2 | 0.68 Poor | 50: 0.02 Unacceptable, 100: 0.02 Unacceptable |

Not published. Response time: stars per operation from its p95 at 1 user (5 at 50 ms or less, 4 at 100, 3 at 200, 2 at 500, 1 at 1000, 0 above). Load: the stars of the Apdex of every request at 10 users with T = 200 ms, failed requests counted frustrated, in the specification's bands (Excellent 5, Good 4, Fair 3, Poor 2, Unacceptable 1); * marks fewer than 100 requests. The virtual users send requests back to back, so 50 and 100 users measure saturation; their Apdex is shown, not graded. Operations, and response time with load, are combined by the mean, capped at the weakest part + 1.

#### Limits the runs ran into

- ConductionNL/planninq: 1 5xx response(s) at 50 VUs
- maykinmedia/open-klant: benchmark-maykinmedia-open-klant-celery was killed for memory (OOMKilled); benchmark-maykinmedia-open-klant-celery stopped during the load (exited, exit 137)
- open-zaak/open-zaak: no OOM kill, restart, logged limit, 5xx or lost request

### ConductionNL/portaliq against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/portaliq refs/heads/main 669637942389, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

| operation | VUs | ConductionNL/portaliq p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 61 | 3.3 | 189 | 6.8 | 3.1 | 272 | 4.2 | 4.46 |
| list | 10 | 288 | 8.5 | 623 | 13.4 | 2.16 | 941 | 7.7 | 3.26 |
| list | 50 | 4836 | 8.1 | 2004 | 14.2 | 0.41 | 2932 | 8.3 | 0.61 |
| list | 100 | 8808 | 7.5 | 4117 | 15.2 | 0.47 | 6077 | 9.8 | 0.69 |
| search | 1 | 50 | 3.3 | 10 | 6.8 | 0.2 | 33 | 4.2 | 0.65 |
| search | 10 | 238 | 8.5 | 199 | 13.4 | 0.84 | 702 | 7.7 | 2.95 |
| search | 50 | 1668 | 8.1 | 1291 | 14.2 | 0.77 | 2449 | 8.3 | 1.47 |
| search | 100 | 4533 | 7.5 | 3528 | 15.2 | 0.78 | 5417 | 9.8 | 1.2 |
| read | 1 | 61 | 3.3 | 17 | 6.8 | 0.27 | 45 | 4.2 | 0.74 |
| read | 10 | 296 | 8.5 | 324 | 13.4 | 1.09 | 794 | 7.7 | 2.69 |
| read | 50 | 1958 | 8.1 | 1075 | 14.2 | 0.55 | 1910 | 8.3 | 0.98 |
| read | 100 | 5188 | 7.5 | 1410 | 15.2 | 0.27 | 2277 | 9.8 | 0.44 |
| create | 1 | 144 | 3.3 | 22 | 6.8 | 0.15 | 47 | 4.2 | 0.33 |
| create | 10 | 611 | 8.5 | 476 | 13.4 | 0.78 | 871 | 7.7 | 1.43 |
| create | 50 | 3972 | 8.1 | 1331 | 14.2 | 0.34 | 2167 | 8.3 | 0.55 |
| create | 100 | 9515 | 7.5 | 2853 | 15.2 | 0.3 | 2604 | 9.8 | 0.27 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

#### Per level, every operation together

| VUs | ConductionNL/portaliq req/s | p50 / p95 / p99 ms | errors | 5xx | req/s 1st / 2nd half | maykinmedia/open-klant req/s | ratio | p95 ms | errors | req/s 1st / 2nd half | open-zaak/open-zaak req/s | ratio | p95 ms | errors | req/s 1st / 2nd half |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 13.1 | 59 / 142 / 144 | 0% | 0 | 13.07 / 13.07 | 27.2 | 0.48 | 114 | 0% | 26.7 / 27.7 | 16.9 | 0.77 | 92 | 0% | 17.03 / 16.83 |
| 10 | 34 | 236 / 573 / 615 | 0.1% | 2 | 34.87 / 33.13 | 53.5 | 0.64 | 512 | 0% | 54 / 52.93 | 30.9 | 1.1 | 842 | 0% | 32.67 / 29.07 |
| 50 | 32.2 | 1323 / 3544 / 5375 | 0.1% | 2 | 31.6 / 32.8 | 56.7 | 0.57 | 1583 | 0% | 51.73 / 61.73 | 33.3 | 0.97 | 2625 | 0% | 33.27 / 33.27 |
| 100 | 29.9 | 3061 / 8210 / 10793 | 0% | 0 | 28.83 / 31.03 | 60.9 | 0.49 | 3615 | 0% | 57.73 / 64.13 | 39.3 | 0.76 | 5591 | 0% | 33.67 / 44.87 |

Ratio: the component's req/s over the reference's; above 1 the component serves more. A level drops when its second half has 15% or fewer req/s than its first. "k6 suspect": k6 itself may have limited the load.

#### Capacity

The highest stepped request rate with p95 of every operation under 1000 ms, under 1% errors, at least 95% of the target rate reached.

| run | capacity req/s | component over this | how it ended |
|---|---|---|---|
| ConductionNL/portaliq | 24 | - | 24 req/s; broke at 32 req/s: p95 of an operation at 1000 ms or more (reached 30.8 req/s, worst p95 1524 ms, 0% errors, 10 iterations dropped) |
| maykinmedia/open-klant | 60 | 0.4 | 60 req/s; broke at 80 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 68.8 req/s, worst p95 2271 ms, 0% errors, 85 iterations dropped) |
| open-zaak/open-zaak | 24 | 1 | 24 req/s; broke at 32 req/s: p95 of an operation at 1000 ms or more (reached 30.9 req/s, worst p95 1239 ms, 0% errors, 9 iterations dropped) |

#### Grade

| run | grade | response time | p95 at 1 user, stars per operation | load | Apdex at 10 users (T 200 ms) | stress, not graded: Apdex at 50 and 100 users |
|---|---|---|---|---|---|---|
| ConductionNL/portaliq | 3 | 4 | list 61 ms 4, search 50 ms 5, read 61 ms 4, create 144 ms 3 | 2 | 0.62 Poor | 50: 0.10 Unacceptable, 100: 0.02 Unacceptable |
| maykinmedia/open-klant | 3.5 | 4 | list 189 ms 3, search 10 ms 5, read 17 ms 5, create 22 ms 5 | 3 | 0.82 Fair | 50: 0.23 Unacceptable, 100: 0.05 Unacceptable |
| open-zaak/open-zaak | 2.5 | 3 | list 272 ms 2, search 33 ms 5, read 45 ms 5, create 47 ms 5 | 2 | 0.64 Poor | 50: 0.01 Unacceptable, 100: 0.00 Unacceptable |

Not published. Response time: stars per operation from its p95 at 1 user (5 at 50 ms or less, 4 at 100, 3 at 200, 2 at 500, 1 at 1000, 0 above). Load: the stars of the Apdex of every request at 10 users with T = 200 ms, failed requests counted frustrated, in the specification's bands (Excellent 5, Good 4, Fair 3, Poor 2, Unacceptable 1); * marks fewer than 100 requests. The virtual users send requests back to back, so 50 and 100 users measure saturation; their Apdex is shown, not graded. Operations, and response time with load, are combined by the mean, capped at the weakest part + 1.

#### Limits the runs ran into

- ConductionNL/portaliq: 2 5xx response(s) at 10 VUs; 2 5xx response(s) at 50 VUs
- maykinmedia/open-klant: benchmark-maykinmedia-open-klant-celery was killed for memory (OOMKilled); benchmark-maykinmedia-open-klant-celery stopped during the load (exited, exit 137); benchmark-maykinmedia-open-klant-web: uWSGI listen queue full, 2 log line(s), first: {"source": "uwsgi", "type": "server", "timestamp": "2026-12-13T14:20:05+0000", "msg": "Sun Dec 13 14:20:05 2026 - *** uWSGI listen queue of socket \"127.0.0.1:34845\" (fd: 8) full !!! (100/100) ***", 
- open-zaak/open-zaak: no OOM kill, restart, logged limit, 5xx or lost request

### ConductionNL/shillinq against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/shillinq refs/heads/main 224b76b5bbfa

The component was not measured: no endpoint of the generic read answered 2xx with JSON holding data (/index.php/apps/shillinq/api/v1/accountant/dashboard: no data, /index.php/apps/shillinq/api/v1/accounts: HTTP 404, /index.php/apps/shillinq/api/v1/accounts/hierarchy: HTTP 404); nothing is seeded for a generic read, so the run would time errors or empty answers..

- maykinmedia/open-klant: no result (the job failed or timed out).
- open-zaak/open-zaak: no result (the job failed or timed out).

### ConductionNL/stackiq against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/stackiq refs/heads/main 99a370f0b272, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

| operation | VUs | ConductionNL/stackiq p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 60 | 2.9 | 166 | 7.5 | 2.78 | 261 | 4.3 | 4.38 |
| list | 10 | 234 | 8.7 | 490 | 17 | 2.1 | 824 | 8.9 | 3.52 |
| list | 50 | 3223 | 8.4 | 1525 | 17.3 | 0.47 | 2605 | 9.1 | 0.81 |
| list | 100 | 7332 | 8.5 | 3526 | 17.9 | 0.48 | 6132 | 10 | 0.84 |
| search | 1 | 49 | 2.9 | 9 | 7.5 | 0.18 | 31 | 4.3 | 0.64 |
| search | 10 | 194 | 8.7 | 160 | 17 | 0.82 | 586 | 8.9 | 3.01 |
| search | 50 | 1445 | 8.4 | 1008 | 17.3 | 0.7 | 2101 | 9.1 | 1.45 |
| search | 100 | 3124 | 8.5 | 2966 | 17.9 | 0.95 | 5534 | 10 | 1.77 |
| read | 1 | 60 | 2.9 | 15 | 7.5 | 0.24 | 43 | 4.3 | 0.71 |
| read | 10 | 245 | 8.7 | 219 | 17 | 0.9 | 644 | 8.9 | 2.63 |
| read | 50 | 1713 | 8.4 | 905 | 17.3 | 0.53 | 1786 | 9.1 | 1.04 |
| read | 100 | 4481 | 8.5 | 1382 | 17.9 | 0.31 | 2070 | 10 | 0.46 |
| create | 1 | 192 | 2.9 | 20 | 7.5 | 0.1 | 45 | 4.3 | 0.23 |
| create | 10 | 694 | 8.7 | 377 | 17 | 0.54 | 762 | 8.9 | 1.1 |
| create | 50 | 3733 | 8.4 | 1101 | 17.3 | 0.29 | 2183 | 9.1 | 0.58 |
| create | 100 | 6869 | 8.5 | 2762 | 17.9 | 0.4 | 2570 | 10 | 0.37 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

#### Per level, every operation together

| VUs | ConductionNL/stackiq req/s | p50 / p95 / p99 ms | errors | 5xx | req/s 1st / 2nd half | maykinmedia/open-klant req/s | ratio | p95 ms | errors | req/s 1st / 2nd half | open-zaak/open-zaak req/s | ratio | p95 ms | errors | req/s 1st / 2nd half |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 11.4 | 58 / 190 / 193 | 0% | 0 | 11.47 / 11.33 | 29.9 | 0.38 | 109 | 0% | 30.43 / 29.43 | 17.3 | 0.66 | 90 | 0% | 17.23 / 17.43 |
| 10 | 34.9 | 196 / 658 / 705 | 0.1% | 2 | 34.33 / 35.4 | 68 | 0.51 | 402 | 0% | 69.03 / 66.97 | 35.5 | 0.98 | 734 | 0% | 35 / 35.93 |
| 50 | 33.5 | 1228 / 3382 / 4696 | 0.15% | 3 | 33.37 / 33.57 | 69.2 | 0.48 | 1260 | 0% | 69.17 / 69.23 | 36.5 | 0.92 | 2368 | 0% | 34.77 / 38.3 |
| 100 | 33.9 | 2771 / 5929 / 8271 | 0% | 0 | 33.6 / 34.27 | 71.5 | 0.47 | 3154 | 0% | 70.4 / 72.53 | 39.8 | 0.85 | 5598 | 0% | 34.37 / 45.23 |

Ratio: the component's req/s over the reference's; above 1 the component serves more. A level drops when its second half has 15% or fewer req/s than its first. "k6 suspect": k6 itself may have limited the load.

#### Capacity

The highest stepped request rate with p95 of every operation under 1000 ms, under 1% errors, at least 95% of the target rate reached.

| run | capacity req/s | component over this | how it ended |
|---|---|---|---|
| ConductionNL/stackiq | 32 | - | 32 req/s; broke at 40 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 35.1 req/s, worst p95 3340 ms, 0% errors, 38 iterations dropped) |
| maykinmedia/open-klant | 60 | 0.53 | 60 req/s; broke at 80 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 70.5 req/s, worst p95 1970 ms, 0% errors, 72 iterations dropped) |
| open-zaak/open-zaak | 32 | 1 | 32 req/s; broke at 40 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 36 req/s, worst p95 1803 ms, 0% errors, 30 iterations dropped) |

#### Grade

| run | grade | response time | p95 at 1 user, stars per operation | load | Apdex at 10 users (T 200 ms) | stress, not graded: Apdex at 50 and 100 users |
|---|---|---|---|---|---|---|
| ConductionNL/stackiq | 3.5 | 4 | list 60 ms 4, search 49 ms 5, read 60 ms 4, create 192 ms 3 | 3 | 0.77 Fair | 50: 0.09 Unacceptable, 100: 0.01 Unacceptable |
| maykinmedia/open-klant | 4 | 4 | list 166 ms 3, search 9 ms 5, read 15 ms 5, create 20 ms 5 | 4 | 0.86 Good | 50: 0.33 Unacceptable, 100: 0.13 Unacceptable |
| open-zaak/open-zaak | 3 | 3 | list 261 ms 2, search 31 ms 5, read 43 ms 5, create 45 ms 5 | 3 | 0.70 Fair | 50: 0.03 Unacceptable, 100: 0.00 Unacceptable |

Not published. Response time: stars per operation from its p95 at 1 user (5 at 50 ms or less, 4 at 100, 3 at 200, 2 at 500, 1 at 1000, 0 above). Load: the stars of the Apdex of every request at 10 users with T = 200 ms, failed requests counted frustrated, in the specification's bands (Excellent 5, Good 4, Fair 3, Poor 2, Unacceptable 1); * marks fewer than 100 requests. The virtual users send requests back to back, so 50 and 100 users measure saturation; their Apdex is shown, not graded. Operations, and response time with load, are combined by the mean, capped at the weakest part + 1.

#### Limits the runs ran into

- ConductionNL/stackiq: 2 5xx response(s) at 10 VUs; 3 5xx response(s) at 50 VUs
- maykinmedia/open-klant: benchmark-maykinmedia-open-klant-celery was killed for memory (OOMKilled); benchmark-maykinmedia-open-klant-celery stopped during the load (exited, exit 137)
- open-zaak/open-zaak: no OOM kill, restart, logged limit, 5xx or lost request

### ConductionNL/thematiq against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/thematiq main acfa25638443, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

| operation | VUs | ConductionNL/thematiq p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 41 | 25.3 | 165 | 7.6 | 3.99 | 284 | 4.2 | 6.86 |
| list | 10 | 219 | 56.4 | 474 | 17 | 2.16 | 870 | 8.6 | 3.97 |
| list | 50 | 1396 | 54.4 | 1475 | 17.2 | 1.06 | 2801 | 8.7 | 2.01 |
| list | 100 | 4391 | 45 | 3670 | 17.8 | 0.84 | 6511 | 8.3 | 1.48 |
| search | 1 | - | - | 9 | 7.6 | - | 33 | 4.2 | - |
| search | 10 | - | - | 161 | 17 | - | 556 | 8.6 | - |
| search | 50 | - | - | 992 | 17.2 | - | 2217 | 8.7 | - |
| search | 100 | - | - | 3107 | 17.8 | - | 5677 | 8.3 | - |
| read | 1 | - | - | 14 | 7.6 | - | 45 | 4.2 | - |
| read | 10 | - | - | 249 | 17 | - | 689 | 8.6 | - |
| read | 50 | - | - | 892 | 17.2 | - | 1854 | 8.7 | - |
| read | 100 | - | - | 1820 | 17.8 | - | 2528 | 8.3 | - |
| create | 1 | - | - | 19 | 7.6 | - | 47 | 4.2 | - |
| create | 10 | - | - | 357 | 17 | - | 775 | 8.6 | - |
| create | 50 | - | - | 1089 | 17.2 | - | 2288 | 8.7 | - |
| create | 100 | - | - | 2686 | 17.8 | - | 3033 | 8.3 | - |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

#### Per level, every operation together

| VUs | ConductionNL/thematiq req/s | p50 / p95 / p99 ms | errors | 5xx | req/s 1st / 2nd half | maykinmedia/open-klant req/s | ratio | p95 ms | errors | req/s 1st / 2nd half | open-zaak/open-zaak req/s | ratio | p95 ms | errors | req/s 1st / 2nd half |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 25.3 | 39 / 41 / 42 | 0% | 0 | 25.4 / 25.13 | 30.4 | 0.83 | 108 | 0% | 30.83 / 29.97 | 16.9 | 1.49 | 92 | 0% | 16.67 / 17.2 |
| 10 | 56.4 | 181 / 219 / 264 | 0% | 0 | 58.57 / 54.2 | 68.1 | 0.83 | 383 | 0% | 68.5 / 67.77 | 34.5 | 1.64 | 761 | 0% | 34.2 / 34.73 |
| 50 | 54.4 | 896 / 1396 / 1809 | 0% | 0 | 56 / 52.8 | 68.7 | 0.79 | 1227 | 0% | 68.83 / 68.63 | 34.9 | 1.56 | 2498 | 0% | 34.13 / 35.6 |
| 100 | 45 | 1720 / 4391 / 30001 | 3.7% | 0 | 56.5 / 33.5 drops 41% | 71.1 | 0.63 | 3206 | 0% | 69.17 / 72.97 | 33.3 | 1.35 | 5897 | 0% | 32.63 / 34.03 |

Ratio: the component's req/s over the reference's; above 1 the component serves more. A level drops when its second half has 15% or fewer req/s than its first. "k6 suspect": k6 itself may have limited the load.

#### Capacity

The highest stepped request rate with p95 of every operation under 1000 ms, under 1% errors, at least 95% of the target rate reached.

| run | capacity req/s | component over this | how it ended |
|---|---|---|---|
| ConductionNL/thematiq | - | - | below the first step; broke at 4 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 3.5 req/s, worst p95 7942 ms, 0% errors, 15 iterations dropped) |
| maykinmedia/open-klant | 60 | - | 60 req/s; broke at 80 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 72.8 req/s, worst p95 1640 ms, 0% errors, 55 iterations dropped) |
| open-zaak/open-zaak | 24 | - | 24 req/s; broke at 32 req/s: p95 of an operation at 1000 ms or more (reached 30.9 req/s, worst p95 1153 ms, 0% errors, 9 iterations dropped) |

#### Grade

| run | grade | response time | p95 at 1 user, stars per operation | load | Apdex at 10 users (T 200 ms) | stress, not graded: Apdex at 50 and 100 users |
|---|---|---|---|---|---|---|
| ConductionNL/thematiq | 4.5 | 5 | list 41 ms 5 | 4 | 0.92 Good | 50: 0.19 Unacceptable, 100: 0.04 Unacceptable |
| maykinmedia/open-klant | 4 | 4 | list 165 ms 3, search 9 ms 5, read 14 ms 5, create 19 ms 5 | 4 | 0.86 Good | 50: 0.32 Unacceptable, 100: 0.11 Unacceptable |
| open-zaak/open-zaak | 2.5 | 3 | list 284 ms 2, search 33 ms 5, read 45 ms 5, create 47 ms 5 | 2 | 0.69 Poor | 50: 0.02 Unacceptable, 100: 0.00 Unacceptable |

Not published. Response time: stars per operation from its p95 at 1 user (5 at 50 ms or less, 4 at 100, 3 at 200, 2 at 500, 1 at 1000, 0 above). Load: the stars of the Apdex of every request at 10 users with T = 200 ms, failed requests counted frustrated, in the specification's bands (Excellent 5, Good 4, Fair 3, Poor 2, Unacceptable 1); * marks fewer than 100 requests. The virtual users send requests back to back, so 50 and 100 users measure saturation; their Apdex is shown, not graded. Operations, and response time with load, are combined by the mean, capped at the weakest part + 1.

#### Limits the runs ran into

- ConductionNL/thematiq: benchmark-conductionnl-thematiq-nextcloud was killed for memory (OOMKilled); benchmark-conductionnl-thematiq-nextcloud: 14 process(es) killed for memory (cgroup oom_kill); 100 request(s) without a response (timeout or refused) at 100 VUs
- maykinmedia/open-klant: benchmark-maykinmedia-open-klant-celery was killed for memory (OOMKilled)
- open-zaak/open-zaak: no OOM kill, restart, logged limit, 5xx or lost request

### ConductionNL/versioniq against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/versioniq refs/heads/main a3c01c0118dd

The component was not measured: no endpoint of the generic read answered 2xx with JSON holding data (/ocs/v2.php/apps/versioniq/api/v1/openapi.json: HTTP 404); nothing is seeded for a generic read, so the run would time errors or empty answers..

- maykinmedia/open-klant: no result (the job failed or timed out).
- open-zaak/open-zaak: no result (the job failed or timed out).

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
| list | 1 | 161 | 7.6 | 295 | 4.2 | 1.83 |
| list | 10 | 480 | 17.2 | 875 | 8.5 | 1.82 |
| list | 50 | 1500 | 17.3 | 3028 | 8.9 | 2.02 |
| list | 100 | 3603 | 17.8 | 5788 | 9.9 | 1.61 |
| search | 1 | 9 | 7.6 | 32 | 4.2 | 3.54 |
| search | 10 | 164 | 17.2 | 622 | 8.5 | 3.79 |
| search | 50 | 1011 | 17.3 | 2101 | 8.9 | 2.08 |
| search | 100 | 3074 | 17.8 | 5142 | 9.9 | 1.67 |
| read | 1 | 14 | 7.6 | 45 | 4.2 | 3.2 |
| read | 10 | 222 | 17.2 | 692 | 8.5 | 3.12 |
| read | 50 | 890 | 17.3 | 1820 | 8.9 | 2.05 |
| read | 100 | 1287 | 17.8 | 2292 | 9.9 | 1.78 |
| create | 1 | 19 | 7.6 | 48 | 4.2 | 2.53 |
| create | 10 | 370 | 17.2 | 772 | 8.5 | 2.09 |
| create | 50 | 1070 | 17.3 | 2213 | 8.9 | 2.07 |
| create | 100 | 2710 | 17.8 | 3549 | 9.9 | 1.31 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

#### Per level, every operation together

| VUs | maykinmedia/open-klant req/s | p50 / p95 / p99 ms | errors | 5xx | req/s 1st / 2nd half | open-zaak/open-zaak req/s | ratio | p95 ms | errors | req/s 1st / 2nd half |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 30.5 | 16 / 108 / 163 | 0% | 0 | 30.3 / 30.77 | 16.9 | 1.81 | 94 | 0% | 17.3 / 16.43 |
| 10 | 68.8 | 103 / 394 / 499 | 0% | 0 | 68.9 / 68.7 | 34.1 | 2.02 | 765 | 0% | 34.93 / 33.33 |
| 50 | 69.3 | 698 / 1234 / 1552 | 0% | 0 | 68.37 / 70.17 | 35.5 | 1.95 | 2489 | 0% | 35.23 / 35.7 |
| 100 | 71.3 | 1093 / 3181 / 3655 | 0% | 0 | 70.03 / 72.5 | 39.5 | 1.81 | 5390 | 0% | 35.87 / 43.07 |

Ratio: the component's req/s over the reference's; above 1 the component serves more. A level drops when its second half has 15% or fewer req/s than its first. "k6 suspect": k6 itself may have limited the load.

#### Capacity

The highest stepped request rate with p95 of every operation under 1000 ms, under 1% errors, at least 95% of the target rate reached.

| run | capacity req/s | component over this | how it ended |
|---|---|---|---|
| maykinmedia/open-klant | 60 | - | 60 req/s; broke at 80 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 72.8 req/s, worst p95 1655 ms, 0% errors, 54 iterations dropped) |
| open-zaak/open-zaak | 32 | 1.88 | 32 req/s; broke at 40 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 37.3 req/s, worst p95 1362 ms, 0% errors, 20 iterations dropped) |

#### Grade

| run | grade | response time | p95 at 1 user, stars per operation | load | Apdex at 10 users (T 200 ms) | stress, not graded: Apdex at 50 and 100 users |
|---|---|---|---|---|---|---|
| maykinmedia/open-klant | 4 | 4 | list 161 ms 3, search 9 ms 5, read 14 ms 5, create 19 ms 5 | 4 | 0.86 Good | 50: 0.32 Unacceptable, 100: 0.13 Unacceptable |
| open-zaak/open-zaak | 2.5 | 3 | list 295 ms 2, search 32 ms 5, read 45 ms 5, create 48 ms 5 | 2 | 0.69 Poor | 50: 0.02 Unacceptable, 100: 0.00 Unacceptable |

Not published. Response time: stars per operation from its p95 at 1 user (5 at 50 ms or less, 4 at 100, 3 at 200, 2 at 500, 1 at 1000, 0 above). Load: the stars of the Apdex of every request at 10 users with T = 200 ms, failed requests counted frustrated, in the specification's bands (Excellent 5, Good 4, Fair 3, Poor 2, Unacceptable 1); * marks fewer than 100 requests. The virtual users send requests back to back, so 50 and 100 users measure saturation; their Apdex is shown, not graded. Operations, and response time with load, are combined by the mean, capped at the weakest part + 1.

#### Limits the runs ran into

- maykinmedia/open-klant: benchmark-maykinmedia-open-klant-celery was killed for memory (OOMKilled)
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
| list | 1 | 284 | 4.3 | 173 | 7.3 | 0.61 |
| list | 10 | 870 | 8.4 | 506 | 16.3 | 0.58 |
| list | 50 | 2913 | 8.7 | 1592 | 16.4 | 0.55 |
| list | 100 | 5967 | 9.7 | 3710 | 16.7 | 0.62 |
| search | 1 | 32 | 4.3 | 9 | 7.3 | 0.28 |
| search | 10 | 596 | 8.4 | 157 | 16.3 | 0.26 |
| search | 50 | 2501 | 8.7 | 1031 | 16.4 | 0.41 |
| search | 100 | 5328 | 9.7 | 3081 | 16.7 | 0.58 |
| read | 1 | 43 | 4.3 | 15 | 7.3 | 0.34 |
| read | 10 | 702 | 8.4 | 249 | 16.3 | 0.35 |
| read | 50 | 1816 | 8.7 | 994 | 16.4 | 0.55 |
| read | 100 | 2997 | 9.7 | 1469 | 16.7 | 0.49 |
| create | 1 | 46 | 4.3 | 20 | 7.3 | 0.43 |
| create | 10 | 801 | 8.4 | 394 | 16.3 | 0.49 |
| create | 50 | 2289 | 8.7 | 1209 | 16.4 | 0.53 |
| create | 100 | 3730 | 9.7 | 2794 | 16.7 | 0.75 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

#### Per level, every operation together

| VUs | open-zaak/open-zaak req/s | p50 / p95 / p99 ms | errors | 5xx | req/s 1st / 2nd half | maykinmedia/open-klant req/s | ratio | p95 ms | errors | req/s 1st / 2nd half |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 17 | 42 / 91 / 297 | 0% | 0 | 17 / 17 | 29.2 | 0.58 | 110 | 0% | 29.2 / 29.2 |
| 10 | 33.7 | 227 / 790 / 958 | 0% | 0 | 34.47 / 32.87 | 65 | 0.52 | 413 | 0% | 65 / 65 |
| 50 | 34.7 | 1320 / 2641 / 3131 | 0% | 0 | 34.7 / 34.77 | 65.7 | 0.53 | 1328 | 0% | 65 / 66.47 |
| 100 | 38.9 | 2380 / 5500 / 6025 | 0% | 0 | 34.07 / 43.8 | 66.6 | 0.58 | 3274 | 0% | 67.8 / 65.4 |

Ratio: the component's req/s over the reference's; above 1 the component serves more. A level drops when its second half has 15% or fewer req/s than its first. "k6 suspect": k6 itself may have limited the load.

#### Capacity

The highest stepped request rate with p95 of every operation under 1000 ms, under 1% errors, at least 95% of the target rate reached.

| run | capacity req/s | component over this | how it ended |
|---|---|---|---|
| open-zaak/open-zaak | 24 | - | 24 req/s; broke at 32 req/s: p95 of an operation at 1000 ms or more (reached 31.3 req/s, worst p95 1043 ms, 0% errors, 5 iterations dropped) |
| maykinmedia/open-klant | 60 | 0.4 | 60 req/s; broke at 80 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 69.3 req/s, worst p95 2145 ms, 0% errors, 81 iterations dropped) |

#### Grade

| run | grade | response time | p95 at 1 user, stars per operation | load | Apdex at 10 users (T 200 ms) | stress, not graded: Apdex at 50 and 100 users |
|---|---|---|---|---|---|---|
| open-zaak/open-zaak | 2.5 | 3 | list 284 ms 2, search 32 ms 5, read 43 ms 5, create 46 ms 5 | 2 | 0.68 Poor | 50: 0.02 Unacceptable, 100: 0.00 Unacceptable |
| maykinmedia/open-klant | 4 | 4 | list 173 ms 3, search 9 ms 5, read 15 ms 5, create 20 ms 5 | 4 | 0.85 Good | 50: 0.30 Unacceptable, 100: 0.12 Unacceptable |

Not published. Response time: stars per operation from its p95 at 1 user (5 at 50 ms or less, 4 at 100, 3 at 200, 2 at 500, 1 at 1000, 0 above). Load: the stars of the Apdex of every request at 10 users with T = 200 ms, failed requests counted frustrated, in the specification's bands (Excellent 5, Good 4, Fair 3, Poor 2, Unacceptable 1); * marks fewer than 100 requests. The virtual users send requests back to back, so 50 and 100 users measure saturation; their Apdex is shown, not graded. Operations, and response time with load, are combined by the mean, capped at the weakest part + 1.

#### Limits the runs ran into

- open-zaak/open-zaak: no OOM kill, restart, logged limit, 5xx or lost request
- maykinmedia/open-klant: benchmark-maykinmedia-open-klant-celery was killed for memory (OOMKilled); benchmark-maykinmedia-open-klant-celery stopped during the load (exited, exit 137); benchmark-maykinmedia-open-klant-web: uWSGI listen queue full, 1 log line(s), first: {"source": "uwsgi", "type": "server", "timestamp": "2026-12-13T15:01:35+0000", "msg": "Sun Dec 13 15:01:35 2026 - *** uWSGI listen queue of socket \"127.0.0.1:39285\" (fd: 8) full !!! (101/100) ***", 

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
