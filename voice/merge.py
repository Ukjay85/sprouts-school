"""Adds the lines found by one fast-forward run of the app (harvest-dom.txt) to lines.json."""
import re, json, io, html, sys, pathlib
here = pathlib.Path(__file__).parent
d = io.open(here / "harvest-dom.txt", encoding="utf-8", errors="replace").read()
m = re.search(r'<pre id="harvest">JSON(.*?)END</pre>', d, re.S)
if not m: sys.exit("run did not finish: " + (re.search(r'<pre id="harvest">(.{0,40})', d, re.S) or [0, "?"])[1])
new = json.loads(html.unescape(m.group(1)))
f = here / "lines.json"
old = json.loads(f.read_text(encoding="utf-8")) if f.exists() else []
allv = list(dict.fromkeys(old + new))
f.write_text(json.dumps(allv, ensure_ascii=False, indent=0), encoding="utf-8")
print("this run", len(new), "total", len(allv), "chars", sum(map(len, allv)))
