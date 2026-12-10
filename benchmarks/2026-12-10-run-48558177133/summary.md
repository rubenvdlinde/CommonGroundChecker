# Benchmark run 48558177133

Not reviewed. These results are not on the data branch.

## Components

| component | scenario | p95 (ms) | error rate | Performance | rating | runner CPU | not measured |
|---|---|---|---|---|---|---|---|
| https://github.com/ConductionNL/openregister | openregister-objects | - | - | None | 4.7 -> 4.5 | AMD EPYC 7763 64-Core Processor | seeding failed: 70.2% of the create requests failed. |
| https://github.com/ConductionNL/opencatalogi | generic-openapi-get | - | - | None | 4.5 -> 4.3 | Intel(R) Xeon(R) 6975P-C | 89% of the requests of the generic read failed, so the runner cannot tell speed from a missing login or a wrong path; see the k6 log. |
| https://github.com/ConductionNL/portaliq | generic-openapi-get | list@1 39, list@10 282 | list@1 0, list@10 0 | 4.3 | 4.9 -> 4.7 | Intel(R) Xeon(R) 6975P-C |  |
| https://github.com/ConductionNL/stackiq | generic-openapi-get | - | - | None | 4.6 -> 4.4 | AMD EPYC 9V74 80-Core Processor | no endpoint of the generic read answered 2xx with JSON holding data (/index.php/apps/stackiq/api/v1/aanbod: no data, /index.php/apps/stackiq/api/v1/aanbod/claimed: no data, /index.php/apps/stackiq/api/v1/aangeboden-gebruik/afnemer: no data); nothing is seeded for a generic read, so the run would time errors or empty answers. |
| https://github.com/ConductionNL/dossiq | generic-openapi-get | - | - | None | 4.6 -> 4.5 | Intel(R) Xeon(R) 6975P-C | no endpoint of the generic read answered 2xx with JSON holding data (/index.php/apps/dossiq/api/v1/advisory-bodies: no data, /index.php/apps/dossiq/api/v1/advisory-bodies/search: no data, /index.php/apps/dossiq/api/v1/ai/audit: HTTP 400); nothing is seeded for a generic read, so the run would time errors or empty answers. |
| https://github.com/ConductionNL/launchpad | generic-openapi-get | - | - | None | 4.3 -> 4.2 | AMD EPYC 7763 64-Core Processor | no endpoint of the generic read answered 2xx with JSON holding data (/index.php/apps/launchpad/api/v1/acknowledgements/pending: HTTP 404, /index.php/apps/launchpad/api/v1/acknowledgements/widgets: HTTP 404, /index.php/apps/launchpad/api/v1/activity-report: HTTP 404); nothing is seeded for a generic read, so the run would time errors or empty answers. |
| https://github.com/ConductionNL/thematiq | generic-openapi-get | list@1 47, list@10 273 | list@1 0, list@10 0 | 4.4 | 5 -> 4.7 | INTEL(R) XEON(R) PLATINUM 8573C |  |
