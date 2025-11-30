# Storybook Studio

Generate fully narrated story videos—complete with illustrated scenes, multi-voice narration, and ambient music—directly in the browser. Paste any script, keep character lines intact, and export a YouTube-ready video without leaving the app.

## ✨ Capabilities
- Scene detection using simple `Character: dialogue` formatting
- Stylised 1280×720 slides rendered with unique palettes per character
- On-device text-to-speech via meSpeak with multiple English voices
- Procedural ambient soundtrack generation and automatic mixing
- WebAssembly-powered encoding with FFmpeg to produce a single WebM file
- Downloadable output suitable for fast uploads to YouTube

## 🚀 Getting Started

```bash
npm install
npm run dev
```

Then visit `http://localhost:3000` to open the studio UI.

## 🧱 Project Structure

```
app/             # Next.js app router pages and global styles
components/      # UI components (client-side)
lib/             # Story parsing, audio synthesis, frame rendering, video assembly helpers
public/voices/   # meSpeak voice presets exposed via Next static assets
```

## 🛠️ Tech Stack
- Next.js 13 (App Router, TypeScript)
- Tailwind CSS for responsive styling
- meSpeak for client-side text-to-speech
- Custom DSP helpers for soundtrack generation and mixing
- @ffmpeg/ffmpeg (WASM) for video muxing

## 📄 Usage Notes
- Provide stories using `Character: dialogue` per line; unnamed paragraphs become additional narrators automatically.
- Video generation runs entirely in the browser; expect 20–60 seconds for multi-scene scripts depending on device performance.
- The final download is `story-video.webm` using VP8/Opus codecs—uploadable to YouTube without conversion.

## 📦 Deployment
The project is preconfigured for Vercel. Build with `npm run build` and deploy using the provided token.

Enjoy transforming your stories into animated adventures!
