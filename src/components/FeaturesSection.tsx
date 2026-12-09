import Link from "next/link";
import {
  CLAIM_SOURCE_LABEL,
  FEATURE_STATUS_LABEL,
  withCuratedFunctions,
  type FeatureReport,
  type FeatureStatus,
} from "@/lib/features/claims";
import { functionalityHref } from "@/lib/routes";

const SECTION_CLASS = "bg-white rounded-2xl border border-gray-200 shadow-sm p-6 space-y-4";
const DOCS_HREF = "/docs/declarations#features";

const STATUS_CLASS: Record<FeatureStatus, string> = {
  verified: "border-green-300 bg-green-50 text-green-900",
  partly: "border-amber-300 bg-amber-50 text-amber-900",
  "not-verifiable": "border-gray-300 bg-gray-50 text-gray-700",
  contradicted: "border-red-300 bg-red-50 text-red-900",
};

function StatusPill({ status }: { status: FeatureStatus }) {
  return (
    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-semibold ${STATUS_CLASS[status]}`}>
      {FEATURE_STATUS_LABEL[status]}
    </span>
  );
}

/**
 * The Features block of a component page: the standards and GEMMA functions
 * the component provides, where each claim comes from and how it was verified.
 */
export default function FeaturesSection({
  report,
  curated,
  functionNames,
}: {
  /** Null when the latest analysis has no features result */
  report: FeatureReport | null;
  /** The functionalities the component list curates, the fallback for a supplier that declares none */
  curated: string[];
  functionNames: Record<string, string>;
}) {
  const merged = withCuratedFunctions(report, curated, functionNames);
  return (
    <section aria-labelledby="features-heading" className={SECTION_CLASS}>
      <h3 id="features-heading" className="text-lg font-semibold text-gray-800">
        Features
      </h3>
      <p className="text-sm text-gray-700">
        What the component provides, as its supplier declares it, and what the checker could verify. Features are
        informative: they do not count in the rating.{" "}
        <Link href={DOCS_HREF} className="text-cg-lightblue hover:underline">
          How to declare features
        </Link>
      </p>
      {!report && (
        <p className="text-sm text-gray-600">The latest scan ran before the checker verified features.</p>
      )}

      <div className="space-y-2">
        <h4 className="text-sm font-semibold text-gray-800">Standards</h4>
        {merged.standards.length === 0 ? (
          <p className="text-sm text-gray-600">No standard is declared or found in an OpenAPI file.</p>
        ) : (
          <ul className="space-y-3 text-sm">
            {merged.standards.map((claim) => (
              <li key={claim.id} className="space-y-1">
                <p className="flex flex-wrap items-center gap-2">
                  <span className="font-medium text-gray-800">
                    {claim.name}
                    {claim.version ? ` ${claim.version}` : ""}
                  </span>
                  <StatusPill status={claim.status} />
                  <span className="text-xs text-gray-500">{CLAIM_SOURCE_LABEL[claim.source]}</span>
                </p>
                <p className="break-words text-gray-700">{claim.reason}</p>
                {claim.operations && claim.operations.missing.length > 0 && (
                  <details>
                    <summary className="min-h-[44px] cursor-pointer py-1 text-xs text-gray-600 sm:min-h-0">
                      Operations of the official specification the file does not have ({claim.operations.total - claim.operations.present})
                    </summary>
                    <ul className="list-disc pl-5 font-mono text-xs text-gray-700">
                      {claim.operations.missing.map((operation) => (
                        <li key={operation} className="break-all">{operation}</li>
                      ))}
                    </ul>
                  </details>
                )}
                {claim.reference && (
                  <p className="text-xs text-gray-500">
                    Compared with{" "}
                    <a href={claim.reference.url} className="text-cg-lightblue hover:underline">
                      the official specification {claim.reference.version}
                    </a>{" "}
                    of {claim.reference.publisher}.
                  </p>
                )}
                {claim.conformance.length > 0 && (
                  <p className="text-xs text-gray-500">
                    Conformance tests exist: {claim.conformance.map((suite) => suite.name).join(", ")}. The benchmark
                    runs them against a running instance; a scan does not.
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="space-y-2">
        <h4 className="text-sm font-semibold text-gray-800">GEMMA functions</h4>
        {merged.functions.length === 0 ? (
          <p className="text-sm text-gray-600">No GEMMA function is declared or curated.</p>
        ) : (
          <ul className="space-y-2 text-sm">
            {merged.functions.map((claim) => (
              <li key={claim.id} className="space-y-1">
                <p className="flex flex-wrap items-center gap-2">
                  <Link href={functionalityHref(claim.id)} className="font-medium text-cg-lightblue hover:underline">
                    {claim.name}
                  </Link>
                  <StatusPill status={claim.status} />
                  <span className="text-xs text-gray-500">{CLAIM_SOURCE_LABEL[claim.source]}</span>
                </p>
                <p className="break-words text-gray-700">{claim.reason}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
      {merged.warnings.length > 0 && (
        <ul className="list-disc pl-5 text-xs text-amber-900">
          {merged.warnings.map((warning) => (
            <li key={warning}>{warning}</li>
          ))}
        </ul>
      )}
    </section>
  );
}
