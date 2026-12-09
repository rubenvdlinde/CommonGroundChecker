import Link from "next/link";
import { describeComponentStandard, type ComponentStandard } from "@/lib/componentStandards";
import { functionalityHref } from "@/lib/routes";

/** One titled panel of the compare page. */
export function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="min-w-0 space-y-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6">
      <h3 className="text-lg font-semibold text-cg-blue">{title}</h3>
      {children}
    </section>
  );
}

/** Functionalities linked to their page, each with an optional note such as its status. */
export function FunctionalityList({
  ids,
  names,
  empty,
  notes = {},
}: {
  ids: string[];
  names: Record<string, string>;
  empty: string;
  notes?: Record<string, string>;
}) {
  if (ids.length === 0) return <p className="text-sm text-gray-500">{empty}</p>;
  return (
    <ul className="space-y-1 text-sm">
      {ids.map((id) => (
        <li key={id}>
          <Link href={functionalityHref(id)} className="inline-flex min-h-[44px] items-center break-words text-cg-lightblue hover:underline sm:min-h-0">
            {names[id] ?? id}
          </Link>
          {notes[id] && <span className="block text-xs text-gray-500">{notes[id]}</span>}
        </li>
      ))}
    </ul>
  );
}

export function StandardList({ standards, empty }: { standards: ComponentStandard[]; empty: string }) {
  if (standards.length === 0) return <p className="text-sm text-gray-500">{empty}</p>;
  return (
    <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700">
      {standards.map((standard) => (
        <li key={standard.id}>{describeComponentStandard(standard)}</li>
      ))}
    </ul>
  );
}
