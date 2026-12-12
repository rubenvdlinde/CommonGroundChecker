/**
 * Nextcloud settings a benchmark run applies before the load, such as a
 * feature flag: `system:<key>=<value>:<type>` for config.php through
 * `occ config:system:set`, and `app:<appid>:<key>=<value>` through
 * `occ config:app:set`. Every part is checked against an allow-list and goes
 * to occ as its own argument, never through a shell. A run with settings
 * records them, so it can never pass as a default run.
 */

export type SystemConfigType = "boolean" | "integer" | "float" | "string";

export type NextcloudConfigEntry =
  | { scope: "system"; key: string; value: string; type: SystemConfigType }
  | { scope: "app"; app: string; key: string; value: string };

const KEY = "[A-Za-z0-9_][A-Za-z0-9_.-]{0,99}";
const VALUE = "[A-Za-z0-9_.,/@+-]{0,200}";
const APP = "[a-z0-9_]{1,64}";
const SYSTEM_ENTRY = new RegExp(`^system:(${KEY})=(${VALUE}):(boolean|integer|float|string)$`);
const APP_ENTRY = new RegExp(`^app:(${APP}):(${KEY})=(${VALUE})$`);

function checkTyped(value: string, type: SystemConfigType): string | null {
  if (type === "boolean" && value !== "true" && value !== "false") return "a boolean is true or false";
  if (type === "integer" && !/^-?\d{1,18}$/.test(value)) return "not an integer";
  if (type === "float" && !/^-?\d{1,18}(\.\d{1,18})?$/.test(value)) return "not a number";
  return null;
}

/** One entry, or the reason it is refused. */
export function parseNextcloudConfigEntry(raw: string): NextcloudConfigEntry | { error: string } {
  const system = SYSTEM_ENTRY.exec(raw);
  if (system) {
    const [, key, value, type] = system;
    const wrong = checkTyped(value, type as SystemConfigType);
    return wrong ? { error: `${raw}: ${wrong}` } : { scope: "system", key, value, type: type as SystemConfigType };
  }
  const app = APP_ENTRY.exec(raw);
  if (app) return { scope: "app", app: app[1], key: app[2], value: app[3] };
  return {
    error: `${raw}: expected system:<key>=<value>:<boolean|integer|float|string> or app:<appid>:<key>=<value>, with letters, digits and _ . - in keys and _ . , / @ + - in values`,
  };
}

/** Every entry of a list separated by whitespace or commas between entries; throws on the first refused one. */
export function parseNextcloudConfig(raw: string): NextcloudConfigEntry[] {
  const entries: NextcloudConfigEntry[] = [];
  for (const part of raw.split(/\s+/).filter(Boolean)) {
    const parsed = parseNextcloudConfigEntry(part);
    if ("error" in parsed) throw new Error(`nextcloud-config: ${parsed.error}`);
    entries.push(parsed);
  }
  return entries;
}

/** The occ arguments that set one entry, each its own argument. */
export function occArgs(entry: NextcloudConfigEntry): string[] {
  return entry.scope === "system"
    ? ["config:system:set", entry.key, `--value=${entry.value}`, `--type=${entry.type}`]
    : ["config:app:set", entry.app, entry.key, `--value=${entry.value}`];
}

/** The entries in words, such as "openregister.lean_boot=true (system), openregister:foo=bar (app)". */
export function describeNextcloudConfig(entries: NextcloudConfigEntry[] | undefined | null): string {
  if (!entries || entries.length === 0) return "default";
  return entries.map((entry) => (entry.scope === "system" ? `${entry.key}=${entry.value} (system)` : `${entry.app}:${entry.key}=${entry.value} (app)`)).join(", ");
}
