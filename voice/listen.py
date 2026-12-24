"""Listens to sound files with the speech recognizer ReadAloud uses, and prints the words heard."""
import sys, glob, numpy as np, soundfile as sf, librosa, sherpa_onnx
D = r"C:\Users\jason\AppData\Local\CleanListen\app\models\sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8"
r = sherpa_onnx.OfflineRecognizer.from_transducer(encoder=D + r"\encoder.int8.onnx", decoder=D + r"\decoder.int8.onnx", joiner=D + r"\joiner.int8.onnx", tokens=D + r"\tokens.txt", model_type="nemo_transducer", num_threads=4)
for f in sorted(glob.glob(sys.argv[1] + "/*.wav")):
    x, sr = sf.read(f, dtype="float32")
    x = librosa.resample(x, orig_sr=sr, target_sr=16000)
    s = r.create_stream(); s.accept_waveform(16000, x); r.decode_stream(s)
    print(f.replace("\\", "/").split("/")[-1], "->", s.result.text.strip())
