/**
 * Whether a host, domain or free-text location lies in the EU/EEA. The CSF
 * asks about EU/EEA control; the checker can only tell it from public text,
 * so an unknown stays unknown rather than counting as either side.
 */

export type Region = "eu" | "non-eu";

/** Country-code top-level domains of the EU and EEA states, and .eu. */
const EU_TLDS = new Set([
  "eu", "at", "be", "bg", "hr", "cy", "cz", "dk", "ee", "fi", "fr", "de", "gr", "hu", "ie", "it", "lv", "lt", "lu",
  "mt", "nl", "pl", "pt", "ro", "sk", "si", "es", "se", "is", "li", "no", "frl", "amsterdam", "berlin", "brussels",
  "paris", "vlaanderen", "gent", "koeln", "hamburg", "wien", "bayern", "bzh", "cat", "eus", "gal",
]);

/** Country-code top-level domains of states outside the EU/EEA that commonly appear in addresses. */
const NON_EU_TLDS = new Set([
  "us", "uk", "ch", "ca", "au", "nz", "in", "cn", "ru", "jp", "kr", "br", "za", "il", "sg", "tw", "hk", "tr", "ua",
  "by", "mx", "ar", "ae", "sa", "vn", "id", "my", "ph", "th", "pk", "ng", "ke", "eg", "rs",
]);

/** The region a domain or host belongs to by its top-level domain; null for generic domains such as .com or .org. */
export function regionOfDomain(domain: string | null | undefined): Region | null {
  if (!domain) return null;
  const host = domain.trim().toLowerCase().replace(/\.$/, "");
  const tld = host.slice(host.lastIndexOf(".") + 1);
  if (!host.includes(".")) return null;
  if (EU_TLDS.has(tld)) return "eu";
  if (NON_EU_TLDS.has(tld)) return "non-eu";
  return null;
}

/** EU/EEA states in English and in their own languages, and their larger cities. */
const EU_PLACES = [
  "europe", "european union", "austria", "österreich", "belgium", "belgië", "belgique", "bulgaria", "croatia",
  "hrvatska", "cyprus", "czech", "czechia", "denmark", "danmark", "estonia", "eesti", "finland", "suomi", "france",
  "germany", "deutschland", "greece", "hungary", "magyarország", "ireland", "italy", "italia", "latvia", "lithuania",
  "luxembourg", "malta", "netherlands", "the netherlands", "nederland", "holland", "poland", "polska", "portugal",
  "romania", "slovakia", "slovenia", "spain", "españa", "sweden", "sverige", "norway", "norge", "iceland",
  "liechtenstein", "amsterdam", "rotterdam", "den haag", "the hague", "utrecht", "eindhoven", "groningen", "leiden",
  "delft", "nijmegen", "arnhem", "zwolle", "haarlem", "tilburg", "breda", "enschede", "apeldoorn", "almere",
  "leeuwarden", "maastricht", "amersfoort", "hilversum", "berlin", "munich", "münchen", "hamburg", "cologne", "köln",
  "frankfurt", "stuttgart", "brussels", "bruxelles", "brussel", "antwerp", "antwerpen", "ghent", "gent", "paris",
  "lyon", "madrid", "barcelona", "lisbon", "lisboa", "rome", "roma", "milan", "milano", "vienna", "wien", "dublin",
  "copenhagen", "københavn", "stockholm", "helsinki", "oslo", "warsaw", "warszawa", "prague", "praha", "budapest",
  "athens", "tallinn", "riga", "vilnius", "ljubljana", "zagreb", "bratislava", "bucharest", "sofia",
];

