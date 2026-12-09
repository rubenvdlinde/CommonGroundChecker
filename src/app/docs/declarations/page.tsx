import type { Metadata } from "next";
import Link from "next/link";
import { criterionDocHref } from "@/lib/criteria";
import { EXAMPLE_DECLARATIONS } from "@/lib/declarations/example";
import { CSF, SEAL_LEVELS } from "@/lib/frameworks/csf";
import { SFPC, SFPC_LEVEL_WEIGHTS, SFPC_SOURCE } from "@/lib/frameworks/sfpc";
import { SFPC_DOC_HREF } from "@/lib/sfpc/docs";
import { DOCS } from "@/lib/frameworks/docs";
import { PARTLY_OPERATIONS, VERIFIED_FIELDS, VERIFIED_OPERATIONS } from "@/lib/features/claims";
import { CONFORMANCE_SUITES } from "@/lib/features/conformance";
import { REFERENCE_SPECS, referenceVersions } from "@/lib/features/references";
import { FEATURES_TEMPLATE_FILE } from "@/lib/features/template";
import { STANDARD_FAMILIES } from "@/lib/standards";

export const metadata: Metadata = {
  title: "Declarations | Common Ground Component Checker",
  description: "Answer in your own repository what the checker cannot measure, with a small, dated YAML file.",
};

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const TEMPLATE_HREF = `${BASE_PATH}/frameworks/csf-declarations-template.yml`;
const STANDARD_HREF = `${BASE_PATH}/frameworks/csf.cdx.json`;
const SFPC_TEMPLATE_HREF = `${BASE_PATH}/frameworks/sfpc-declarations-template.yml`;
const SFPC_STANDARD_HREF = `${BASE_PATH}/frameworks/sfpc.cdx.json`;
const DOCS_TEMPLATE_HREF = `${BASE_PATH}/frameworks/docs-declarations-template.yml`;
const DOCS_STANDARD_HREF = `${BASE_PATH}/frameworks/docs.cdx.json`;
const FEATURES_TEMPLATE_HREF = `${BASE_PATH}/frameworks/${FEATURES_TEMPLATE_FILE}`;
const COMPARED_STANDARDS = STANDARD_FAMILIES.map((family) => ({ family, versions: referenceVersions(family.id) })).filter(
  (item) => item.versions.length > 0
);
const REFERENCE_SOURCES = [...new Set(REFERENCE_SPECS.map((spec) => spec.repository))];
const percent = (share: number) => `${Math.round(share * 100)}%`;

const h2 = "text-2xl font-bold text-cg-blue";
const p = "text-gray-700";
const link = "text-cg-lightblue hover:underline";
const code = "overflow-x-auto rounded-lg bg-gray-50 border border-gray-200 p-3 text-xs text-gray-800";

function measurabilityCounts(questions: typeof CSF.questions) {
  return questions.reduce(
    (counts, question) => ({ ...counts, [question.measurability]: counts[question.measurability] + 1 }),
    { measurable: 0, partly: 0, declaration: 0 }
  );
}

const MEASURABILITY_COUNTS = measurabilityCounts(CSF.questions);
const SFPC_COUNTS = measurabilityCounts(SFPC.questions);
const SFPC_LEVEL_COUNTS = (["MUST", "SHOULD", "MAY"] as const).map(
  (level) => [level, SFPC.questions.filter((question) => question.level === level).length] as const
);

