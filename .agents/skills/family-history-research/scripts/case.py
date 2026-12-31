#!/usr/bin/env python3
"""Local family research registers. Only init writes, always to a new directory."""
import argparse
import csv
import hashlib
import json
import re
import sys
from pathlib import Path

HEADERS = {
    "person-register": "person_id,preferred_label,living_status,names_as_written,normalized_name_variants,birth_estimate,death_estimate,places,historical_jurisdictions,relatives_as_reported,occupation_or_status,confession_or_community_as_recorded,source_artifact_ids,candidate_status,merge_or_split_rationale,notes",
    "artifact-register": "artifact_id,captured_at,source_title,source_url_or_path,source_type,repository_or_archive,archival_reference,record_date,place_as_written,language_script,person_ids,names_as_written,summary,provenance_level,directness,originality,independence_group,legibility,access_notes,sha256,related_claim_ids,reliability_notes,status",
    "claims-register": "claim_id,claim_text,subject_person_ids,claim_type,artifact_ids,supporting_independence_groups,contradicting_artifact_ids,status,confidence,rationale,next_action",
    "relationship-register": "relationship_id,person_a_id,relationship_type,person_b_id,biological_legal_household,claim_ids,supporting_artifact_ids,contradicting_artifact_ids,independence_groups,status,confidence,rationale",
    "search-log": "search_id,timestamp,target_person_ids,research_goal,query,language_locale,source_or_domain,filters,result_status,artifact_ids,blocker,captcha_attempts,next_step",
}
TYPES = dict(zip(HEADERS, "PACRS"))
REQUIRED = {
    "P": "preferred_label source_artifact_ids",
    "A": "source_title source_url_or_path status",
    "C": "claim_text artifact_ids status",
    "R": "person_a_id person_b_id relationship_type claim_ids supporting_artifact_ids status",
    "S": "research_goal result_status",
}
TARGET = {
    "P": "person_ids subject_person_ids person_a_id person_b_id target_person_ids",
    "A": "source_artifact_ids artifact_ids supporting_artifact_ids contradicting_artifact_ids",
    "C": "claim_ids related_claim_ids",
}
FIELDS = {col: kind for kind, cols in TARGET.items() for col in cols.split()}


