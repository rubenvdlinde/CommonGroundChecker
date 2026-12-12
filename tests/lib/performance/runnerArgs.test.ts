import { describe, expect, it } from "vitest";
import { parseBenchmarkArgs } from "../../../scripts/benchmark/run";

describe("parseBenchmarkArgs --nextcloud-config", () => {
  it("reads the settings, and an empty value as the defaults", () => {
    expect(parseBenchmarkArgs(["--only", "https://github.com/a/b", "--nextcloud-config", "system:openregister.lean_boot=true:boolean"]).nextcloudConfig).toEqual([
      { scope: "system", key: "openregister.lean_boot", value: "true", type: "boolean" },
    ]);
    expect(parseBenchmarkArgs(["--only", "https://github.com/a/b", "--nextcloud-config", ""]).nextcloudConfig).toEqual([]);
    expect(parseBenchmarkArgs(["--only", "https://github.com/a/b"]).nextcloudConfig).toEqual([]);
  });

  it("refuses a setting off the allow-list, so the run stops instead of measuring something else", () => {
    expect(() => parseBenchmarkArgs(["--only", "https://github.com/a/b", "--nextcloud-config", "system:a=$(id):string"])).toThrow(/nextcloud-config/);
  });

  it("has a mode that applies the settings to a running Nextcloud, for the baseline", () => {
    const args = parseBenchmarkArgs(["--apply-nextcloud-config", "benchmark-baseline", "--nextcloud-config", "system:dbpersistent=true:boolean", "--work", "/tmp/x"]);
    expect(args).toMatchObject({ mode: "apply-nextcloud-config", project: "benchmark-baseline" });
    expect(args.nextcloudConfig).toHaveLength(1);
  });
});

describe("parseBenchmarkArgs --lean-entry", () => {
  it("turns the lean entry on, alongside a Nextcloud setting", () => {
    const args = parseBenchmarkArgs(["--only", "https://github.com/a/b", "--lean-entry", "--nextcloud-config", "system:dbpersistent=true:boolean"]);
    expect(args.leanEntry).toBe(true);
    expect(args.nextcloudConfig).toHaveLength(1);
    expect(parseBenchmarkArgs(["--only", "https://github.com/a/b"]).leanEntry).toBe(false);
    expect(parseBenchmarkArgs(["--apply-lean-entry", "benchmark-baseline", "--work", "/tmp/x"])).toMatchObject({ mode: "apply-lean-entry", project: "benchmark-baseline" });
  });
});

describe("parseBenchmarkArgs --resolve-ref", () => {
  it("resolves one repository's ref for the baseline", () => {
    expect(parseBenchmarkArgs(["--resolve-ref", "https://github.com/ConductionNL/openregister", "--ref", "4aefee35"])).toMatchObject({
      mode: "resolve-ref",
      only: ["https://github.com/ConductionNL/openregister"],
      ref: "4aefee35",
    });
  });
});
