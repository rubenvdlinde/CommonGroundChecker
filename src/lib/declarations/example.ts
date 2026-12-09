/** A full declarations.yml for the docs; a test keeps it valid. */
export const EXAMPLE_DECLARATIONS = `schema-version: "1.0"
last-reviewed: "2026-12-08"
declared-by: "Example Software B.V."

csf:
  SOV-1.1:
    answer: 4
    evidence:
      - url: https://example.org/about
        title: Company details and registration
    valid-until: "2027-12-08"
  SOV-2.1:
    answer: 3
    evidence:
      - https://example.org/terms
    note: Our contracts are under Dutch law.
  SOV-4.4:
    answer: 4
    declared-by: "Example Software B.V., support team"
    declared-at: "2026-11-20"
    valid-until: "2027-06-30"
  SOV-5.1:
    answer: not-applicable
    note: The component is software. It ships no hardware.
  SOV-6.3:
    answer: 3
    evidence:
      - url: https://example.org/governance
        title: Governance and who decides on releases

features:
  functions:
    - id: registreren-en-delen-van-zaken
      standards: [zgw-zaken]
    - id: beheren-van-zaken
      evidence:
        - url: https://example.org/docs/case-handling
          title: Handling cases
  standards:
    - id: zgw-zaken
      version: "1.5.1"
      openapi: src/zaken/openapi.yaml
      evidence:
        - url: https://example.org/docs/zaken-api
    - id: objects-api
      version: "2.x"
`;
