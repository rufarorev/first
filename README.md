# One Dataset. A Thousand Possibilities.

Interactive, full-screen 3D web presentation for **Rufaro Mugabe's** 5-minute alumni flash talk at the final lecture of **GCI World**.

Built with **Vite**, **React**, **TypeScript**, **Three.js** (`@react-three/fiber` & `@react-three/drei`), **Framer Motion**, and **Tailwind CSS**.

## Controls

| Action | Keys / Gesture |
| --- | --- |
| Next slide | `→`, `Space`, `PageDown`, `Enter`, click right side, swipe left |
| Previous slide | `←`, `PageUp`, `Backspace`, click left side, swipe right |
| First / Last slide | `Home` / `End` |
| Fullscreen | `F` |
| Speaker notes | `N` (press `Esc` to close) |
| 5-minute countdown timer | `C` to start/pause, `Shift+C` to reset (auto-starts on Slide 2) |
| Toggle Light / Dark mode | `T` (defaults to editorial Light Mode) |
| Replay Slide 8 particle morph | `R` (on Slide 8) |
| Direct slide link | Append `#1`–`#10` to the URL (kept in sync on refresh) |

## Run Locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite in Chrome and press **`F`** for fullscreen.

## Production Build (Static Site)

```bash
npm run build
```

This outputs a fully static bundle to `dist/`. Verify it locally before deploying:

```bash
npm run preview
```

## Deploy

The `dist/` folder can be hosted on any static host:

- **Vercel**: Connect the repository, set **Framework Preset** to `Vite`, **Build Command** to `npm run build`, and **Output Directory** to `dist`.
- **Cloudflare Pages**: Connect the repository, set **Build command** to `npm run build`, and **Build output directory** to `dist`.
- **Coolify**: Add a Static Site / Nixpacks resource with build command `npm run build` and publish directory `dist`.

- **Firebase Hosting**: `npm run build`, then `npx firebase-tools login` and `npx firebase-tools init hosting` (keep the existing `firebase.json`, public dir `dist`), then `npx firebase-tools deploy --only hosting`.
