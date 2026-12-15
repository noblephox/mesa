# Publishing Mesa to Chrome Web Store & Firefox Add-ons (AMO)

This document summarizes the requirements, architectural differences, review policies, and CI/CD publishing workflow for distributing a cross-browser proxy extension to **Chrome Web Store** and **Mozilla Add-ons (AMO)**.

---

## 1. Browser API & Architecture Differences (Proxy Extensions)

Both Chrome and Firefox support **Manifest V3 (MV3)**, and a single TypeScript codebase built with **WXT** (Vite-based extension framework) can output separate Chrome MV3 and Firefox MV3 packages (`wxt build`, `wxt build -b firefox`).

However, proxy APIs differ meaningfully between Chromium and Gecko:

| Capability | Chrome / Chromium (MV3) | Firefox (MV3) |
| --- | --- | --- |
| **Global / PAC routing** | `chrome.proxy.settings.set()` (`direct`, `fixed_servers`, `pac_script`, `system`) | `browser.proxy.settings` (note: requires Private Browsing permission to write settings) |
| **Per-request dynamic routing** | Not available as an event listener — must compile routing rules into a PAC script string (`pacScript.data`) | Native `browser.proxy.onRequest.addListener()` returning `ProxyInfo` per request (and supports per-proxy DNS via `proxyDNS: true` for SOCKS5) |
| **Proxy authentication** | `chrome.webRequest.onAuthRequired` using the MV3 **`webRequestAuthProvider`** permission (plus `webRequest` and `host_permissions` / `<all_urls>`) | `browser.webRequest.onAuthRequired` (supports `webRequestBlocking` or `webRequestAuthProvider`) |
| **Background execution** | Ephemeral MV3 Service Worker (`background.service_worker`) — cannot rely on in-memory globals; persist state in `storage.local` / `storage.session` | MV3 Event Page (`background.scripts`) or Service Worker — listeners must be registered synchronously at top level |
| **Mandatory Manifest ID** | Assigned automatically by Chrome Web Store on first upload | **Must** set `browser_specific_settings.gecko.id` (e.g. `mesa@noblephox.github.io`) |
| **Data Consent Manifest Key** | Declared in Chrome Web Store Developer Dashboard (Privacy tab) | **Mandatory** since Nov 2025 for new AMO extensions: `browser_specific_settings.gecko.data_collection_permissions` (`required: ["none"]` when no telemetry/data is collected) + `strict_min_version: "140.0"` |

### Design Implication for Mesa
- Keep a clean platform adapter (`src/lib/proxy-engine/`) behind a unified state model:
  - **Chrome adapter**: compiles Mesa's profiles + routing rules + bypass list into a deterministic PAC script (or `fixed_servers` when in Global mode) and applies it via `chrome.proxy.settings.set`, handling proxy credentials via `webRequest.onAuthRequired` (`webRequestAuthProvider`).
  - **Firefox adapter**: routes per-request in `browser.proxy.onRequest` (giving richer per-domain/per-tab control and native `proxyDNS` support without requiring Private Browsing write permission on `proxy.settings`), with `webRequest.onAuthRequired` for auth.

---

## 2. Chrome Web Store (Chromium: Chrome, Brave, Arc, Vivaldi, etc.)

### Developer Account & Cost
- **Fee:** One-time **$5 USD** registration fee in the Chrome Web Store Developer Dashboard.
- **Security:** Mandatory **2-Step Verification (2FA)** on the Google account.
- **Account email:** Permanent once registered.
- **New publisher quota:** Starts with a small initial item limit (expandable on request).

### Technical & Policy Requirements
- **Manifest V3 only:** MV2 is rejected for all new extensions.
- **No remote code:** Zero `eval()`, `new Function()`, or externally loaded scripts. All JS/CSS/fonts must be bundled in the `.zip`.
- **Single Purpose Policy:** Store description and extension UI must clearly focus on proxy management & routing.
- **Permission Justifications (Manual Review):**
  - Requesting `proxy`, `webRequest`, `webRequestAuthProvider`, `storage`, and `<all_urls>` triggers **manual security review**.
  - In the Privacy tab of the dashboard, provide concise, factual justifications for each permission (e.g. `proxy` applies user-configured proxy profiles/PAC rules; `webRequestAuthProvider` supplies user-saved credentials to authenticated proxy servers).
  - Keep `host_permissions` minimal or explain clearly why `<all_urls>` is needed for proxy auth/routing.
