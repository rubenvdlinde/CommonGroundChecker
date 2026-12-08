/**
 * Which answer counts when a scan measured a question and a supplier declared
 * it. One rule for every framework, in the rating and in the CycloneDX export:
 *
 * - Fully measured (the question is measurable and the scan measured it): the
 *   measurement counts. A declaration that says otherwise is kept as a
 *   contradiction, a counter claim in CycloneDX.
 * - Partly measured (the scan has a signal, not the answer): the declaration
 *   counts, and the signal is shown next to it.
 * - Declaration only: the declaration counts.
 *
 * An expired declaration counts as no declaration.
 */

export type MeasurementConfidence = "measured" | "partial";

export interface PrecedenceInput {
  measured?: { answerId: string; confidence: MeasurementConfidence } | null;
  /** A declaration that has not expired and gives a valid answer (or not-applicable) */
  declared?: { answerId: string } | null;
}

export interface PrecedenceOutcome {
  answerId: string | null;
  provenance: "measured" | "partial" | "declared" | "unknown";
  /** A fully measured answer and a declaration that gives another answer */
  contradiction: boolean;
}

/** Whether a measurement is the answer rather than a signal. */
export function measurementWins(confidence: MeasurementConfidence | undefined): boolean {
  return confidence === "measured";
}

/** The answer that counts and where it comes from. */
export function resolveAnswer({ measured, declared }: PrecedenceInput): PrecedenceOutcome {
  if (measured && measurementWins(measured.confidence)) {
    return { answerId: measured.answerId, provenance: "measured", contradiction: !!declared && declared.answerId !== measured.answerId };
  }
  if (declared) return { answerId: declared.answerId, provenance: "declared", contradiction: false };
  if (measured) return { answerId: measured.answerId, provenance: "partial", contradiction: false };
  return { answerId: null, provenance: "unknown", contradiction: false };
}
