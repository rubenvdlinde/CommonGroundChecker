/**
 * CycloneDX 1.7 documents for a framework: the framework itself as a
 * standard (definitions.standards: one requirement per objective and per
 * question, one level per SEAL level), and per component an attestation
 * (declarations) of its measured and declared answers against it.
 * Neither is signed.
 */
import { createHash } from "node:crypto";
import { findAnswer, findQuestion, type Framework, type FrameworkAnswer, type FrameworkQuestion } from "../frameworks";
import { ANSWER_NOT_APPLICABLE, type DeclaredAnswer } from "./index";
import type { MergedAnswer, MeasuredAnswer } from "./merge";

export const CYCLONEDX_SPEC_VERSION = "1.7";
export const CHECKER_NAME = "Common Ground Checker";

type Json = Record<string, unknown>;

export interface ComponentRef {
  owner: string;
  repo: string;
  repoUrl: string;
  /** The scanned version, when known */
  version?: string | null;
}

/** A UUID derived from the content, so the same input gives the same serial number. */
function serialNumber(...parts: string[]): string {
  const hex = createHash("sha256").update(parts.join("\n")).digest("hex");
  const variant = ((parseInt(hex[16], 16) & 0x3) | 0x8).toString(16);
  return `urn:uuid:${hex.slice(0, 8)}-${hex.slice(8, 12)}-5${hex.slice(13, 16)}-${variant}${hex.slice(17, 20)}-${hex.slice(20, 32)}`;
}

function standardRef(framework: Framework): string {
  return `${framework.id}-${framework.version}`;
}

export function requirementRef(framework: Framework, id: string): string {
  return `${standardRef(framework)}/${id}`;
}

function answerText(answer: FrameworkAnswer): string {
  const text = answer.text || "(an intermediate level without text)";
  return /^\d+$/.test(answer.id) ? `${answer.id}. ${text}` : text;
}

function answerLine(question: FrameworkQuestion, answerId: string): string {
  const answer = findAnswer(question, answerId);
  return answer ? answerText(answer) : answerId;
}

function checkerTool(): Json {
  return { components: [{ type: "application", name: CHECKER_NAME }] };
}

/** The framework as a CycloneDX standard. */
export function frameworkStandard(framework: Framework): Json {
  const objectives = framework.objectives.map((objective) => ({
    "bom-ref": requirementRef(framework, objective.id),
    identifier: objective.id,
    title: objective.title,
    text: objective.description,
    properties: [{ name: "cgc:weight", value: String(objective.weight) }],
  }));
  const questions = framework.questions.map((question) => ({
    "bom-ref": requirementRef(framework, question.id),
    identifier: question.id,
    title: question.title,
    text: question.text,
    descriptions: question.answers.map(
      (answer) => `${answerText(answer)} (${answer.points} points${answer.seal === undefined ? "" : `, SEAL-${answer.seal}`})`
    ),
    parent: requirementRef(framework, question.objectiveId),
    properties: [
      ...(question.level ? [{ name: "cgc:level", value: question.level }] : []),
      { name: "cgc:measurability", value: question.measurability },
      { name: "cgc:maxPoints", value: String(question.maxPoints) },
      ...question.answers.flatMap((answer) => [
        { name: `cgc:answer:${answer.id}:points`, value: String(answer.points) },
        ...(answer.seal === undefined ? [] : [{ name: `cgc:answer:${answer.id}:seal`, value: String(answer.seal) }]),
      ]),
    ],
  }));
  return {
    "bom-ref": standardRef(framework),
    name: framework.name,
    version: framework.version,
    description: [framework.description, framework.idNote].filter(Boolean).join(" "),
    owner: framework.sources[0]?.publisher ?? "",
    requirements: [...objectives, ...questions],
    levels: framework.levels.map((level) => ({
      "bom-ref": requirementRef(framework, level.id),
      identifier: level.id,
      title: level.title,
      description: level.description,
    })),
    externalReferences: framework.sources.map((source) => ({
      type: "documentation",
      url: source.url,
      comment: `${source.title}, ${source.publisher}, ${source.published}`,
    })),
  };
}

/** A CycloneDX document that only defines the framework. */
export function frameworkBom(framework: Framework): Json {
  return {
    bomFormat: "CycloneDX",
    specVersion: CYCLONEDX_SPEC_VERSION,
    serialNumber: serialNumber("standard", framework.id, framework.version),
    version: 1,
    metadata: { tools: checkerTool() },
    definitions: { standards: [frameworkStandard(framework)] },
  };
}

function dateTime(day: string): string {
  return `${day}T00:00:00Z`;
}

function conformance(framework: Framework, questionId: string, answerId: string, rationale: string): Json {
  const question = findQuestion(framework, questionId);
  const answer = question ? findAnswer(question, answerId) : undefined;
  if (!question || !answer) return { rationale };
  const score = question.maxPoints > 0 ? Math.round((answer.points / question.maxPoints) * 1000) / 1000 : 0;
  return { score, rationale };
}

function predicate(framework: Framework, answer: { questionId: string; answerId: string }, seal?: number): string {
  const question = findQuestion(framework, answer.questionId);
  if (answer.answerId === ANSWER_NOT_APPLICABLE) return `${answer.questionId}: not applicable to the software.`;
  const line = question ? answerLine(question, answer.answerId) : answer.answerId;
  const level = question?.level ? ` (${question.level})` : "";
  return `${answer.questionId}${level}: answer ${line}${seal === undefined ? "" : ` (SEAL-${seal})`}.`;
}

export interface AttestationInput {
  framework: Framework;
  component: ComponentRef;
  merged: MergedAnswer[];
  /** Declared answers that expired; listed in the summary, not attested */
  expired?: DeclaredAnswer[];
  /** When the document is made, ISO date-time */
  timestamp: string;
}

