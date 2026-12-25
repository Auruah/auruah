#!/usr/bin/env python3
"""Package only the public files into a new output directory; never delete files."""
import argparse
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PUBLIC_FILES = ("index.html", "CNAME", ".nojekyll")

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", required=True, type=Path)
    args = parser.parse_args()
    output = args.output.resolve()
    if output.exists():
        raise SystemExit(f"Output already exists; choose a new directory: {output}")
    if (ROOT / "CNAME").read_text().strip() != "auruah.com":
        raise SystemExit("CNAME must contain auruah.com")
    for name in PUBLIC_FILES:
        if not (ROOT / name).is_file() or (ROOT / name).is_symlink():
            raise SystemExit(f"Missing or invalid public file: {name}")
    output.mkdir(parents=True)
    for name in PUBLIC_FILES:
        shutil.copy2(ROOT / name, output / name)
    print(f"Public site prepared: {output}")

if __name__ == "__main__":
    main()
