import csv
import hashlib
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

SCRIPT = Path(__file__).resolve().parents[1] / ".agents/skills/family-history-research/scripts/case.py"


class Cases(unittest.TestCase):
    def execute(self, action, *options, ok=True):
        p = subprocess.run([sys.executable, "-B", SCRIPT, action, self.base, *options],
                           capture_output=True, text=True)
        self.assertEqual(p.returncode == 0, ok, p.stdout + p.stderr)
        return p.stdout + p.stderr

    def add(self, table, **row):
        f = self.base / (table + ".csv")
        with f.open(encoding="utf-8-sig", newline="") as src:
            fields = next(csv.reader(src))
        with f.open("a", encoding="utf-8", newline="") as dest:
            csv.DictWriter(dest, fieldnames=fields).writerow(row)

    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.base = Path(tmp.name) / "Учебное дело"
        self.execute("init")

    def source(self, key, group):
        self.add("artifact-register", artifact_id=key, source_title="Условная запись",
                 source_url_or_path="https://example.org/" + key, status="reviewed",
                 independence_group=group)

    def test_create_once(self):
        fn = self.base / "case-intake.yaml"
        fn.write_text("личный текст")
        self.execute("init", ok=False)
        self.assertEqual(fn.read_text(), "личный текст")
        self.execute("check")

    def test_evidence(self):
        self.source("A-0003", "BIRTH-1888-12")
        self.source("A-0004", "BIRTH-1888-12")
        self.add("claims-register", claim_id="C-0001",
                 claim_text="Мария Карасёва и её отец Иван Савельевич Карасёв",
                 status="corroborated", artifact_ids="A-0003;A-0004")
        self.assertIn("C-0001", self.execute("check", ok=False))
        self.assertIn("C-0001", self.execute("find", "КАРАСЕВА И ЕЕ ОТЕЦ"))
        self.assertIn("C-0001", self.execute("show", "A-0003"))

    def test_foreign_key(self):
        self.source("A-0001", "BOOK")
        self.add("claims-register", claim_id="C-123",
                 claim_text="Анна — мать невесты Марии Карасёвой", status="hypothesis",
                 subject_person_ids="P-0007", artifact_ids="A-0001")
        self.assertIn("P-0007", self.execute("check", ok=False))

    def test_duplicate(self):
        self.source("A-0001", "BOOK")
        self.source("A-0001", "OTHER")
        self.assertIn("A-0001", self.execute("check", ok=False))

    def test_files(self):
        path = self.base / "sources/note.txt"
        path.write_text("Выписка")
        self.add("artifact-register", artifact_id="A-0001", source_title="Запись",
                 source_url_or_path="sources/note.txt", status="reviewed",
                 sha256=hashlib.sha256(path.read_bytes()).hexdigest())
        self.execute("check", "--files")
        path.write_text("Другая выписка")
        self.assertIn("A-0001", self.execute("check", "--files", ok=False))

    def test_outside_sources(self):
        self.add("artifact-register", artifact_id="A-0001", source_title="Запись",
                 source_url_or_path="sources/../case-intake.yaml", status="reviewed")
        self.assertIn("A-0001", self.execute("check", "--files", ok=False))

    def test_damaged_row(self):
        with (self.base / "search-log.csv").open("a") as out:
            out.write("S-0001,обрыв\n")
        self.assertIn("search-log", self.execute("check", ok=False))


if __name__ == "__main__":
    unittest.main()
