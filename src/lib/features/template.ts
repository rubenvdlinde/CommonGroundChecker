/**
 * The features section of declarations.yml as a template to start from: the
 * header, how to name a function and a standard, and the standards the
 * checker can compare. As generated it is valid and declares nothing.
 */
import { STANDARD_FAMILIES } from "../standards";
import { referenceVersions } from "./references";

export const FEATURES_TEMPLATE_FILE = "features-declarations-template.yml";

export function featuresTemplate(options: { docsUrl: string; functionalitiesUrl: string; today: string }): string {
  const standards = STANDARD_FAMILIES.map((family) => {
    const versions = referenceVersions(family.id);
    return versions.length > 0
      ? `  #   ${family.id}: ${family.name}; compared for ${versions.join(", ")}`
      : `  #   ${family.id}: ${family.name}; declared only, the checker has no specification to compare with`;
  });
  return `${[
    "# The features section of declarations.yml: what your component provides.",
    `# How it works: ${options.docsUrl}`,
    "# Put it in declarations.yml at the root of your repository, next to any other",
    "# section. Features are informative: they do not count in the rating. The",
    "# checker verifies each one and shows declared and verified side by side.",
    "",
    'schema-version: "1.0"',
    `last-reviewed: "${options.today}"`,
    'declared-by: "Name of your organisation"',
    "",
    "features:",
    "  # GEMMA application services, by id. Find the ids on",
    `  # ${options.functionalitiesUrl}`,
    "  # A function is verified when an evidence link resolves (documentation or",
    "  # code), or when it goes through a standard that is verified.",
    "  functions:",
    "  # - id: registreren-en-delen-van-zaken",
    "  #   standards: [zgw-zaken]",
    "  #   evidence:",
    "  #     - url: https://",
    "  #       title: ",
    "  #   valid-until: ",
    "  #   note: ",
    "",
    "  # Standards with the version you implement, exact (1.5.1) or a series (2.x).",
    "  # The checker compares your OpenAPI file with the official one of that",
    "  # version. It finds the file by its title or paths; name it under openapi",
    "  # when it cannot. Standard ids:",
    ...standards,
    "  standards:",
    "  # - id: zgw-zaken",
    '  #   version: "1.5.1"',
    "  #   openapi: src/api/zaken/openapi.yaml",
    "  #   evidence:",
    "  #     - url: https://",
    "  #   valid-until: ",
    "  #   note: ",
  ].join("\n")}\n`;
}
