/**
 * Generates config/reference-openapi.json: per standard and version, the
 * official OpenAPI file that a declared standard is compared with.
 *
 *   npm run --silent references:openapi
 *
 * Every file is read at a pinned commit, so a scan compares with the same
 * reference until this script is run again. The standard and the version come
 * from the file itself (info.title and info.version), not from its path.
 */
import { writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { referenceEntryOf, type ReferenceSource } from "../../src/lib/features/references";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

export const SOURCES: ReferenceSource[] = [
  {
    repository: "VNG-Realisatie/gemma-zaken",
    publisher: "VNG Realisatie",
    commit: "ab62b315fc901a04b5806b47131757de3cf74ea7",
    paths: [
      "api-specificatie/ac/openapi.yaml",
      "api-specificatie/brc/1.0.2/openapi.yaml",
      "api-specificatie/brc/1.0.x/openapi.yaml",
      "api-specificatie/brc/1.1.x/openapi.yaml",
      "api-specificatie/drc/1.0.x/openapi.yaml",
      "api-specificatie/drc/1.1.x/1.1.1/openapi.yaml",
      "api-specificatie/drc/1.1.x/openapi.yaml",
      "api-specificatie/drc/1.2.x/1.2.4/openapi.yaml",
      "api-specificatie/drc/1.2.x/1.2.5/openapi.yaml",
      "api-specificatie/drc/1.2.x/openapi.yaml",
      "api-specificatie/drc/1.3.x/1.3.1/openapi.yaml",
      "api-specificatie/drc/1.3.x/1.3.2/openapi.yaml",
      "api-specificatie/drc/1.3.x/openapi.yaml",
      "api-specificatie/drc/1.4.x/1.4.1/openapi.yaml",
      "api-specificatie/drc/1.4.x/1.4.2/openapi.yaml",
      "api-specificatie/drc/1.4.x/1.4.3/openapi.yaml",
      "api-specificatie/drc/1.4.x/openapi.yaml",
      "api-specificatie/drc/1.5.x/1.5.0/openapi.yaml",
      "api-specificatie/nrc/openapi.yaml",
      "api-specificatie/zrc/1.0.x/openapi.yaml",
      "api-specificatie/zrc/1.1.x/openapi.yaml",
      "api-specificatie/zrc/1.2.x/openapi.yaml",
      "api-specificatie/zrc/1.3.x/1.3.1/openapi.yaml",
      "api-specificatie/zrc/1.3.x/openapi.yaml",
      "api-specificatie/zrc/1.4.x/1.4.1/openapi.yaml",
      "api-specificatie/zrc/1.4.x/openapi.yaml",
      "api-specificatie/zrc/1.5.x/1.5.1/openapi.yaml",
      "api-specificatie/zrc/1.5.x/1.5.2/openapi.yaml",
      "api-specificatie/zrc/1.5.x/openapi.yaml",
      "api-specificatie/zrc/1.6.x/1.6.0/openapi.yaml",
      "api-specificatie/ztc/1.0.x/openapi.yaml",
      "api-specificatie/ztc/1.1.x/openapi.yaml",
      "api-specificatie/ztc/1.2.x/1.2.1/openapi.yaml",
      "api-specificatie/ztc/1.2.x/openapi.yaml",
      "api-specificatie/ztc/1.3.x/1.3.1/openapi.yaml",
      "api-specificatie/ztc/1.3.x/openapi.yaml",
      "docs/standaard/autorisaties/ac/1.0.x/1.0.0/openapi.yaml",
      "docs/standaard/autorisaties/ac/1.1.x/1.1.0/openapi.yaml",
      "docs/standaard/besluiten/brc/1.1.0/openapi.yaml",
      "docs/standaard/catalogi/ztc/1.3.x/1.3.2/openapi.yaml",
      "docs/standaard/catalogi/ztc/1.3.x/1.3.3/openapi.yaml",
      "docs/standaard/catalogi/ztc/1.4.x/1.4.0/openapi.yaml",
      "docs/standaard/documenten/drc/1.6.x/1.6.0/openapi.yaml",
      "docs/standaard/documenten/drc/1.7.x/1.7.0/openapi.yaml",
      "docs/standaard/documenten/drc/1.7.x/1.7.1/openapi.yaml",
      "docs/standaard/documenten/drc/1.8.x/1.8.0/openapi.yaml",
      "docs/standaard/notificaties/nrc/1.0.1/openapi.yaml",
      "docs/standaard/notificaties/nrc/1.1.0/openapi.yaml",
      "docs/standaard/zaken/zrc/1.6.x/1.6.0/openapi.yaml",
      "docs/standaard/zaken/zrc/1.7.x/1.7.0/openapi.yaml",
      "docs/standaard/zaken/zrc/1.8.x/1.8.0/openapi.yaml",
    ],
  },
  {
    repository: "maykinmedia/objects-api",
    publisher: "Maykin Media for VNG Realisatie (Objecten API)",
    commit: "57c89ac26584155153b53409fa038277411d87ce",
    paths: ["src/objects/api/v2/openapi.yaml"],
  },
  {
    repository: "maykinmedia/objects-api",
    publisher: "Maykin Media for VNG Realisatie (Objecten API)",
    commit: "d04352195f72eb76d17a51cfed8f54c89af14c86",
    paths: ["src/objects/api/v2/openapi.yaml"],
  },
  {
    repository: "maykinmedia/objects-api",
    publisher: "Maykin Media for VNG Realisatie (Objecten API)",
    commit: "33763ba4cf38764e9652f4ae8593308c97497766",
    paths: ["src/objects/api/v2/openapi.yaml"],
  },
  {
    repository: "maykinmedia/open-klant",
    publisher: "Maykin Media for VNG Realisatie (Klantinteracties API)",
    commit: "ac8b824d1e00c1d2db58d8f8f2015b29a8e20210",
    paths: ["src/openklant/components/klantinteracties/openapi.yaml"],
  },
];

async function main(): Promise<number> {
  const references = [];
  const seen = new Set<string>();
  for (const source of SOURCES) {
    for (const file of source.paths) {
      const url = `https://raw.githubusercontent.com/${source.repository}/${source.commit}/${file}`;
      const response = await fetch(url);
      if (!response.ok) {
        process.stderr.write(`references:openapi: ${url} answered ${response.status}\n`);
        return 2;
      }
      const entry = referenceEntryOf(source, file, await response.text());
      if (!entry) {
        process.stderr.write(`references:openapi: ${url} is not a version of a known standard, skipped\n`);
        continue;
      }
      const key = `${entry.standard}@${entry.version}`;
      if (seen.has(key)) continue;
      seen.add(key);
      references.push(entry);
    }
  }
  references.sort((a, b) => a.standard.localeCompare(b.standard) || a.version.localeCompare(b.version, "en", { numeric: true }));
  const body = { generatedBy: "npm run references:openapi", references };
  writeFileSync(path.join(ROOT, "config/reference-openapi.json"), `${JSON.stringify(body, null, 2)}\n`);
  process.stdout.write(`${references.length} reference specifications.\n`);
  return 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().then((code) => process.exit(code));
}
