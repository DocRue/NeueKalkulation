# Invest – Immobilienrechner

Standalone source export for GitHub. This is the Invest web app, not the full Replit monorepo. It has no backend; calculations and saved objects stay in the browser.

## Requirements

- Node.js 20 or newer
- pnpm 9 or newer

## Run locally

```sh
pnpm install
pnpm dev
```

For a production build:

```sh
pnpm build
pnpm preview
```

The app defaults to the site root. Set `BASE_PATH` if hosting it under a subpath.
