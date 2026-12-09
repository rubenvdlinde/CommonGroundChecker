/**
 * Declarations: what a supplier answers, in its own repository, to the
 * questions of a framework the checker cannot measure.
 *
 * Interface (stable; the sovereignty category and the CycloneDX export use it):
 *
 *   loadDeclarations(files: RepoFileReader, options?): Declarations
 *     Reads declarations.yml at the root (else .github/declarations.yml) and the
 *     shorthand sovereignty.yml (the csf section only), validates them against
 *     config/schema/declarations.schema.json and the framework data, and keeps
 *     the answers of every valid file. An invalid file adds its errors and none
 *     of its answers. readDeclarationFiles(tree, getFile) builds the reader.
 *
 *   getAnswer(decl, frameworkId, questionId): DeclaredAnswer | undefined
 *     The declared answer to one question. An answer whose valid-until has
 *     passed has expired: true and counts as unanswered.
 *
 *   DeclaredAnswer = { answerId, seal?, evidence: { url, title? }[], declaredBy,
 *     declaredAt, validUntil?, note?, expired } plus questionId. answerId is the
 *     answer's number in the framework's scale ("1" to "5"), or "not-applicable"
 *     (then seal is undefined).
 *
 *   The features section is not a framework: it lists the GEMMA application
 *   services and the standards the component provides, each with evidence, as
 *   Declarations.features. The features criterion verifies them.
 *
 *   A check that measures an answer puts it on its result as
 *   CheckResult.frameworkAnswers: MeasuredAnswer[]; mergeAnswers(measured,
 *   declared) in ./merge combines both by the rule of ./precedence.
 */
import Ajv from "ajv";
import schema from "../../../config/schema/declarations.schema.json";
import { findAnswer, findQuestion, getFramework } from "../frameworks";
import { CSF_FRAMEWORK_ID } from "../frameworks/csf";
import { parseYaml } from "../staticSite/config";

export interface DeclaredEvidence {
  url: string;
  title?: string;
}

export interface DeclaredAnswer {
  questionId: string;
  answerId: string;
  /** The level the answer reaches in the framework; undefined for not-applicable */
  seal?: 0 | 1 | 2 | 3 | 4;
  evidence: DeclaredEvidence[];
  declaredBy: string;
  /** YYYY-MM-DD */
  declaredAt: string;
  /** YYYY-MM-DD; after this day the answer has expired */
  validUntil?: string;
  note?: string;
  /** valid-until has passed: the answer counts as unanswered */
  expired: boolean;
  /** The file the answer comes from */
  file: string;
}

export interface DeclarationFile {
  path: string;
  valid: boolean;
  /** Why the file is invalid; its answers are then ignored */
  errors: string[];
  schemaVersion?: string;
  lastReviewed?: string;
}

/** One feature a supplier declares: a GEMMA application service or a standard. */
export interface DeclaredFeature {
  /** The GEMMA application service id, or the standard id of the checker's registry */
  id: string;
  evidence: DeclaredEvidence[];
  declaredBy: string;
  /** YYYY-MM-DD */
  declaredAt: string;
  /** YYYY-MM-DD; after this day the feature counts as not declared */
  validUntil?: string;
  note?: string;
  expired: boolean;
  file: string;
}

export interface DeclaredFunction extends DeclaredFeature {
  /** Standards (registry ids) through which the component provides the function */
  standards: string[];
}

export interface DeclaredStandardFeature extends DeclaredFeature {
  /** The version, exact ("1.5.1") or a series ("2.x") */
  version: string;
  /** The repository path of the OpenAPI file that implements it, when the supplier names one */
  openapi?: string;
}

export interface DeclaredFeatures {
  functions: DeclaredFunction[];
  standards: DeclaredStandardFeature[];
}

export interface Declarations {
  /** The day expiry was judged on, YYYY-MM-DD */
  checkedOn: string;
  files: DeclarationFile[];
  /** Valid answers by framework id, then question id */
  answers: Record<string, Record<string, DeclaredAnswer>>;
  /** The features section of the generic file; undefined when it has none */
  features?: DeclaredFeatures;
  /** Things that do not invalidate a file, such as a framework the checker does not know */
  warnings: string[];
}

