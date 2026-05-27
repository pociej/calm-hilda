# Calm Hilda (WXT Browser Extension)

Browser extension built with WXT + SolidJS.

## Prerequisites

- Node.js 18+
- pnpm

## Install dependencies

```bash
pnpm install
```

## Build extension

```bash
pnpm build
```

This generates the extension build in `.output/chrome-mv3`.

## Add to browser in Developer Mode (Chrome/Edge/Brave)

1. Run `pnpm build`.
2. Open your browser extensions page:
   - Chrome: `chrome://extensions`
   - Edge: `edge://extensions`
   - Brave: `brave://extensions`
3. Enable **Developer mode**.
4. Click **Load unpacked**.
5. Select `.output/chrome-mv3` from this project.
6. After code changes, run `pnpm build` again, then reload the extension from the extensions page.

## Useful scripts

- `pnpm dev` - dev mode for Chromium browsers
- `pnpm dev:firefox` - dev mode for Firefox
- `pnpm build` - production build
- `pnpm build:firefox` - production build for Firefox
- `pnpm compile` - TypeScript type check
