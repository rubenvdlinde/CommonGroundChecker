import type { CheckResult } from "../types";

/**
 * A criterion that checks more than a file's presence, paired with the
 * developer.overheid.nl rule that checks the presence. When the file is
 * missing, the rule already counts that in the developer.overheid.nl
 * category, so the deeper criterion is left out of its own rating: the same
 * evidence never counts twice. It still shows, and still counts in the verdict.
 */
export const PRESENCE_RULE_OF: Record<string, string> = {
  license: "licensefile",
  publiccode: "publiccodefile",
};

/** The results with `countedUnder` set on a deeper criterion whose file the presence rule found missing. */
export function withRuleCounting(results: CheckResult[]): CheckResult[] {
  const byId = new Map(results.map((result) => [result.id, result]));
  return results.map((result) => {
    const ruleId = PRESENCE_RULE_OF[result.id];
    const rule = ruleId ? byId.get(ruleId) : undefined;
    if (!rule || rule.status === "pass" || result.status === "pass") return result;
    return { ...result, countedUnder: ruleId };
  });
}