/** Returns a repository file's text, or null or undefined when it is not there. */
export type RepoFileReader = (path: string) => string | null | undefined;

export const ANSWER_NOT_APPLICABLE = "not-applicable";

/** The generic file, in the order it is looked for; only the first one found is read. */
export const DECLARATIONS_FILES = [
  "declarations.yml",
  "declarations.yaml",
  ".github/declarations.yml",
  ".github/declarations.yaml",
];
/** The shorthand file that holds only the csf section. */
export const SOVEREIGNTY_FILES = ["sovereignty.yml", "sovereignty.yaml"];

const HEADER_KEYS = ["schema-version", "last-reviewed", "declared-by"];
/** The section that lists features instead of answering a framework's questions. */
export const FEATURES_SECTION = "features";

const ajv = new Ajv({ allErrors: true });
const validateSchema = ajv.compile(schema);

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

function isDay(value: string): boolean {
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function isExpired(validUntil: string | undefined, on: string): boolean {
  return validUntil !== undefined && validUntil < on;
}

function schemaErrors(errors: typeof validateSchema.errors): string[] {
  const seen = new Set<string>();
  for (const error of errors ?? []) {
    // A oneOf failure repeats every branch's error; the oneOf line says enough.
    if (error.schemaPath.includes("/oneOf/")) continue;
    seen.add(`${error.instancePath || "/"} ${error.message ?? "is invalid"}`);
  }
  return [...seen];
}

interface RawAnswer {
  answer: string | number;
  evidence?: Array<string | { url: string; title?: string }>;
  "declared-by"?: string;
  "declared-at"?: string;
  "valid-until"?: string;
  note?: string;
}

type RawFile = Record<string, unknown> & { "schema-version": string; "last-reviewed": string; "declared-by"?: string };

/** The shorthand sovereignty.yml as a declarations.yml: header kept, every other key under csf. */
export function sovereigntyAsDeclarations(content: unknown): unknown {
  if (!content || typeof content !== "object" || Array.isArray(content)) return content;
  const header: Record<string, unknown> = {};
  const csf: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(content)) {
    if (HEADER_KEYS.includes(key)) header[key] = value;
    else csf[key] = value;
  }
  return { ...header, [CSF_FRAMEWORK_ID]: csf };
}

interface ParsedFile {
  file: DeclarationFile;
  answers: Record<string, Record<string, DeclaredAnswer>>;
  features?: DeclaredFeatures;
  warnings: string[];
}

interface RawFeature {
  id: string;
  version?: string | number;
  openapi?: string;
  standards?: string[];
  evidence?: RawAnswer["evidence"];
  "declared-by"?: string;
  "declared-at"?: string;
  "valid-until"?: string;
  note?: string;
}

function evidenceOf(raw: RawAnswer["evidence"]): DeclaredEvidence[] {
  return (raw ?? []).map((item) => (typeof item === "string" ? { url: item } : { ...item }));
}

/** The features section: every entry dated and attributed like an answer; errors as for answers. */
function parseFeatures(
  path: string,
  raw: RawFile,
  checkedOn: string,
  errors: string[]
): DeclaredFeatures {
  const section = (raw[FEATURES_SECTION] ?? {}) as { functions?: RawFeature[]; standards?: RawFeature[] };
  const read = (kind: "functions" | "standards", item: RawFeature, index: number): DeclaredFeature | null => {
    const where = `/${FEATURES_SECTION}/${kind}/${index}`;
    const declaredBy = item["declared-by"] ?? raw["declared-by"];
    if (!declaredBy) {
      errors.push(`${where} has no declared-by, and the file has none either`);
      return null;
    }
    const declaredAt = item["declared-at"] ?? raw["last-reviewed"];
    const validUntil = item["valid-until"];
    for (const [field, day] of [["declared-at", declaredAt], ["valid-until", validUntil]] as const) {
      if (day !== undefined && !isDay(day)) errors.push(`${where}/${field} ${day} is not a date`);
    }
    if (validUntil !== undefined && validUntil < declaredAt) {
      errors.push(`${where}/valid-until ${validUntil} is before declared-at ${declaredAt}`);
    }
    return {
      id: item.id,
      evidence: evidenceOf(item.evidence),
      declaredBy,
      declaredAt,
      ...(validUntil !== undefined ? { validUntil } : {}),
      ...(item.note !== undefined ? { note: item.note } : {}),
      expired: isExpired(validUntil, checkedOn),
      file: path,
    };
  };
  const functions: DeclaredFunction[] = [];
  (section.functions ?? []).forEach((item, index) => {
    const feature = read("functions", item, index);
    if (feature) functions.push({ ...feature, standards: [...(item.standards ?? [])] });
  });
  const standards: DeclaredStandardFeature[] = [];
  (section.standards ?? []).forEach((item, index) => {
    const feature = read("standards", item, index);
    if (!feature) return;
    standards.push({
      ...feature,
      version: String(item.version),
      ...(item.openapi !== undefined ? { openapi: item.openapi.replace(/^\/+/, "") } : {}),
    });
  });
  return { functions, standards };
}