/**
 * The component's answers as a CycloneDX attestation. The checker attests the
 * measured answers, each declarer its declared ones. A declaration that agrees
 * with a measurement is a second claim on it; one that disagrees is a counter claim.
 */
export function componentAttestationBom(input: AttestationInput): Json {
  const { framework, component, merged, timestamp } = input;
  const componentRef = "component";
  const claims: Json[] = [];
  const evidence: Json[] = [];
  const assessors: Json[] = [];
  const mapsByAssessor = new Map<string, Json[]>();

  const assessorRef = (name: string, thirdParty: boolean): string => {
    const ref = thirdParty ? "assessor/checker" : `assessor/declared/${assessors.length}`;
    const existing = assessors.find((assessor) => (assessor.organization as Json).name === name && assessor.thirdParty === thirdParty);
    if (existing) return existing["bom-ref"] as string;
    assessors.push({ "bom-ref": ref, thirdParty, organization: { name } });
    mapsByAssessor.set(ref, []);
    return ref;
  };

  const addEvidence = (claimRef: string, items: { url: string; title?: string }[], extra: Json): string[] =>
    items.map((item, index) => {
      const ref = `${claimRef}/evidence/${index + 1}`;
      evidence.push({
        "bom-ref": ref,
        propertyName: claimRef.split("/")[1],
        ...(item.title ? { description: item.title } : {}),
        data: [{ name: item.title ?? item.url, contents: { url: item.url } }],
        ...extra,
      });
      return ref;
    });

  const measuredClaim = (answer: MeasuredAnswer, seal?: number): string => {
    const ref = `claim/${answer.questionId}/measured`;
    claims.push({
      "bom-ref": ref,
      target: componentRef,
      predicate: predicate(framework, answer, seal),
      ...(answer.rationale ? { reasoning: answer.rationale } : {}),
      evidence: addEvidence(ref, answer.evidence, { created: timestamp }),
    });
    return ref;
  };

  const declaredClaim = (answer: DeclaredAnswer): string => {
    const ref = `claim/${answer.questionId}/declared`;
    claims.push({
      "bom-ref": ref,
      target: componentRef,
      predicate: predicate(framework, answer, answer.seal),
      reasoning: [`Declared by ${answer.declaredBy} on ${answer.declaredAt} in ${answer.file}.`, answer.note]
        .filter(Boolean)
        .join(" "),
      evidence: addEvidence(ref, answer.evidence, {
        created: dateTime(answer.declaredAt),
        ...(answer.validUntil ? { expires: dateTime(answer.validUntil) } : {}),
      }),
    });
    return ref;
  };

  for (const answer of merged) {
    const requirement = requirementRef(framework, answer.questionId);
    if (answer.source === "measured" && answer.measured) {
      const assessor = assessorRef(CHECKER_NAME, true);
      const claimRefs = [measuredClaim(answer.measured, answer.seal)];
      const counterClaims: string[] = [];
      if (answer.declared) (answer.contradiction ? counterClaims : claimRefs).push(declaredClaim(answer.declared));
      mapsByAssessor.get(assessor)!.push({
        requirement,
        claims: claimRefs,
        ...(counterClaims.length > 0 ? { counterClaims } : {}),
        conformance: conformance(
          framework,
          answer.questionId,
          answer.answerId,
          `Measured by the checker (${answer.measured.checkId}).${
            answer.contradiction ? ` The declaration says answer ${answer.declared!.answerId}; the measurement wins.` : ""
          }`
        ),
      });
    } else if (answer.declared) {
      const assessor = assessorRef(answer.declared.declaredBy, false);
      const signal = answer.measured;
      mapsByAssessor.get(assessor)!.push({
        requirement,
        claims: [declaredClaim(answer.declared), ...(signal ? [measuredClaim(signal)] : [])],
        conformance: conformance(
          framework,
          answer.questionId,
          answer.answerId,
          signal
            ? `Declared by ${answer.declared.declaredBy}; the declaration wins over the checker's partial measurement (answer ${signal.answerId}, ${signal.checkId}), which is shown as a signal.`
            : `Declared by ${answer.declared.declaredBy}; not measured.`
        ),
      });
    }
  }

  const expiredCount = input.expired?.length ?? 0;
  // The checker first, then each declarer in the order of their first answer.
  assessors.sort((a, b) => Number(b.thirdParty) - Number(a.thirdParty));
  const attestations = assessors.map((assessor) => {
    const thirdParty = assessor.thirdParty as boolean;
    const map = mapsByAssessor.get(assessor["bom-ref"] as string)!;
    return {
      summary: thirdParty
        ? `${map.length} answers to ${framework.name} measured by the ${CHECKER_NAME}.`
        : `${map.length} answers to ${framework.name} declared by ${(assessor.organization as Json).name}.${
            expiredCount > 0 ? ` ${expiredCount} expired declarations are not included.` : ""
          }`,
      assessor: assessor["bom-ref"],
      map,
    };
  });

  return {
    bomFormat: "CycloneDX",
    specVersion: CYCLONEDX_SPEC_VERSION,
    serialNumber: serialNumber("attestation", framework.id, component.repoUrl, timestamp),
    version: 1,
    metadata: {
      timestamp,
      tools: checkerTool(),
      component: {
        type: "application",
        "bom-ref": componentRef,
        group: component.owner,
        name: component.repo,
        ...(component.version ? { version: component.version } : {}),
        externalReferences: [{ type: "vcs", url: component.repoUrl }],
      },
    },
    definitions: { standards: [frameworkStandard(framework)] },
    declarations: {
      assessors,
      attestations,
      claims,
      evidence,
    },
  };
}
