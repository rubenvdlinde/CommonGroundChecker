#!/usr/bin/env python3
"""
Extracts the criteria and requirements of the Standard for Public Code of the
Foundation for Public Code into src/lib/frameworks/sfpc.standard.json.

    python3 -I scripts/frameworks/extract-sfpc.py <standard-checkout> [out.json]

The checkout is a clone of https://github.com/publiccodenet/standard at a
release tag, for example:

    git clone --depth 1 --branch 0.8.0 https://github.com/publiccodenet/standard

Standard library only. Every criterion is a Markdown file in criteria/ with
`order:` in its front matter, a `# Title`, an introduction and a
`## Requirements` list. Each list item is one requirement; its level is the
RFC 2119 keyword it contains: MUST, MUST NOT, REQUIRED or SHALL is MUST;
SHOULD, SHOULD NOT or RECOMMENDED is SHOULD; MAY or OPTIONAL is MAY. The
requirement texts are kept as published, with Markdown links reduced to
their text.

The Standard numbers no requirements. The ids <criterion>.<n> follow the order
of the requirement list of the release.
"""
import hashlib
import json
import re
import subprocess
import sys
from pathlib import Path

OUT = Path(__file__).resolve().parents[2] / "src/lib/frameworks/sfpc.standard.json"
SITE = "https://standard.publiccode.net/"
REPOSITORY = "https://github.com/publiccodenet/standard"

LEVELS = [
    ("MUST", re.compile(r"\b(MUST( NOT)?|REQUIRED|SHALL( NOT)?)\b")),
    ("SHOULD", re.compile(r"\b(SHOULD( NOT)?|RECOMMENDED)\b")),
    ("MAY", re.compile(r"\b(MAY|OPTIONAL)\b")),
]


def plain(text):
    text = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", text)
    return re.sub(r"\s+", " ", text).strip()


def level_of(text):
    for level, pattern in LEVELS:
        if pattern.search(text):
            return level
    raise SystemExit(f"no RFC 2119 keyword in requirement: {text}")


def section(lines, heading):
    out, inside = [], False
    for line in lines:
        if line.startswith("## "):
            inside = line.strip() == heading
            continue
        if inside:
            out.append(line)
    return out


def bullets(lines):
    items = []
    for line in lines:
        if re.match(r"^\* ", line):
            items.append(line[2:])
        elif items and line.startswith("  ") and line.strip():
            items[-1] += " " + line.strip()
    return [plain(item) for item in items]


def introduction(lines):
    body, started = [], False
    for line in lines:
        if line.startswith("# "):
            started = True
            continue
        if line.startswith("## "):
            break
        if started and line.strip():
            body.append(line.strip())
    return plain(" ".join(body))


def front_matter(text):
    match = re.match(r"^---\n(.*?)\n---\n", text, re.S)
    if not match:
        return {}, text
    meta = {}
    for line in match.group(1).splitlines():
        if ":" in line and not line.startswith("#"):
            key, value = line.split(":", 1)
            meta[key.strip()] = value.strip()
    return meta, text[match.end():]


def release(checkout):
    changelog = (checkout / "CHANGELOG.md").read_text(encoding="utf-8")
    match = re.search(r"^## Version (\S+)\s*\n+\s*(\w+ \d+)(?:st|nd|rd|th)? (\d{4})", changelog, re.M)
    if not match:
        raise SystemExit("no version in CHANGELOG.md")
    from datetime import datetime

    day = datetime.strptime(f"{match.group(2)} {match.group(3)}", "%B %d %Y").date().isoformat()
    return match.group(1), day


def commit(checkout):
    try:
        return subprocess.run(
            ["git", "-C", str(checkout), "rev-parse", "HEAD"], capture_output=True, text=True, check=True
        ).stdout.strip()
    except (OSError, subprocess.CalledProcessError):
        return None


def main():
    if len(sys.argv) < 2:
        raise SystemExit(__doc__)
    checkout = Path(sys.argv[1])
    out = Path(sys.argv[2]) if len(sys.argv) > 2 else OUT
    version, published = release(checkout)
    criteria, requirements, digest = [], [], hashlib.sha256()
    files = []
    for path in sorted((checkout / "criteria").glob("*.md")):
        meta, body = front_matter(path.read_text(encoding="utf-8"))
        if "order" not in meta or path.stem == "index":
            continue
        files.append((int(meta["order"]), path, body))
    for order, path, body in sorted(files):
        digest.update(path.read_bytes())
        lines = body.splitlines()
        title = next(line[2:].strip() for line in lines if line.startswith("# "))
        criteria.append(
            {
                "id": path.stem,
                "order": order,
                "title": title,
                "description": introduction(lines),
                "url": f"{SITE}criteria/{path.stem}.html",
            }
        )
        items = bullets(section(lines, "## Requirements"))
        if not items:
            raise SystemExit(f"{path.name} has no requirements")
        for index, text in enumerate(items, start=1):
            requirements.append(
                {"id": f"{path.stem}.{index}", "criterionId": path.stem, "level": level_of(text), "text": text}
            )
    data = {
        "source": {
            "title": f"Standard for Public Code, version {version}",
            "publisher": "Foundation for Public Code",
            "url": SITE,
            "repository": REPOSITORY,
            "tag": version,
            "commit": commit(checkout),
            "published": published,
            "sha256": digest.hexdigest(),
        },
        "version": version,
        "criteria": criteria,
        "requirements": requirements,
    }
    out.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    counts = {level: sum(1 for item in requirements if item["level"] == level) for level, _ in LEVELS}
    print(f"{len(criteria)} criteria, {len(requirements)} requirements {counts} -> {out}")


if __name__ == "__main__":
    main()
