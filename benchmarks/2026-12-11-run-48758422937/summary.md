# Benchmark run 48758422937

Not reviewed. These results are not on the data branch.

Measuring jobs ran on ubuntu-24.04-arm, required CPU Neoverse-N2; the CPU each job got is in the tables.

## Components

| component | scenario | p95 (ms) | error rate | Performance | rating | runner CPU | not measured |
|---|---|---|---|---|---|---|---|
| https://github.com/ConductionNL/openregister | openregister-objects | list@1 101, search@1 78, read@1 98, create@1 120, list@10 384, search@10 306, read@10 368, create@10 450 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0, create@10 0 | 4 | 4.7 -> 4.5 | Neoverse-N2 |  |

## Same machine: components against the references

### ConductionNL/openregister against the references on the same machine

CPU: Neoverse-N2

| operation | VUs | ConductionNL/openregister p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 101 | 2.6 | 166 | 7.4 | 1.64 | 241 | 4.5 | 2.38 |
| list | 10 | 384 | 8.3 | 495 | 16.8 | 1.29 | 798 | 9 | 2.08 |
| search | 1 | 78 | 2.6 | 9 | 7.4 | 0.11 | 31 | 4.5 | 0.4 |
| search | 10 | 306 | 8.3 | 143 | 16.8 | 0.47 | 498 | 9 | 1.63 |
| read | 1 | 98 | 2.6 | 15 | 7.4 | 0.15 | 42 | 4.5 | 0.43 |
| read | 10 | 368 | 8.3 | 238 | 16.8 | 0.65 | 601 | 9 | 1.63 |
| create | 1 | 120 | 2.6 | 20 | 7.4 | 0.17 | 44 | 4.5 | 0.37 |
| create | 10 | 450 | 8.3 | 387 | 16.8 | 0.86 | 745 | 9 | 1.66 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.
