# The listener

Speech recognition for Arabic that runs on the device of the player (`src/platform/listener.ts`).

- Model: [moonshine-ai/moonshine-streaming-tiny-ar](https://huggingface.co/moonshine-ai/moonshine-streaming-tiny-ar), 27 million parameters, MIT license, by Moonshine AI.
- Converted to ONNX with 8-bit numbers by [Sharjeelbaig/moonshine-streaming-tiny-ar-onnx](https://huggingface.co/Sharjeelbaig/moonshine-streaming-tiny-ar-onnx), MIT license, taken on 2026-12-25.
- `sound.onnx.gz` turns sound into what the model hears, `words.onnx.gz` turns that into text, `words.txt.gz` has its pieces of words, one in each line, in the order of their numbers.

Browsers keep these files. A new model goes into a new folder (`2`), and `VOICE` in `src/platform/listener.ts` points to it.
