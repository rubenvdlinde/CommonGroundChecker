import Link from "next/link";
import { CATEGORY_WEIGHTS, criterionDocHref } from "@/lib/criteria";
import { DOCUMENTATION_CHECK_IDS } from "@/lib/checkers/documentation";
import { DOC_KIND_LIST } from "@/lib/documentation/docs";
import { HISTORY_MONTHS, MAX_EXTERNAL_LINKS } from "@/lib/documentation/rules";

const LINK = "text-cg-lightblue underline hover:text-cg-blue";
const H3 = "text-lg font-semibold text-gray-800";
const TEXT = "text-gray-700";

const CRITERIA: Record<(typeof DOCUMENTATION_CHECK_IDS)[number], { title: string; text: string }> = {
  documentation: {
    title: "Coverage",
    text: `which kinds exist: ${DOC_KIND_LIST}. Read from the paths and headings of the documentation, in English and Dutch.`,
  },
  docspublished: {
    title: "Published and working",
    text: `whether the documentation site answers and the links work. The checker visits the site and up to ${MAX_EXTERNAL_LINKS} external links, and resolves every relative link in the repository.`,
  },
  docsfreshness: {
    title: "Freshness",
    text: `whether the documentation keeps up with the code. The git history of the last ${HISTORY_MONTHS} months shows when the documentation and the code last changed, next to the last release.`,
  },
  docslanguage: {
    title: "Language",
    text: "whether the documentation is available in Dutch and in English. Dutch weighs most: municipalities are the audience.",
  },
};

/** The About section on documentation: why it matters, what the checker measures and what a supplier can do. */
export default function AboutDocumentation() {
  return (
    <div className="space-y-4">
      <p className={TEXT}>
        A municipality that reuses a component has to install it, configure it and explain it to its users. One that
        takes a component over from a supplier has to change it without the people who wrote it. Both depend on the
        documentation. A README that exists says little: the checker looks at what the documentation covers, whether
        people can reach it, whether it is current and whether it is in their language.
      </p>

      <div className="space-y-2">
        <h3 className={H3}>What the checker measures</h3>
        <p className={TEXT}>Four criteria in the category Software Quality, together the aspect Documentation:</p>
        <ul className="list-disc pl-6 space-y-1 text-gray-700">
          {DOCUMENTATION_CHECK_IDS.map((id) => (
            <li key={id}>
              <Link href={criterionDocHref(id)} className={LINK}>
                {CRITERIA[id].title}
              </Link>
              : {CRITERIA[id].text}
            </li>
          ))}
        </ul>
        <p className={TEXT}>
          Each criterion is rated from 0.5 to 5.5. The aspect rating is their mean, and it counts in Software Quality,{" "}
          {Math.round(CATEGORY_WEIGHTS["Software Quality"] * 100)}% of the overall rating. Coverage stays a mandatory
          criterion, as it was. It warns below half and never fails, so it does not change the verdict. The{" "}
          <Link href="/docs/maintainability#documentation" className={LINK}>
            rating guide
          </Link>{" "}
          gives every threshold.
        </p>
        <p className={TEXT}>
          What the repository says about its documentation depends on the commit only. A scan of an unchanged commit
          reuses it, the history included. The site, the links and the last release change without a commit, so every
          scan checks them again. An answer per address is kept for six hours.
        </p>
      </div>

      <div className="space-y-2">
        <h3 className={H3}>What a supplier can do</h3>
        <ul className="list-disc pl-6 space-y-1 text-gray-700">
          <li>Write the kinds that are missing, each under a clear heading or in a folder with that name.</li>
          <li>
            Publish the documentation on a site and name it under description.&lt;language&gt;.documentation in
            publiccode.yml.
          </li>
          <li>Run a link checker in CI and update the documentation in the same pull request as the code.</li>
          <li>Write at least the user and administrator documentation in Dutch.</li>
          <li>
            Documentation in another repository or on a portal: declare it in the docs section of{" "}
            <Link href="/docs/declarations#docs" className={LINK}>
              declarations.yml
            </Link>
            , with evidence links. A measurement that finds documentation counts over a declaration. Where the
            checker finds nothing, the declaration counts. A declared site is visited, so whether it answers is
            measured.
          </li>
        </ul>
      </div>
    </div>
  );
}
