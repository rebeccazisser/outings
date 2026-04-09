# Outings

A tiny group outing coordinator for a handful of friends. Static site, no backend, no accounts, state saved in your browser and shared via links.

## Dev

```bash
npm install
npm run dev
```

## Deploy to GitHub Pages

1. Create a public GitHub repo named `outings`.
2. Push this code to it.
3. Run `npm run deploy` — this builds the site and pushes `dist/` to a `gh-pages` branch.
4. In the repo settings → Pages, set the source to the `gh-pages` branch.
5. Visit `https://<your-username>.github.io/outings/`.

If you name the repo something other than `outings`, update the `base` field in `vite.config.ts` to match.
