/**
 * The files the site publishes per framework and per component: the framework
 * as a CycloneDX standard, a declarations.yml template, and a component's
 * combined answers as a CycloneDX attestation.
 */
import { FRAMEWORKS, getFramework, type Framework } from "../frameworks";
import type { CheckResult } from "../types";
import { componentAttestationBom, frameworkBom, type ComponentRef } from "./cyclonedx";
import { declaredAnswers, withExpiry, type Declarations } from "./index";
import { mergeAnswers } from "./merge";
import { declarationsTemplate } from "./template";
import { DECLARATIONS_CHECK_ID, DECLARATIONS_DOCS_HREF } from "../checkers/declarations";
import { FEATURES_TEMPLATE_FILE, featuresTemplate } from "../features/template";

export const CDX_SUFFIX = ".cdx.json";
export const TEMPLATE_SUFFIX = "-declarations-template.yml";

export interface FrameworkFile {
  contentType: string;
  body: string;
}

/** Every file name under /frameworks, such as csf.cdx.json and csf-declarations-template.yml, and the features template. */
export function frameworkFileNames(): string[] {
  return [...Object.keys(FRAMEWORKS).flatMap((id) => [`${id}${CDX_SUFFIX}`, `${id}${TEMPLATE_SUFFIX}`]), FEATURES_TEMPLATE_FILE];
}

/** The absolute URL of a page of the site when the site URL is known, else its path. */
function siteUrl(href: string, env: NodeJS.ProcessEnv): string {
  const site = (env.URL ?? "").replace(/\/+$/, "");
  const basePath = (env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/+$/, "");
  return `${site}${basePath}${href}`;
}

/** The absolute URL of the declarations docs when the site URL is known, else its path. */
export function declarationsDocsUrl(env: NodeJS.ProcessEnv = process.env): string {
  return siteUrl(DECLARATIONS_DOCS_HREF, env);
}

export function frameworkFile(name: string, today: string): FrameworkFile | null {
  if (name === FEATURES_TEMPLATE_FILE) {
    return {
      contentType: "application/yaml; charset=utf-8",
      body: featuresTemplate({
        docsUrl: `${declarationsDocsUrl()}#features`,
        functionalitiesUrl: siteUrl("/functionalities", process.env),
        today,
      }),
    };
  }
  for (const [suffix, contentType] of [
    [CDX_SUFFIX, "application/vnd.cyclonedx+json"],
    [TEMPLATE_SUFFIX, "application/yaml; charset=utf-8"],
  ] as const) {
    if (!name.endsWith(suffix)) continue;
    const framework = getFramework(name.slice(0, -suffix.length));
    if (!framework) return null;
    const body =
      suffix === CDX_SUFFIX
        ? `${JSON.stringify(frameworkBom(framework), null, 2)}\n`
        : declarationsTemplate(framework, { docsUrl: declarationsDocsUrl(), today });
    return { contentType, body };
  }
  return null;
}

/** The declarations a run stored, if it has the declarations criterion. */
export function declarationsOfResults(results: CheckResult[]): Declarations | undefined {
  return results.find((result) => result.id === DECLARATIONS_CHECK_ID)?.declarations;
}

/**
 * A component's answers to a framework as a CycloneDX attestation: the
 * answers its checks measured and the ones it declared, expiry judged on `today`.
 */
export function componentAttestation(
  framework: Framework,
  component: ComponentRef,
  results: CheckResult[],
  options: { today: string; timestamp: string }
): Record<string, unknown> {
  const stored = declarationsOfResults(results);
  const declared = stored ? declaredAnswers(withExpiry(stored, options.today), framework.id) : [];
  const measured = results.flatMap((result) => result.frameworkAnswers ?? []);
  return componentAttestationBom({
    framework,
    component,
    merged: mergeAnswers(measured, declared, framework.id),
    expired: declared.filter((answer) => answer.expired),
    timestamp: options.timestamp,
  });
}
