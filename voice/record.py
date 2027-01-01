"""Records every line of Sprout's School in the Maple voice.

Uses the Qwen3-TTS "Base" model that ReadAloud installed (it copies a voice from one clip, so the
voice stays the same on every line), listens back to each clip with ReadAloud's speech recognizer,
and reads a line again if words were dropped or added. Changes nothing in ReadAloud.

  python record.py <lines.json> <work folder> <app voice folder>

Safe to stop and start again: finished clips are kept and skipped."""
import sys, re, json, time, hashlib, pathlib, subprocess
import numpy as np, soundfile as sf, librosa, torch, sherpa_onnx
from qwen_tts import Qwen3TTSModel

CL = pathlib.Path(r"C:\Users\jason\AppData\Local\CleanListen")
MODEL = CL / "gpu" / "models" / "Qwen--Qwen3-TTS-12Hz-1.7B-Base"
ASR = CL / "app" / "models" / "sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8"
FFMPEG = CL / "app" / "bin" / "ffmpeg.exe"
HERE = pathlib.Path(__file__).parent
REF = HERE / "samples" / "1-maple-gentle-teacher.wav"
REF_TEXT = "Hi! I am Sprout. Let's learn together. Put three rocks in the truck. Then press go. Well done! You did it!"
LINES, WORK, APP = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]), pathlib.Path(sys.argv[3])
CLIPS = WORK / "clips"; CLIPS.mkdir(parents=True, exist_ok=True); APP.mkdir(parents=True, exist_ok=True)
LOG = WORK / "progress.txt"
BATCH = 2

def log(s):
    print(s, flush=True)
    with open(LOG, "a", encoding="utf-8") as f: f.write(time.strftime("%H:%M:%S ") + s + "\n")

def sentences(text):
    """Splits a line after each word that ends in . ! or ?  (the app splits the same way)."""
    out, cur = [], []
    for w in text.split():
        cur.append(w)
        if w[-1] in ".!?": out.append(" ".join(cur)); cur = []
    if cur: out.append(" ".join(cur))
    return out
def units(lines):
    """Whole lines first (they sound most natural), then their single sentences, which let the app
    build lines it has no whole recording of."""
    whole = [" ".join(l.split()) for l in lines]
    parts = [s for l in whole for s in (sentences(l) if len(sentences(l)) > 1 else [])]
    seen, out = set(), []
    FIRST = 2470          # the lines every run of the app found; later ones are rarer number mixes
    for s in whole[:FIRST] + parts + whole[FIRST:]:
        if s and s not in seen: seen.add(s); out.append(s)
    return out
def key(s): return hashlib.sha1(s.encode("utf-8")).hexdigest()[:16]

