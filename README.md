# Remove Soccer on X

A Chrome extension (Manifest V3) that hides the **"Soccer"** section on x.com.

## How it works

The Soccer card renders a `<p>` element whose text is exactly `Soccer`. Its
card container sits **7 DOM levels** above that `<p>`. The content script
([`src/content.ts`](src/content.ts)):

1. Scans for every `<p>` whose trimmed text equals `soccer` (case-insensitive).
2. Walks up 7 ancestors to reach the card container.
3. Hides that container with `display: none !important`.

Because x.com is a React SPA that streams and re-renders content while you
scroll, the script re-runs on every DOM mutation (coalesced to one pass per
animation frame via a `MutationObserver`). It **hides** rather than removes
nodes so React's reconciler never trips over missing elements.

## Tech stack

- TypeScript
- Vite
- [`@crxjs/vite-plugin`](https://crxjs.dev/vite-plugin)

## Develop

```bash
pnpm install
pnpm dev      # HMR build into dist/ while you work
```

## Build

```bash
pnpm build    # type-check + production bundle into dist/
```

## Load in Chrome

1. Run `pnpm build` (or `pnpm dev`).
2. Open `chrome://extensions`.
3. Enable **Developer mode** (top-right).
4. Click **Load unpacked** and select the `dist/` folder.
5. Visit [x.com](https://x.com) — the Soccer card is gone.

## Tuning

If X changes its markup, adjust the constants at the top of
[`src/content.ts`](src/content.ts):

- `TARGET_TEXT` — the card title to match.
- `CONTAINER_DEPTH` — how many ancestors above the `<p>` the container is.
