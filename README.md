# Mesa

Cross-browser proxy management and rule-routing extension for **Chrome** (Chromium MV3) and **Firefox** (WebExtensions MV3), built with [WXT](https://wxt.dev/), React, TypeScript, and Tailwind CSS v4.

## Features (UI Template)

- **Extension Popup (`380px`)**: Quick mode switcher (`Direct` / `Rules` / `Global`), active profile status + latency test, current-tab one-click Proxy/Bypass override, and fast profile switching.
- **Options Dashboard**:
  - **Profiles**: Manage SOCKS5, SOCKS4, HTTP, and HTTPS upstream proxies with optional auth credentials and color tags.
  - **Routing Rules**: Priority-ordered `wildcard`, `domain`, `regex`, and `cidr` rules with a live route tester.
  - **Bypass & Network**: Always-direct bypass list + remote DNS, WebRTC leak restriction, and fallback controls.
  - **Activity Log**: Filterable routing decision feed.
  - **PAC & Export**: Live generated PAC script preview and portable JSON config export/import.
- **Interactive UI Preview (`:4000`)**: Split-view workbench (Popup + Options side-by-side) with simulated tab URL switching and light/dark mode toggle.

## Quick Start

```bash
npm install

# Start interactive UI preview on http://127.0.0.1:4000
npm run dev

# Run live extension dev mode
npm run dev:chrome
npm run dev:firefox
```

## Building & Packaging

```bash
# Typecheck
npm run typecheck

# Production MV3 builds
npm run build:chrome     # .output/chrome-mv3/
npm run build:firefox    # .output/firefox-mv3/

# Store-ready zip archives (Firefox also generates reproducible sources zip)
npm run zip:chrome
npm run zip:firefox
```

## Store Publishing

See [docs/PUBLISHING.md](docs/PUBLISHING.md) for Chrome Web Store and Firefox Add-ons (AMO) submission requirements, MV3 proxy API differences, and CI/CD automation via `wxt submit`.

## License

[MIT](LICENSE)
