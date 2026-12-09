/**
 * The texts that explain the documentation criteria, shared by the rating
 * guide, the criterion pages and the About page so they say the same thing.
 * The numbers come from the checker's own constants.
 */
import { DOC_KINDS, DOC_KIND_TITLES, kindLabel } from "../frameworks/docs";
import {
  BROKEN_LINK_PENALTY,
  COVERAGE_PASS,
  FRESHNESS_BANDS,
  HISTORY_MONTHS,
  LANGUAGE_RATINGS,
  MAX_EXTERNAL_LINKS,
  MAX_SAMPLED_FILES,
  SITE_WEIGHT,
  STALE_RATING,
} from "./rules";

function percent(share: number): string {
  return `${Math.round(share * 100)}%`;
}

export const DOC_KIND_LIST = DOC_KINDS.map((kind) => kindLabel(DOC_KIND_TITLES[kind])).join(", ");

export const COVERAGE_RATING = `Coverage: ${DOC_KINDS.length} kinds of documentation (${DOC_KIND_LIST}). Each kind is met (1), partly met (0.5) or not met (0). The rating is 0.5 + 5 x the share. It passes from ${percent(COVERAGE_PASS)}; below that it warns, it never fails.`;

export const PUBLISHED_RATING = `Published and working: the site weighs ${percent(SITE_WEIGHT)}, the links ${percent(1 - SITE_WEIGHT)}. A site that answers is met; documentation readable only in the repository is partly met. The link score is 1 minus ${BROKEN_LINK_PENALTY} x the share of broken links, so ${percent(1 / BROKEN_LINK_PENALTY)} broken links score 0. The rating is 0.5 + 5 x the score. Pass from 3.5, warning from 2.`;

export const FRESHNESS_RATING = `Freshness: documentation that changed since the last release rates 5.5. Otherwise the lag behind the last code change decides: ${FRESHNESS_BANDS.map(([days, rating]) => `${days} days or less ${rating}`).join(", ")}, more ${STALE_RATING}. No change in the last ${HISTORY_MONTHS} months also rates ${STALE_RATING}. Pass from 3.5, warning from 2.`;

export const LANGUAGE_RATING = `Language: Dutch and English ${LANGUAGE_RATINGS.met.met}, Dutch only ${LANGUAGE_RATINGS.met["not-met"]}, English with a Dutch description in publiccode.yml ${LANGUAGE_RATINGS.partly.met}, English only ${LANGUAGE_RATINGS["not-met"].met}, a Dutch description only ${LANGUAGE_RATINGS.partly["not-met"]}, neither ${LANGUAGE_RATINGS["not-met"]["not-met"]}. Pass from 3.5, warning from 1.5.`;

export const DOCUMENTATION_RATING = [
  COVERAGE_RATING,
  PUBLISHED_RATING,
  FRESHNESS_RATING,
  LANGUAGE_RATING,
  "The aspect rating is the mean of the four criteria.",
];

export const COVERAGE_DETECTION = `The checker reads the paths of the documentation files: Markdown, MDX, reStructuredText and AsciiDoc pages and root documents such as the README, outside vendored code and test data. It also reads the headings of up to ${MAX_SAMPLED_FILES} pages, READMEs and index pages first, in English and Dutch. An OpenAPI or Swagger document anywhere in the repository counts as an API reference, and so does the apiDocumentation field of publiccode.yml.`;

export const PUBLISHED_DETECTION = `Documentation sites come from publiccode.yml (description.<language>.documentation), the documentation locations of the scan, the configuration of a documentation generator (Docusaurus url and baseUrl, MkDocs site_url, Sphinx html_baseurl, a CNAME file), documentation links in the README, the repository homepage when it looks like documentation, and the evidence of a declared published.site. The checker visits at most three. Links come from the same pages: up to ${MAX_EXTERNAL_LINKS} external links, five per host, each with a 6 second timeout, and every relative link, resolved against the repository. 404, 410 and a host that does not exist count as broken. 401, 403 and 429 mean the server answers but refuses the checker, and timeouts and server errors may be temporary: neither counts. An answer per address is kept for six hours.`;

export const FRESHNESS_DETECTION = `The checker reads the git history of the scanned commit, ${HISTORY_MONTHS} months back, without file contents. It finds the last commit that changed documentation (pages and the docs, doc, documentation and website folders, changelogs left out because release tools rewrite them) and the last commit that changed anything else, and compares both with the date of the last release.`;

export const LANGUAGE_DETECTION = "Dutch counts when a page sits in a Dutch locale path (nl/, i18n/nl, README.nl.md, page.nl.md) or when the text of a sampled page is mostly Dutch, judged from frequent Dutch and English function words. English counts the same way. A Dutch description in publiccode.yml without Dutch pages is partly met.";

export const DOCUMENTATION_DECLARATIONS =
  "Documentation that lives elsewhere, such as a separate documentation repository or portal, can be declared in the docs section of declarations.yml, with evidence links. A measurement that finds the documentation counts and wins over a declaration. A measurement that finds nothing is only a signal, so the declaration counts there. A declared site is visited, so its answer is measured.";