/** Validates one file's content and reads its answers; answers only when the file is valid. */
export function parseDeclarationFile(path: string, content: unknown, checkedOn: string): ParsedFile {
  const errors: string[] = [];
  const warnings: string[] = [];
  const answers: Record<string, Record<string, DeclaredAnswer>> = {};
  if (!validateSchema(content)) {
    return { file: { path, valid: false, errors: schemaErrors(validateSchema.errors) }, answers, warnings };
  }
  const raw = content as RawFile;
  const lastReviewed = raw["last-reviewed"];
  if (!isDay(lastReviewed)) errors.push(`/last-reviewed ${lastReviewed} is not a date`);

  const features = raw[FEATURES_SECTION] ? parseFeatures(path, raw, checkedOn, errors) : undefined;
  for (const [frameworkId, section] of Object.entries(raw)) {
    if (HEADER_KEYS.includes(frameworkId) || frameworkId === FEATURES_SECTION || section === null) continue;
    const framework = getFramework(frameworkId);
    if (!framework) {
      warnings.push(`${path}: the checker does not know the framework "${frameworkId}"; its answers are not read.`);
      continue;
    }
    const frameworkAnswers: Record<string, DeclaredAnswer> = {};
    for (const [questionId, value] of Object.entries(section as Record<string, RawAnswer>)) {
      const where = `/${frameworkId}/${questionId}`;
      const question = findQuestion(framework, questionId);
      if (!question) {
        errors.push(`${where} is not a question of ${framework.name}`);
        continue;
      }
      const answerId = String(value.answer);
      const answer = answerId === ANSWER_NOT_APPLICABLE ? undefined : findAnswer(question, answerId);
      if (answerId !== ANSWER_NOT_APPLICABLE && !answer) {
        errors.push(
          `${where}/answer ${answerId} is not an answer to ${questionId}; choose 1 to ${question.answers.length} or ${ANSWER_NOT_APPLICABLE}`
        );
        continue;
      }
      const declaredBy = value["declared-by"] ?? raw["declared-by"];
      if (!declaredBy) {
        errors.push(`${where} has no declared-by, and the file has none either`);
        continue;
      }
      const declaredAt = value["declared-at"] ?? lastReviewed;
      const validUntil = value["valid-until"];
      for (const [field, day] of [["declared-at", declaredAt], ["valid-until", validUntil]] as const) {
        if (day !== undefined && !isDay(day)) errors.push(`${where}/${field} ${day} is not a date`);
      }
      if (validUntil !== undefined && validUntil < declaredAt) {
        errors.push(`${where}/valid-until ${validUntil} is before declared-at ${declaredAt}`);
      }
      frameworkAnswers[questionId] = {
        questionId,
        answerId,
        ...(answer ? { seal: answer.seal as DeclaredAnswer["seal"] } : {}),
        evidence: (value.evidence ?? []).map((item) => (typeof item === "string" ? { url: item } : { ...item })),
        declaredBy,
        declaredAt,
        ...(validUntil !== undefined ? { validUntil } : {}),
        ...(value.note !== undefined ? { note: value.note } : {}),
        expired: isExpired(validUntil, checkedOn),
        file: path,
      };
    }
    answers[frameworkId] = frameworkAnswers;
  }
  const file: DeclarationFile = {
    path,
    valid: errors.length === 0,
    errors,
    schemaVersion: raw["schema-version"],
    lastReviewed,
  };
  const valid = errors.length === 0;
  return { file, answers: valid ? answers : {}, ...(valid && features ? { features } : {}), warnings };
}

