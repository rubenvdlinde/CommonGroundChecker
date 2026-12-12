import { describe, expect, it } from "vitest";
import { describeServerLimits, parseApacheMpm, parsePgbouncerLimits } from "@/lib/performance/serverLimits";

describe("parseApacheMpm", () => {
  it("reads the MPM in use and its worker settings", () => {
    const apacheV = "Server version: Apache/2.4.65 (Debian)\nServer MPM:     prefork\n  threaded:     no\n";
    const conf = [
      "# prefork MPM",
      "<IfModule mpm_prefork_module>",
      "\tStartServers\t\t\t 5",
      "\tMinSpareServers\t\t  5",
      "\tMaxSpareServers\t\t 10",
      "\tMaxRequestWorkers\t  150",
      "\tMaxConnectionsPerChild   0",
      "</IfModule>",
      "<IfModule mpm_event_module>",
      "\tMaxRequestWorkers\t  400",
      "</IfModule>",
    ].join("\n");
    expect(parseApacheMpm(apacheV, conf)).toEqual({
      mpm: "prefork",
      directives: { StartServers: "5", MinSpareServers: "5", MaxSpareServers: "10", MaxRequestWorkers: "150", MaxConnectionsPerChild: "0" },
    });
  });

  it("returns what it can when the output is missing", () => {
    expect(parseApacheMpm("", "")).toEqual({ mpm: null, directives: {} });
    expect(parseApacheMpm("Server MPM: event", "MaxRequestWorkers 25\n")).toEqual({ mpm: "event", directives: { MaxRequestWorkers: "25" } });
  });
});

describe("parsePgbouncerLimits", () => {
  it("keeps the pool settings of SHOW CONFIG", () => {
    const config = "key|value|default|changeable\npool_mode|transaction|session|yes\ndefault_pool_size|20|20|yes\nmax_client_conn|500|100|yes\nlisten_port|5432|6432|no\n";
    expect(parsePgbouncerLimits(config)).toEqual({ pool_mode: "transaction", default_pool_size: "20", max_client_conn: "500" });
  });
});

describe("describeServerLimits", () => {
  it("writes the limits in words and says what it could not read", () => {
    expect(
      describeServerLimits({
        mpm: "prefork",
        mpmDirectives: { MaxRequestWorkers: "150" },
        phpMemoryLimit: "512M",
        pgbouncer: { default_pool_size: "20" },
        postgresMaxConnections: "100",
      })
    ).toBe("in effect, not tuned: Apache MPM prefork (MaxRequestWorkers 150), PHP memory_limit 512M, PgBouncer default_pool_size 20, Postgres max_connections 100");
    expect(describeServerLimits({ mpm: null, mpmDirectives: {}, phpMemoryLimit: null, pgbouncer: {}, postgresMaxConnections: null })).toBe(
      "in effect, not tuned: Apache MPM unreadable, PHP memory_limit unreadable, PgBouncer pool settings unreadable, Postgres max_connections unreadable"
    );
  });
});
