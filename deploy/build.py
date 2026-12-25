#!/usr/bin/env python3
"""Package only the public files into a new output directory; never delete files."""
import argparse
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PUBLIC_FILES = (
    "index.html", "CNAME", ".nojekyll",
    "assets/reveal-timeline.js", "assets/brand-scene.js", "assets/minted-coin.js", "assets/experience.js",
    "assets/vendor/three.module.js", "assets/vendor/three.core.js",
    "assets/vendor/THREE-LICENSE.txt",
    "assets/audio/threshold-of-gold.mp3",
    "assets/brand/coin-au.webp", "assets/brand/au-mark.svg",
)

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
        (output / name).parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(ROOT / name, output / name)
    print(f"Public site prepared: {output}")

if __name__ == "__main__":
    main()
