#!/usr/bin/env python3
"""Construit plume-offline.html : un seul fichier, ouvrable hors ligne (double-clic ou AirDrop)."""
import re, pathlib

root = pathlib.Path(__file__).resolve().parent
html = (root / "index.html").read_text(encoding="utf-8")
css = (root / "style.css").read_text(encoding="utf-8")
core = (root / "core.js").read_text(encoding="utf-8")
data = (root / "data.js").read_text(encoding="utf-8")
app = (root / "app.js").read_text(encoding="utf-8")

def strip_module(src):
    src = re.sub(r'^\s*import\s+[^;]+;\s*$', '', src, flags=re.M)
    src = re.sub(r'^\s*export\s+(const|function|let|var|class)\s', r'\1 ', src, flags=re.M)
    return src

bundle = "\n".join([
    "// --- core.js ---", strip_module(core),
    "// --- data.js ---", strip_module(data),
    "// --- app.js ---", strip_module(app),
])

out = html
out = out.replace('<link rel="manifest" href="./manifest.webmanifest">', '')
out = out.replace('<link rel="icon" href="./icons/icon.svg" type="image/svg+xml">', '')
out = re.sub(r'<link rel="stylesheet" href="\./style\.css[^"]*">', lambda _: f"<style>\n{css}\n</style>", out)
out = re.sub(r'<script type="module" src="\./app\.js[^"]*"></script>', lambda _: f"<script type=\"module\">\n{bundle}\n</script>", out)
(root / "plume-offline.html").write_text(out, encoding="utf-8")
print("plume-offline.html", len(out.encode("utf-8")), "octets")
