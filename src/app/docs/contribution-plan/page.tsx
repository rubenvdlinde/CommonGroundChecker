import type { Metadata } from "next";
import Link from "next/link";
import {
  EXISTING_PR_NUMBERS,
  NOT_CARRIED_OVER,
  OPEN_QUESTIONS,
  PLAN_GROUPS,
  PLAN_ISSUE_URL,
  SIZE_LABELS,
  STAYS_ON_FORK,
  STAYS_ON_FORK_WHY,
  allPlannedPrs,
  existingPrLabel,
  existingPrUrl,
  forkBranchUrl,
  planNumbers,
  type PlannedPr,
} from "@/lib/contributionPlan";

export const metadata: Metadata = {
  title: "Contribution plan | Rating guide",
  description: "The work on the fork, proposed to the upstream checker as one ordered stack of pull requests.",
};

const SECTION = "bg-white rounded-2xl border border-gray-200 shadow-sm p-4 sm:p-6 space-y-4 scroll-mt-6";
const H2 = "text-2xl font-bold text-cg-blue";
const TEXT = "text-gray-700";
const LINK = "text-cg-lightblue hover:underline";

const NUMBERS = planNumbers();
const ALL_PRS = allPlannedPrs();
const EXISTING_COUNT = EXISTING_PR_NUMBERS.frontend.length + EXISTING_PR_NUMBERS.backend.length;
const FRONTEND_COUNT = ALL_PRS.filter((pr) => pr.repo === "frontend").length;
const BACKEND_COUNT = ALL_PRS.length - FRONTEND_COUNT;

function PlannedPrItem({ pr }: { pr: PlannedPr }) {
  const number = NUMBERS.get(pr.id);
  return (
    <li id={`pr-${pr.id}`} className="border-t border-gray-200 pt-4 space-y-2 scroll-mt-6">
      <h3 className="text-lg font-semibold text-gray-800">
        {number}. {pr.title}
      </h3>
      <p className={TEXT}>{pr.adds}</p>
      <dl className="grid grid-cols-1 sm:grid-cols-[10rem_1fr] gap-x-4 gap-y-1 text-sm text-gray-700">
        <dt className="font-semibold">Repository</dt>
        <dd>{pr.repo === "frontend" ? "Frontend" : "Backend"}</dd>
        <dt className="font-semibold">Rough size</dt>
        <dd>
          {pr.size}, {SIZE_LABELS[pr.size]}
        </dd>
        <dt className="font-semibold">Builds on</dt>
        <dd>
          {pr.dependsOn.length === 0
            ? "Upstream main"
            : pr.dependsOn.map((id, index) => (
                <span key={id}>
                  {index > 0 && ", "}
                  <a href={`#pr-${id}`} className={LINK}>
                    {NUMBERS.get(id)}
                  </a>
                </span>
              ))}
        </dd>
        <dt className="font-semibold">Replaces</dt>
        <dd>
          {pr.replaces.length === 0
            ? "No open pull request"
            : pr.replaces.map((existing, index) => (
                <span key={`${existing.repo}-${existing.number}`}>
                  {index > 0 && ", "}
                  <a href={existingPrUrl(existing)} className={LINK} rel="noopener noreferrer">
                    {existingPrLabel(existing)}
                  </a>
                </span>
              ))}
        </dd>
        {pr.fromBranches && pr.fromBranches.length > 0 && (
          <>
            <dt className="font-semibold">Also from branches</dt>
            <dd className="break-words">
              {pr.fromBranches.map((branch, index) => (
                <span key={branch}>
                  {index > 0 && ", "}
                  <a href={forkBranchUrl(branch)} className={LINK} rel="noopener noreferrer">
                    {branch}
                  </a>
                </span>
              ))}
            </dd>
          </>
        )}
        <dt className="font-semibold">See it</dt>
        <dd>
          {pr.seeIt.length === 0
            ? pr.seeItNote
            : pr.seeIt.map((link, index) => (
                <span key={link.href}>
                  {index > 0 && " · "}
                  <Link href={link.href} className={LINK}>
                    {link.label}
                  </Link>
                </span>
              ))}
        </dd>
      </dl>
    </li>
  );
}

