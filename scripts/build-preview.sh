#!/bin/sh
# Build for the hosted preview: adds base64 copies of binary files the preview host can't serve.
set -e
npm run build
cd dist
for f in models/*.glb models/*.onnx mediapipe/*.tflite mediapipe/*.data mediapipe/*.binarypb; do base64 -w0 "$f" > "$f.b64.txt"; done
