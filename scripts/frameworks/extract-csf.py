#!/usr/bin/env python3
"""
Extracts the question set of the EU Cloud Sovereignty Framework from the
Commission's "Sovereignty assessment calculator" (XLSX, 1 June 2026) into
src/lib/frameworks/csf.calculator.json.

    python3 -I scripts/frameworks/extract-csf.py <calculator.xlsx> [out.json]

Download the calculator first:
https://commission.europa.eu/document/download/3acb8fe8-8a4a-4339-ae74-f56138d913d1_en

Standard library only: an XLSX file is a zip of XML parts.

The sheet has one block per objective (column A "SOV-n ...", weight in D) and
one block per question (column A the row number, title and text in B). Each
answer is a row with its text in C, its points in D and its SEAL level in F.
Rows without points are leftovers of the sheet (an empty row, a "0") and are
skipped. Answer texts are kept as published, typos and blank intermediate
levels included; the ids are their position, 1 to 5. Every question lists its
answers worst first, so points and SEAL never go down along the ids.

F is the highest SEAL an answer allows: the hidden column H repeats F for the
chosen answers (=IF(E5,1*F5,"")) and the calculator's SEAL is their minimum
(F2, ="SEAL-"&MIN(H5:H251)). Nine questions give every answer SEAL 4, so no
answer to them can lower the SEAL; limitsSeal is false for those.

The Commission publishes no question ids. The ids SOV-<objective>.<row> follow
the row numbers of the calculator.
"""
import hashlib
import json
import re
import sys
import zipfile
import xml.etree.ElementTree as ET
from pathlib import Path

NS = {
    "m": "http://schemas.openxmlformats.org/spreadsheetml/2006/main",
    "r": "http://schemas.openxmlformats.org/officeDocument/2006/relationships",
}
CALCULATOR_URL = "https://commission.europa.eu/document/download/3acb8fe8-8a4a-4339-ae74-f56138d913d1_en"
OUT = Path(__file__).resolve().parents[2] / "src/lib/frameworks/csf.calculator.json"


def clean(text):
    return re.sub(r"\s+", " ", (text or "").replace("\xa0", " ")).strip()


def read_cells(path):
    """Cell values of the first sheet by row number, as {column: value}."""
    with zipfile.ZipFile(path) as archive:
        strings = []
        if "xl/sharedStrings.xml" in archive.namelist():
            for item in ET.fromstring(archive.read("xl/sharedStrings.xml")).findall("m:si", NS):
                strings.append("".join(t.text or "" for t in item.iter("{%s}t" % NS["m"])))
        workbook = ET.fromstring(archive.read("xl/workbook.xml"))
        relations = ET.fromstring(archive.read("xl/_rels/workbook.xml.rels"))
        targets = {rel.get("Id"): rel.get("Target") for rel in relations}
        sheet = workbook.find("m:sheets", NS)[0]
        sheet_name = sheet.get("name")
        target = targets[sheet.get("{%s}id" % NS["r"])].lstrip("/")
        target = target if target.startswith("xl/") else "xl/" + target
        rows = {}
        for row in ET.fromstring(archive.read(target)).iter("{%s}row" % NS["m"]):
            cells = {}
            for cell in row.findall("m:c", NS):
                value = cell.find("m:v", NS)
                text = value.text if value is not None else None
                if cell.get("t") == "s" and text is not None:
                    text = strings[int(text)]
                if cell.get("t") == "inlineStr":
                    text = "".join(t.text or "" for t in cell.iter("{%s}t" % NS["m"]))
                if text is not None:
                    cells[re.sub(r"\d+", "", cell.get("r"))] = text
            rows[int(row.get("r"))] = cells
        modified = re.search(rb"<dcterms:modified[^>]*>([^<]+)<", archive.read("docProps/core.xml"))
    return sheet_name, rows, modified.group(1).decode() if modified else None


def split_title(text):
    """'Title - description' into the title and the full text."""
    match = re.match(r"^(.*?)\s*[-\u2013]\s+(.*)$", text)
    return (match.group(1).strip() if match else text), text


def answer_text(text):
    """The answer without its leading number ('2. Some' becomes 'Some')."""
    return re.sub(r"^\d+\.\s*", "", clean(text))


def extract(path):
    sheet_name, rows, modified = read_cells(path)
    objectives, questions = [], []
    objective = question = None
    for number in sorted(rows):
        cells = rows[number]
        a = clean(cells.get("A"))
        objective_match = re.match(r"^SOV-(\d+)\s+(.*)$", a)
        if objective_match:
            objective = {
                "id": f"SOV-{objective_match.group(1)}",
                "title": objective_match.group(2),
                "description": clean(cells.get("B")),
                "weight": round(float(cells["D"]), 4),
            }
            objectives.append(objective)
            question = None
            continue
        if objective and re.fullmatch(r"\d+", a):
            title, text = split_title(clean(cells.get("B")))
            question = {
                "id": f"{objective['id']}.{a}",
                "objectiveId": objective["id"],
                "title": title,
                "text": text,
                "answers": [],
            }
            questions.append(question)
        if question is None or "D" not in cells or "F" not in cells:
            continue
        question["answers"].append({
            "id": str(len(question["answers"]) + 1),
            "text": answer_text(cells.get("C")),
            "points": round(float(cells["D"]), 2),
            "seal": int(float(cells["F"])),
        })
    for item in questions:
        item["maxPoints"] = max(answer["points"] for answer in item["answers"])
        item["limitsSeal"] = any(answer["seal"] < 4 for answer in item["answers"])
    return {
        "source": {
            "title": "Cloud Sovereignty Framework, Annex: Sovereignty assessment calculator",
            "publisher": "European Commission",
            "url": CALCULATOR_URL,
            "published": "2026-06-01",
            "modified": modified,
            "sheet": sheet_name,
            "sha256": hashlib.sha256(Path(path).read_bytes()).hexdigest(),
        },
        "objectives": objectives,
        "questions": questions,
    }


def main(argv):
    if len(argv) < 2:
        sys.stderr.write(__doc__)
        return 2
    data = extract(argv[1])
    out = Path(argv[2]) if len(argv) > 2 else OUT
    out.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"{len(data['objectives'])} objectives, {len(data['questions'])} questions written to {out}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
