import { describe, expect, it } from "vitest";
import { describeNextcloudConfig, occArgs, parseNextcloudConfig, parseNextcloudConfigEntry } from "@/lib/performance/nextcloudConfig";

describe("parseNextcloudConfig", () => {
  it("reads system and app entries", () => {
    const entries = parseNextcloudConfig("system:openregister.lean_boot=true:boolean  system:dbpersistent=true:boolean app:openregister:cache_ttl=300");
    expect(entries).toEqual([
      { scope: "system", key: "openregister.lean_boot", value: "true", type: "boolean" },
      { scope: "system", key: "dbpersistent", value: "true", type: "boolean" },
      { scope: "app", app: "openregister", key: "cache_ttl", value: "300" },
    ]);
    expect(parseNextcloudConfig("")).toEqual([]);
    expect(parseNextcloudConfig("   ")).toEqual([]);
  });

  it("checks typed values", () => {
    expect(parseNextcloudConfigEntry("system:a=yes:boolean")).toEqual({ error: "system:a=yes:boolean: a boolean is true or false" });
    expect(parseNextcloudConfigEntry("system:a=1.5:integer")).toMatchObject({ error: expect.stringContaining("not an integer") });
    expect(parseNextcloudConfigEntry("system:a=-12:integer")).toMatchObject({ scope: "system", value: "-12" });
    expect(parseNextcloudConfigEntry("system:a=0.25:float")).toMatchObject({ type: "float" });
    expect(parseNextcloudConfigEntry("system:a=abc:float")).toMatchObject({ error: expect.stringContaining("not a number") });
    expect(parseNextcloudConfigEntry("system:a=x:array")).toMatchObject({ error: expect.any(String) });
  });

  it("refuses shell metacharacters and anything off the allow-list", () => {
    for (const bad of [
      "system:a=$(id):string",
      "system:a=`id`:string",
      "system:a=x;rm:string",
      "system:a=x|y:string",
      "system:a=x&y:string",
      "system:a=x>y:string",
      "app:open register:k=v",
      "app:openregister:k=v w",
      "app:OpenRegister:k=v",
      "app:openregister:k=\"v\"",
      "app:openregister:k='v'",
      "app:openregister:-k=v",
      "system:--value=x:string",
      "nope:a=b",
      "system:a=b",
    ]) {
      expect(parseNextcloudConfigEntry(bad), bad).toHaveProperty("error");
    }
    expect(() => parseNextcloudConfig("system:a=true:boolean system:b=$(id):string")).toThrow(/nextcloud-config: system:b=\$\(id\):string/);
  });
});

describe("occArgs and describeNextcloudConfig", () => {
  it("passes every part as its own argument", () => {
    const [system, app] = parseNextcloudConfig("system:openregister.lean_boot=true:boolean app:openregister:cache_ttl=300");
    expect(occArgs(system)).toEqual(["config:system:set", "openregister.lean_boot", "--value=true", "--type=boolean"]);
    expect(occArgs(app)).toEqual(["config:app:set", "openregister", "cache_ttl", "--value=300"]);
    expect(describeNextcloudConfig([system, app])).toBe("openregister.lean_boot=true (system), openregister:cache_ttl=300 (app)");
    expect(describeNextcloudConfig([])).toBe("default");
    expect(describeNextcloudConfig(undefined)).toBe("default");
  });
});
