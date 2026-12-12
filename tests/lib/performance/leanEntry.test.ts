import { describe, expect, it } from "vitest";
import {
  LEAN_ENTRY_SWITCHES,
  NO_REASON,
  compareV1V2,
  describeLeanOperation,
  describeReasons,
  mainReason,
  notApplicableLabel,
  parseReasonLog,
  reasonCounts,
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
import { parseEntryCounts, parseReasonSlotCounts } from "@/lib/performance/k6Summary";
import type { LeanEntryRecord } from "@/lib/performance/leanEntry";

const NEXTCLOUD_HTACCESS = "<IfModule mod_rewrite.c>\n  RewriteRule . index.php [PT,E=PATH_INFO:$1]\n  RewriteBase /\n</IfModule>\n";

describe("the Apache rule", () => {
  it("is the guide's rule for custom_apps, ending the rewriting so Nextcloud's front controller does not take lean.php", () => {
    expect(leanRewriteRule("custom_apps")).toEqual([
      "RewriteEngine On",
      "RewriteRule ^/?(?:index\\.php/)?apps/openregister/api/v2/objects/ /custom_apps/openregister/lean.php [QSA,END,E=HTTP_AUTHORIZATION:%{HTTP:Authorization}]",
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
    expect(entryTag("something else")).toBe("none");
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
      list: { leanMinimal: 600, lean: 0, full: 0, none: 2 },
      create: { leanMinimal: 0, lean: 590, full: 0, none: 10 },
    });
    expect(parseEntryCounts(null)).toEqual({});
  });

  it("calls the lean entry in effect when at least half the answers carry a lean header, and names what differs from the guide", () => {
    const good = leanVerdict({ list: { leanMinimal: 600, lean: 0, none: 0 }, create: { leanMinimal: 0, lean: 600, none: 0 } });
    expect(good).toEqual({ leanShare: 1, fullShare: 0, inEffect: true, notApplicable: false, deviations: [] });
    const mixed = leanVerdict({ read: { leanMinimal: 0, lean: 500, none: 100 }, create: { leanMinimal: 0, lean: 600, none: 0 } });
    expect(mixed.inEffect).toBe(true);
    expect(mixed.deviations).toEqual(["read: 0 lean-minimal, 500 lean, 100 without the header (expected lean-minimal)"]);
    const none = leanVerdict({ list: { leanMinimal: 10, lean: 0, none: 590 }, create: { leanMinimal: 0, lean: 0, none: 600 } });
    expect(none).toMatchObject({ leanShare: 0.008, inEffect: false });
    expect(leanVerdict({})).toEqual({ leanShare: null, fullShare: null, inEffect: false, notApplicable: false, deviations: [] });
    expect(describeEntryCounts({ list: { leanMinimal: 1, lean: 2, none: 3 } })).toBe("list 1 lean-minimal / 2 lean / 0 full / 3 none");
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

describe("the lean reason header", () => {
  const b64 = (text: string) => Buffer.from(text).toString("base64url");
  const log = [
    `time="x" level=info msg="cgc-lean-reason 3 ${b64("config unreadable")}" source=console`,
    `time="x" level=info msg="cgc-lean-reason 3 ${b64("config unreadable")}" source=console`,
    `time="x" level=info msg="cgc-lean-reason 7 ${b64("manifest missing")}" source=console`,
    `time="x" level=info msg="cgc-lean-reason 7 ${b64("host not trusted")}" source=console`,
    `time="x" level=info msg="cgc-lean-reason 9 ${b64("x".repeat(120))}" source=console`,
  ].join("\n");

  it("maps each slot to the reasons the k6 log names, once each and at most 80 characters", () => {
    const slots = parseReasonLog(log);
    expect(slots.get("3")).toEqual(["config unreadable"]);
    expect(slots.get("7")).toEqual(["manifest missing", "host not trusted"]);
    expect(slots.get("9")?.[0]).toHaveLength(80);
    expect(parseReasonLog("nothing")).toEqual(new Map());
  });

  it("reads the counts per operation and slot from the k6 summary", () => {
    const summary = {
      metrics: {
        "cgc_lean_reason{op:read,slot:3}": { values: { count: 2845 } },
        "cgc_lean_reason{op:read,slot:none}": { values: { count: 5 } },
        "cgc_lean_reason{op:create,slot:7}": { values: { count: 0 } },
      },
    };
    expect(parseReasonSlotCounts(summary)).toEqual({ read: { "3": 2845, none: 5 } });
  });

  it("keeps the five most frequent reasons per operation, names a shared slot, and sums the rest as other", () => {
    const slots = parseReasonLog(log);
    const counts = reasonCounts(
      { read: { "3": 2845, none: 5 }, list: { "0": 1, "1": 2, "2": 3, "3": 4, "4": 5, "5": 6, "7": 7 } },
      slots
    );
    expect(counts.read).toEqual([
      { reason: "config unreadable", count: 2845 },
      { reason: NO_REASON, count: 5 },
    ]);
    expect(counts.list).toEqual([
      { reason: "manifest missing / host not trusted", count: 7 },
      { reason: "reason in slot 5", count: 6 },
      { reason: "reason in slot 4", count: 5 },
      { reason: "config unreadable", count: 4 },
      { reason: "reason in slot 2", count: 3 },
      { reason: "other", count: 3 },
    ]);
    expect(reasonCounts({ create: { none: 600 } }, new Map()).create).toEqual([{ reason: "no reason header", count: 600 }]);
  });

  it("writes an operation's answers with their reasons, and no reason header when the header was absent", () => {
    const reasons = { read: [{ reason: "config unreadable", count: 2845 }] };
    expect(describeLeanOperation("read", { leanMinimal: 0, lean: 2845, none: 0 }, reasons)).toBe("read: 0 lean-minimal, 2845 lean (reason: config unreadable 2845)");
    expect(describeLeanOperation("create", { leanMinimal: 0, lean: 600, none: 2 }, {})).toBe("create: 0 lean-minimal, 600 lean, 2 without the entry header (reason: no reason header)");
    expect(describeLeanOperation("list", { leanMinimal: 600, lean: 0, none: 0 }, undefined)).toBe("list: 600 lean-minimal, 0 lean");
    expect(describeReasons(undefined)).toBe("no reason header");
  });

  it("adds the reason to each deviation from the guide", () => {
    const verdict = leanVerdict({ read: { leanMinimal: 0, lean: 2845, none: 0 } }, { read: [{ reason: "config unreadable", count: 2845 }] });
    expect(verdict.deviations).toEqual(["read: 0 lean-minimal, 2845 lean, 0 without the header (expected lean-minimal; reason: config unreadable 2845)"]);
    expect(leanVerdict({ read: { leanMinimal: 0, lean: 10, none: 0 } }, {}).deviations[0]).toContain("reason: no reason header");
  });
});

describe("answers lean.php hands to the full stack (full)", () => {
  it("are a category of their own in the tag and the counts", () => {
    expect(entryTag("full")).toBe("full");
    expect(entryTag("FULL ")).toBe("full");
    const summary = {
      metrics: {
        "cgc_entry{op:read,entry:full}": { values: { count: 2800 } },
        "cgc_entry{op:read,entry:lean}": { values: { count: 45 } },
      },
    };
    expect(parseEntryCounts(summary)).toEqual({ read: { leanMinimal: 0, lean: 45, full: 2800, none: 0 } });
    expect(describeLeanOperation("read", { leanMinimal: 0, lean: 45, full: 2800, none: 0 }, { read: [{ reason: "event listeners", count: 2800 }] })).toBe(
      "read: 0 lean-minimal, 45 lean, 2800 full (reason: event listeners 2800)"
    );
    expect(describeEntryCounts({ read: { leanMinimal: 1, lean: 2, full: 3, none: 4 } })).toBe("read 1 lean-minimal / 2 lean / 3 full / 4 none");
  });

  it("do not count toward the lean share: mostly full is not applicable, not 'did not take effect'", () => {
    const mostlyFull = leanVerdict({ list: { leanMinimal: 0, lean: 0, full: 600, none: 0 }, create: { leanMinimal: 0, lean: 0, full: 590, none: 10 } });
    expect(mostlyFull).toMatchObject({ leanShare: 0, fullShare: 0.992, inEffect: false, notApplicable: true });
    expect(mostlyFull.deviations[0]).toBe("list: 0 lean-minimal, 0 lean, 600 full, 0 without the header (expected lean-minimal)");
    const mostlyNone = leanVerdict({ list: { leanMinimal: 0, lean: 0, full: 100, none: 500 } });
    expect(mostlyNone).toMatchObject({ inEffect: false, notApplicable: false });
    const lean = leanVerdict({ list: { leanMinimal: 400, lean: 0, full: 200, none: 0 } });
    expect(lean).toMatchObject({ leanShare: 0.667, fullShare: 0.333, inEffect: true, notApplicable: false });
    expect(leanVerdict({ list: { leanMinimal: 1, lean: 0, none: 0 } })).toMatchObject({ fullShare: 0, inEffect: true });
  });

  it("are labelled with the most frequent reason", () => {
    expect(mainReason({ list: [{ reason: "event listeners", count: 600 }, { reason: NO_REASON, count: 900 }], create: [{ reason: "event listeners", count: 600 }, { reason: "other", count: 5000 }] })).toBe("event listeners");
    expect(mainReason({ list: [{ reason: NO_REASON, count: 10 }] })).toBe(NO_REASON);
    expect(mainReason(undefined)).toBe(NO_REASON);
    expect(notApplicableLabel("event listeners")).toBe("lean entry set up, not applicable: event listeners");
    expect(describeSetup({ deploymentVariant: { ...({} as LeanEntryRecord), name: "documented lean entry", applicable: false, notApplicableReason: "event listeners" } })).toBe(
      "lean entry set up, not applicable: event listeners"
    );
    expect(describeSetup({ deploymentVariant: { ...({} as LeanEntryRecord), name: "documented lean entry", applicable: true } })).toBe("documented lean entry");
  });
});
