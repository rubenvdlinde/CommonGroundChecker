# Benchmark run 48550805479

Not reviewed. These results are not on the data branch.

## Nextcloud 34.0.6 + OpenRegister baseline

Runner: Intel(R) Xeon(R) 6975P-C, 4 CPUs

| endpoint | VUs | p95 ms | error rate | req/s | probe |
|---|---|---|---|---|---|
| /status.php | 1 | 16 | 0 | 23.8 | probe /status.php: 200, 170 bytes |
| /status.php | 10 | 114 | 0 | 44.6 | probe /status.php: 200, 170 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 1 | 63 | 0 | 6.6 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 10 | 370 | 0 | 13.2 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/user?format=json | 1 | 39 | 0 | 10.3 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /ocs/v2.php/cloud/user?format=json | 10 | 257 | 0 | 20.0 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /index.php/apps/openregister/api/registers | 1 | 38 | 0.6495327102803738 | 10.7 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |
| /index.php/apps/openregister/api/registers | 10 | 271 | 0.8073836276083467 | 19.5 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |

## Components

| component | scenario | p95 (ms) | error rate | Performance | rating | runner CPU | not measured |
|---|---|---|---|---|---|---|---|
| https://github.com/ConductionNL/openregister | openregister-objects | - | - | None | 4.7 -> 4.5 | AMD EPYC 7763 64-Core Processor | the deployment did not start: composer install for openregister failed (exit 1): [redacted credential]"      install [--prefer-source] [--prefer-dist] [--prefer-install PREFER-INSTALL] [--dry-run] [--download-only] [--dev] [--no-suggest] [--no-dev] [--no-autoloader] [--no-progress] [--no-install] [--audit] [--audit-format A |
| https://github.com/ConductionNL/opencatalogi | generic-openapi-get | - | - | None | 4.5 -> 4.3 | AMD EPYC 7763 64-Core Processor | the deployment did not start: composer install for openregister failed (exit 1): [redacted credential]"      install [--prefer-source] [--prefer-dist] [--prefer-install PREFER-INSTALL] [--dry-run] [--download-only] [--dev] [--no-suggest] [--no-dev] [--no-autoloader] [--no-progress] [--no-install] [--audit] [--audit-format A |
| https://github.com/ConductionNL/portaliq | generic-openapi-get | - | - | None | 4.9 -> 4.7 | AMD EPYC 9V74 80-Core Processor | the deployment did not start: composer install for openregister failed (exit 1): [redacted credential]"      install [--prefer-source] [--prefer-dist] [--prefer-install PREFER-INSTALL] [--dry-run] [--download-only] [--dev] [--no-suggest] [--no-dev] [--no-autoloader] [--no-progress] [--no-install] [--audit] [--audit-format A |
| https://github.com/ConductionNL/stackiq | generic-openapi-get | - | - | None | 4.6 -> 4.4 | AMD EPYC 7763 64-Core Processor | the deployment did not start: composer install for openregister failed (exit 1): [redacted credential]"      install [--prefer-source] [--prefer-dist] [--prefer-install PREFER-INSTALL] [--dry-run] [--download-only] [--dev] [--no-suggest] [--no-dev] [--no-autoloader] [--no-progress] [--no-install] [--audit] [--audit-format A |
| https://github.com/ConductionNL/dossiq | generic-openapi-get | - | - | None | 4.6 -> 4.5 | AMD EPYC 9V74 80-Core Processor | the deployment did not start: composer install for openregister failed (exit 1): [redacted credential]"      install [--prefer-source] [--prefer-dist] [--prefer-install PREFER-INSTALL] [--dry-run] [--download-only] [--dev] [--no-suggest] [--no-dev] [--no-autoloader] [--no-progress] [--no-install] [--audit] [--audit-format A |
| https://github.com/ConductionNL/launchpad | generic-openapi-get | list@1 40, list@10 220 | list@1 0.333, list@10 0.333 | 3.4 | 4.3 -> 4.1 | Intel(R) Xeon(R) 6975P-C |  |
| https://github.com/ConductionNL/thematiq | generic-openapi-get | - | - | None | 5 -> 4.8 | AMD EPYC 7763 64-Core Processor | the deployment did not start: composer install for thematiq failed (exit 1): [redacted credential]"      install [--prefer-source] [--prefer-dist] [--prefer-install PREFER-INSTALL] [--dry-run] [--download-only] [--dev] [--no-suggest] [--no-dev] [--no-autoloader] [--no-progress] [--no-install] [--audit] [--audit-format AUDIT |
