"""Speaks the lines of src/content/voices.json into public/voice/*.mp3, so that everyone hears them, also on a device without an Arabic voice.
Needs ffmpeg, `pip install "sherpa-onnx<1.13" numpy`, and the unpacked voice vits-piper-ar_JO-kareem-medium (from the releases of k2-fsa/sherpa-onnx).
Use: python3 tools/make-voices.py <folder of the voice>"""
import json, pathlib, subprocess, sys
import numpy as np, sherpa_onnx

root, voice = pathlib.Path(__file__).resolve().parent.parent, pathlib.Path(sys.argv[1])
model = sherpa_onnx.OfflineTtsVitsModelConfig(noise_scale=0.4, noise_scale_w=0.5, model=str(voice / "ar_JO-kareem-medium.onnx"), tokens=str(voice / "tokens.txt"), data_dir=str(voice / "espeak-ng-data"))
tts = sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(vits=model)))
out = root / "public/voice"; out.mkdir(exist_ok=True)
for name, (ar, _) in json.loads((root / "src/content/voices.json").read_text()).items():
    # each sentence alone and rather slowly: together the voice swallows the ends of words
    parts = []
    for text in ar.split("! "):
        a = tts.generate(text.rstrip("!") + ".", speed=0.85); s = np.array(a.samples, dtype=np.float32); loud = np.nonzero(np.abs(s) > 0.01)[0]
        parts += [s[max(0, loud[0] - 400):loud[-1] + 2000], np.zeros(int(a.sample_rate * 0.12), np.float32)]
    s = np.concatenate(parts[:-1]); s *= 0.9 / np.abs(s).max()
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(a.sample_rate), "-ac", "1", "-i", "-", "-b:a", "48k", str(out / f"{name}.mp3")], input=s.tobytes(), check=True)
    print(name, round(len(s) / a.sample_rate, 2), "s")
