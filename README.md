# Ahtayshamusic Studio AI

Open-source, self-hostable music-video studio. Upload a song and lyrics, create a timed storyboard, attach stock/AI visuals, review scenes, then render with FFmpeg.

## Included in this starter
- React studio UI with audio upload, lyric input, scene list, preview controls and export settings.
- Node/Express API for uploads, lyric segmentation and FFmpeg render orchestration.
- Optional Python audio-analysis helper for duration and beat extraction.
- FFmpeg render pipeline for user-supplied scene images/videos and audio.
- Landscape 16:9, portrait 9:16 and square 1:1; Full HD and 4K presets.
- Local-first workflow; no mandatory paid API or cloud account.

## Requirements
Node.js 20+, Python 3.10+, FFmpeg 6+ (with libx264 and AAC), and a modern browser. 4K rendering depends on available hardware, memory and disk space. AI image/video generation and stock-media search are extension points, not bundled services in this MVP.

## Run locally
1. Install FFmpeg and ensure `ffmpeg` and `ffprobe` are on PATH.
2. Run `npm install`.
3. Run `npm run dev`.
4. Open http://localhost:5173.

The API listens on http://localhost:8787. Uploaded media and renders are stored under `server/data` and are ignored by Git.

## Render workflow
Upload audio, paste lyrics, click **Build storyboard**, then add a server-local image or video path to each scene. Choose aspect ratio and resolution, then render. The render API currently accepts media paths accessible to the server; remote URL downloading is not implemented yet.

## Roadmap
- Local Demucs-compatible source separation (optional).
- Whisper/WhisperX forced alignment for word-level lyric timing.
- Local image/video model adapters and stock-media provider adapters.
- Timeline editing, transitions, waveform, subtitles and background render worker.

## License
MIT. Third-party models and media retain their own licenses. Verify rights before using any media or model.
