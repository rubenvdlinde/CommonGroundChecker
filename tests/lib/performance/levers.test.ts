import { describe, expect, it } from "vitest";
import {
  NEXTCLOUD_OPCACHE_INI_PATH,
  NEXTCLOUD_PGBOUNCER_IMAGE,
  leverMismatches,
  nextcloudCompose,
  nextcloudLeversDetail,
  opcacheIni,
  parsePsqlTable,
  type LeverReadings,
} from "@/lib/performance/deployment";

const CONFIG = "key|value|default|changeable\npool_mode|transaction|session|yes\nmax_prepared_statements|200|200|yes\n";
const POOLS =
  "database|user|cl_active|cl_waiting|sv_active|sv_idle|sv_used|sv_tested|sv_login|maxwait|pool_mode\n" +
  "pgbouncer|pgbouncer|1|0|0|0|0|0|0|0|statement\n" +
  "nextcloud|oc_admin|0|0|0|2|1|0|0|0|transaction\n";
const GOOD: LeverReadings = {
  appList: JSON.stringify({ enabled: { files: "2.0", openregister: "1.0" }, disabled: { firstrunwizard: "5.0" } }),
  dbhost: "pgbouncer\n",
  pgbouncerConfig: CONFIG,
  pgbouncerPools: POOLS,
  opcache: JSON.stringify({
    "opcache.enable": "1",
    "opcache.memory_consumption": "256",
    "opcache.max_accelerated_files": "50000",
    "opcache.interned_strings_buffer": "64",
  }),
};

describe("nextcloudCompose levers", () => {
  const yaml = nextcloudCompose("openregister", "/work/checkout", "bench-or", { cpus: 2, memoryMb: 2048 }, undefined, [], "/work/opcache.ini");

  it("puts PgBouncer between Nextcloud and Postgres under the same limits", () => {
    const pgbouncer = yaml.slice(yaml.indexOf("  pgbouncer:"), yaml.indexOf("  redis:"));
    expect(pgbouncer).toContain(`image: ${NEXTCLOUD_PGBOUNCER_IMAGE}`);
    expect(pgbouncer).toContain('container_name: "bench-or-pgbouncer"');
    expect(pgbouncer).toContain("cpus: 2");
    expect(pgbouncer).toContain("mem_limit: 2048m");
    expect(pgbouncer).toContain("POOL_MODE: transaction");
    expect(pgbouncer).toContain('MAX_PREPARED_STATEMENTS: "200"');
    expect(pgbouncer).toContain("AUTH_USER: nextcloud");
    expect(yaml).toContain("POSTGRES_HOST: pgbouncer");
    expect(yaml).not.toContain("POSTGRES_HOST: db");
  });

  it("sizes OPcache through the environment and the mounted ini file", () => {
    expect(yaml).toContain('PHP_OPCACHE_MEMORY_CONSUMPTION: "256"');
    expect(yaml).toContain(`"/work/opcache.ini:${NEXTCLOUD_OPCACHE_INI_PATH}:ro"`);
    expect(opcacheIni()).toBe("opcache.max_accelerated_files=50000\nopcache.interned_strings_buffer=64\n");
  });

  it("names every lever in the deployment detail", () => {
    const detail = nextcloudLeversDetail();
    expect(detail).toContain("firstrunwizard disabled");
    expect(detail).toContain(`PgBouncer (${NEXTCLOUD_PGBOUNCER_IMAGE}) in front of Postgres, transaction pooling`);
    expect(detail).toContain("OPcache 256 MB, max_accelerated_files 50000, interned strings 64 MB");
  });
});

describe("parsePsqlTable", () => {
  it("reads psql's unaligned output with a header into records", () => {
    expect(parsePsqlTable(CONFIG)).toEqual([
      { key: "pool_mode", value: "transaction", default: "session", changeable: "yes" },
      { key: "max_prepared_statements", value: "200", default: "200", changeable: "yes" },
    ]);
    expect(parsePsqlTable("key|value\n(0 rows)\n")).toEqual([]);
    expect(parsePsqlTable("")).toEqual([]);
  });
});

describe("leverMismatches", () => {
  it("is empty when every lever is in effect", () => {
    expect(leverMismatches(GOOD)).toEqual([]);
  });

  it("names an app that is still enabled", () => {
    const appList = JSON.stringify({ enabled: { firstrunwizard: "5.0" }, disabled: {} });
    expect(leverMismatches({ ...GOOD, appList })).toEqual(["firstrunwizard: enabled (expected disabled)"]);
  });

  it("names Nextcloud talking to Postgres directly, another pool mode and no traffic through PgBouncer", () => {
    const wrong = leverMismatches({
      ...GOOD,
      dbhost: "db",
      pgbouncerConfig: "key|value|default|changeable\npool_mode|session|session|yes\nmax_prepared_statements|0|200|yes\n",
      pgbouncerPools: "database|user|sv_active|sv_idle\nnextcloud|oc_admin|0|0\n",
    });
    expect(wrong).toEqual([
      "dbhost: db (expected pgbouncer)",
      "PgBouncer pool_mode: session (expected transaction)",
      "PgBouncer max_prepared_statements: 0 (expected 200)",
      "PgBouncer: no server connection to the nextcloud database, so Nextcloud does not go through it",
    ]);
  });

  it("names OPcache sizes PHP did not load, and unreadable answers", () => {
    const opcache = JSON.stringify({ "opcache.enable": "1", "opcache.memory_consumption": "128", "opcache.max_accelerated_files": "10000", "opcache.interned_strings_buffer": "64" });
    expect(leverMismatches({ ...GOOD, opcache })).toEqual([
      "opcache.memory_consumption: 128 (expected 256)",
      "opcache.max_accelerated_files: 10000 (expected 50000)",
    ]);
    expect(leverMismatches({ ...GOOD, appList: "", opcache: "" })).toEqual([
      "app list: unreadable (no output)",
      "opcache.enable: unreadable (expected 1)",
      "opcache.memory_consumption: unreadable (expected 256)",
      "opcache.max_accelerated_files: unreadable (expected 50000)",
      "opcache.interned_strings_buffer: unreadable (expected 64)",
    ]);
  });
});
