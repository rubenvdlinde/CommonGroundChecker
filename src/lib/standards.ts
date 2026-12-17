/**
 * Known Dutch government standards that a component can declare in publiccode.yml as a
 * `supports` entry, by the official URI of one version of the standard. See
 * docs/publiccode-profile.md for the convention.
 *
 * To add a version, add it to `versions` after checking that its URI resolves at the
 * publisher. To add a standard, add a family with the publisher's per-version URI.
 */

export interface StandardSource {
  title: string;
  url: string;
}

export interface StandardFamily {
  /** Stable kebab-case id */
  id: string;
  name: string;
  /** The set the standard belongs to, for example "ZGW APIs" */
  group?: string;
  /**
   * The URI of one version, with `{version}` where the version goes. Null while no
   * official per-version URI exists: the standard is then recognised only in OpenAPI files.
   */
  uriTemplate: string | null;
  /** Versions whose URI was checked at the publisher */
  versions: string[];
  /** `info.title` of the official OpenAPI specification, to recognise it in a repository */
  openApiTitles?: string[];
  /**
   * Top-level resources every official OpenAPI file of the standard has, checked against each
   * published version; recognises an implementation that gives its specification another title.
   */
  openApiResources?: string[];
  /** The kind of interface document that implements the standard, found in a repository by its own files */
  document?: "graphql" | "asyncapi";
  source: StandardSource;
}

const ZGW_SOURCE: StandardSource = {
  title: "VNG Realisatie, ZGW API standaarden",
  url: "https://vng-realisatie.github.io/gemma-zaken/standaard/",
};

function zgw(id: string, name: string, path: string, versions: string[], resources: string[]): StandardFamily {
  return {
    id,
    name,
    group: "ZGW APIs",
    uriTemplate: `https://vng-realisatie.github.io/gemma-zaken/standaard/${path}/redoc-{version}.html`,
    versions,
    openApiTitles: [name],
    openApiResources: resources,
    source: ZGW_SOURCE,
  };
}

const LOGIUS_DIGIKOPPELING: StandardSource = {
  title: "Logius, Digikoppeling",
  url: "https://www.forumstandaardisatie.nl/open-standaarden/digikoppeling",
};

function digikoppeling(id: string, name: string, part: string, versions: string[]): StandardFamily {
  return {
    id,
    name,
    group: "Digikoppeling",
    uriTemplate: `https://gitdocumentatie.logius.nl/publicatie/dk/${part}/{version}/`,
    versions,
    source: LOGIUS_DIGIKOPPELING,
  };
}

