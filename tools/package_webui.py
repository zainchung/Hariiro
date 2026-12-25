#!/usr/bin/env python3
"""Build the release ZIP with both interfaces: the Web UI and the classic Panels UI skin.

    python tools/package_webui.py --components <folder with <name>/<name>.dll> [--output dist/Hariiro.zip]
    (or set HARIIRO_COMPONENTS_DIR)

Archive:
    webview-ui/hariiro/           the page, built by tools/build_webui.mjs (needs Node.js)
    Install-Hariiro.cmd/.ps1      the installer; it asks which interface and installs that one
    Hariiro-WebUI-README*.txt, preview/hariiro-webui.png
    everything of tools/package_skin.py's ZIP (Hariiro/, the components, lyric defaults, README, LICENSE)
"""
from __future__ import annotations

import argparse
import json
import os
import subprocess
import tempfile
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

from package_skin import ROOT, SKIN_DIR, collect, extras, verify, windows_text

READMES = {"Hariiro-WebUI-README.txt": "docs/WEBUI_README.txt", "Hariiro-WebUI-README.zh-CN.txt": "docs/WEBUI_README.zh-CN.txt",
           "Hariiro-WebUI-README.ja.txt": "docs/WEBUI_README.ja.txt"}


def entries(components: Path) -> list[tuple[str, bytes]]:
    out: list[tuple[str, bytes]] = []
    with tempfile.TemporaryDirectory() as tmp:
        page = Path(tmp) / "hariiro"
        subprocess.run(["node", str(ROOT / "tools/build_webui.mjs"), str(page)], check=True, stdout=subprocess.DEVNULL)
        out += [(f"webview-ui/hariiro/{p.relative_to(page).as_posix()}", p.read_bytes()) for p in sorted(page.rglob("*")) if p.is_file()]
    if not any(n == "webview-ui/hariiro/index.html" for n, _ in out):
        raise SystemExit("the page was not built")
    version = json.loads((ROOT / "package.json").read_text(encoding="utf-8"))["version"]
    for rel in READMES.values():
        if version not in (ROOT / rel).read_text(encoding="utf-8").split("\n", 1)[0]:
            raise SystemExit(f"{rel}: first line does not name version {version}")
    skin = collect()
    verify(skin)
    out += [(f"{SKIN_DIR}/{rel}", (ROOT / rel).read_bytes()) for rel in skin]
    out += extras(components)
    out += [(name, windows_text(ROOT / rel)) for name, rel in READMES.items()]
    out.append(("preview/hariiro-webui.png", (ROOT / "docs/preview/hariiro-webui.png").read_bytes()))
    return out


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--output", type=Path, default=ROOT / "dist" / "Hariiro.zip")
    ap.add_argument("--components", type=Path, default=os.environ.get("HARIIRO_COMPONENTS_DIR"))
    args = ap.parse_args()
    if not args.components:
        ap.error("--components is needed")
    files = entries(Path(args.components))
    args.output.parent.mkdir(parents=True, exist_ok=True)
    with ZipFile(args.output, "w", ZIP_DEFLATED, compresslevel=9) as z:
        for name, data in files:
            info = ZipInfo(name, date_time=(2026, 1, 1, 0, 0, 0))  # reproducible
            info.compress_type = ZIP_DEFLATED
            info.external_attr = 0o644 << 16
            z.writestr(info, data, compresslevel=9)
    print(f"Created {args.output} ({args.output.stat().st_size // 1024} KiB, {len(files)} files)")
