import { describe, expect, it } from "vitest";
import { hostInfo, hostOf, regionOfDomain, regionOfLocation } from "@/lib/sovereignty/regions";

describe("regions", () => {
  it("reads the region of a country-code domain and leaves generic domains unknown", () => {
    expect(regionOfDomain("conduction.nl")).toBe("eu");
    expect(regionOfDomain("example.eu")).toBe("eu");
    expect(regionOfDomain("gov.uk")).toBe("non-eu");
    expect(regionOfDomain("example.ch")).toBe("non-eu");
    expect(regionOfDomain("example.com")).toBeNull();
    expect(regionOfDomain("localhost")).toBeNull();
  });

  it("reads the region of a profile location, and gives null when it names both sides or nothing", () => {
    expect(regionOfLocation("Amsterdam, the Netherlands")).toBe("eu");
    expect(regionOfLocation("Berlin")).toBe("eu");
    expect(regionOfLocation("San Francisco, CA")).toBe("non-eu");
    expect(regionOfLocation("Austin, TX")).toBe("non-eu");
    expect(regionOfLocation("London and Paris")).toBeNull();
    expect(regionOfLocation("Remote")).toBeNull();
    expect(regionOfLocation(null)).toBeNull();
  });

  it("knows the operators of forges and registries, and falls back to the domain", () => {
    expect(hostInfo("github.com")).toMatchObject({ region: "non-eu", known: true });
    expect(hostInfo("code.overheid.nl")).toMatchObject({ region: "eu", known: true });
    expect(hostInfo("codeberg.org")).toMatchObject({ region: "eu", known: true });
    expect(hostInfo("gitlab.example.de")).toMatchObject({ region: "eu", known: false, operator: null });
    expect(hostInfo("git.example.com")).toMatchObject({ region: null, known: false });
  });

  it("finds the host of a URL and of an image reference, with Docker Hub for a bare name", () => {
    expect(hostOf("https://www.example.nl/docs")).toBe("www.example.nl");
    expect(hostOf("ghcr.io/conductionnl/openregister:1.0")).toBe("ghcr.io");
    expect(hostOf("registry.example.eu:5000/app")).toBe("registry.example.eu");
    expect(hostOf("nginx:1.27")).toBe("docker.io");
    expect(hostOf("library/nginx")).toBe("docker.io");
  });
});