- **Privacy Policy & Data Disclosures:**
  - Host a public Privacy Policy URL (e.g. on GitHub Pages or in the repo's `PRIVACY.md` / site) clearly stating all proxy configs and credentials stay local to the user's browser and are never transmitted to third parties.
  - Complete the Chrome Web Store Data Usage certifications accurately.
- **Store Assets:**
  - Icons: `128×128` PNG (plus `16`, `32`, `48` in manifest).
  - Screenshots: At least 1 (up to 5) at `1280×800` or `640×400` PNG/JPEG.
  - Small promo tile: `440×280` (optional/recommended).
- **Review Time:** Typically hours to a few days; first submission with `proxy` permission can take 3–7 days.

---

## 3. Firefox Add-ons (AMO — addons.mozilla.org)

### Developer Account & Cost
- **Fee:** **Free** ($0). Requires a Mozilla account with 2FA enabled.
- **Distribution Modes:**
  - **Listed (recommended):** Publicly searchable on `addons.mozilla.org`, signed by Mozilla, auto-updates via AMO.
  - **Unlisted (self-distributed):** Signed `.xpi` by Mozilla for direct download/GitHub Releases without appearing in the public store.

### Technical & Policy Requirements
- **Explicit Gecko ID:** `browser_specific_settings.gecko.id` is mandatory in MV3 (e.g., `mesa@noblephox.github.io`).
- **Data Collection Permissions:** Mandatory for new AMO submissions since November 2025:
  ```json
  "browser_specific_settings": {
    "gecko": {
      "id": "mesa@noblephox.github.io",
      "strict_min_version": "140.0",
      "data_collection_permissions": {
        "required": ["none"]
      }
    }
  }
  ```
- **Source Code Archive Required (Critical for Bundled Apps):**
  - Because Mesa uses TypeScript + Vite/WXT + React (compiled/bundled JS), **Mozilla requires uploading a clean source code `.zip`** alongside the built extension `.zip` for human review, plus exact build instructions (`README` / reviewer notes) so reviewers can reproduce the exact output (`npm ci && npm run build:firefox`).
  - `wxt zip -b firefox` automatically generates both `mesa-<ver>-firefox.zip` and `mesa-<ver>-sources.zip`.
- **No Obfuscation / No Remote Code:** Standard minification is allowed *only* when reproducible source code is provided; deliberate obfuscation is grounds for rejection.
- **Permission Scrutiny & Review Time:** Extensions using `proxy` and `webRequest` enter the human review queue. Expect **several days up to 2–3 weeks** for initial review (subsequent updates are usually faster).

---

## 4. Automated Publishing (CI/CD via `wxt submit`)

Once both listings have been created once manually in their respective dashboards (initial listing metadata, screenshots, privacy policy, and store IDs), subsequent releases can be automated from GitHub Actions on semver tags (`v*.*.*`) using **`wxt submit`**:

### Store API Credentials (stored as GitHub Actions Secrets, never committed)
- **Chrome Web Store Publish API (OAuth 2.0 / API v2):**
  - `CHROME_EXTENSION_ID`
  - `CHROME_CLIENT_ID`
  - `CHROME_CLIENT_SECRET`
  - `CHROME_REFRESH_TOKEN`
- **Firefox AMO API v5 (JWT):**
  - `FIREFOX_EXTENSION_ID`
  - `FIREFOX_JWT_ISSUER`
  - `FIREFOX_JWT_SECRET`
- **Microsoft Edge Add-ons (optional — reuses Chrome MV3 zip):**
  - `EDGE_PRODUCT_ID`, `EDGE_CLIENT_ID`, `EDGE_CLIENT_SECRET`

### Local Dry-Run & Packaging Commands
```bash
npm run zip:chrome    # .output/mesa-<version>-chrome.zip
npm run zip:firefox   # .output/mesa-<version>-firefox.zip + mesa-<version>-sources.zip
npx wxt submit --dry-run ...
```

---

## 5. Pre-Submission Checklist

- [ ] Register Chrome Web Store developer account ($5 one-time, 2FA)
- [ ] Register Mozilla AMO developer account (free, 2FA)
- [ ] Publish public Privacy Policy page (`PRIVACY.md` / GitHub Pages)
- [ ] Prepare store icons (`16/32/48/128px`) and `1280×800` screenshots
- [ ] Verify reproducible Firefox source zip builds cleanly (`npm ci && npm run build:firefox`)
- [ ] Draft reviewer notes explaining `proxy` and `webRequestAuthProvider` usage and build steps
- [ ] Complete initial manual upload on CWS and AMO, then wire GitHub Actions release secrets
