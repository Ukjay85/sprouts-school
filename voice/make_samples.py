"""Makes voice samples for Sprout's School with the Qwen3-TTS VoiceDesign model that
ReadAloud installed. Run with ReadAloud's graphics-card Python. Changes nothing in ReadAloud."""
import sys, time, pathlib
import numpy as np, soundfile as sf, torch
from qwen_tts import Qwen3TTSModel

MODEL = r"C:\Users\jason\AppData\Local\CleanListen\gpu\models\Qwen--Qwen3-TTS-12Hz-1.7B-VoiceDesign"
OUT = pathlib.Path(sys.argv[1])
TEXT = "Hi! I am Sprout. Let's learn together. Put three rocks in the truck. Then press go. Well done! You did it!"
STYLE = " Speaking to a small child: slowly, clearly and kindly, with a smile in the voice."
VOICES = {
    "1-maple-gentle-teacher": "A warm, gentle American woman in her thirties with a soft, soothing mid-range voice, like a kind preschool teacher.",
    "2-sunny-cheerful": "A bright, cheerful young American woman in her twenties with a light, playful, friendly voice, like a children's show host.",
    "3-nana-cozy": "A kind, patient American grandmother in her sixties with a cozy, tender, storytelling voice.",
    "4-oak-friendly-man": "A friendly, gentle American man in his thirties with a warm, soft tenor voice, like a kind children's show host.",
}
t0 = time.time()
dtype = torch.bfloat16 if torch.cuda.is_bf16_supported() else torch.float16
m = Qwen3TTSModel.from_pretrained(MODEL, device_map="cuda:0", dtype=dtype, attn_implementation="sdpa")
print("loaded in %.0fs, dtype %s" % (time.time() - t0, dtype), flush=True)
for name, desc in VOICES.items():
    t = time.time()
    w, sr = m.generate_voice_design(text=[TEXT], language=["English"], instruct=[desc + STYLE])
    x = w[0]
    x = x.detach().float().cpu().numpy() if hasattr(x, "detach") else np.asarray(x, dtype=np.float32)
    x = x.reshape(-1)
    sf.write(str(OUT / (name + ".wav")), x, sr)
    print("%s: %.1fs of sound, made in %.0fs, peak %.2f, bad values %s" % (name, len(x) / sr, time.time() - t, float(np.abs(x).max()), bool(np.isnan(x).any())), flush=True)
print("done", flush=True)
