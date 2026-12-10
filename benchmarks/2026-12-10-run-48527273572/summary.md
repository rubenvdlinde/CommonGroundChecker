# Benchmark run 48527273572

Not reviewed. These results are not on the data branch.

## Nextcloud 34.0.6 + OpenRegister baseline

Runner: Intel(R) Xeon(R) 6975P-C, 4 CPUs

| endpoint | VUs | p95 ms | error rate | req/s | probe |
|---|---|---|---|---|---|
| /status.php | 1 | 12 | 0 | 31.0 | probe /status.php: 200, 170 bytes |
| /status.php | 10 | 106 | 0 | 48.2 | probe /status.php: 200, 170 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 1 | 210 | 0 | 1.8 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 10 | 2014 | 0 | 2.7 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/user?format=json | 1 | 198 | 0 | 2.0 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /ocs/v2.php/cloud/user?format=json | 10 | 1990 | 0 | 2.8 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /index.php/apps/openregister/api/registers | 1 | 194 | 0 | 2.0 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |
| /index.php/apps/openregister/api/registers | 10 | 1897 | 0 | 2.8 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |

## Components

| component | scenario | p95 (ms) | error rate | Performance | rating | runner CPU | not measured |
|---|---|---|---|---|---|---|---|
| https://github.com/ConductionNL/dossiq | generic-openapi-get | - | - | None | 4.6 -> 4.5 | AMD EPYC 9V74 80-Core Processor | the deployment did not start: composer install for openregister failed (exit 1): [redacted credential]"      install [--prefer-source] [--prefer-dist] [--prefer-install PREFER-INSTALL] [--dry-run] [--download-only] [--dev] [--no-suggest] [--no-dev] [--no-autoloader] [--no-progress] [--no-install] [--audit] [--audit-format A |
| https://github.com/ConductionNL/launchpad | generic-openapi-get | - | - | None | 4.3 -> 4.2 | Intel(R) Xeon(R) 6975P-C | the deployment did not start: composer install for launchpad failed (exit 1): [redacted credential]"      install [--prefer-source] [--prefer-dist] [--prefer-install PREFER-INSTALL] [--dry-run] [--download-only] [--dev] [--no-suggest] [--no-dev] [--no-autoloader] [--no-progress] [--no-install] [--audit] [--audit-format AUDI |
| https://github.com/ConductionNL/opencatalogi | generic-openapi-get | - | - | None | 4.5 -> 4.3 | AMD EPYC 7763 64-Core Processor | the deployment did not start: composer install for openregister failed (exit 1): [redacted credential]"      install [--prefer-source] [--prefer-dist] [--prefer-install PREFER-INSTALL] [--dry-run] [--download-only] [--dev] [--no-suggest] [--no-dev] [--no-autoloader] [--no-progress] [--no-install] [--audit] [--audit-format A |
| https://github.com/ConductionNL/openregister | openregister-objects | - | - | None | 4.7 -> 4.5 | AMD EPYC 7763 64-Core Processor | the deployment did not start: composer install for openregister failed (exit 1): [redacted credential]"      install [--prefer-source] [--prefer-dist] [--prefer-install PREFER-INSTALL] [--dry-run] [--download-only] [--dev] [--no-suggest] [--no-dev] [--no-autoloader] [--no-progress] [--no-install] [--audit] [--audit-format A |
| https://github.com/ConductionNL/portaliq | generic-openapi-get | - | - | None | 4.9 -> 4.7 | AMD EPYC 9V74 80-Core Processor | the deployment did not start: composer install for openregister failed (exit 1): [redacted credential]"      install [--prefer-source] [--prefer-dist] [--prefer-install PREFER-INSTALL] [--dry-run] [--download-only] [--dev] [--no-suggest] [--no-dev] [--no-autoloader] [--no-progress] [--no-install] [--audit] [--audit-format A |
| https://github.com/ConductionNL/stackiq | generic-openapi-get | - | - | None | 4.6 -> 4.4 | AMD EPYC 7763 64-Core Processor | the deployment did not start: composer install for openregister failed (exit 1): [redacted credential]"      install [--prefer-source] [--prefer-dist] [--prefer-install PREFER-INSTALL] [--dry-run] [--download-only] [--dev] [--no-suggest] [--no-dev] [--no-autoloader] [--no-progress] [--no-install] [--audit] [--audit-format A |
| https://github.com/ConductionNL/thematiq | generic-openapi-get | - | - | None | 5 -> 4.8 | AMD EPYC 7763 64-Core Processor | the deployment did not start: composer install for thematiq failed (exit 1): [redacted credential]"      install [--prefer-source] [--prefer-dist] [--prefer-install PREFER-INSTALL] [--dry-run] [--download-only] [--dev] [--no-suggest] [--no-dev] [--no-autoloader] [--no-progress] [--no-install] [--audit] [--audit-format AUDIT |
| https://github.com/GPP-Woo/GPP-publicatiebank | generic-openapi-get | - | - | None | 2.9 -> 3 | INTEL(R) XEON(R) PLATINUM 8573C | the repository has no OpenAPI file to derive a scenario from. |
| https://github.com/maykinmedia/open-klant | klantinteracties-partijen | list@1 216, search@1 10, read@1 17, create@1 21, list@10 998, search@10 274, read@10 401, create@10 616 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0, create@10 0 | 3.6 | 3.1 -> 3.2 | AMD EPYC 7763 64-Core Processor |  |
| https://github.com/maykinmedia/open-object | generic-openapi-get | - | - | None | 3.4 -> 3.4 | Intel(R) Xeon(R) 6975P-C | the endpoints of the generic read (/api/v2/permissions) answered without data; nothing is seeded for a generic read, so the run would time empty answers. |
| https://github.com/maykinmedia/open-vtb | generic-openapi-get | - | - | None | 3.2 -> 3.2 | Intel(R) Xeon(R) 6975P-C | 100% of the requests of the generic read failed, so the runner cannot tell speed from a missing login or a wrong path; see the k6 log. |
| https://github.com/maykinmedia/referentielijsten | generic-openapi-get | - | - | None | 3.3 -> 3.3 | AMD EPYC 7763 64-Core Processor | the endpoints of the generic read (/api/v1/tabellen) answered without data; nothing is seeded for a generic read, so the run would time empty answers. |
| https://github.com/open-formulieren/open-forms | generic-openapi-get | - | - | None | 2.9 -> 3 | Intel(R) Xeon(R) 6975P-C | 100% of the requests of the generic read failed, so the runner cannot tell speed from a missing login or a wrong path; see the k6 log. |
| https://github.com/open-zaak/open-notificaties | generic-openapi-get | - | - | None | 3.2 -> 3.2 | Intel(R) Xeon(R) 6975P-C | 100% of the requests of the generic read failed, so the runner cannot tell speed from a missing login or a wrong path; see the k6 log. |
| https://github.com/open-zaak/open-zaak | zgw-zaken | list@1 271, search@1 26, read@1 34, create@1 36, list@10 1183, search@10 732, read@10 853, create@10 1005 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0, create@10 0 | 2.7 | 3.4 -> 3.3 | Intel(R) Xeon(R) 6975P-C |  |
| https://github.com/open-zaak/vng-selectielijst | generic-openapi-get | - | - | None | 3.1 -> 3 | INTEL(R) XEON(R) PLATINUM 8573C | the endpoints of the generic read (/api/v1/procestypen, /api/v1/resultaattypeomschrijvingen, /api/v1/resultaten) answered without data; nothing is seeded for a generic read, so the run would time empty answers. |
| https://gitlab.com/digilab.overheid.nl/ecosystem/ftv/open-ftv | generic-openapi-get | - | - | None | 2.7 -> 2.7 | AMD EPYC 7763 64-Core Processor | the endpoints of the generic read (/v1/attributes, /v1/entities, /v1/relations) answered without data; nothing is seeded for a generic read, so the run would time empty answers. |
| https://gitlab.com/rinis-oss/fsc/open-fsc | generic-openapi-get | - | - | None | 2.7 -> 2.7 | Intel(R) Xeon(R) 6975P-C | the deployment in docker-compose.yml did not become healthy: http://auth-inway-org-b:8181/ to answer did not happen within 900 s |
