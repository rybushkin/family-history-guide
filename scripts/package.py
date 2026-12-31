"""Build the download only from the six explicit files below."""
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1]
NAME = "family-history-research"
SKILL = ROOT / ".agents" / "skills" / NAME
FILES = ("SKILL.md", "agents/openai.yaml", "references/registers.md",
         "references/example.md", "references/routes.md", "scripts/case.py")


def package():
    output = ROOT / "site" / (NAME + ".zip")
    data = {}
    for rel in FILES:
        path = SKILL / rel
        if path.resolve() != path or not path.is_file():
            raise ValueError(rel)
        data[NAME + "/" + rel] = path.read_bytes()
    with ZipFile(output, "w") as archive:
        for name, body in data.items():
            entry = ZipInfo(name)
            entry.external_attr = 0o100644 << 16
            archive.writestr(entry, body, compress_type=ZIP_DEFLATED)
    with ZipFile(output) as archive:
        if data != {name: archive.read(name) for name in archive.namelist()}:
            raise ValueError("ZIP verification failed")
    print(output.name, len(data), "files")


if __name__ == "__main__":
    package()
