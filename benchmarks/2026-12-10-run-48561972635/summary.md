# Benchmark run 48561972635

Not reviewed. These results are not on the data branch.

## Components

| component | scenario | p95 (ms) | error rate | Performance | rating | runner CPU | not measured |
|---|---|---|---|---|---|---|---|
| https://github.com/ConductionNL/openregister | openregister-objects | list@1 220, search@1 83, read@1 112, create@1 136, list@10 514, search@10 398, read@10 496, create@10 619 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0, create@10 0 | 3.6 | 4.7 -> 4.4 | AMD EPYC 9V74 80-Core Processor |  |
| https://github.com/ConductionNL/opencatalogi | openregister-app-objects | list@1 67, search@1 54, read@1 68, create@1 127, list@10 332, search@10 276, read@10 351, create@10 600 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0, create@10 0 | 4 | 4.5 -> 4.3 | Intel(R) Xeon(R) 6975P-C |  |
| https://github.com/ConductionNL/dossiq | openregister-app-objects | list@1 84, search@1 71, read@1 87, create@1 302, list@10 580, search@10 490, read@10 603, create@10 2267 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0, create@10 0 | 3 | 4.6 -> 4.3 | Intel(R) Xeon(R) 6975P-C |  |
| https://github.com/ConductionNL/stackiq | openregister-app-objects | list@1 78, search@1 58, read@1 72, create@1 170, list@10 367, search@10 273, read@10 343, create@10 818 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0, create@10 0 | 3.9 | 4.6 -> 4.4 | Intel(R) Xeon(R) 6975P-C |  |
| https://github.com/ConductionNL/launchpad | openregister-app-objects | list@1 104, search@1 82, read@1 91, create@1 111, list@10 518, search@10 436, read@10 465, create@10 564 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0, create@10 0 | 3.6 | 4.3 -> 4.1 | INTEL(R) XEON(R) PLATINUM 8573C |  |