/** How a supplier answers, in its own repository, the questions the checker cannot measure. */
export default function DeclarationsPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <section className="space-y-3">
        <Link href="/docs" className="inline-flex items-center min-h-[44px] text-sm text-cg-lightblue hover:underline">
          ← Rating guide
        </Link>
        <h1 className="text-3xl font-bold text-cg-blue">Declarations</h1>
        <p className={p}>
          Some questions only you can answer. Where is your company based? Who handles support, and from where?
          Who decides on a release? The checker cannot read that from your code.
        </p>
        <p className={p}>
          Answer them once, in a file called <code>declarations.yml</code> in your repository. Every municipality
          then reads the same dated answers, with your evidence next to them, and nobody has to send you the same
          questionnaire again.
        </p>
      </section>

      <section aria-labelledby="file" className="space-y-3">
        <h2 id="file" className={h2}>The file</h2>
        <p className={p}>
          Put <code>declarations.yml</code> at the root of the repository, or in <code>.github</code>. The checker
          reads it on every scan of the branch or tag it scans.
        </p>
        <ul className="list-disc pl-5 space-y-1 text-gray-700">
          <li>
            <code>schema-version</code>: the version of the format, now <code>&quot;1.0&quot;</code>.
          </li>
          <li>
            <code>last-reviewed</code>: the day you last checked every answer, as YYYY-MM-DD.
          </li>
          <li>
            <code>declared-by</code>: your organisation. Each answer can name its own instead.
          </li>
          <li>
            One section per framework, keyed by its id. <code>csf</code> holds the answers to the EU Cloud
            Sovereignty Framework, <code>sfpc</code> the answers to the Standard for Public Code.
          </li>
        </ul>
        <p className={p}>Per question you give:</p>
        <ul className="list-disc pl-5 space-y-1 text-gray-700">
          <li>
            <code>answer</code>: in <code>csf</code> the number of the answer you choose, 1 to 5; in{" "}
            <code>sfpc</code> one of <code>met</code>, <code>partly</code> or <code>not-met</code>. Or{" "}
            <code>not-applicable</code> when the question does not apply to the software, such as the questions
            about hardware.
          </li>
          <li>
            <code>evidence</code>: public https links that back the answer, each as a URL or with a{" "}
            <code>title</code>.
          </li>
          <li>
            <code>declared-by</code> and <code>declared-at</code>: who answered, and on which day. They default to
            the file&apos;s <code>declared-by</code> and <code>last-reviewed</code>.
          </li>
          <li>
            <code>valid-until</code>: the last day the answer holds.
          </li>
          <li>
            <code>note</code>: anything a reader should know.
          </li>
        </ul>
        <p className={p}>
          A file with only the CSF answers can also be called <code>sovereignty.yml</code>. It has the same header,
          with the question ids at the top level instead of under <code>csf</code>. When both files answer a
          question, <code>declarations.yml</code> counts.
        </p>
      </section>

      <section aria-labelledby="csf" className="space-y-3">
        <h2 id="csf" className={h2}>The CSF section</h2>
        <p className={p}>
          The European Commission&apos;s Cloud Sovereignty Framework asks {CSF.questions.length} questions in{" "}
          {CSF.objectives.length} objectives. Every question has fixed answers, and every answer is worth points and
          a SEAL level from 0 to 4. The overall SEAL level of an offer is the lowest level of any objective. The
          Commission&apos;s calculator leaves an unanswered question out of that minimum, and so does the checker. It
          shows how many questions each SEAL rests on. An unanswered question still counts as 0 points in the rating.
        </p>
        <ul className="list-disc pl-5 space-y-1 text-gray-700">
          {SEAL_LEVELS.map((level) => (
            <li key={level.id}>
              <strong>
                {level.id} {level.title}
              </strong>
              : {level.description}
            </li>
          ))}
        </ul>
        <p className={p}>
          The checker measures {MEASURABILITY_COUNTS.measurable} questions, sees a signal for{" "}
          {MEASURABILITY_COUNTS.partly} more, and leaves {MEASURABILITY_COUNTS.declaration} to you. The questions
          come from the calculator of 1 June 2026. {CSF.idNote}
        </p>
        <p className={p}>
          Is your repository on a forge outside the EU, with a public mirror on an EU forge? Link the mirror from the
          README or publiccode.yml, or answer SOV-4.5 with the mirror URL as evidence. The checker then raises SOV-4.5
          from answer 1 to answer 2.{" "}
          <Link href={criterionDocHref("sov-4")} className={link}>
            Which forges count as EU forges
          </Link>
          .
        </p>
        <pre className="overflow-x-auto rounded-lg bg-gray-100 p-3 text-xs">
          {`csf:
  SOV-4.5:
    answer: 2
    evidence:
      - https://codeberg.org/example/app`}
        </pre>
        <p className={p}>
          Sources:{" "}
          {CSF.sources.map((source, index) => (
            <span key={source.url}>
              {index > 0 && ", "}
              <a href={source.url} className={link} rel="noopener noreferrer">
                {source.title}
              </a>{" "}
              ({source.published})
            </span>
          ))}
          .
        </p>
      </section>

      <section aria-labelledby="sfpc" className="space-y-3">
        <h2 id="sfpc" className={h2}>The Standard for Public Code section</h2>
        <p className={p}>
          The Foundation for Public Code&apos;s Standard for Public Code, version {SFPC.version} of{" "}
          {SFPC_SOURCE.published}, has {SFPC.objectives.length} criteria with {SFPC.questions.length} requirements:{" "}
          {SFPC_LEVEL_COUNTS.map(([level, count]) => `${count} ${level}`).join(", ")}. You answer a requirement with{" "}
          <code>met</code>, <code>partly</code>, <code>not-met</code> or <code>not-applicable</code>. A requirement id
          is the criterion and the place of the requirement in its list, for example{" "}
          <code>require-review-of-contributions.2</code>.
        </p>
        <p className={p}>
          The checker measures {SFPC_COUNTS.measurable} requirements, sees a signal for {SFPC_COUNTS.partly} more, and
          leaves {SFPC_COUNTS.declaration} to you. A measurement counts over your answer. A signal does not: your answer
          replaces it. Leave an answer out and the requirement counts as not met.
        </p>
        <p className={p}>
          A MUST weighs {SFPC_LEVEL_WEIGHTS.MUST}, a SHOULD {SFPC_LEVEL_WEIGHTS.SHOULD} and a MAY{" "}
          {SFPC_LEVEL_WEIGHTS.MAY}: a MAY shows, but never counts. A requirement you declare not applicable is left out of
          the score. See{" "}
          <Link href={SFPC_DOC_HREF} className={link}>
            how the Standard for Public Code is rated
          </Link>
          .
        </p>
        <pre className={code}>
          <code>{`sfpc:
  require-review-of-contributions.2:
    answer: met
    evidence:
      - url: https://github.com/example/component/blob/main/CONTRIBUTING.md#review
        title: Review checklist
  bundle-policy-and-source-code.1:
    answer: not-applicable
    note: A generic register; no policy is executed in the code.`}</code>
        </pre>
        <p className={p}>
          Source:{" "}
          <a href={SFPC_SOURCE.url} className={link} rel="noopener noreferrer">
            {SFPC_SOURCE.title}
          </a>
          , extracted from release tag {SFPC_SOURCE.tag} of the{" "}
          <a href={SFPC_SOURCE.repository} className={link} rel="noopener noreferrer">
            Standard&apos;s repository
          </a>
          . {SFPC.idNote}
        </p>
        <p className={p}>
          <a href={SFPC_TEMPLATE_HREF} className={link} download>
            Download the Standard for Public Code template
          </a>
        </p>
      </section>

      <section aria-labelledby="docs" className="space-y-3">
        <h2 id="docs" className={h2}>The documentation section</h2>
        <p className={p}>
          The checker measures documentation in your repository: which kinds exist, whether the site answers and the
          links work, whether it keeps up with the code, and whether it is in Dutch and English. Documentation that
          lives elsewhere, in a separate repository or on a portal, it cannot see. Declare it in the docs section,
          with evidence links. The questions are{" "}
          {DOCS.questions.map((question, index) => (
            <span key={question.id}>
              {index > 0 ? (index === DOCS.questions.length - 1 ? " and " : ", ") : ""}
              <code>{question.id}</code>
            </span>
          ))}
          . You answer with <code>met</code>, <code>partly</code>, <code>not-met</code> or <code>not-applicable</code>.
        </p>
        <p className={p}>
          Where the checker finds the documentation, the measurement counts. Where it finds nothing, your answer
          counts. A declared site is visited, so whether it answers is measured. Declare <code>coverage.api</code>{" "}
          not applicable for a component without an API: it then does not count.
        </p>
        <pre className={code}>
          <code>{`docs:
  coverage.user:
    answer: met
    evidence:
      - url: https://handleiding.example.nl/gebruikers
        title: User guide on the supplier's portal
  published.site:
    answer: met
    evidence:
      - https://handleiding.example.nl
  language.nl:
    answer: met
    evidence:
      - https://handleiding.example.nl/gebruikers`}</code>
        </pre>
        <p className={p}>
          <Link href={criterionDocHref("documentation")} className={link}>
            How documentation is measured
          </Link>
          {" · "}
          <a href={DOCS_TEMPLATE_HREF} className={link} download>
            Download the documentation template
          </a>
        </p>
      </section>

      <section aria-labelledby="features" className="space-y-3">
        <h2 id="features" className={h2}>The features section</h2>
        <p className={p}>
          List what your component provides, so it can be compared with others on the same terms. Two kinds of feature
          go here. Functions are GEMMA application services, the list municipalities already use for their landscape.
          Standards are the API standards you implement, with the version.
        </p>
        <p className={p}>
          Features are informative. They do not count in any rating. The checker verifies each one and shows declared
          and verified side by side, on your component page, on the compare page and on{" "}
          <Link href="/functionalities" className={link}>
            the functionalities page
          </Link>
          .
        </p>
        <pre className={code}>
          <code>{`features:
  functions:
    - id: registreren-en-delen-van-zaken
      standards: [zgw-zaken]
    - id: beheren-van-zaken
      evidence:
        - url: https://github.com/example/component/blob/main/docs/cases.md
          title: Handling cases
  standards:
    - id: zgw-zaken
      version: "1.5.1"
      openapi: src/zaken/openapi.yaml
    - id: objects-api
      version: "2.x"`}</code>
        </pre>
        <h3 className="text-lg font-semibold text-gray-800">How the checker verifies a standard</h3>
        <p className={p}>
          The checker finds your OpenAPI file of the standard by its title or its paths, or takes the file you name under{" "}
          <code>openapi</code>. It compares that file with the official specification of the version you declare. It
          counts the operations of the official file that yours has, and the fields the official file requires in a
          request body.
        </p>
        <ul className="list-disc space-y-1 pl-5 text-gray-700">
          <li>
            Verified: at least {percent(VERIFIED_OPERATIONS)} of the operations and {percent(VERIFIED_FIELDS)} of the
            required fields, and your file states the same version.
          </li>
          <li>Partly verified: at least {percent(PARTLY_OPERATIONS)} of the operations, or your file states another version.</li>
          <li>Contradicted: fewer than {percent(PARTLY_OPERATIONS)} of the operations.</li>
          <li>
            Not verifiable: no official specification of that version, no OpenAPI file in the repository, or a
            standard without an OpenAPI specification, such as StUF or DiWoo.
          </li>
        </ul>
        <p className={p}>
          The checker compares{" "}
          {COMPARED_STANDARDS.map((item) => `${item.family.name} (${item.versions.join(", ")})`).join("; ")}. The
          official files come from {REFERENCE_SOURCES.join(", ")}, each read at a fixed commit. A version such as{" "}
          <code>2.x</code> is compared with the highest version of that series.
        </p>
        <p className={p}>
          Your file can be generated at run time. Then the checker finds nothing to compare, and the standard shows as
          not verifiable. Commit the generated file, or name it under <code>openapi</code>.
        </p>
        <h3 className="text-lg font-semibold text-gray-800">Conformance tests</h3>
        <p className={p}>
          For some standards VNG Realisatie publishes tests you can run against a working instance:{" "}
          {CONFORMANCE_SUITES.map((suite) => suite.name).join(" and ")}, Postman collections run with Newman. The checker
          lists them with every claim of those standards. A scan reads code and does not start your component, so the
          benchmark runs them. A passing run verifies the claim. A failing run lowers a verified claim to partly.
        </p>
        <h3 className="text-lg font-semibold text-gray-800">How the checker verifies a function</h3>
        <p className={p}>
          A function is verified when one of its evidence links resolves, to documentation or to code. A link to a file in
          your own repository is checked against the scanned code. A function is also verified when it goes through a
          standard that is verified, for example registering and sharing cases through the Zaken API. Without either, it
          shows as declared only.
        </p>
        <p className={p}>
          Without a features section, the checker uses its own list of functions from the component list. It marks those
          as curated by the checker. Your declaration replaces that list. Standards also come from{" "}
          <code>supports</code> in publiccode.yml and from the version your OpenAPI file states, when you do not
          declare them here.
        </p>
        <p className={p}>
          <a href={FEATURES_TEMPLATE_HREF} className={link} download>
            Download the features template
          </a>
        </p>
      </section>

      <section aria-labelledby="example" className="space-y-3">
        <h2 id="example" className={h2}>A full example</h2>
        <pre className={code}>
          <code>{EXAMPLE_DECLARATIONS}</code>
        </pre>
        <p className={p}>
          The template lists every question with its answers and SEAL levels as comments. Uncomment the ones you
          answer. As downloaded, it is valid and declares nothing.
        </p>
        <p className={p}>
          <a href={TEMPLATE_HREF} className={link} download>
            Download the CSF template
          </a>
        </p>
      </section>

      <section aria-labelledby="shown" className="space-y-3">
        <h2 id="shown" className={h2}>How answers are shown</h2>
        <p className={p}>
          Each answer shows where it comes from: <strong>measured</strong> by the checker, or{" "}
          <strong>declared</strong> by you. When the checker fully measures a question you also answered, the
          measurement counts and your answer shows next to it. If they differ, both stay visible as a contradiction,
          so a reader can judge. When the checker only has a signal, such as contributor origin from email domains,
          your answer counts and the signal shows next to it. The same rule holds for the CSF and the Standard for
          Public Code, on the page and in CycloneDX.
        </p>
        <p className={p}>
          A file that does not match the format shows as a warning that lists every error. None of its answers count
          until you fix it. The{" "}
          <Link href={criterionDocHref("declarations")} className={link}>
            declarations criterion
          </Link>{" "}
          is informative: it never changes a rating on its own.
        </p>
      </section>

      <section aria-labelledby="expiry" className="space-y-3">
        <h2 id="expiry" className={h2}>Expiry</h2>
        <p className={p}>
          An answer past its <code>valid-until</code> counts as unanswered, and the checker flags it. Review your
          answers before then: check each one, move <code>valid-until</code> on, and set <code>last-reviewed</code>{" "}
          to that day.
        </p>
      </section>

      <section aria-labelledby="cyclonedx" className="space-y-3">
        <h2 id="cyclonedx" className={h2}>CycloneDX</h2>
        <p className={p}>
          The checker publishes the framework as a CycloneDX 1.7 standard:{" "}
          <a href={STANDARD_HREF} className={link}>
            csf.cdx.json
          </a>
          . Each requirement is an objective or a question, and the levels are SEAL-0 to SEAL-4. The Standard for
          Public Code is published the same way:{" "}
          <a href={SFPC_STANDARD_HREF} className={link}>
            sfpc.cdx.json
          </a>
          , with each criterion and requirement as a requirement and its MUST, SHOULD or MAY level as a property. The
          documentation questions are{" "}
          <a href={DOCS_STANDARD_HREF} className={link}>
            docs.cdx.json
          </a>
          .
        </p>
        <p className={p}>
          Every component page has its answers as a CycloneDX attestation at{" "}
          <code>/components/&lt;owner&gt;/&lt;repo&gt;/csf.cdx.json</code> and{" "}
          <code>/components/&lt;owner&gt;/&lt;repo&gt;/sfpc.cdx.json</code>. The checker attests what it measured, you
          attest what you declared, and a declaration that contradicts a measurement is a counter claim. A signal the
          checker measured next to your winning declaration is listed as a claim with it. Neither file
          is signed.
        </p>
      </section>

      <section aria-labelledby="next" className="space-y-3">
        <h2 id="next" className={h2}>Start</h2>
        <p className={p}>
          Download the template, answer the questions you can back with a public link, and commit it as{" "}
          <code>declarations.yml</code>. The next scan shows your answers.
        </p>
      </section>
    </div>
  );
}
