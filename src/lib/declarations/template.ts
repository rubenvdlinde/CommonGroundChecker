/**
 * A declarations.yml to start from, generated from the framework data: the
 * header, and per question its text and answers as comments with an entry to
 * uncomment. As generated it is valid and declares nothing.
 */
import type { Framework, Measurability } from "../frameworks";
import { ANSWER_NOT_APPLICABLE } from "./index";

const MEASURABILITY_NOTE: Record<Measurability, string> = {
  measurable: "The checker measures this one. Your answer shows next to the measurement; the measurement counts.",
  partly: "The checker sees a signal for this one, not the answer. Your answer counts unless the checker measures it.",
  declaration: "Only you can answer this one.",
};

function wrap(text: string, width: number, prefix: string): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/).filter(Boolean)) {
    if (line && line.length + word.length + 1 > width) {
      lines.push(prefix + line);
      line = word;
    } else {
      line = line ? `${line} ${word}` : word;
    }
  }
  if (line) lines.push(prefix + line);
  return lines;
}

export interface TemplateOptions {
  /** Absolute URL of the docs page, for the header comment */
  docsUrl: string;
  /** Day the template is made, YYYY-MM-DD; the value of last-reviewed */
  today: string;
}

export function declarationsTemplate(framework: Framework, options: TemplateOptions): string {
  const out: string[] = [
    "# declarations.yml: your answers to what the Common Ground Checker cannot measure.",
    `# How it works: ${options.docsUrl}`,
    "# Put this file at the root of your repository. Uncomment a question, choose an",
    "# answer, add public evidence links, and set last-reviewed to the day you checked it.",
    "",
    'schema-version: "1.0"',
    `last-reviewed: "${options.today}"`,
    'declared-by: "Name of your organisation"',
    "",
    ...wrap(`${framework.name}, version ${framework.version}.`, 86, "# "),
    ...wrap(framework.idNote ?? "", 86, "# "),
    `${framework.id}:`,
  ];
  const noun = framework.terms?.question ?? "question";
  for (const objective of framework.objectives) {
    out.push(
      "",
      framework.terms
        ? `  # ${objective.title} (${framework.terms.objective} ${objective.id})`
        : `  # ${objective.id} ${objective.title} (weight ${Math.round(objective.weight * 100)}%)`
    );
    for (const question of framework.questions.filter((item) => item.objectiveId === objective.id)) {
      out.push("", ...wrap(`${question.id}${question.level ? ` (${question.level})` : ""} ${question.text}`, 86, "  # "));
      out.push(...wrap(framework.terms ? MEASURABILITY_NOTE[question.measurability].replace("this one", `this ${noun}`) : MEASURABILITY_NOTE[question.measurability], 86, "  # "));
      if (question.limitsSeal === false) out.push("  # Every answer allows SEAL-4: this question adds points but does not lower the SEAL.");
      for (const answer of question.answers) {
        const seal = answer.seal === undefined || question.limitsSeal === false ? "" : ` (SEAL-${answer.seal})`;
        out.push(`  #   ${answer.id}: ${answer.text || "(an intermediate level without text)"}${seal}`);
      }
      out.push(`  #   ${ANSWER_NOT_APPLICABLE}: the ${noun} does not apply to the software`);
      out.push(
        `  # ${question.id}:`,
        "  #   answer: ",
        "  #   evidence:",
        "  #     - url: https://",
        "  #       title: ",
        "  #   valid-until: ",
        "  #   note: "
      );
    }
  }
  return `${out.join("\n")}\n`;
}