/** States outside the EU/EEA and places in them that commonly appear in profiles. */
const NON_EU_PLACES = [
  "united states", "usa", "u.s.", "america", "united kingdom", "england", "scotland", "wales", "london",
  "manchester", "switzerland", "schweiz", "suisse", "zurich", "zürich", "geneva", "genève", "canada", "toronto",
  "vancouver", "montreal", "australia", "sydney", "melbourne", "new zealand", "india", "bangalore", "bengaluru",
  "mumbai", "delhi", "hyderabad", "pune", "chennai", "china", "beijing", "shanghai", "shenzhen", "hong kong", "japan",
  "tokyo", "korea", "seoul", "singapore", "taiwan", "israel", "tel aviv", "russia", "moscow", "ukraine", "kyiv",
  "brazil", "são paulo", "sao paulo", "argentina", "mexico", "south africa", "turkey", "istanbul", "dubai",
  "san francisco", "new york", "seattle", "boston", "austin", "chicago", "los angeles", "silicon valley",
  "california", "washington", "texas", "redmond", "mountain view", "palo alto", "menlo park",
];

/** US state codes as profiles write them after a city, for example "Austin, TX". */
const US_STATE_SUFFIX = /,\s*(?:AL|AK|AZ|AR|CA|CO|CT|DE|FL|GA|HI|ID|IL|IN|IA|KS|KY|LA|ME|MD|MA|MI|MN|MS|MO|MT|NE|NV|NH|NJ|NM|NY|NC|ND|OH|OK|OR|PA|RI|SC|SD|TN|TX|UT|VT|VA|WA|WV|WI|WY)\b/;

