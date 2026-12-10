# Benchmark run 48558950451

Not reviewed. These results are not on the data branch.

## Nextcloud 34.0.6 + OpenRegister baseline

Runner: AMD EPYC 9V45 96-Core Processor, 4 CPUs

| endpoint | VUs | p95 ms | error rate | req/s | probe |
|---|---|---|---|---|---|
| /status.php | 1 | 18 | 0 | 21.7 | probe /status.php: 200, 170 bytes |
| /status.php | 10 | 144 | 0 | 39.6 | probe /status.php: 200, 170 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 1 | 75 | 0 | 5.6 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 10 | 381 | 0 | 12.5 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/user?format=json | 1 | 58 | 0 | 7.9 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /ocs/v2.php/cloud/user?format=json | 10 | 301 | 0 | 16.6 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /index.php/apps/openregister/api/registers | 1 | 56 | 0 | 7.5 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |
| /index.php/apps/openregister/api/registers | 10 | 324 | 0 | 16.5 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |

## Components

| component | scenario | p95 (ms) | error rate | Performance | rating | runner CPU | not measured |
|---|---|---|---|---|---|---|---|
| https://github.com/ConductionNL/openregister | openregister-objects | list@1 73, search@1 59, read@1 70, create@1 89, list@10 409, search@10 338, read@10 415, create@10 508 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0, create@10 0 | 3.9 | 4.7 -> 4.5 | Intel(R) Xeon(R) 6975P-C |  |
| https://github.com/ConductionNL/opencatalogi | generic-openapi-get | list@1 68, list@10 361 | list@1 0, list@10 0 | 4 | 4.5 -> 4.3 | Intel(R) Xeon(R) 6975P-C |  |
| https://github.com/ConductionNL/stackiq | generic-openapi-get | - | - | None | 4.6 -> 4.4 | AMD EPYC 9V74 80-Core Processor | no endpoint of the generic read answered 2xx with JSON holding data (/index.php/apps/stackiq/api/v1/aanbod: no data, /index.php/apps/stackiq/api/v1/aanbod/claimed: no data, /index.php/apps/stackiq/api/v1/aangeboden-gebruik/afnemer: no data); nothing is seeded for a generic read, so the run would time errors or empty answers. |
| https://github.com/ConductionNL/dossiq | generic-openapi-get | - | - | None | 4.6 -> 4.5 | AMD EPYC 7763 64-Core Processor | no endpoint of the generic read answered 2xx with JSON holding data (/index.php/apps/dossiq/api/v1/advisory-bodies: no data, /index.php/apps/dossiq/api/v1/advisory-bodies/search: no data, /index.php/apps/dossiq/api/v1/ai/audit: HTTP 400); nothing is seeded for a generic read, so the run would time errors or empty answers. |
