# ClipHub

**Paste a link. Get captioned 9:16 clips in minutes. Free, local, open-source.**

[![GitHub](https://img.shields.io/badge/GitHub-asur--814%2Fcliphub-f59e0b?style=for-the-badge&logo=github)](https://github.com/asur-814/cliphub)

ClipHub is a local-first AI clip studio for gamers and streamers built by [asur-814](https://github.com/asur-814). Turn long videos or local MP4s into vertical 9:16 captioned clips with 11 facecam layouts, animated subtitle styles, highlight scoring, a visual timeline clip editor, live YouTube discovery, and a phone remote.

## Features

- **One-click Make Clips**: Upload a video or paste a link to generate captioned 9:16 clips locally with FFmpeg.
- **11 Native Layouts**: Facecam + gameplay stack, blurred fill, full-screen crop, gameplay only, four corner PiP overlays, circle cam, and side-by-side.
- **Subtitle Styles & Editor**: Karaoke, TikTok, Pill, One word, Cinematic, Boxed, Outlined, Comic, Impact, Hormozi, MrBeast, and Clean styles with drag-to-reposition and word-timing tools.
- **Visual Clip Editor**: Re-edit saved clips, split/duplicate/trim timeline pieces, export reaction GIFs, and bundle editing tracks without re-downloading.
- **YouTube Feed & Creators Watchlist**: Track live gaming creators and recent uploads directly inside the workspace.
- **Phone Remote**: Control live clipping and preview finished clips from mobile on `/m`.

## Quick Start

```bash
git clone https://github.com/asur-814/cliphub
cd cliphub
npm install
npm run dev
```

Open `http://localhost:3000`.

## Build & Test

```bash
npm run build
npm run lint
node --test src/core.test.ts
```

## License

Open-source under the GNU Affero General Public License v3.0 (see `LICENSE`).
