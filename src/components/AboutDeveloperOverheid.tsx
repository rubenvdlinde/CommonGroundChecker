import Link from "next/link";
import { categoryWeightText, criterionDocHref } from "@/lib/criteria";
import {
  DEVELOPER_OVERHEID_DOC_HREF,
  DEVELOPER_OVERHEID_URL,
  LAUNCH_CHECKLIST_URL,
  ORT_CONFIG_RELEASE_URL,
  ORT_CONFIG_URL,
  ORT_CONFIG_VERSION,
  OSS_REGISTER_URL,
  REPOSITORY_RULES,
  VULNERABILITY_RULE,
} from "@/lib/developerOverheid/rules";

const LINK = "text-cg-lightblue underline hover:text-cg-blue";
const H3 = "text-lg font-semibold text-gray-800";
const TEXT = "text-gray-700";

/** One row per criterion that moved: where it was, and what happened to the part that checks more than presence. */
const MOVES: { id: string; name: string; decision: string }[] = [
  { id: "contributing", name: "Contributing guide", decision: "Moved whole. It now looks where their rule looks: the root only." },
  { id: "security", name: "Security policy", decision: "Moved whole. SECURITY.md in the root, .github/ or docs/." },
  { id: "codeofconduct", name: "Code of conduct", decision: "Moved whole. CODE_OF_CONDUCT.md in the root, .github/ or docs/." },
  {
    id: "changelog",
    name: "Changelog",
    decision: "Moved whole. Only CHANGELOG or CHANGELOG.md counts now, as in their rule; NEWS.md no longer does.",
  },
  {
    id: "licensefile",
    name: "Licence file",
    decision:
      "The presence part moved here. Whether the licence is OSI-approved stays under Governance, with the EUPL and consistency criteria.",
  },
  {
    id: "publiccodefile",
    name: "publiccode.yml file",
    decision: "The presence part moved here. Whether publiccode.yml is valid stays under Governance.",
  },
  { id: "readme", name: "README.md", decision: "New. The checker read the README before, but did not check that it is there." },
];

/** The About section on developer.overheid.nl: the portal, its rules, why criteria moved, how we compute them and the extras. */
export default function AboutDeveloperOverheid() {
  return (
    <div className="space-y-4">
      <p className={TEXT}>
        <a href={DEVELOPER_OVERHEID_URL} className={LINK} rel="noreferrer">
          developer.overheid.nl
        </a>{" "}
        is the Dutch government&apos;s developer portal. Geonovum runs it for the Ministry of the Interior (BZK). Its{" "}
        <a href={OSS_REGISTER_URL} className={LINK} rel="noreferrer">
          open source register
        </a>{" "}
        lists public sector repositories and scans each one every second night. A repository gets a score: the share of
        seven file rules it passes.
      </p>

      <div className="space-y-2">
        <h3 className={H3}>Which rules</h3>
        <p className={TEXT}>
          The rules live in their{" "}
          <a href={ORT_CONFIG_URL} className={LINK} rel="noreferrer">
            ORT configuration
          </a>
          , release{" "}
          <a href={ORT_CONFIG_RELEASE_URL} className={LINK} rel="noreferrer">
            {ORT_CONFIG_VERSION}
          </a>
          . Seven rules check that a file is there; they do not read it.
        </p>
        <ul className={`${TEXT} list-disc pl-5 space-y-1`}>
          {REPOSITORY_RULES.map((rule) => (
            <li key={rule.rule}>
              <Link href={criterionDocHref(rule.criterionId)} className={LINK}>
                {rule.file}
              </Link>
              : {rule.where}. {rule.severity === "ERROR" ? "An error" : "A warning"} in their scan.
            </li>
          ))}
        </ul>
        <p className={TEXT}>
          An eighth rule, {VULNERABILITY_RULE.rule}, flags {VULNERABILITY_RULE.what}. They keep it out of the score and do
          not publish it. We show it next to the score and leave it out too: the Security category already rates the same
          advisories by severity.
        </p>
      </div>

      <div className="space-y-2">
        <h3 className={H3}>Why we moved our criteria there</h3>
        <p className={TEXT}>
          The checker already checked most of these files, under Governance. Two lists of the same files would count the
          same evidence twice and could disagree. developer.overheid.nl is the more neutral source: it is the government&apos;s
          own portal, not a supplier or a programme. So the overlapping criteria moved into a category of their own, and
          they follow its rules to the letter. No criterion was dropped. Before, the four community files counted together
          in the community documents aspect of Governance.
        </p>
        <ul className={`${TEXT} list-disc pl-5 space-y-1`}>
          {MOVES.map((move) => (
            <li key={move.id}>
              <Link href={criterionDocHref(move.id)} className={LINK}>
                {move.name}
              </Link>
              : {move.decision}
            </li>
          ))}
        </ul>
        <p className={TEXT}>
          When a licence file or publiccode.yml is missing, the deeper criterion still fails and still counts in the
          verdict. It is left out of the Governance rating, because the missing file already counts here.
        </p>
      </div>

      <div className="space-y-2">
        <h3 className={H3}>We compute it ourselves</h3>
        <p className={TEXT}>
          We do not use their API. The checker applies their seven rules to its own scan of the repository. The score equals
          what their configuration {ORT_CONFIG_VERSION} checks: the same files, places and spelling. Their register only
          lists government repositories, so this way every component gets a score, also one from a supplier.
        </p>
        <p className={TEXT}>
          The category rating follows the score on a straight line: 0% rates 0.5, 100% rates 5.5. It counts for{" "}
          {categoryWeightText("developer.overheid.nl")} of the overall rating, a proposal that can be changed.
        </p>
      </div>

      <div className="space-y-2">
        <h3 className={H3}>The extras from their checklist</h3>
        <p className={TEXT}>
          Their{" "}
          <a href={LAUNCH_CHECKLIST_URL} className={LINK} rel="noreferrer">
            open source launch checklist
          </a>{" "}
          asks for more than the scan checks. The category shows four of those items as recommended: SUPPORT.md, a
          governance file, a Developer Certificate of Origin (DCO) check and the OpenSSF Best Practices badge. They are
          marked as from the checklist, not checked by their scan, and do not count in the rating.
        </p>
        <p className={TEXT}>
          See your own score on any component page, or read{" "}
          <Link href={DEVELOPER_OVERHEID_DOC_HREF} className={LINK}>
            how the developer.overheid.nl score works
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
