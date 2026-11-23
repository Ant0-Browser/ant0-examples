"""Check the repository layout. Run from the repository root: python scripts/check_repo.py"""

import json
import pathlib
import sys

import yaml

root = pathlib.Path(__file__).resolve().parent.parent
problems = []

registry = yaml.safe_load((root / "registry.yaml").read_text(encoding="utf-8"))
listed = set()
for r in registry["recipes"]:
    path = root / r["path"]
    listed.add(r["path"])
    if not (path / "README.md").is_file():
        problems.append("%s: README.md is missing" % r["path"])
    for lang in r["languages"]:
        if not (path / lang).is_dir():
            problems.append("%s: folder %s is missing" % (r["path"], lang))

for d in sorted(root.glob("[0-9][0-9]-*")):
    if d.name not in listed:
        problems.append("%s is not in registry.yaml" % d.name)

for f in sorted(root.glob("*/**/*.json")):
    if "node_modules" in f.parts:
        continue
    try:
        json.loads(f.read_text(encoding="utf-8"))
    except ValueError as e:
        problems.append("%s: invalid JSON: %s" % (f.relative_to(root), e))

for p in problems:
    print(p)
print("%d recipes, %d problems" % (len(registry["recipes"]), len(problems)))
sys.exit(1 if problems else 0)
