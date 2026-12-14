# Benchmark measurement log

- 2026-12-13T12:53:51Z 0fb15836 0fb1583688fdf7769fb202de7ab9adde800f644c default run 49111996630 lean run 49112007624 DISPATCHED (request: coordinator MEASURE REQUEST 12:47:47Z openregister, main after perf-lean #15363 #15358; default path graded, lean entry second)
- 2026-12-13T13:53:59Z 0fb15836 MEASURED run 49111996630
- 2026-12-13T13:53:59Z 0fb15836 MEASURED run 49112007624
- 2026-12-13T13:53:59Z 86f46594 86f46594dea9986f2135e7287d9747c19431930c default run 49118020588 DISPATCHED (request: coordinator MEASURE REQUEST 13:43:59Z thematiq, perf-thematiq-d1 MEASURE PLEASE 13:20:25Z; read peak memory at 100 users on the generic OpenAPI GET scenario)
- 2026-12-13T14:48:08Z 86f46594 MEASURED run 49118020588 (no figures: generic read found no 2xx endpoint with data)
- 2026-12-13T14:48:08Z 4aec97f6 4aec97f6c4fe69d906cc71a7b2d995bbcab48f81 default run 49123643293 DISPATCHED (request: coordinator MEASURE REQUEST 14:40:40Z openregister, perf-read MEASURE PLEASE 14:08:53Z, #15575 own read rate limits dropped; grade on the default path)
- 2026-12-13T16:49:58Z 4aec97f6 MEASURED run 49123643293
- 2026-12-13T23:16:18Z a67155a3 a67155a3edceae205dd3947290804d438712717a default run 49177666297 DISPATCHED (request: perf-dossiq-n1 MEASURE PLEASE 23:14:54Z dossiq, main with dossiq#9910 #9915; 5xx at 10/50 users and create at 1 user)
- 2026-12-14T01:21:01Z a67155a3 MEASURED run 49177666297
- 2026-12-14T01:40:25Z 1a2c431c 1a2c431cdf2847d453befe971b2a082fb256a358 default run 49193234414 DISPATCHED (request: perf-thematiq-d1 NOTE for bench 01:24:51Z, thematiq generic GETs re-run with memcache on; runner already sends OCS-APIRequest: true (k6/lib.js basicHeaders, run.ts generic GETs) and benchmark.yml asserts APCu/Redis memcache; pool cc-8)
- 2026-12-14T03:57:45Z 1a2c431c MEASURED run 49193234414
- 2026-12-14T07:26:17Z bd6ad9b6 bd6ad9b618f58f74333b5660b6cb71348cf6bf9a default run 49235168859 DISPATCHED (request: coordinator MEASURE REQUEST 07:14:47Z openregister, perf-lean MEASURE PLEASE 06:19:36Z, #15606 register() container aliases shared; default path; pool cc-8)
- 2026-12-14T08:30:05Z bd6ad9b6 MEASURED run 49235168859
