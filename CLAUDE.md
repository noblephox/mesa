# Mesa

Cross-browser proxy management and rule-routing extension for Chrome (MV3) and Firefox (MV3), built with WXT, React 19, TypeScript, and Tailwind CSS v4.

## Key Commands

- `npm run dev` — Start interactive UI preview workbench on `http://127.0.0.1:4000` (Popup + Options split view, live routing state, simulated tab URL).
- `npm run dev:chrome` / `npm run dev:firefox` — Run WXT live extension dev mode.
- `npm run typecheck` — TypeScript check (`tsc --noEmit`).
- `npm run build:chrome` / `npm run build:firefox` / `npm run build:all` — Build MV3 extension bundles into `.output/`.
- `npm run zip:chrome` / `npm run zip:firefox` — Package store-ready `.zip` archives (Firefox also creates a reproducible `-sources.zip`).

## Layout

- `src/entrypoints/` — WXT extension entrypoints (`background.ts`, `popup/`, `options/`).
- `src/components/` — Shared React UI (`PopupView.tsx`, `OptionsView.tsx`, `MesaLogo.tsx`) used by both the extension entrypoints and the `:4000` preview workbench.
- `src/store/` — State management (`MesaContext.tsx`) with automatic `browser.storage.local` / `chrome.storage.local` + `localStorage` fallback for preview mode.
- `src/lib/router.ts` — Rule matcher (`resolveRoute`) and Chromium PAC script generator (`generatePacScript`).
- `preview/` — Standalone Vite preview workbench served on port `4000` via `vite.preview.config.ts`.
- `docs/PUBLISHING.md` — Chrome Web Store & Firefox Add-ons (AMO) publishing requirements and CI/CD workflow.

## Rules

- Keep `AGENTS.md`, `CLAUDE.md`, and `GEMINI.md` as three identical real files (no symlinks).
- Never hardcode machine-specific paths or store credentials in tracked files.
- Always preview UI changes on port `4000`.
