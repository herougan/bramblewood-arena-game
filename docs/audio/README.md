# docs/audio

Listening samplers, tracked as Opus (48 kbit/s; 2026-12-16, SHRINK2). The tools in tools/audio/ still render WAV: convert with
`ffmpeg -i x.wav -c:a libopus -b:a 48k x.opus` and track the .opus. The WAV originals stay in git history (commit before SHRINK2).