function mentions(text: string, place: string): boolean {
  const escaped = place.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(^|[^\\p{L}])${escaped}($|[^\\p{L}])`, "u").test(text);
}

/**
 * The region of a free-text location such as a GitHub profile's "Amsterdam,
 * the Netherlands". Null when it names no known place, or places on both sides.
 */
export function regionOfLocation(location: string | null | undefined): Region | null {
  if (!location || !location.trim()) return null;
  const text = location.trim().toLowerCase();
  const eu = EU_PLACES.some((place) => mentions(text, place));
  const nonEu = NON_EU_PLACES.some((place) => mentions(text, place)) || US_STATE_SUFFIX.test(location);
  if (eu === nonEu) return null;
  return eu ? "eu" : "non-eu";
}

export interface HostInfo {
  host: string;
  /** Who operates it, as far as the checker knows */
  operator: string | null;
  region: Region | null;
  /** True when the region comes from a list of known operators, false when it is read from the domain */
  known: boolean;
}

/** Forges, registries and documentation hosts whose operator the checker knows. */
const KNOWN_HOSTS: Array<{ pattern: RegExp; operator: string; region: Region }> = [
  { pattern: /(^|\.)github\.com$/, operator: "GitHub (Microsoft, United States)", region: "non-eu" },
  { pattern: /(^|\.)github\.io$/, operator: "GitHub Pages (Microsoft, United States)", region: "non-eu" },
  { pattern: /(^|\.)githubusercontent\.com$/, operator: "GitHub (Microsoft, United States)", region: "non-eu" },
  { pattern: /^ghcr\.io$/, operator: "GitHub Container Registry (Microsoft, United States)", region: "non-eu" },
  { pattern: /^gitlab\.com$/, operator: "GitLab.com (GitLab Inc., United States)", region: "non-eu" },
  { pattern: /^registry\.gitlab\.com$/, operator: "GitLab.com (GitLab Inc., United States)", region: "non-eu" },
  { pattern: /(^|\.)gitlab\.io$/, operator: "GitLab Pages (GitLab Inc., United States)", region: "non-eu" },
  { pattern: /^bitbucket\.org$/, operator: "Bitbucket (Atlassian, Australia)", region: "non-eu" },
  { pattern: /^(docker\.io|registry-1\.docker\.io|hub\.docker\.com|index\.docker\.io)$/, operator: "Docker Hub (Docker Inc., United States)", region: "non-eu" },
  { pattern: /^quay\.io$/, operator: "Quay.io (Red Hat, United States)", region: "non-eu" },
  { pattern: /(^|\.)gcr\.io$|(^|\.)pkg\.dev$/, operator: "Google Cloud (United States)", region: "non-eu" },
  { pattern: /(^|\.)amazonaws\.com$|^public\.ecr\.aws$/, operator: "Amazon Web Services (United States)", region: "non-eu" },
  { pattern: /^mcr\.microsoft\.com$|(^|\.)azurecr\.io$/, operator: "Microsoft Azure (United States)", region: "non-eu" },
  { pattern: /(^|\.)readthedocs\.(io|org)$/, operator: "Read the Docs (United States)", region: "non-eu" },
  { pattern: /(^|\.)netlify\.app$/, operator: "Netlify (United States)", region: "non-eu" },
  { pattern: /(^|\.)vercel\.app$/, operator: "Vercel (United States)", region: "non-eu" },
  { pattern: /(^|\.)pages\.dev$/, operator: "Cloudflare Pages (United States)", region: "non-eu" },
  { pattern: /^code\.overheid\.nl$|(^|\.)code\.overheid\.nl$/, operator: "code.overheid.nl (Dutch government)", region: "eu" },
  { pattern: /^codeberg\.org$|(^|\.)codeberg\.page$/, operator: "Codeberg e.V. (Germany)", region: "eu" },
  { pattern: /(^|\.)opencode\.de$/, operator: "openCode (German government)", region: "eu" },
  { pattern: /^framagit\.org$/, operator: "Framasoft (France)", region: "eu" },
  { pattern: /^git\.fsfe\.org$/, operator: "FSFE (Germany)", region: "eu" },
];

/** The operator and region of a host: from the list of known operators, else from its domain. */
export function hostInfo(host: string | null | undefined): HostInfo {
  const name = (host ?? "").trim().toLowerCase().replace(/^www\./, "");
  const known = KNOWN_HOSTS.find((entry) => entry.pattern.test(name));
  if (known) return { host: name, operator: known.operator, region: known.region, known: true };
  return { host: name, operator: null, region: regionOfDomain(name), known: false };
}

/** The host of a URL, or of a container image reference such as "ghcr.io/org/app:1.0"; Docker Hub for a bare image name. */
export function hostOf(reference: string): string | null {
  const text = reference.trim();
  if (!text) return null;
  if (/^[a-z]+:\/\//i.test(text)) {
    try {
      return new URL(text).hostname.toLowerCase();
    } catch {
      return null;
    }
  }
  const first = text.split("/")[0];
  if (text.includes("/") && (first.includes(".") || first.includes(":") || first === "localhost")) {
    return first.split(":")[0].toLowerCase();
  }
  return "docker.io";
}

/**
 * The forges the checker treats as EU hosts for a public mirror (SOV-4.5), with the reason.
 * gitlab.com, github.com and bitbucket.org are not on it: their operators are
 * outside the EU.
 */
export const EU_FORGES: Array<{ host: string; reason: string }> = [
  { host: "code.overheid.nl", reason: "run by the Dutch government" },
  { host: "codeberg.org", reason: "run by Codeberg e.V., a German non-profit, on servers in Germany" },
  { host: "opencode.de", reason: "run for the German public sector by ZenDiS" },
  { host: "framagit.org", reason: "run by Framasoft, a French non-profit" },
  { host: "git.fsfe.org", reason: "run by the Free Software Foundation Europe, Germany" },
];

/** Prefixes of a self-hosted forge, such as gitlab.example.nl. */
const SELF_HOSTED_FORGE = /^(git|gitlab|gitea|forgejo|code)\./;

/**
 * Whether a host is a forge in the EU, and why: a known EU forge, or a
 * self-hosted GitLab, Gitea or Forgejo on an EU country-code domain. Null
 * otherwise, also for an EU-hosted service on a generic domain the checker cannot place.
 */
export function euForgeReason(host: string | null | undefined): string | null {
  const name = (host ?? "").trim().toLowerCase().replace(/^www\./, "");
  if (!name) return null;
  const known = EU_FORGES.find((forge) => name === forge.host || name.endsWith(`.${forge.host}`));
  if (known) return `${known.host}, ${known.reason}`;
  if (SELF_HOSTED_FORGE.test(name) && hostInfo(name).region === "eu" && !hostInfo(name).known) {
    return `${name}, a self-hosted forge on an EU country-code domain`;
  }
  return null;
}
