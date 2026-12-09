import {
  QUESTION_TYPE_LABELS,
  SOURCE_LABELS,
  type AnswerSource,
  type ObjectiveQuestions,
  type ProvenanceLine,
  type QuestionType,
  type SourceCounts,
  type TypeCounts,
} from "@/lib/frameworks/answerSource";

/** A marker per source, so the source never rests on colour alone. */
const MARKERS: Record<AnswerSource, string> = {
  measured: "●",
  signal: "◐",
  declared: "○",
  unknown: "?",
  "not-applicable": "-",
};

/** A labelled chip for where an answer comes from, or the type of a question. */
export function SourceChip({ source, label, count }: { source: AnswerSource; label?: string; count?: number }) {
  return (
    <span
      data-source={source}
      className="answer-source inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-1.5 text-xs font-semibold"
    >
      <span aria-hidden="true">{MARKERS[source]}</span>
      {count !== undefined ? `${count} ` : ""}
      {label ?? SOURCE_LABELS[source]}
    </span>
  );
}

const TYPE_ORDER: QuestionType[] = ["measured", "signal", "declared"];
const SOURCE_ORDER: AnswerSource[] = ["measured", "signal", "declared", "unknown", "not-applicable"];

/** "2 measured · 2 signal · 2 declared", one chip per question type. */
export function TypeCountChips({ counts }: { counts: TypeCounts }) {
  return (
    <span className="inline-flex flex-wrap items-center gap-1">
      {TYPE_ORDER.map((type, index) => (
        <span key={type} className="inline-flex items-center gap-1">
          {index > 0 && (
            <>
              <span className="sr-only">, </span>
              <span aria-hidden="true" className="text-gray-500">·</span>
            </>
          )}
          <SourceChip source={type} count={counts[type]} />
        </span>
      ))}
    </span>
  );
}

/** The counts per answer source of a scan: measured, signal, declared, unknown, not applicable. */
export function SourceCountChips({ counts, label }: { counts: SourceCounts; label: string }) {
  return (
    <ul aria-label={label} className="flex flex-wrap items-center gap-1">
      {SOURCE_ORDER.map((source) => (
        <li key={source}>
          <SourceChip source={source} count={counts[source]} />
        </li>
      ))}
    </ul>
  );
}

/** "measured: <answer>", "signal: <answer>", "declared: <answer> (evidence to follow)", each with its evidence. */
export function ProvenanceLines({ lines, unknown }: { lines: ProvenanceLine[]; unknown?: boolean }) {
  if (lines.length === 0) {
    return unknown ? (
      <p className="mt-1 text-xs">
        <SourceChip source="unknown" />
      </p>
    ) : null;
  }
  return (
    <div className="mt-1 space-y-1">
      {lines.map((line) => (
        <div key={`${line.source}-${line.text}`} className="text-xs text-gray-700">
          <p>
            <SourceChip source={line.source} />
            <span className="sr-only">: </span>
            <span className="ml-1">{line.text}</span>
          </p>
          {line.evidence.length > 0 && (
            <ul className="mt-0.5 list-disc pl-4 text-gray-600">
              {line.evidence.map((item) => (
                <li key={item} className="break-words">
                  {item}
                </li>
              ))}
            </ul>
          )}
        </div>
      ))}
    </div>
  );
}

/**
 * Every question of a framework grouped by objective, with its type and, for a
 * measured or signal question, what the checker looks at. Collapsed until opened.
 */
export function QuestionList({
  groups,
  summary,
  showObjectiveId = true,
}: {
  groups: ObjectiveQuestions[];
  summary: string;
  /** Off for a framework whose objective ids are slugs of their titles */
  showObjectiveId?: boolean;
}) {
  return (
    <details className="rounded border border-gray-200 bg-white p-2">
      <summary className="cursor-pointer py-3.5 lg:py-0 text-sm text-cg-lightblue focus-visible:outline focus-visible:outline-2 focus-visible:outline-cg-lightblue">
        {summary}
      </summary>
      <div className="mt-2 space-y-4">
        {groups.map((group) => (
          <div key={group.objective.id} className="space-y-1">
            <h4 className="flex flex-wrap items-center gap-2 text-sm font-semibold text-gray-800">
              {showObjectiveId ? `${group.objective.id} ${group.objective.title}` : group.objective.title}
              <TypeCountChips counts={group.counts} />
            </h4>
            <ul className="divide-y divide-gray-100 border-y border-gray-100 text-sm">
              {group.questions.map((question) => (
                <li key={question.id} className="py-1">
                  <p className="flex flex-wrap items-baseline gap-2 text-gray-800">
                    <span className="font-semibold">{question.id}</span>
                    <span>{question.title}</span>
                    <SourceChip source={question.type} label={QUESTION_TYPE_LABELS[question.type]} />
                  </p>
                  {question.measures && (
                    <p className="text-xs text-gray-700">The checker looks at: {question.measures}</p>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </details>
  );
}
