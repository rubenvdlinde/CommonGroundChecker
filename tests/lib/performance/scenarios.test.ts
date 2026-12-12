import { describe, expect, it } from "vitest";
import { chooseScenario, genericReadFailed, isEmptyListBody, listPaths, serverPathPrefix, splitProbedEndpoints } from "@/lib/performance/scenarios";
import {
  chooseDeployment,
  composeOverride,
  findComposeFile,
  freeSubnets,
  nextcloudAppId,
  nextcloudCompose,
  pickApiService,
  cachingMismatches,
  dockerArch,
  lscpuModelName,
  manifestArchitectures,
  sourceBuildFor,
  upstreamRepoFor,
} from "@/lib/performance/deployment";

const zaken = { path: "src/zaken/openapi.yaml", document: { info: { title: "Zaken API", version: "1.5.1" }, paths: {} } };
const klant = { path: "src/klant/openapi.yaml", document: { info: { title: "Klantinteracties API", version: "0.1" }, paths: {} } };
const other = {
  path: "openapi.json",
  document: { info: { title: "Shop" }, paths: { "/items": { get: {} }, "/items/{id}": { get: {} }, "/orders": { post: {} } } },
};

describe("chooseScenario", () => {
  it("picks OpenRegister for the openregister app, before any OpenAPI file", () => {
    expect(chooseScenario([zaken], "openregister")?.scenario.id).toBe("openregister-objects");
  });

  it("picks the ZGW Zaken scenario from an OpenAPI file of the Zaken API", () => {
    expect(chooseScenario([other, klant, zaken], null)?.scenario.id).toBe("zgw-zaken");
  });

  it("picks Klantinteracties by title", () => {
    expect(chooseScenario([other, klant], null)?.scenario.id).toBe("klantinteracties-partijen");
  });

  it("falls back to a generic read of GET list endpoints, marked generic", () => {
    const choice = chooseScenario([other], "someapp")!;
    expect(choice.scenario.generic).toBe(true);
    expect(choice.paths).toEqual(["/items"]);
    expect(listPaths({ paths: { "/a": { post: {} } } })).toEqual([]);
  });

  it("puts the path of the first server URL before each list path", () => {
    const document = {
      servers: [{ url: "https://{host}/index.php/apps/dossiq/api/v1/", variables: { host: { default: "localhost" } } }],
      paths: { "/cases": { get: {} } },
    };
    expect(serverPathPrefix(document)).toBe("/index.php/apps/dossiq/api/v1");
    expect(listPaths(document)).toEqual(["/index.php/apps/dossiq/api/v1/cases"]);
    expect(listPaths({ servers: [{ url: "/api/v2" }], paths: { "/objects": { get: {} } } })).toEqual(["/api/v2/objects"]);
    expect(serverPathPrefix({ servers: [{ url: "http://{unknown}:8000" }] })).toBe("");
    expect(serverPathPrefix({})).toBe("");
  });

  it("leaves out GET endpoints with a required parameter", () => {
    const document = {
      paths: {
        "/ai/audit": { get: { parameters: [{ name: "caseId", in: "query", required: true }] } },
        "/cases": { get: { parameters: [{ name: "page", in: "query" }] } },
        "/reports": { parameters: [{ name: "X-Tenant", in: "header", required: true }], get: {} },
      },
    };
    expect(listPaths(document)).toEqual(["/cases"]);
  });

  it("does not measure a generic read where half or more of the requests failed", () => {
    expect(genericReadFailed(2 / 3)).toBe(true);
    expect(genericReadFailed(0.5)).toBe(true);
    expect(genericReadFailed(0.01)).toBe(false);
  });

  it("does not put the server path twice before a path that already starts with it", () => {
    expect(listPaths({ servers: [{ url: "/api/v1" }], paths: { "/api/v1/tabellen": { get: {} } } })).toEqual(["/api/v1/tabellen"]);
  });

  it("tells an empty list answer from one with data", () => {
    expect(isEmptyListBody("")).toBe(true);
    expect(isEmptyListBody("[]")).toBe(true);
    expect(isEmptyListBody('{"results":[],"count":0,"page":1}')).toBe(true);
    expect(isEmptyListBody('{"ocs":{"meta":{"status":"ok"},"data":[]}}')).toBe(true);
    expect(isEmptyListBody('[{"id":1}]')).toBe(false);
    expect(isEmptyListBody('{"results":[{"id":1}],"count":1}')).toBe(false);
    expect(isEmptyListBody('{"enabled":true}')).toBe(false);
    expect(isEmptyListBody("<html>login</html>")).toBe(false);
  });

  it("has no scenario without an OpenAPI file", () => {
    expect(chooseScenario([], null)).toBeNull();
  });
});

