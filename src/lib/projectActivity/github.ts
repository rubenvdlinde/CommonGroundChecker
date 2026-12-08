import { githubHeaders } from "../github";
import {
  RESPONSE_SAMPLE_SIZE,
  activityWindows,
  authorNumbering,
  earliest,
  errorReason,
  isBotName,
  notMeasured,
  type CommitCounts,
  type CommitDomains,
  type Measured,
  type OwnerProfile,
  type ProjectActivity,
  type Releases,
  type ResponseSet,
} from "./types";

import {
  canonicalEmail,
  parseMailmap,
  profileLookupLimit,
  resolveOrganisations,
  type ContributorIdentity,
} from "../contributorOrganisations";
import { regionOfDomain } from "../sovereignty/regions";

const BASE = "https://api.github.com";
/** Activity changes slowly, so responses may be reused for an hour. */
const REVALIDATE_SECONDS = 3600;
const COMMIT_PAGES = 3;
const STATS_ATTEMPTS = 3;

interface GitHubUser {
  login?: string;
  type?: string;
}

interface FetchOptions {
  /** Wait between attempts while GitHub computes the contributor statistics */
  retryDelayMs?: number;
}

export async function ghGet(path: string): Promise<{ status: number; data: unknown }> {
  const res = await fetch(`${BASE}${path}`, {
    headers: githubHeaders(),
    next: { revalidate: REVALIDATE_SECONDS },
  } as RequestInit);
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`GitHub API ${res.status}: ${body.slice(0, 80)}`);
  }
  return { status: res.status, data: res.status === 204 ? null : await res.json() };
}

function isHuman(user: GitHubUser | null | undefined): boolean {
  return !!user && user.type !== "Bot" && !isBotName(user.login);
}

function day(date: Date): string {
  return date.toISOString().slice(0, 10);
}

async function searchCount(query: string): Promise<number> {
  const { data } = await ghGet(`/search/issues?q=${encodeURIComponent(query)}&per_page=1`);
  return Number((data as { total_count?: number }).total_count ?? 0);
}

async function contributorCommits(fullName: string, since: Date, options: FetchOptions): Promise<Measured<CommitCounts>> {
  for (let attempt = 1; attempt <= STATS_ATTEMPTS; attempt += 1) {
    const { status, data } = await ghGet(`/repos/${fullName}/stats/contributors`);
    if (status === 202) {
      if (attempt < STATS_ATTEMPTS) await new Promise((resolve) => setTimeout(resolve, options.retryDelayMs ?? 2000));
      continue;
    }
    const sinceSeconds = since.getTime() / 1000;
    const contributors = Array.isArray(data) ? data : [];
    const counts = contributors.flatMap((entry: { author?: GitHubUser | null; weeks?: Array<{ w: number; c: number }> }) => {
      if (!isHuman(entry.author)) return [];
      const commits = (entry.weeks ?? []).reduce((sum, week) => (week.w >= sinceSeconds ? sum + (week.c ?? 0) : sum), 0);
      return commits > 0 ? [commits] : [];
    });
    return {
      measured: true,
      value: {
        counts,
        scope: "the commits on the default branch in the last 12 months, of the 100 contributors GitHub reports",
      },
    };
  }
  return notMeasured("GitHub was still computing the contributor statistics; run the check again in a minute");
}

async function readMailmap(fullName: string): Promise<Map<string, string>> {
  try {
    const { data } = await ghGet(`/repos/${fullName}/contents/.mailmap`);
    const content = (data as { content?: string; encoding?: string } | null)?.content;
    return parseMailmap(typeof content === "string" ? Buffer.from(content, "base64").toString("utf-8") : null);
  } catch {
    return new Map();
  }
}

/** The public profile of the owning organisation; null for a personal account or when it cannot be read. */
async function ownerProfile(owner: string): Promise<OwnerProfile | null> {
  try {
    const { data } = await ghGet(`/orgs/${owner}`);
    const profile = (data ?? {}) as { name?: unknown; location?: unknown; blog?: unknown; email?: unknown };
    const text = (value: unknown) => (typeof value === "string" && value.trim() ? value.trim() : null);
    return { name: text(profile.name), location: text(profile.location), website: text(profile.blog), email: text(profile.email) };
  } catch {
    return null;
  }
}

/** What a public GitHub profile says about where someone works and lives. */
interface PublicProfile {
  company: string | null;
  location: string | null;
}

/** Public profiles by login, shared by the scans of one process so a contributor to several repositories is read once. */
const PROFILE_CACHE = new Map<string, Promise<PublicProfile>>();
const PROFILE_CACHE_LIMIT = 5000;