type Parsed = { content: unknown } | { error: string };

function parseText(path: string, text: string): Parsed {
  try {
    return { content: parseYaml(text) };
  } catch (error) {
    return { error: `${path} is not valid YAML: ${(error as Error).message.split("\n")[0]}` };
  }
}

/**
 * Reads and validates the declaration files the reader returns. The generic
 * file wins over sovereignty.yml for a question both answer.
 */
export function loadDeclarations(files: RepoFileReader, options: { today?: string } = {}): Declarations {
  const checkedOn = options.today ?? today();
  const declarations: Declarations = { checkedOn, files: [], answers: {}, warnings: [] };

  const found = (paths: string[]) => paths.flatMap((path) => {
    const text = files(path);
    return typeof text === "string" ? [{ path, text }] : [];
  });
  const generic = found(DECLARATIONS_FILES);
  for (const skipped of generic.slice(1)) {
    declarations.warnings.push(`${skipped.path} is not read: ${generic[0].path} is.`);
  }
  const shorthand = found(SOVEREIGNTY_FILES).slice(0, 1);
  const inputs = [
    ...generic.slice(0, 1).map((item) => ({ path: item.path, parsed: parseText(item.path, item.text) })),
    ...shorthand.map((item) => {
      const parsed = parseText(item.path, item.text);
      return { path: item.path, parsed: "error" in parsed ? parsed : { content: sovereigntyAsDeclarations(parsed.content) } };
    }),
  ];

  for (const input of inputs) {
    const parsed: ParsedFile =
      "error" in input.parsed
        ? { file: { path: input.path, valid: false, errors: [input.parsed.error] }, answers: {}, warnings: [] }
        : parseDeclarationFile(input.path, input.parsed.content, checkedOn);
    declarations.files.push(parsed.file);
    declarations.warnings.push(...parsed.warnings);
    if (parsed.features && !declarations.features) declarations.features = parsed.features;
    for (const [frameworkId, answers] of Object.entries(parsed.answers)) {
      const target = (declarations.answers[frameworkId] ??= {});
      for (const [questionId, answer] of Object.entries(answers)) {
        if (target[questionId]) {
          declarations.warnings.push(`${input.path}: ${questionId} is also answered in ${target[questionId].file}, which is used.`);
          continue;
        }
        target[questionId] = answer;
      }
    }
  }
  return declarations;
}

/**
 * A reader over the declaration files of a repository tree, fetched once, so
 * loadDeclarations can run synchronously.
 */
export async function readDeclarationFiles(
  tree: string[],
  getFile: (path: string) => Promise<string | null>
): Promise<RepoFileReader> {
  const wanted = new Set([...DECLARATIONS_FILES, ...SOVEREIGNTY_FILES]);
  const present = tree.filter((path) => wanted.has(path));
  const contents = new Map<string, string | null>(
    await Promise.all(present.map(async (path) => [path, await getFile(path)] as const))
  );
  return (path) => contents.get(path);
}

export function getAnswer(decl: Declarations, frameworkId: string, questionId: string): DeclaredAnswer | undefined {
  return decl.answers[frameworkId]?.[questionId];
}

/** Every declared answer to one framework, in question order of the file. */
export function declaredAnswers(decl: Declarations, frameworkId: string): DeclaredAnswer[] {
  return Object.values(decl.answers[frameworkId] ?? {});
}

/** The same declarations with expiry judged again on another day, for an export made after the scan. */
export function withExpiry(decl: Declarations, on: string): Declarations {
  const answers = Object.fromEntries(
    Object.entries(decl.answers).map(([frameworkId, byQuestion]) => [
      frameworkId,
      Object.fromEntries(
        Object.entries(byQuestion).map(([questionId, answer]) => [
          questionId,
          { ...answer, expired: isExpired(answer.validUntil, on) },
        ])
      ),
    ])
  );
  const features = decl.features
    ? {
        functions: decl.features.functions.map((item) => ({ ...item, expired: isExpired(item.validUntil, on) })),
        standards: decl.features.standards.map((item) => ({ ...item, expired: isExpired(item.validUntil, on) })),
      }
    : undefined;
  return { ...decl, checkedOn: on, answers, ...(features ? { features } : {}) };
}
