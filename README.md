# Project: You — A Secret Mission of the Heart

An interactive, mobile-first romantic proposal website starring **Mochi** the animated red panda and culminating in the procedural 3D ASCII flower bouquet **Flowers That Never Wilt**.

## Quick Start

```bash
npm install
npm run dev
```

Open the local URL shown in your terminal (default `http://localhost:5173`).

## Personalisation

Edit `src/config/proposal.config.ts` OR open the hidden local **Creator Mode** by pressing **`Ctrl+Shift+E`** (or visiting `?creator=1`). Creator Mode lets you edit names, initials, language (`en` / `hinglish`), proposal question, bouquet palette/style, enable/disable chapters, preview any chapter directly, add local scrapbook photos, and export/import JSON configs.

## Scripts

- `npm run dev` — Start Vite development server
- `npm run build` — Type-check and build production bundle into `dist/`
- `npm run preview` — Preview the production build locally
- `npm test` — Run automated Vitest tests

## Deployment

### Vercel
Import the repository or run `vercel` with build command `npm run build` and output directory `dist`.

### Netlify
Set build command to `npm run build` and publish directory to `dist`.

### GitHub Pages
Uses `base: './'` in `vite.config.ts`, so static assets resolve cleanly on subpaths.

## Privacy & Audio

- **No camera, mic, or location permissions** are ever requested.
- **No tracking or analytics**; answers are never transmitted externally.
- Music and sound effects are synthesized procedurally via the **Web Audio API** (zero copyrighted music files) and unlock only after user interaction, with a persistent mute button.

## Credits & Licences

- 3D ASCII bouquet geometry, atlas, and GLSL shaders reused with zero modifications to the original `flowers-that-never-wilt` project.
- Built with React, TypeScript, Vite, Tailwind CSS, Framer Motion, GSAP, Three.js, Zustand, Lucide React, and canvas-confetti.
