import Link from "next/link";
import { FEATURE_STATUS_LABEL } from "@/lib/features/claims";
import type { LandscapeComponent } from "@/lib/functionalities/overlap";
import { componentHref } from "@/lib/routes";

/**
 * The components that provide a functionality, linked to their page when they
 * have one. With a functionality, each shows whether it is declared by the
 * supplier or curated by the checker, and its verification status when known.
 */
export default function LandscapeComponentLinks({
  components,
  analysed,
  functionality,
}: {
  components: LandscapeComponent[];
  analysed: Set<string>;
  functionality?: string;
}) {
  return (
    <ul className="flex flex-wrap gap-2">
      {components.map((component) => {
        const key = `${component.owner}/${component.name}`;
        const label = component.displayName ?? key;
        const className =
          "inline-flex min-h-[44px] items-center rounded-full border px-3 text-xs font-semibold sm:min-h-[32px]";
        const status = functionality ? component.statuses?.[functionality] : undefined;
        const note = functionality
          ? [component.source === "curated" ? "curated" : component.source === "declarations" ? "declared" : null, status ? FEATURE_STATUS_LABEL[status].toLowerCase() : null]
              .filter(Boolean)
              .join(", ")
          : "";
        return (
          <li key={key} className="inline-flex items-center gap-1">
            {analysed.has(key) ? (
              <Link
                href={componentHref(component.owner, component.name)}
                className={`${className} border-cg-lightblue/40 bg-cg-lightblue/10 text-cg-blue hover:border-cg-lightblue`}
              >
                {label}
              </Link>
            ) : (
              <span className={`${className} border-gray-300 bg-white text-gray-600`}>{label} (not scanned yet)</span>
            )}
            {note && <span className="text-xs text-gray-500">{note}</span>}
          </li>
        );
      })}
    </ul>
  );
}
