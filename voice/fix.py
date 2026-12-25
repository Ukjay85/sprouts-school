"""Second look at the clips the recorder flagged (work/check-these.txt).

Most flags are sound-alikes ("take away" heard as "takeaway", "eye" heard as "I"). This sorts those
out, reads the truly doubtful lines again a few more times, keeps a new take only when it is heard
better than the old one, and writes the ones still in doubt to work/listen-to-these.json.

  python fix.py <lines.json> <work folder> <app voice folder>"""
import sys, re, json, pathlib
src = (pathlib.Path(__file__).parent / "record.py").read_text(encoding="utf-8")
exec(src.split("flags = WORK")[0])          # the recorder's own tools and voice, unchanged

ALIKE = {"neigh": "nay", "baa": "ba", "bah": "ba", "doo": "do", "eye": "i", "pear": "pair", "hear": "here", "see": "c", "sea": "c", "bee": "b", "be": "b", "you": "u", "why": "y", "tea": "t", "key": "k",
         "some": "sum", "ladder": "latter", "ana": "anna", "brr": "brrr", "doctor": "dr", "reached": "reach",
         "were": "where", "hay": "hey", "colour": "color", "maize": "maze", "sprout's": "sprouts", "an": "in", "minus": "", "negative": "", "a": "", "and": "",
         "pulley": "polly"}
PLURAL = {"2": "twos", "5": "fives", "10": "tens", "3": "threes", "4": "fours"}
def spoken(t):
    """The same line, spelled so the voice reads it right."""
    t = re.sub(r"\b(\d+)s\b", lambda m: PLURAL.get(m.group(1), m.group()), t)
    return re.sub(r"\b\d{3,}\b", lambda m: num(int(m.group())), t)

CLOCK = re.compile(r"^\d+ \d\d$")          # "11 30" is heard as "1130": the same sound
def flat(s): return "".join(ALIKE.get(w, w) for w in words(speakable(s)))
def off(text, heard): return dist(flat(spoken(text)), flat(heard))

rows = []
for l in (WORK / "check-these.txt").read_text(encoding="utf-8").splitlines():
    hit = re.match(r"\d+ wrong word\(s\): (.*?)  -> heard: (.*)$", l)
    if hit: rows.append((hit.group(1).strip(), hit.group(2).strip()))
doubt = [(t, h) for t, h in rows if "You have -" not in t and not CLOCK.match(t) and (off(t, h) > 0 or spoken(t) != t)]
if len(sys.argv) > 4 and sys.argv[4] == "again":          # one more pass over what was left, starting each line with a capital letter
    doubt = [(r["text"], r["heard"]) for r in json.loads((WORK / "listen-to-these.json").read_text(encoding="utf-8")) if not re.search(r"[a-z], [a-z]+[.,]", r["text"])]
    plain = spoken
    spoken = lambda t: plain(t)[:1].upper() + plain(t)[1:]
    keep = [r for r in json.loads((WORK / "listen-to-these.json").read_text(encoding="utf-8")) if re.search(r"[a-z], [a-z]+[.,]", r["text"])]
else: keep = []
log("flagged %d, sound-alikes %d, to read again %d" % (len(rows), len(rows) - len(doubt), len(doubt)))

left = list(keep)
for n, (t, h) in enumerate(doubt):
    old = off(t, h) if len(sys.argv) > 4 else (99 if spoken(t) != t else off(t, h))
    best = (old, None, h)
    for attempt in range(6):
        try: xs, sr = make([spoken(t)])
        except Exception as e: log("problem: %r" % (e,)); torch.cuda.empty_cache(); time.sleep(3); continue
        x = xs[0]
        if not len(x) or np.isnan(x).any(): continue
        got = hear(x, sr); d = off(t, got)
        if d < best[0]: best = (d, x, got)
        if d == 0: break
    if best[1] is not None: save(t, best[1], sr)
    if best[0] > 0: left.append({"text": t, "heard": best[2], "clip": key(t) + ".mp3"})
    log("%d of %d  %s  %s -> %s" % (n + 1, len(doubt), "ok" if best[0] == 0 else "still unsure", t, best[2]))
(WORK / "listen-to-these.json").write_text(json.dumps(left, ensure_ascii=False, indent=1), encoding="utf-8")
lines = json.loads(LINES.read_text(encoding="utf-8"))
log("packed %d clips into %d files" % pack(lines))
log("REVIEW DONE: %d still unsure" % len(left))
