import { describe, expect, it } from "vitest";
import { DEPENDENCY_APPS, nextcloudCompose, occFailureReason, requiredNextcloudApps } from "@/lib/performance/deployment";

const info = (dependencies: string, description = "") => `<?xml version="1.0"?>
<info>
    <id>dossiq</id>
    <description><![CDATA[Case management.

${description}]]></description>
    <dependencies>
        <php min-version="8.3"/>
${dependencies}
        <nextcloud min-version="32" max-version="35"/>
    </dependencies>
</info>`;

describe("requiredNextcloudApps", () => {
  it("reads the dependencies list of src/manifest.json", () => {
    expect(requiredNextcloudApps(info(""), JSON.stringify({ dependencies: ["openregister"] }))).toEqual(["openregister"]);
  });

  it("reads 'App dependency: X' prose in info.xml, with or without a note in brackets", () => {
    expect(requiredNextcloudApps(info("<!-- App dependency: openregister. Recorded as prose, not as an element. -->"), null)).toEqual([
      "openregister",
    ]);
    expect(
      requiredNextcloudApps(info("<!-- App dependency (not expressible in app-info.xsd): OpenRegister >= 0.2.16 -->"), null)
    ).toEqual(["openregister"]);
    expect(
      requiredNextcloudApps(
        info(`<!-- App dependency (not expressible in app-info.xsd, the \`dependencies\`
        complexType declares php and database):
        OpenRegister, every entity is an OpenRegister object. -->`),
        null
      )
    ).toEqual(["openregister"]);
  });

  it("reads <app> elements and App Store links on a **Requires:** line", () => {
    expect(requiredNextcloudApps(info("<app>tables</app>"), null)).toEqual(["tables"]);
    expect(
      requiredNextcloudApps(info("", "**Requires:** [OpenRegister](https://apps.nextcloud.com/apps/openregister) (install it first)"), null)
    ).toEqual(["openregister"]);
  });

  it("merges the sources without duplicates and leaves out the app itself", () => {
    expect(
      requiredNextcloudApps(
        info("<!-- App dependency: openregister. --><app>dossiq</app>"),
        JSON.stringify({ dependencies: ["openregister", "tables"] }),
        "dossiq"
      )
    ).toEqual(["openregister", "tables"]);
  });

  it("finds nothing in an app without dependencies or with an unreadable manifest", () => {
    expect(requiredNextcloudApps(info(""), JSON.stringify({ dependencies: [] }))).toEqual([]);
    expect(requiredNextcloudApps(null, "{not json")).toEqual([]);
    expect(requiredNextcloudApps(info("<!-- min-version is 32 because openregister declares 32 -->"), null)).toEqual([]);
  });

  it("knows where to get OpenRegister", () => {
    expect(DEPENDENCY_APPS.openregister.repoUrl).toBe("https://github.com/ConductionNL/openregister");
  });
});

describe("occFailureReason", () => {
  it("keeps the message and drops the stack trace", () => {
    const output = [
      "",
      "In AppManager.php line 552:",
      '  Class "OCA\\OpenRegister\\AppHost\\Controller\\GenericHealthController" not found',
      "Exception trace:",
      "#0 /var/www/html/3rdparty/symfony/console/Application.php(176): Symfony\\Component\\Console\\Application->doRun()",
      "#1 {main}",
    ].join("\n");
    expect(occFailureReason(output)).toBe(
      'In AppManager.php line 552: Class "OCA\\OpenRegister\\AppHost\\Controller\\GenericHealthController" not found'
    );
  });

  it("says so when occ printed nothing", () => {
    expect(occFailureReason("\n\n")).toBe("no output");
  });
});

describe("nextcloudCompose with dependencies", () => {
  it("mounts each dependency app next to the app", () => {
    const yaml = nextcloudCompose("dossiq", "/work/checkout", "bench-dq", { cpus: 2, memoryMb: 2048 }, undefined, [
      { appId: "openregister", dir: "/work/dependencies/openregister" },
    ]);
    expect(yaml).toContain('"/work/checkout:/var/www/html/custom_apps/dossiq"');
    expect(yaml).toContain('"/work/dependencies/openregister:/var/www/html/custom_apps/openregister"');
  });
});