describe("chooseDeployment", () => {
  it("runs a Nextcloud app in Nextcloud", () => {
    const xml = "<?xml version='1.0'?>\n<info xmlns:xsi='x'>\n  <id>openregister</id>\n  <name>OpenRegister</name>\n</info>";
    expect(nextcloudAppId(xml)).toBe("openregister");
    expect(chooseDeployment(["appinfo/info.xml", "docker-compose.yml"], xml)).toEqual({ path: "nextcloud-app", appId: "openregister" });
  });

  it("starts the repository's compose file, at the root or in docker/", () => {
    expect(findComposeFile(["docker/docker-compose.yml", "compose.yaml"])).toBe("compose.yaml");
    expect(chooseDeployment(["docker/docker-compose.yml"], null)).toEqual({ path: "repository-compose", file: "docker/docker-compose.yml" });
  });

  it("does not guess a deployment from a Dockerfile alone", () => {
    const choice = chooseDeployment(["Dockerfile"], null);
    expect(choice.path).toBeNull();
    expect(choice.path === null && choice.reason).toMatch(/Dockerfile but no compose file/);
    expect(chooseDeployment(["README.md"], null).path).toBeNull();
  });
});

describe("compose", () => {
  const config = {
    services: {
      db: { image: "postgres:18", ports: [{ target: 5432, published: "11234" }] },
      "web.local": { image: "app:latest", build: { context: "." }, ports: [{ target: 8000, published: "8000" }] },
      worker: { image: "app:latest" },
    },
    networks: { "app-dev": {} },
  };

  it("picks the API service by its usual name and its container port", () => {
    expect(pickApiService(config)).toEqual({ service: "web.local", port: 8000 });
    expect(pickApiService({ services: { only: { image: "x" } } })).toBeNull();
  });

  it("limits every service, drops host ports and names everything under the project", () => {
    const yaml = composeOverride(config, "bench-x", { cpus: 2, memoryMb: 2048 }, {
      environment: { worker: { NOTIFICATIONS_DISABLED: "true" } },
      images: { "web.local": "bench-x-web:abc", worker: "bench-x-web:abc" },
      subnets: { "app-dev": "10.247.3.0/24" },
    });
    expect(yaml.match(/cpus: 2/g)).toHaveLength(3);
    expect(yaml.match(/mem_limit: 2048m/g)).toHaveLength(3);
    expect(yaml.match(/ports: !reset \[\]/g)).toHaveLength(3);
    expect(yaml).toContain('container_name: "bench-x-web.local"');
    expect(yaml).toContain('image: "bench-x-web:abc"');
    expect(yaml).toContain('NOTIFICATIONS_DISABLED: "true"');
    expect(yaml).toContain('name: "bench-x-app-dev"');
    expect(yaml).toContain('- subnet: "10.247.3.0/24"');
  });

  it("generates a Nextcloud with the app mounted from the checkout", () => {
    const yaml = nextcloudCompose("openregister", "/work/checkout", "bench-or", { cpus: 2, memoryMb: 2048 }, "10.247.9.0/24");
    expect(yaml).toContain("image: nextcloud:34.0.6-apache");
    expect(yaml).toContain('"/work/checkout:/var/www/html/custom_apps/openregister"');
    expect(yaml).toContain('- subnet: "10.247.9.0/24"');
  });

  it("runs Nextcloud with Redis under the same limits, switched on through REDIS_HOST", () => {
    const yaml = nextcloudCompose("openregister", "/work/checkout", "bench-or", { cpus: 2, memoryMb: 2048 });
    const redis = yaml.slice(yaml.indexOf("  redis:"), yaml.indexOf("  nextcloud:"));
    expect(redis).toContain("image: redis:7.4.9-alpine");
    expect(redis).toContain('container_name: "bench-or-redis"');
    expect(redis).toContain("cpus: 2");
    expect(redis).toContain("mem_limit: 2048m");
    expect(yaml).toContain("depends_on: [pgbouncer, redis]");
    expect(yaml).toContain("REDIS_HOST: redis");
  });

  it("names the caching settings that differ from the production setup", () => {
    const good = { "memcache.local": "\\OC\\Memcache\\APCu", "memcache.distributed": "\\OC\\Memcache\\Redis", "memcache.locking": "\\OC\\Memcache\\Redis\n" };
    expect(cachingMismatches(good)).toEqual([]);
    expect(cachingMismatches({ ...good, "memcache.local": "OC\\Memcache\\APCu" })).toEqual([]);
    expect(cachingMismatches({ "memcache.local": good["memcache.local"], "memcache.distributed": null, "memcache.locking": "" })).toEqual([
      "memcache.distributed: not set (expected \\OC\\Memcache\\Redis)",
      "memcache.locking: not set (expected \\OC\\Memcache\\Redis)",
    ]);
  });

  it("picks free subnets", () => {
    const first = freeSubnets([], "bench", 2);
    expect(first).toHaveLength(2);
    expect(freeSubnets(first, "bench", 1)[0]).not.toBe(first[0]);
    expect(first.every((subnet) => /^10\.247\.\d+\.0\/24$/.test(subnet))).toBe(true);
  });
});