export const STANDARD_FAMILIES: StandardFamily[] = [
  zgw("zgw-zaken", "Zaken API", "zaken", [
    "1.0.0", "1.0.1", "1.0.2", "1.1.0", "1.2.0", "1.3.0", "1.3.1", "1.4.0", "1.4.1", "1.5.0", "1.5.1", "1.6.0",
    "1.7.0", "1.8.0",
  ], ["zaken", "statussen", "resultaten"]),
  zgw("zgw-documenten", "Documenten API", "documenten", [
    "1.0.0", "1.0.1", "1.1.0", "1.1.1", "1.2.0", "1.3.0", "1.3.1", "1.3.2", "1.4.0", "1.4.1", "1.5.0", "1.6.0",
    "1.7.0", "1.8.0",
  ], ["enkelvoudiginformatieobjecten", "gebruiksrechten"]),
  zgw("zgw-catalogi", "Catalogi API", "catalogi", [
    "1.0.0", "1.0.1", "1.1.0", "1.2.0", "1.3.0", "1.3.1", "1.3.2", "1.3.3", "1.4.0",
  ], ["catalogussen", "zaaktypen"]),
  zgw("zgw-besluiten", "Besluiten API", "besluiten", ["1.0.0", "1.0.1", "1.0.2", "1.1.0"], [
    "besluiten", "besluitinformatieobjecten",
  ]),
  zgw("zgw-notificaties", "Notificaties API", "notificaties", ["1.0.0", "1.0.1", "1.1.0"], ["kanaal", "notificaties"]),
  zgw("zgw-autorisaties", "Autorisaties API", "autorisaties", ["1.0.0", "1.0.1", "1.1.0"], ["applicaties"]),
  {
    id: "api-design-rules",
    name: "NL API Design Rules",
    uriTemplate: "https://gitdocumentatie.logius.nl/publicatie/api/adr/{version}/",
    versions: ["1.0", "2.0.0", "2.0.1", "2.0.2", "2.1.0", "2.2.0", "2.2.1", "2.2.2"],
    source: {
      title: "Forum Standaardisatie, REST-API Design Rules",
      url: "https://www.forumstandaardisatie.nl/open-standaarden/rest-api-design-rules",
    },
  },
  digikoppeling("digikoppeling-rest-api", "Digikoppeling REST-API", "restapi", [
    "1.0.0", "1.1.0", "2.0.0", "3.0.0", "4.0.0", "4.0.1",
  ]),
  digikoppeling("digikoppeling-wus", "Digikoppeling WUS", "wus", ["3.8.1"]),
  digikoppeling("digikoppeling-ebms2", "Digikoppeling ebMS2", "ebms", ["3.3.1", "3.3.2"]),
  digikoppeling("digikoppeling-grote-berichten", "Digikoppeling Grote Berichten", "gb", ["3.8.1"]),
  {
    id: "stuf",
    name: "StUF",
    // The XML namespace of the StUF 03.01 onderlaag (stuf0301.xsd); a namespace, not a web page.
    uriTemplate: "http://www.egem.nl/StUF/StUF{version}",
    versions: ["0301"],
    source: { title: "VNG Realisatie, StUF 03.01", url: "https://vng-realisatie.github.io/StUF-onderlaag/301-familie" },
  },
  {
    id: "brp-personen",
    name: "BRP API Personen",
    group: "Haal Centraal",
    uriTemplate: null,
    versions: [],
    openApiTitles: ["BRP API Personen"],
    source: { title: "RvIG, BRP API Personen", url: "https://developer.rvig.nl/brp-api/personen/specificatie/" },
  },
  {
    id: "objects-api",
    name: "Objects API",
    uriTemplate: null,
    versions: [],
    openApiTitles: ["Objects API"],
    source: { title: "Maykin Media, Open Object", url: "https://github.com/maykinmedia/open-object" },
  },
  {
    id: "objecttypes-api",
    name: "Objecttypes API",
    uriTemplate: null,
    versions: [],
    openApiTitles: ["Objecttypes API"],
    source: { title: "Maykin Media, Objecttypes API", url: "https://github.com/maykinmedia/objecttypes-api" },
  },
  {
    id: "klantinteracties-api",
    name: "Klantinteracties API",
    uriTemplate: null,
    versions: [],
    openApiTitles: ["Klantinteracties API", "klantinteracties"],
    source: { title: "VNG Realisatie, Klantinteracties API", url: "https://github.com/maykinmedia/open-klant" },
  },
  {
    id: "diwoo",
    name: "DiWoo metadata",
    uriTemplate: null,
    versions: [],
    source: { title: "KOOP, DiWoo metadata standard", url: "https://standaarden.overheid.nl/diwoo/metadata" },
  },
  {
    id: "graphql",
    name: "GraphQL",
    group: "Open interface standards",
    uriTemplate: "https://spec.graphql.org/{version}/",
    versions: ["June2018", "October2021", "September2025"],
    document: "graphql",
    source: { title: "GraphQL Foundation, GraphQL specification", url: "https://spec.graphql.org/" },
  },
  {
    id: "asyncapi",
    name: "AsyncAPI",
    group: "Open interface standards",
    uriTemplate: "https://www.asyncapi.com/docs/reference/specification/v{version}",
    versions: ["2.6.0", "3.0.0"],
    document: "asyncapi",
    source: { title: "AsyncAPI Initiative, AsyncAPI specification", url: "https://www.asyncapi.com/docs/reference/specification/latest" },
  },
  {
    id: "openapi-specification",
    name: "OpenAPI Specification",
    group: "Open interface standards",
    uriTemplate: "https://spec.openapis.org/oas/v{version}",
    versions: ["3.0.3", "3.1.0", "3.1.1"],
    source: { title: "OpenAPI Initiative, OpenAPI Specification", url: "https://spec.openapis.org/oas/" },
  },
  {
    id: "wcag",
    name: "WCAG",
    group: "Forum Standaardisatie (pas toe of leg uit)",
    uriTemplate: "https://www.w3.org/TR/WCAG{version}/",
    versions: ["20", "21", "22"],
    source: { title: "W3C, Web Content Accessibility Guidelines", url: "https://www.w3.org/TR/WCAG22/" },
  },
  {
    id: "odata",
    name: "OData",
    group: "Open interface standards",
    uriTemplate: "https://docs.oasis-open.org/odata/odata/v{version}/odata-v{version}-part1-protocol.html",
    versions: ["4.0", "4.01"],
    source: { title: "OASIS, OData", url: "https://www.odata.org/documentation/" },
  },
  {
    id: "nlgov-oauth",
    name: "NL GOV Assurance profile for OAuth 2.0",
    group: "Open interface standards",
    uriTemplate: "https://gitdocumentatie.logius.nl/publicatie/api/oauth/v{version}/",
    versions: ["1.0"],
    source: { title: "Logius, NL GOV Assurance profile for OAuth 2.0", url: "https://gitdocumentatie.logius.nl/publicatie/api/oauth/" },
  },
  {
    id: "nlgov-oidc",
    name: "NL GOV profile for OpenID Connect",
    group: "Open interface standards",
    uriTemplate: "https://gitdocumentatie.logius.nl/publicatie/api/oidc/{version}/",
    versions: ["1.0.1"],
    source: { title: "Logius, OpenID NLGov", url: "https://gitdocumentatie.logius.nl/publicatie/api/oidc/" },
  },
  {
    id: "fsc-core",
    name: "FSC Core (Federatieve Service Connectiviteit)",
    group: "Open interface standards",
    uriTemplate: "https://gitdocumentatie.logius.nl/publicatie/fsc/core/{version}/",
    versions: ["1.0.0", "1.0.1", "1.1.0", "1.1.1", "1.1.2"],
    source: { title: "Logius, FSC Core", url: "https://gitdocumentatie.logius.nl/publicatie/fsc/core/" },
  },
  {
    id: "cloudevents",
    name: "CloudEvents",
    group: "Open interface standards",
    uriTemplate: null,
    versions: [],
    source: { title: "CNCF, CloudEvents specification", url: "https://cloudevents.io/" },
  },
  {
    id: "spf",
    name: "SPF (Sender Policy Framework)",
    group: "Forum Standaardisatie (pas toe of leg uit)",
    uriTemplate: "https://www.rfc-editor.org/rfc/rfc7208",
    versions: ["RFC7208"],
    source: { title: "RFC Editor, SPF (Sender Policy Framework)", url: "https://www.rfc-editor.org/rfc/rfc7208" },
  },
  {
    id: "dkim",
    name: "DKIM (DomainKeys Identified Mail)",
    group: "Forum Standaardisatie (pas toe of leg uit)",
    uriTemplate: "https://www.rfc-editor.org/rfc/rfc6376",
    versions: ["RFC6376"],
    source: { title: "RFC Editor, DKIM (DomainKeys Identified Mail)", url: "https://www.rfc-editor.org/rfc/rfc6376" },
  },
  {
    id: "dmarc",
    name: "DMARC",
    group: "Forum Standaardisatie (pas toe of leg uit)",
    uriTemplate: "https://www.rfc-editor.org/rfc/rfc7489",
    versions: ["RFC7489"],
    source: { title: "RFC Editor, DMARC", url: "https://www.rfc-editor.org/rfc/rfc7489" },
  },
  {
    id: "hsts",
    name: "HSTS (HTTP Strict Transport Security)",
    group: "Forum Standaardisatie (pas toe of leg uit)",
    uriTemplate: "https://www.rfc-editor.org/rfc/rfc6797",
    versions: ["RFC6797"],
    source: { title: "RFC Editor, HSTS (HTTP Strict Transport Security)", url: "https://www.rfc-editor.org/rfc/rfc6797" },
  },
  {
    id: "tls",
    name: "TLS 1.3",
    group: "Forum Standaardisatie (pas toe of leg uit)",
    uriTemplate: "https://www.rfc-editor.org/rfc/rfc8446",
    versions: ["RFC8446"],
    source: { title: "RFC Editor, TLS 1.3", url: "https://www.rfc-editor.org/rfc/rfc8446" },
  },
  {
    id: "security-txt",
    name: "security.txt",
    group: "Forum Standaardisatie (pas toe of leg uit)",
    uriTemplate: "https://www.rfc-editor.org/rfc/rfc9116",
    versions: ["RFC9116"],
    source: { title: "RFC Editor, security.txt", url: "https://www.rfc-editor.org/rfc/rfc9116" },
  },
  {
    id: "saml",
    name: "SAML",
    group: "Forum Standaardisatie (pas toe of leg uit)",
    uriTemplate: "https://docs.oasis-open.org/security/saml/v{version}/",
    versions: ["2.0"],
    source: { title: "OASIS, SAML", url: "https://docs.oasis-open.org/security/saml/v2.0/" },
  },
];