def init(base):
    base.mkdir(parents=True, exist_ok=False)
    (base / "sources").mkdir()
    (base / "notes").mkdir()
    form = {"case_id": base.name, "research_question": "", "requested_output_language": "ru",
            "scope": {"target_relationship": "", "time_range": "", "geographic_scope": [],
                      "allowed_sources": [], "prohibited_sources": ["утечки", "закрытые базы"],
                      "paid_sources_allowed": False, "third_party_upload_allowed": False,
                      "contact_with_people_or_archives_allowed": False},
            "subjects": [], "input_materials": [], "working_hypotheses": [], "known_constraints": []}
    (base / "case-intake.yaml").write_text(json.dumps(form, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    for table, header in HEADERS.items():
        (base / (table + ".csv")).write_text(header + "\n", encoding="utf-8-sig")
    print("Созданы анкета, пять реестров, sources и notes в", base)


def read(base):
    rows = {}
    counts = {}
    for table, header in HEADERS.items():
        kind = TYPES[table]
        counts[kind] = 0
        with (base / (table + ".csv")).open(encoding="utf-8-sig", newline="") as src:
            reader = csv.DictReader(src, strict=True)
            fields = header.split(",")
            if not reader.fieldnames or len(set(reader.fieldnames)) != len(reader.fieldnames):
                raise ValueError(f"{table} — пустой или неоднозначный заголовок")
            missing = set(fields) - set(reader.fieldnames)
            if missing:
                raise ValueError(f"{table} — нет столбцов {sorted(missing)}")
            for row in reader:
                if None in row or None in row.values():
                    raise ValueError(f"{table}, строка {reader.line_num} — число полей")
                key = row[fields[0]]
                if not re.fullmatch(kind + r"-[0-9]+", key) or key in rows:
                    raise ValueError(f"{table}, строка {reader.line_num} — повтор или неверный ID {key!r}")
                rows[key] = row
                counts[kind] += 1
    return rows, counts


def ids(value):
    return [s.strip() for s in value.split(";")] if value.strip() else []


def refs(row):
    for col in FIELDS:
        for key in ids(row.get(col, "")):
            yield col, key


def digest(path):
    sha = hashlib.sha256()
    with path.open("rb") as stream:
        for block in iter(lambda: stream.read(1024 * 1024), b""):
            sha.update(block)
    return sha.hexdigest()


def check(base, rows, counts, files):
    errors = []
    verified = local = 0
    source_dir = (base / "sources").resolve()
    for key, row in rows.items():
        for field in REQUIRED[key[0]].split():
            if not row[field].strip():
                errors.append(f"{key} — нет {field}")
        for field, link in refs(row):
            if link not in rows or not link.startswith(FIELDS[field] + "-"):
                errors.append(f"{key} — {field} ссылается на неверный ID {link!r}")
        if key.startswith("R-") and row["person_a_id"] == row["person_b_id"]:
            errors.append(f"{key} — связь с собой")
        if key[0] in "CR" and row["status"] == "corroborated":
            source_ids = ids(row.get("artifact_ids", row.get("supporting_artifact_ids", "")))
            groups = {rows.get(a, {}).get("independence_group", "").strip() for a in source_ids}
            if len(groups - {""}) < 2:
                errors.append(f"{key} — для corroborated нужны две разные группы источников")
        if files and key.startswith("A-"):
            addr = row["source_url_or_path"]
            if addr.startswith(("http://", "https://")):
                continue
            local += 1
            path = (base / addr).resolve()
            if source_dir not in path.parents or not path.is_file():
                errors.append(f"{key} — файл отсутствует или вне sources")
            elif row["sha256"]:
                if digest(path) != row["sha256"].lower():
                    errors.append(f"{key} — не совпадает SHA-256")
                else:
                    verified += 1
    print(" · ".join(f"{k} {v}" for k, v in counts.items()), f"· всего {len(rows)}")
    if files:
        print(f"Локальных ссылок {local}, совпадений SHA-256 {verified}. URL не запрашивались.")
    if errors:
        raise ValueError("\n".join(errors))
    print("Структура CSV и ссылки между записями проверены. Выводы о родстве требуют чтения документов.")


def norm(s):
    return s.casefold().replace("ё", "е")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest="action", required=True)
    for action in ("init", "check", "find", "show"):
        sub = commands.add_parser(action)
        sub.add_argument("folder", type=Path)
        if action == "check":
            sub.add_argument("--files", action="store_true", help="проверить локальные пути и записанные SHA-256")
        if action in ("show", "find"):
            sub.add_argument("value", help="ID записи" if action == "show" else "часть строки, включая варианты е / ё")
    args = parser.parse_args()
    if args.action == "init":
        init(args.folder)
        return
    rows, counts = read(args.folder)
    if args.action == "check":
        check(args.folder, rows, counts, args.files)
    elif args.action == "show":
        key = args.value
        if key not in rows:
            raise ValueError(f"Нет записи {key}")
        for field, value in rows[key].items():
            if value:
                print(f"{field} = {value}")
        links = [k for k, row in rows.items() if any(r == key for _, r in refs(row))]
        print("Ссылаются на запись", ", ".join(links) or "—")
    else:
        query = norm(args.value.strip())
        if not query:
            raise ValueError("Укажите поисковую строку")
        count = 0
        for key, row in rows.items():
            for field, value in row.items():
                pos = norm(value).find(query)
                if pos != -1:
                    print(key, field, value[max(0, pos - 55):pos + len(query) + 85].replace("\n", " "))
                    count += 1
                    break
        print("Найдено в реестрах", count)


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError, csv.Error) as err:
        sys.exit(f"Проверка остановлена. {err}")
