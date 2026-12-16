#!/usr/bin/env python3
"""DESIGN.md prose rule check: extract user-facing prose strings from
src/content/*.ts + src/site.ts, strip equations/footnotes/markup, and lint
the remaining English with the STE structural rules (tools/ste-lint.py,
vendored from the asd-ste100 skill). Tolerates the hard-violation count in
tools/prose-baseline.txt; tighten the baseline as prose improves.
Run `python3 tools/check-prose.py --write-baseline` once after authoring to
record the current hard-violation count as the baseline."""
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FILES = sorted((ROOT / "src" / "content").glob("*.ts")) + [ROOT / "src" / "site.ts"]
LINT = ROOT / "tools" / "ste-lint.py"
BASELINE_FILE = ROOT / "tools" / "prose-baseline.txt"


def strings(text: str):
    for m in re.finditer(r"""'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|`(?:\\.|[^`\\])*`""", text, re.S):
        s = m.group(0)[1:-1]
        if len(s) >= 80:
            yield s


def clean(s: str) -> str:
    s = re.sub(r"\$\$.*?\$\$", " ", s, flags=re.S)
    s = re.sub(r"\$[^$]*\$", " ", s)
    s = re.sub(r"\[\^[^\]]*\]", " ", s)
    s = re.sub(r"\[([^\]]*)\]\([^)]*\)", r"\1", s)
    s = re.sub(r"`[^`]*`", " ", s)
    s = re.sub(r"<[^>]+>", " ", s)
    s = s.replace("**", "")
    return " ".join(s.split())


def main() -> int:
    paras = []
    for f in FILES:
        for raw in strings(f.read_text()):
            c = clean(raw)
            if len(c.split()) >= 8:
                paras.append(c)
    text = "\n\n".join(paras)
    if "--write-baseline" in sys.argv:
        r = subprocess.run([sys.executable, str(LINT)], input=text.encode(), capture_output=True)
        out = r.stdout.decode()
        sys.stdout.write(out)
        m = re.search(r"\((\d+) hard", out)
        if not m:
            sys.stderr.write("could not read the hard-violation count from ste-lint output\n")
            return 1
        BASELINE_FILE.write_text(m.group(1) + "\n")
        print(f"baseline written: {m.group(1)} hard violation(s)")
        return 0
    baseline = int(BASELINE_FILE.read_text().strip()) if BASELINE_FILE.exists() else 0
    r = subprocess.run(
        [sys.executable, str(LINT), "--baseline", str(baseline)],
        input=text.encode(),
        capture_output=True,
    )
    sys.stdout.write(r.stdout.decode())
    sys.stderr.write(r.stderr.decode())
    return r.returncode


if __name__ == "__main__":
    sys.exit(main())
