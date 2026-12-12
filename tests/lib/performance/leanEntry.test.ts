import { describe, expect, it } from "vitest";
import {
  LEAN_ENTRY_SWITCHES,
  compareV1V2,
  describeEntryCounts,
  entryTag,
  leanRewriteRule,
  leanVerdict,
  splitHttpResponse,
  trustedDomainListed,
  withLeanRule,
} from "@/lib/performance/leanEntry";
import { occArgs } from "@/lib/performance/nextcloudConfig";
import { describeSetup, isDefaultSetup } from "@/lib/performance/setup";
import { parseEntryCounts } from "@/lib/performance/k6Summary";
import type { LeanEntryRecord } from "@/lib/performance/leanEntry";

const NEXTCLOUD_HTACCESS = "<IfModule mod_rewrite.c>\n  RewriteRule . index.php [PT,E=PATH_INFO:$1]\n  RewriteBase /\n</IfModule>\n";

describe("the Apache rule", () => {
  it("is the guide's rule for custom_apps, ending the rewriting so Nextcloud's front controller does not take lean.php", () => {
    expect(leanRewriteRule("custom_apps")).toEqual([
      "RewriteEngine On",
      "RewriteRule ^/?(?:index\\.php/)?apps/openregister/api/v2/objects/ /custom_apps/openregister/lean.php [QSA,END]",
    ]);
  });

  it("goes in front of Nextcloud's own rules, once", () => {
    const once = withLeanRule(NEXTCLOUD_HTACCESS, "custom_apps");
    expect(once.indexOf("lean.php")).toBeLessThan(once.indexOf("RewriteRule . index.php"));
    expect(once.endsWith(NEXTCLOUD_HTACCESS)).toBe(true);
    expect(withLeanRule(once, "custom_apps")).toBe(once);
    expect(once.match(/lean\.php/g)).toHaveLength(1);
  });
});

describe("the switches and preflight", () => {
  it("are the guide's three switches", () => {
    expect(LEAN_ENTRY_SWITCHES.map(occArgs)).toEqual([
      ["config:app:set", "openregister", "lean_api_enabled", "--value=1"],
      ["config:app:set", "openregister", "lean_api_create", "--value=1"],
      ["config:system:set", "openregister.lean_boot", "--value=true", "--type=boolean"],
    ]);
  });

  it("needs the Host written out literally in trusted_domains", () => {
    expect(trustedDomainListed("localhost\nnextcloud\n", "nextcloud")).toBe(true);
    expect(trustedDomainListed("localhost\n*.nextcloud\n", "nextcloud")).toBe(false);
    expect(trustedDomainListed("nextcloud.example\n", "nextcloud")).toBe(false);
  });
});

describe("the probe", () => {
  it("reads curl -i output, past a 100 Continue, with header names in lower case", () => {
    const raw = "HTTP/1.1 100 Continue\r\n\r\nHTTP/1.1 200 OK\r\nX-OpenRegister-Entry: lean-minimal\r\nContent-Type: application/json\r\n\r\n{\"results\":[]}";
    expect(splitHttpResponse(raw)).toEqual({ status: 200, headers: { "x-openregister-entry": "lean-minimal", "content-type": "application/json" }, body: '{"results":[]}' });
    expect(splitHttpResponse("")).toEqual({ status: 0, headers: {}, body: "" });
  });

  it("finds v2 equal to v1 on status and body shape, and names a difference", () => {
    const body = JSON.stringify({ results: [1, 2], total: 2, page: 1 });
    expect(compareV1V2({ status: 200, body }, { status: 200, body: JSON.stringify({ page: 1, total: 2, results: [3, 4] }) })).toBeNull();
    expect(compareV1V2({ status: 200, body }, { status: 404, body: "" })).toBe("status 404 on v2, 200 on v1");
    expect(compareV1V2({ status: 200, body }, { status: 200, body: JSON.stringify({ results: [1] , total: 2, page: 1 }) })).toBe("1 results on v2, 2 on v1");
    expect(compareV1V2({ status: 200, body }, { status: 200, body: JSON.stringify({ data: [] }) })).toBe("top-level keys data on v2, page, results, total on v1");
    expect(compareV1V2({ status: 200, body }, { status: 200, body: "<html>" })).toBe("body is not JSON on v2 and is on v1");
  });
});

describe("counting the X-OpenRegister-Entry header", () => {
  it("tags each answer lean-minimal, lean or none", () => {
    expect(entryTag("lean-minimal")).toBe("lean-minimal");
    expect(entryTag(" Lean ")).toBe("lean");
    expect(entryTag(undefined)).toBe("none");
    expect(entryTag("full")).toBe("none");
  });

  it("reads the counts per operation from the k6 summary", () => {
    const summary = {
      metrics: {
        "cgc_entry{op:list,entry:lean-minimal}": { values: { count: 600 } },
        "cgc_entry{op:list,entry:none}": { values: { count: 2 } },
        "cgc_entry{op:create,entry:lean}": { values: { count: 590 } },
        "cgc_entry{op:create,entry:none}": { values: { count: 10 } },
        "cgc_entry{op:search,entry:lean-minimal}": { values: { count: 0 } },
      },
    };
    expect(parseEntryCounts(summary)).toEqual({
      list: { leanMinimal: 600, lean: 0, none: 2 },
      create: { leanMinimal: 0, lean: 590, none: 10 },
    });
    expect(parseEntryCounts(null)).toEqual({});
  });

  it("calls the lean entry in effect when at least half the answers carry a lean header, and names what differs from the guide", () => {
    const good = leanVerdict({ list: { leanMinimal: 600, lean: 0, none: 0 }, create: { leanMinimal: 0, lean: 600, none: 0 } });
    expect(good).toEqual({ leanShare: 1, inEffect: true, deviations: [] });
    const mixed = leanVerdict({ read: { leanMinimal: 0, lean: 500, none: 100 }, create: { leanMinimal: 0, lean: 600, none: 0 } });
    expect(mixed.inEffect).toBe(true);
    expect(mixed.deviations).toEqual(["read: 0 lean-minimal, 500 lean, 100 without the header (expected lean-minimal)"]);
    const none = leanVerdict({ list: { leanMinimal: 10, lean: 0, none: 590 }, create: { leanMinimal: 0, lean: 0, none: 600 } });
    expect(none).toMatchObject({ leanShare: 0.008, inEffect: false });
    expect(leanVerdict({})).toEqual({ leanShare: null, inEffect: false, deviations: [] });
    expect(describeEntryCounts({ list: { leanMinimal: 1, lean: 2, none: 3 } })).toBe("list 1 lean-minimal / 2 lean / 3 none");
  });
});

describe("the setup of a run", () => {
  const variant = { name: "documented lean entry" } as LeanEntryRecord;
  it("is default only without settings and without a variant", () => {
    expect(isDefaultSetup({})).toBe(true);
    expect(isDefaultSetup({ nextcloudConfig: [] })).toBe(true);
    expect(isDefaultSetup({ deploymentVariant: variant })).toBe(false);
    expect(describeSetup({ deploymentVariant: variant, nextcloudConfig: [{ scope: "system", key: "dbpersistent", value: "true", type: "boolean" }] })).toBe(
      "documented lean entry; dbpersistent=true (system)"
    );
    expect(describeSetup({})).toBe("default");
  });
});
