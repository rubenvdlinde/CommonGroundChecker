/**
 * Scrubs credentials from tool output before the runner logs or stores it:
 * every secret value it holds (exact match), JWT-shaped strings and GitHub
 * tokens. Values shorter than MIN_SECRET_LENGTH are not matched exactly, so a
 * fixed development login such as admin/admin does not blank every "admin".
 */
export const REDACTED = "[redacted]";
export const MIN_SECRET_LENGTH = 8;

const PATTERNS: RegExp[] = [
  // GitHub tokens: classic, OAuth, user-to-server, server-to-server, refresh and fine-grained
  /\b(?:gh[opsur]_[A-Za-z0-9_.-]{16,}|github_pat_[A-Za-z0-9_]{20,})/g,
  // A JWT: three base64url segments, the first one a JSON header
  /\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}/g,
  // Part of a JWT: a header or payload run, or two long base64url segments
  /\beyJ[A-Za-z0-9_-]{16,}/g,
  /\b[A-Za-z0-9_-]{24,}\.[A-Za-z0-9_-]{16,}\b/g,
];

/** Names of environment variables whose values are secrets. */
const SECRET_NAME = /TOKEN|SECRET|PASSWORD|PASSWD|PASS$|AUTH|CREDENTIAL|API_?KEY|PRIVATE/i;

export class Redactor {
  private readonly secrets = new Set<string>();

  /** Adds values to match exactly; short and empty values are ignored. */
  add(...values: Array<string | null | undefined>): this {
    for (const value of values) {
      if (value && value.length >= MIN_SECRET_LENGTH) this.secrets.add(value);
    }
    return this;
  }

  /** Adds the values of the environment variables whose names say they are secrets. */
  addEnvironment(env: Record<string, string | undefined>): this {
    for (const [name, value] of Object.entries(env)) if (SECRET_NAME.test(name)) this.add(value);
    return this;
  }

  redact(text: string): string {
    let out = text;
    // Longest first, so a secret that contains another is replaced whole.
    for (const secret of [...this.secrets].sort((a, b) => b.length - a.length)) out = out.split(secret).join(REDACTED);
    for (const pattern of PATTERNS) out = out.replace(pattern, REDACTED);
    return out;
  }
}
