"""Generate a self-contained Worker from the approved dashboard assets."""

import json, base64, mimetypes, sys
from pathlib import Path

files = {}
for p in sorted(Path("dist").iterdir()):
    assert p.is_file() and not p.is_symlink()
    binary = p.suffix in {".ttf", ".jpg", ".png", ".pdf", ".xlsx"}
    mime = mimetypes.guess_type(p.name)[0] or "application/octet-stream"
    if not binary:
        mime += "; charset=utf-8"
    files["/" + p.name] = [
        mime,
        base64.b64encode(p.read_bytes()).decode() if binary else p.read_text(),
        binary,
    ]
Path(sys.argv[1]).write_text(
    "const files="
    + json.dumps(files, ensure_ascii=False)
    + ";\n"
    + Path("edge/router.js").read_text()
)