/** The aliases of the publiccode.yml standard's alias list that the reference parser accepts. */
export const PUBLICCODE_ALIASES: Record<string, string> = {
  gdpr: "GDPR (AVG)",
  eidas: "eIDAS",
  nis2: "NIS2",
  cra: "Cyber Resilience Act",
  spid: "SPID",
  cie: "CIE",
  anpr: "ANPR",
  pagopa: "pagoPA",
  io: "IO app",
};

/** A component declares its Common Ground layer as a `supports` id `<this URI>#<layer>`; the 5-layer check reads it. */
export const COMMON_GROUND_LAYER_URI = "https://commonground.nl/cms/view/54476261/5-lagen-model";
const COMMON_GROUND_LAYER_PREFIX = `${COMMON_GROUND_LAYER_URI}#`;

export type DeclaredStandard =
  /** A version of a standard in the registry */
  | { kind: "known"; id: string; family: StandardFamily; version: string }
  /** A standard in the registry, in a version the registry does not list yet */
  | { kind: "unlisted-version"; id: string; family: StandardFamily; version: string }
  | { kind: "alias"; id: string; name: string }
  | { kind: "layer"; id: string; layer: string }
  | { kind: "unknown"; id: string };

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Scheme and host are case-insensitive in a URI; the path and fragment are not. */
function normaliseUri(value: string): string {
  const match = value.trim().match(/^([a-z][a-z0-9+.-]*:\/\/[^/?#]*)(.*)$/i);
  return match ? match[1].toLowerCase() + match[2] : value.trim();
}

function templatePattern(template: string): RegExp {
  // A version starts with a digit (3.0.0) or names an edition (GraphQL's October2021). A
  // template may name the version more than once (OData's file name repeats it); every
  // later place must hold the same version.
  const [first, ...rest] = normaliseUri(template).split("{version}");
  const tail = rest.map((part, index) => (index === 0 ? "" : "\\1") + escapeRegExp(part)).join("");
  // A template without {version} is one fixed address (an RFC): it matches only itself.
  const version = rest.length > 0 ? "([0-9A-Za-z][0-9A-Za-z.-]*)" : "()";
  return new RegExp(`^${escapeRegExp(first)}${version}${tail}$`);
}

const PATTERNS = STANDARD_FAMILIES.filter((family) => family.uriTemplate).map((family) => ({
  family,
  pattern: templatePattern(family.uriTemplate as string),
}));

/** The URI that declares `version` of a standard; null when the standard has no agreed per-version URI. */
export function standardUri(family: StandardFamily, version: string): string | null {
  return family.uriTemplate ? family.uriTemplate.split("{version}").join(version) : null;
}

/** What one `supports` id declares. */
export function resolveSupportsId(id: string): DeclaredStandard {
  const value = id.trim();
  if (value.startsWith("alias:")) {
    const alias = value.slice("alias:".length).toLowerCase();
    return PUBLICCODE_ALIASES[alias] ? { kind: "alias", id: value, name: PUBLICCODE_ALIASES[alias] } : { kind: "unknown", id: value };
  }
  if (value.startsWith(COMMON_GROUND_LAYER_PREFIX)) {
    return { kind: "layer", id: value, layer: value.slice(COMMON_GROUND_LAYER_PREFIX.length) };
  }
  const normalised = normaliseUri(value);
  for (const { family, pattern } of PATTERNS) {
    const match = normalised.match(pattern);
    const version = match ? match[1] || (family.uriTemplate?.includes("{version}") ? "" : family.versions[0]) : "";
    if (version) {
      return { kind: family.versions.includes(version) ? "known" : "unlisted-version", id: value, family, version };
    }
  }
  return { kind: "unknown", id: value };
}

/** The `id` of every `supports` entry of a parsed publiccode.yml, in order, without duplicates. */
export function readSupportsIds(parsed: unknown): string[] {
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return [];
  const supports = (parsed as Record<string, unknown>).supports;
  if (!Array.isArray(supports)) return [];
  const ids = supports
    .map((entry) => (entry && typeof entry === "object" ? (entry as Record<string, unknown>).id : null))
    .filter((id): id is string => typeof id === "string" && id.trim() !== "")
    .map((id) => id.trim());
  return [...new Set(ids)];
}

/** "Zaken API 1.5.1", "GDPR (AVG)", or the id itself for an unknown entry. */
export function describeDeclaredStandard(declared: DeclaredStandard): string {
  switch (declared.kind) {
    case "known":
      return `${declared.family.name} ${declared.version}`;
    case "unlisted-version":
      return `${declared.family.name} ${declared.version} (version not in the registry)`;
    case "alias":
      return declared.name;
    case "layer":
      return `Common Ground layer: ${declared.layer}`;
    default:
      return declared.id;
  }
}

/** An API specification found in the repository that implements a standard in the registry. */
export interface FoundStandard {
  family: StandardFamily;
  /** `info.version` of the file; for a specification matched by its paths, the implementation may number it its own way */
  version: string | null;
  file: string;
  /** Matched by the official `info.title`, by the standard's top-level resources, or by the document's own kind */
  method: "title" | "paths" | "document";
}

/**
 * The top-level resources of an OpenAPI document: the first path segment after a version
 * segment such as `v1`, else the first segment. `/api/v1/zaken/{uuid}` gives `zaken`.
 */
export function openApiResources(paths: unknown): Set<string> {
  const resources = new Set<string>();
  if (!paths || typeof paths !== "object" || Array.isArray(paths)) return resources;
  for (const path of Object.keys(paths)) {
    const segments = path.split("/").filter(Boolean);
    const versionAt = segments.map((segment) => /^v\d+$/i.test(segment)).lastIndexOf(true);
    const resource = segments[versionAt + 1];
    if (resource && !resource.startsWith("{")) resources.add(resource.toLowerCase());
  }
  return resources;
}

/**
 * The standards an OpenAPI document implements: the one whose official `info.title` it has,
 * else every standard whose top-level resources it has. The version is `info.version`.
 */
export function matchOpenApiDocument(parsed: unknown, file: string): FoundStandard[] {
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return [];
  const document = parsed as Record<string, unknown>;
  const info = document.info && typeof document.info === "object" && !Array.isArray(document.info)
    ? (document.info as Record<string, unknown>)
    : {};
  const versionText =
    typeof info.version === "string" || typeof info.version === "number" ? String(info.version).trim() : "";
  const version = versionText || null;

  const wanted = typeof info.title === "string" ? info.title.trim().toLowerCase() : "";
  const byTitle = STANDARD_FAMILIES.find((candidate) =>
    (candidate.openApiTitles ?? []).some((known) => known.toLowerCase() === wanted)
  );
  if (byTitle) return [{ family: byTitle, version, file, method: "title" }];

  const resources = openApiResources(document.paths);
  return STANDARD_FAMILIES.filter(
    (candidate) =>
      (candidate.openApiResources ?? []).length > 0 &&
      (candidate.openApiResources ?? []).every((resource) => resources.has(resource))
  ).map((family) => ({ family, version, file, method: "paths" as const }));
}

/** GraphQL schema files in a repository tree: *.graphql, *.graphqls, or an introspection result named schema.json next to them. */
export function findGraphQlFiles(tree: string[]): string[] {
  return tree.filter((path) => /\.(graphql|graphqls)$/i.test(path));
}

/** AsyncAPI documents in a repository tree, by their conventional file name. */
export function findAsyncApiFiles(tree: string[]): string[] {
  return tree.filter((path) => /(^|\/)asyncapi\.(ya?ml|json)$/i.test(path));
}

function familyOfDocument(kind: "graphql" | "asyncapi"): StandardFamily | undefined {
  return STANDARD_FAMILIES.find((family) => family.document === kind);
}

/** An AsyncAPI document found in the repository, with the version its `asyncapi` field states. */
export function matchAsyncApiDocument(parsed: unknown, file: string): FoundStandard[] {
  const family = familyOfDocument("asyncapi");
  if (!family || !parsed || typeof parsed !== "object" || Array.isArray(parsed)) return [];
  const field = (parsed as Record<string, unknown>).asyncapi;
  if (typeof field !== "string" && typeof field !== "number") return [];
  const version = String(field).trim() || null;
  return [{ family, version, file, method: "document" }];
}

/** A GraphQL schema file found in the repository; GraphQL states no version in the schema. */
export function matchGraphQlFile(file: string): FoundStandard[] {
  const family = familyOfDocument("graphql");
  return family ? [{ family, version: null, file, method: "document" }] : [];
}

export interface StandardsCrossCheck {
  /** Declared, and an OpenAPI file of the same standard and version is in the repository */
  declaredAndFound: Array<{ declared: DeclaredStandard; found: FoundStandard }>;
  /** Declared API standards without an OpenAPI file of that version in the repository */
  declaredNotFound: DeclaredStandard[];
  /** OpenAPI files of a known standard that publiccode.yml does not declare in that version */
  foundNotDeclared: FoundStandard[];
}

/**
 * Compares the declared standards with the OpenAPI files found. Only standards the
 * registry can recognise in an OpenAPI file take part; the others cannot be checked this way.
 */
export function crossCheckStandards(declared: DeclaredStandard[], found: FoundStandard[]): StandardsCrossCheck {
  const versioned = declared.filter(
    (item): item is Extract<DeclaredStandard, { family: StandardFamily }> =>
      (item.kind === "known" || item.kind === "unlisted-version") &&
      ((item.family.openApiTitles ?? []).length > 0 || item.family.document !== undefined)
  );
  // A GraphQL schema states no version, so any found schema matches a declared GraphQL edition.
  const sameVersion = (item: (typeof versioned)[number], spec: FoundStandard) =>
    spec.family.id === item.family.id && (spec.version === item.version || (spec.version === null && item.family.document === "graphql"));

  const declaredAndFound = versioned.flatMap((item) => {
    const spec = found.find((candidate) => sameVersion(item, candidate));
    return spec ? [{ declared: item as DeclaredStandard, found: spec }] : [];
  });
  return {
    declaredAndFound,
    declaredNotFound: versioned.filter((item) => !found.some((spec) => sameVersion(item, spec))),
    foundNotDeclared: found.filter((spec) => !versioned.some((item) => sameVersion(item, spec))),
  };
}