function profileText(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

/** A user's or organisation's public company and location, read once per login. */
export function publicProfile(login: string, kind: "users" | "orgs" = "users"): Promise<PublicProfile> {
  const key = `${kind}/${login.toLowerCase()}`;
  const cached = PROFILE_CACHE.get(key);
  if (cached) return cached;
  if (PROFILE_CACHE.size >= PROFILE_CACHE_LIMIT) PROFILE_CACHE.clear();
  const read = ghGet(`/${kind}/${encodeURIComponent(login)}`)
    .then(({ data }) => {
      const profile = (data ?? {}) as { company?: unknown; location?: unknown };
      return { company: profileText(profile.company), location: profileText(profile.location) };
    })
    .catch(() => ({ company: null, location: null }));
  PROFILE_CACHE.set(key, read);
  return read;
}

/**
 * The profile location of each author whose organisation gives no country: a
 * personal or generic address. The user's own location first, else that of
 * the organisation named as company ("@org"). At most `limit` profile reads.
 */
export async function profileLocations(
  identities: ContributorIdentity[],
  organisations: Array<string | null>,
  limit: number,
  read: (login: string, kind: "users" | "orgs") => Promise<PublicProfile> = publicProfile
): Promise<Array<string | null>> {
  const locations: Array<string | null> = identities.map(() => null);
  const wanted = identities.flatMap((identity, index) => {
    const organisation = organisations[index];
    const domain = organisation && !organisation.startsWith("company:") ? organisation : null;
    return identity?.login && regionOfDomain(domain) === null ? [index] : [];
  });
  let reads = 0;
  for (const index of wanted) {
    if (reads >= limit) break;
    reads += 1;
    const profile = await read(identities[index].login as string, "users");
    let location = profile.location;
    const org = /^@([A-Za-z0-9-]+)$/.exec(profile.company ?? "")?.[1];
    if (!location && org && reads < limit) {
      reads += 1;
      location = (await read(org, "orgs")).location;
    }
    locations[index] = location;
  }
  return locations;
}

async function commitDomains(fullName: string, since: Date): Promise<Measured<CommitDomains>> {
  const owner = fullName.split("/")[0];
  const [mailmap, profile] = await Promise.all([readMailmap(fullName), ownerProfile(owner)]);
  const name = profile?.name ?? null;
  const authorNumber = authorNumbering();
  const identities: ContributorIdentity[] = [];
  const sampledAuthors: number[] = [];
  let sampled = 0;
  let complete = false;
  for (let page = 1; page <= COMMIT_PAGES; page += 1) {
    const { data } = await ghGet(`/repos/${fullName}/commits?since=${since.toISOString()}&per_page=100&page=${page}`);
    const items = Array.isArray(data) ? data : [];
    for (const item of items as Array<{ author?: GitHubUser | null; commit?: { author?: { email?: string; name?: string } } }>) {
      sampled += 1;
      if (item.author?.type === "Bot" || isBotName(item.author?.login) || isBotName(item.commit?.author?.name)) continue;
      const email = canonicalEmail(item.commit?.author?.email, mailmap);
      if (!email) continue;
      const author = authorNumber(email);
      if (!identities[author]) identities[author] = { email, login: item.author?.login ?? null };
      else if (!identities[author].login && item.author?.login) identities[author].login = item.author.login;
      sampledAuthors.push(author);
    }
    if (items.length < 100) {
      complete = true;
      break;
    }
  }
  const resolution = await resolveOrganisations(identities, {
    ownerNames: [owner, ...(name ? [name] : [])],
    lookupCompany: async (login) => (await publicProfile(login)).company,
  });
  const locations = await profileLocations(
    identities,
    resolution.contributors.map((contributor) => contributor.organisation),
    profileLookupLimit()
  );
  const commits = sampledAuthors.map((author) => ({
    organisation: resolution.contributors[author].organisation,
    author,
    ...(locations[author] ? { location: locations[author] } : {}),
  }));
  const scope = complete ? "the commits of the last 12 months" : `the latest ${sampled} commits of the last 12 months`;
  return {
    measured: true,
    value: { commits, scope, notLookedUp: resolution.notLookedUp, lookupAvailable: true, ...(profile ? { owner: profile } : {}) },
  };
}

async function firstResponse(
  fullName: string,
  number: number,
  author: string | undefined,
  withReviews: boolean
): Promise<string | null> {
  const responder = (user: GitHubUser | null | undefined) => isHuman(user) && user?.login !== author;
  const { data: comments } = await ghGet(`/repos/${fullName}/issues/${number}/comments?per_page=30`);
  const dates = (Array.isArray(comments) ? comments : [])
    .filter((comment: { user?: GitHubUser }) => responder(comment.user))
    .map((comment: { created_at?: string }) => comment.created_at);
  if (withReviews) {
    const { data: reviews } = await ghGet(`/repos/${fullName}/pulls/${number}/reviews?per_page=30`);
    for (const review of (Array.isArray(reviews) ? reviews : []) as Array<{ user?: GitHubUser; submitted_at?: string }>) {
      if (responder(review.user)) dates.push(review.submitted_at);
    }
  }
  return earliest(dates);
}

async function responses(
  fullName: string,
  kind: "pr" | "issue",
  from: Date,
  to: Date
): Promise<Measured<ResponseSet>> {
  const query = `repo:${fullName} is:${kind} created:${day(from)}..${day(to)}`;
  const { data } = await ghGet(
    `/search/issues?q=${encodeURIComponent(query)}&sort=created&order=desc&per_page=50`
  );
  const items = ((data as { items?: unknown[] }).items ?? []) as Array<{
    number: number;
    created_at: string;
    user?: GitHubUser;
  }>;
  const sampled = items.filter((item) => isHuman(item.user)).slice(0, RESPONSE_SAMPLE_SIZE);
  const samples = await Promise.all(
    sampled.map(async (item) => ({
      createdAt: item.created_at,
      firstResponseAt: await firstResponse(fullName, item.number, item.user?.login, kind === "pr"),
    }))
  );
  return { measured: true, value: { from: day(from), to: day(to), samples } };
}

/** Pages of 100 releases read with a token; a repository that builds nightly releases needs many. */
const RELEASE_PAGES_WITH_TOKEN = 20;
const RELEASE_PAGES_WITHOUT_TOKEN = 3;
/** A tag that names a final release, such as 1.31.2 or v2.0. */
const RELEASE_TAG = /^v?\d+\.\d+(\.\d+)?$/;

interface ReleaseEntry {
  draft?: boolean;
  prerelease?: boolean;
  published_at?: string | null;
  created_at?: string;
}

interface ReleasePage {
  list: ReleaseEntry[];
  /** The GraphQL cursor of the next page; null on the last page */
  next: string | null;
}

/** Posts a GraphQL query; GraphQL reports query errors in the body with status 200. */
export async function ghGraphql<T>(
  query: string,
  variables: Record<string, unknown>
): Promise<{ data?: T; errors?: Array<{ message?: string }> }> {
  const res = await fetch(`${BASE}/graphql`, {
    method: "POST",
    headers: { ...githubHeaders(), "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables }),
    next: { revalidate: REVALIDATE_SECONDS },
  } as RequestInit);
  if (!res.ok) throw new Error(`GitHub API ${res.status}`);
  return (await res.json()) as { data?: T; errors?: Array<{ message?: string }> };
}

const RELEASES_QUERY = `query($owner: String!, $name: String!, $after: String) {
  repository(owner: $owner, name: $name) {
    releases(first: 100, after: $after, orderBy: { field: CREATED_AT, direction: DESC }) {
      pageInfo { hasNextPage endCursor }
      nodes { isDraft isPrerelease publishedAt createdAt }
    }
  }
}`;

/** A page of releases through GraphQL, which returns only the four fields read instead of every asset and body. */
async function graphqlReleasePage(fullName: string, after: string | null): Promise<ReleasePage> {
  const [owner, name] = fullName.split("/");
  const { data, errors } = await ghGraphql<{
    repository?: {
      releases?: {
        pageInfo: { hasNextPage: boolean; endCursor: string | null };
        nodes: Array<{ isDraft: boolean; isPrerelease: boolean; publishedAt: string | null; createdAt: string }>;
      };
    } | null;
  }>(RELEASES_QUERY, { owner, name, after });
  const connection = data?.repository?.releases;
  if (errors?.length || !connection) throw new Error(`GitHub GraphQL: ${String(errors?.[0]?.message ?? "no releases").slice(0, 80)}`);
  return {
    list: connection.nodes.map((release) => ({
      draft: release.isDraft,
      prerelease: release.isPrerelease,
      published_at: release.publishedAt,
      created_at: release.createdAt,
    })),
    next: connection.pageInfo.hasNextPage ? connection.pageInfo.endCursor : null,
  };
}

/**
 * The published releases back to the start of the window, newest first. With
 * a token the pages come from GraphQL; a REST page carries every asset and
 * body, several MB on a repository with nightly builds.
 */
async function releasesFromApi(fullName: string, since: Date, useGraphql: boolean): Promise<Releases> {
  const finals: string[] = [];
  const prereleases: string[] = [];
  const pages = process.env.GITHUB_TOKEN ? RELEASE_PAGES_WITH_TOKEN : RELEASE_PAGES_WITHOUT_TOKEN;
  let complete = false;
  let cursor: string | null = null;
  for (let page = 1; page <= pages; page += 1) {
    let list: ReleaseEntry[];
    let more: boolean;
    if (useGraphql) {
      const result = await graphqlReleasePage(fullName, cursor);
      list = result.list;
      cursor = result.next;
      more = cursor !== null;
    } else {
      const { data } = await ghGet(`/repos/${fullName}/releases?per_page=100&page=${page}`);
      list = (Array.isArray(data) ? data : []) as ReleaseEntry[];
      more = list.length === 100;
    }
    let reachedStart = false;
    for (const release of list) {
      const date = release.published_at ?? release.created_at;
      if (release.draft || !date) continue;
      (release.prerelease ? prereleases : finals).push(date);
      if (Date.parse(date) < since.getTime()) reachedStart = true;
    }
    if (!more || reachedStart) {
      complete = true;
      break;
    }
  }
  return { dates: finals.sort().reverse(), prereleases, complete, source: "GitHub releases" };
}

/** Releases through GraphQL when a token allows it, through REST when there is none or GraphQL fails. */
async function publishedReleases(fullName: string, since: Date): Promise<Releases> {
  if (process.env.GITHUB_TOKEN) {
    try {
      return await releasesFromApi(fullName, since, true);
    } catch {
      // REST answers the same question, at a higher transfer cost.
    }
  }
  return releasesFromApi(fullName, since, false);
}

/** Dates of the latest release tags, in one GraphQL call; tags have no date in the REST API. */
async function releaseTags(owner: string, name: string): Promise<string[]> {
  const query = `query($owner: String!, $name: String!) {
    repository(owner: $owner, name: $name) {
      refs(refPrefix: "refs/tags/", first: 100, orderBy: { field: TAG_COMMIT_DATE, direction: DESC }) {
        nodes { name target { ... on Commit { committedDate } ... on Tag { tagger { date } } } }
      }
    }
  }`;
  const { data } = await ghGraphql<{
    repository?: { refs?: { nodes?: Array<{ name: string; target?: { committedDate?: string; tagger?: { date?: string } } }> } };
  }>(query, { owner, name });
  return (data?.repository?.refs?.nodes ?? []).flatMap((tag) => {
    const date = tag.target?.tagger?.date ?? tag.target?.committedDate;
    return RELEASE_TAG.test(tag.name) && date ? [new Date(date).toISOString()] : [];
  });
}

export async function releases(fullName: string, since: Date): Promise<Measured<Releases>> {
  const published = await publishedReleases(fullName, since);
  if (published.dates.length > 0 || published.prereleases.length > 0) return { measured: true, value: published };
  if (!process.env.GITHUB_TOKEN) {
    return notMeasured("the repository publishes no GitHub releases, and dating its tags needs a GITHUB_TOKEN");
  }
  const [owner, name] = fullName.split("/");
  const tags = await releaseTags(owner, name);
  if (tags.length === 0) return notMeasured("the repository has no GitHub releases and no version tags");
  return { measured: true, value: { dates: tags.sort().reverse(), prereleases: [], complete: true, source: "version tags" } };
}

async function measure<T>(task: () => Promise<Measured<T>>): Promise<Measured<T>> {
  try {
    return await task();
  } catch (error) {
    return notMeasured(errorReason("GitHub", error));
  }
}

/**
 * Collects the project activity of a GitHub repository from the REST API.
 * `fullName` is the canonical owner/name from the repository metadata, because
 * search does not follow a renamed repository.
 */
export async function fetchGitHubActivity(
  fullName: string,
  now: Date,
  options: FetchOptions & { hasIssues?: boolean } = {}
): Promise<ProjectActivity> {
  const windows = activityWindows(now);
  const responsesNeedToken = notMeasured(
    "needs a GITHUB_TOKEN, because the comments of every sampled item cost an API call"
  );
  const hasToken = !!process.env.GITHUB_TOKEN;
  const quarter = day(windows.quarter);

  const [contributors, domains, changeRequests, changeRequestResponses, issueResponses, releaseDates] = await Promise.all([
    measure(() => contributorCommits(fullName, windows.year, options)),
    measure(() => commitDomains(fullName, windows.year)),
    measure(async () => {
      const [opened, closed] = await Promise.all([
        searchCount(`repo:${fullName} is:pr created:>=${quarter}`),
        searchCount(`repo:${fullName} is:pr closed:>=${quarter}`),
      ]);
      return { measured: true as const, value: { opened, closed } };
    }),
    hasToken ? measure(() => responses(fullName, "pr", windows.quarter, windows.responseCutoff)) : responsesNeedToken,
    options.hasIssues === false
      ? notMeasured("the repository has its issue tracker switched off")
      : hasToken
        ? measure(() => responses(fullName, "issue", windows.quarter, windows.responseCutoff))
        : responsesNeedToken,
    measure(() => releases(fullName, windows.year)),
  ]);

  return {
    contributorCommits: contributors,
    commitDomains: domains,
    changeRequests,
    changeRequestResponses,
    issueResponses,
    releases: releaseDates,
  };
}
