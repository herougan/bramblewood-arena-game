# docs/audio

Listening samplers, tracked as Opus (48 kbit/s; 2026-12-16, SHRINK2). The tools in tools/audio/ still render WAV: convert with
`ffmpeg -i x.wav -c:a libopus -b:a 48k x.opus` and track the .opus. The WAV originals (and the PNG / JPG / GIF originals of the doc pictures SHRINK2 turned into WebP) are in git history at commit 99f0c011e: `git show 99f0c011e:docs/audio/sfx2-sampler.wav`.