SYM = {"+": " plus ", "−": " minus ", "–": " minus ", "×": " times ", "÷": " divided by ", "=": " equals ", "&": " and ", "%": " percent ", "→": " ", "/": " "}
PLURAL = {2: "twos", 3: "threes", 4: "fours", 5: "fives", 6: "sixes", 7: "sevens", 8: "eights", 9: "nines", 10: "tens", 100: "hundreds"}
def plurals(s): return re.sub(r"\b(\d+)s\b", lambda m: PLURAL.get(int(m.group(1)), m.group(0)), s)   # or "3s" is read as "three seconds"
def speakable(s):
    s = plurals(s)
    for a, b in SYM.items(): s = s.replace(a, b)
    s = re.sub(r"(\d+):(\d\d)", lambda m: m.group(1) + (" o'clock" if m.group(2) == "00" else " " + m.group(2)), s)
    s = "".join(c for c in s if ord(c) < 0x2000 or c in "’‘“”")          # drop pictures (emoji)
    return re.sub(r"\s+", " ", s).strip()

ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "twenty thirty forty fifty sixty seventy eighty ninety".split()
def num(n):
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10 - 2] + (" " + ONES[n % 10] if n % 10 else "")
    if n < 1000: return ONES[n // 100] + " hundred" + (" " + num(n % 100) if n % 100 else "")
    return num(n // 1000) + " thousand" + (" " + num(n % 1000) if n % 1000 else "")
SAME = {"ok": "okay", "to": "two", "too": "two", "for": "four", "ate": "eight", "won": "one", "its": "it's", "lets": "let's", "oclock": "o'clock"}
def words(s):
    s = plurals(s)
    s = re.sub(r"\d+", lambda m: " " + num(int(m.group())) + " " if len(m.group()) < 7 else m.group(), s.lower())
    s = s.replace("’", "'").replace("-", " ")
    w = re.findall(r"[a-z']+", s)
    return [SAME.get(x.strip("'"), x.strip("'")) for x in w if x.strip("'")]
def dist(a, b):
    d = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        p, d[0] = d[0], i
        for j, y in enumerate(b, 1):
            p, d[j] = d[j], min(d[j] + 1, d[j - 1] + 1, p + (x != y))
    return d[-1]

rec = sherpa_onnx.OfflineRecognizer.from_transducer(encoder=str(ASR / "encoder.int8.onnx"), decoder=str(ASR / "decoder.int8.onnx"), joiner=str(ASR / "joiner.int8.onnx"), tokens=str(ASR / "tokens.txt"), model_type="nemo_transducer", num_threads=4)
def hear(x, sr):
    s = rec.create_stream(); s.accept_waveform(16000, librosa.resample(x, orig_sr=sr, target_sr=16000)); rec.decode_stream(s)
    return s.result.text.strip()

t0 = time.time()
dtype = torch.bfloat16 if torch.cuda.is_bf16_supported() else torch.float16
m = Qwen3TTSModel.from_pretrained(str(MODEL), device_map="cuda:0", dtype=dtype, attn_implementation="sdpa")
prompt = m.create_voice_clone_prompt(ref_audio=str(REF), ref_text=REF_TEXT)[0]
log("voice model loaded in %.0fs" % (time.time() - t0))

def make(texts):
    w, sr = m.generate_voice_clone(text=[speakable(t) for t in texts], language=["English"] * len(texts), voice_clone_prompt=[prompt] * len(texts),
        max_new_tokens=max(60, int(12.5 * (3 + .9 * max(len(speakable(t).split()) for t in texts)))))  # a cap, so one runaway clip cannot stall the night
    out = []
    for x in w:
        x = x.detach().float().cpu().numpy() if hasattr(x, "detach") else np.asarray(x, dtype=np.float32)
        x = x.reshape(-1)
        if len(x) and not np.isnan(x).any():
            x, _ = librosa.effects.trim(x, top_db=38)
            pad = np.zeros(int(sr * .06), np.float32)
            x = np.concatenate([pad, x * (.89 / max(1e-4, float(np.abs(x).max()))), pad]).astype(np.float32)
        out.append(x)
    return out, sr

def score(text, x, sr):
    want = words(speakable(text))
    if not len(x) or np.isnan(x).any(): return 99, ""
    secs = len(x) / sr
    if secs > 2 + .8 * len(want) or secs < .1 * len(want): return 50, "(wrong length %.1fs)" % secs
    got = hear(x, sr)
    return dist(want, words(got)), got

def save(text, x, sr):
    wav = CLIPS / (key(text) + ".wav"); sf.write(str(wav), x, sr)
    subprocess.run([str(FFMPEG), "-y", "-loglevel", "error", "-i", str(wav), "-ac", "1", "-ar", "24000", "-c:a", "libmp3lame", "-b:a", "40k", str(wav.with_suffix(".mp3"))], check=True)
    wav.unlink()

def todo():
    lines = json.loads(LINES.read_text(encoding="utf-8"))
    out = [s for s in units(lines) if words(speakable(s)) and not (CLIPS / (key(s) + ".mp3")).exists()]
    return lines, out

def pack(lines):
    """Bundles the clips into a few big files the app can fetch, with an index of where each one is.
    A clip that is already in a file never moves, and a finished file never changes: new or re-read
    clips go into new files. So an app left open during an update still finds every line it knows."""
    at = APP / "index.json"
    old = json.loads(at.read_text(encoding="utf-8")) if at.exists() else {}
    have = {}
    def there(where, b):
        p, off, size = where
        if p not in have:
            f = APP / ("p%d.bin" % p); have[p] = f.read_bytes() if f.exists() else b""
        return size == len(b) and have[p][off:off + size] == b
    n = max([int(f.stem[1:]) for f in APP.glob("p*.bin")], default=-1) + 1
    index, buf, size = {}, [], 0
    def flush():
        nonlocal n, buf, size
        if buf: (APP / ("p%d.bin" % n)).write_bytes(b"".join(buf)); n += 1; buf = []; size = 0
    for s in units(lines):
        f = CLIPS / (key(s) + ".mp3")
        if not f.exists(): continue
        b = f.read_bytes()
        if s in old and there(old[s], b): index[s] = old[s]; continue
        index[s] = [n, size, len(b)]; buf.append(b); size += len(b)
        if size > 1_500_000: flush()
    flush()
    at.write_text(json.dumps(index, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    return len(index), n

flags = WORK / "check-these.txt"
while True:
    lines, work = todo()
    if not work: break
    log("%d lines to record" % len(work))
    start, made = time.time(), 0
    for i in range(0, len(work), BATCH):
        group = work[i:i + BATCH]
        best = {t: (99, None, "") for t in group}
        for attempt in range(3):
            need = [t for t in group if best[t][0] > 0 and not (attempt == 2 and best[t][0] <= 1 and len(words(speakable(t))) <= 2)]
            if not need: break
            try:
                xs, sr = make(need)
            except Exception as e:
                log("problem: %r" % (e,)); torch.cuda.empty_cache(); time.sleep(3); continue
            for t, x in zip(need, xs):
                d, got = score(t, x, sr)
                if d < best[t][0]: best[t] = (d, x, got)
        for t in group:
            d, x, got = best[t]
            if x is None or d >= 50: log("could not record: " + t); continue
            save(t, x, sr); made += 1
            if d: open(flags, "a", encoding="utf-8").write("%d wrong word(s): %s  -> heard: %s\n" % (d, t, got))
        if (i // BATCH) % 10 == 0:
            rate = (time.time() - start) / max(1, made)
            log("%d of %d done, about %.0f minutes left" % (i + len(group), len(work), rate * (len(work) - i - len(group)) / 60))
        if (i // BATCH) % 250 == 249: pack(lines)
    k, n = pack(lines)
    log("packed %d clips into %d files" % (k, n))
k, n = pack(json.loads(LINES.read_text(encoding="utf-8")))
log("ALL DONE: %d clips in %d files" % (k, n))