export default function ContributionPlanPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <section className="space-y-3">
        <p className="text-sm">
          <Link href="/docs" className={LINK}>
            Back to the rating guide
          </Link>
        </p>
        <h1 className="text-3xl font-bold text-cg-blue">Contribution plan</h1>
        <p className={TEXT}>
          This site runs our fork of Hugo ter Doest&apos;s Common Ground Checker. We want to bring the work back to
          his repositories. This page proposes how.
        </p>
        <p className={TEXT}>
          There are {EXISTING_COUNT} pull requests from the fork open now. They grew as the work grew. Some build
          something that a later one changes again, and together they are hard to review. This plan offers the same
          result in {ALL_PRS.length} pull requests, {FRONTEND_COUNT} for the frontend and {BACKEND_COUNT} for the
          backend. Each one covers one concern and is written in its final form, with the final names.
        </p>
        <p className={TEXT}>
          We propose to close the open pull requests in favour of this stack, after agreeing it with you. Nothing is
          closed before that. You decide what you take: drop a pull request, and we adjust the ones after it.
        </p>
        <p className={TEXT}>
          <strong>How to read it.</strong> The pull requests are numbered in merge order and grouped by topic. Each
          one says what it adds, how big it roughly is, which ones it builds on and which open pull requests it
          replaces. The &quot;see it&quot; links open the page on this site where the result shows. Merge with merge
          commits, not squash, and every pull request applies cleanly once the ones before it are in.
        </p>
        <p className={TEXT}>
          The discussion is in{" "}
          <a href={PLAN_ISSUE_URL} className={LINK} rel="noopener noreferrer">
            issue #54
          </a>
          .
        </p>
      </section>

      <nav aria-label="Groups" className={SECTION}>
        <h2 className={H2}>The stack</h2>
        <ol className="list-decimal pl-6 space-y-1 text-gray-700">
          {PLAN_GROUPS.map((group) => (
            <li key={group.id}>
              <a href={`#${group.id}`} className={LINK}>
                {group.title}
              </a>{" "}
              ({group.prs.length})
            </li>
          ))}
        </ol>
      </nav>

      {PLAN_GROUPS.map((group) => (
        <section key={group.id} id={group.id} aria-labelledby={`${group.id}-heading`} className={SECTION}>
          <h2 id={`${group.id}-heading`} className={H2}>
            {group.title}
          </h2>
          <p className={TEXT}>{group.intro}</p>
          <ol className="space-y-4">
            {group.prs.map((pr) => (
              <PlannedPrItem key={pr.id} pr={pr} />
            ))}
          </ol>
        </section>
      ))}

      <section id="not-carried-over" aria-labelledby="not-carried-over-heading" className={SECTION}>
        <h2 id="not-carried-over-heading" className={H2}>
          Not carried over
        </h2>
        <ul className="list-disc pl-6 space-y-1 text-gray-700">
          {NOT_CARRIED_OVER.map((existing) => (
            <li key={`${existing.repo}-${existing.number}`}>
              <a href={existingPrUrl(existing)} className={LINK} rel="noopener noreferrer">
                {existingPrLabel(existing)}
              </a>
              : {existing.reason}
            </li>
          ))}
        </ul>
      </section>

      <section id="stays-on-fork" aria-labelledby="stays-on-fork-heading" className={SECTION}>
        <h2 id="stays-on-fork-heading" className={H2}>
          What stays on our fork
        </h2>
        <ul className="list-disc pl-6 space-y-1 text-gray-700">
          {STAYS_ON_FORK.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <p className={TEXT}>{STAYS_ON_FORK_WHY}</p>
      </section>

      <section id="open-questions" aria-labelledby="open-questions-heading" className={SECTION}>
        <h2 id="open-questions-heading" className={H2}>
          Open questions for Hugo
        </h2>
        <ol className="list-decimal pl-6 space-y-1 text-gray-700">
          {OPEN_QUESTIONS.map((question) => (
            <li key={question}>{question}</li>
          ))}
        </ol>
        <p className={TEXT}>
          Answer in{" "}
          <a href={PLAN_ISSUE_URL} className={LINK} rel="noopener noreferrer">
            issue #54
          </a>
          , and we recut the stack to match.
        </p>
      </section>
    </div>
  );
}