describe("splitProbedEndpoints", () => {
  it("loads only the endpoints that answered 2xx with JSON holding data", () => {
    const split = splitProbedEndpoints([
      { path: "/style", status: 200, body: '{"tokenSet":{"id":"nextcloud"}}' },
      { path: "/dark-logo", status: 404, body: "" },
      { path: "/feed", status: 401, body: '{"title":"Unauthorized"}' },
      { path: "/report", status: 400, body: '{"detail":"The period needs a first and a last day"}' },
      { path: "/requests", status: 200, body: '{"requests":[]}' },
      { path: "/page", status: 200, body: "<html></html>" },
    ]);
    expect(split.load).toEqual(["/style"]);
    expect(split.skipped).toEqual([
      { path: "/dark-logo", status: 404, reason: "HTTP 404" },
      { path: "/feed", status: 401, reason: "HTTP 401" },
      { path: "/report", status: 400, reason: "HTTP 400" },
      { path: "/requests", status: 200, reason: "no data" },
      { path: "/page", status: 200, reason: "not JSON" },
    ]);
  });

  it("loads nothing when no endpoint answered usably", () => {
    expect(splitProbedEndpoints([{ path: "/a", status: 500, body: "" }]).load).toEqual([]);
  });
});

describe("architectures", () => {
  it("names Node's architecture as Docker does", () => {
    expect(dockerArch("arm64")).toBe("arm64");
    expect(dockerArch("x64")).toBe("amd64");
    expect(dockerArch("riscv64")).toBe("riscv64");
  });

  it("reads the linux architectures of a manifest list or a single manifest", () => {
    const list = [
      { Descriptor: { platform: { architecture: "amd64", os: "linux" } } },
      { Descriptor: { platform: { architecture: "unknown", os: "unknown" } } },
      { Descriptor: { platform: { architecture: "arm64", os: "linux", variant: "v8" } } },
      { Descriptor: { platform: { architecture: "amd64", os: "windows" } } },
    ];
    expect(manifestArchitectures(list)).toEqual(["amd64", "arm64"]);
    expect(manifestArchitectures({ Descriptor: { platform: { architecture: "amd64", os: "linux" } } })).toEqual(["amd64"]);
    expect(manifestArchitectures(null)).toEqual([]);
  });

  it("builds an image from its own upstream Dockerfile, else the newest PostGIS for the same PostgreSQL", () => {
    const dirs = ["14-3.7", "17-3.7", "17-3.6", "17-master", "18-3.7", "README.md"];
    expect(upstreamRepoFor("postgis/postgis:17-3.5")).toBe("https://github.com/postgis/docker-postgis");
    expect(upstreamRepoFor("vendor/app:1.0")).toBeNull();
    expect(sourceBuildFor("postgis/postgis:18-3.7", dirs)).toEqual({
      repo: "https://github.com/postgis/docker-postgis",
      dir: "18-3.7",
      image: "postgis/postgis:18-3.7",
      substitution: null,
    });
    expect(sourceBuildFor("docker.io/postgis/postgis:17-3.5", dirs)).toEqual({
      repo: "https://github.com/postgis/docker-postgis",
      dir: "17-3.7",
      image: "docker.io/postgis/postgis:17-3.5",
      substitution: "PostgreSQL 17 with PostGIS 3.7 instead of 3.5, which upstream no longer builds",
    });
    expect(sourceBuildFor("postgis/postgis:16-3.4", dirs)).toBeNull();
    expect(sourceBuildFor("postgis/postgis:latest", dirs)).toBeNull();
    expect(sourceBuildFor("vendor/app:1.0", dirs)).toBeNull();
  });
});

describe("lscpuModelName", () => {
  it("reads the model name, if any", () => {
    expect(lscpuModelName("Architecture: aarch64\nVendor ID: ARM\nModel name: Neoverse-N2\nModel: 0\n")).toBe("Neoverse-N2");
    expect(lscpuModelName("Model name: -\n")).toBeNull();
    expect(lscpuModelName("Architecture: x86_64\n")).toBeNull();
  });
});
