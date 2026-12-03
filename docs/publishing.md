# Publishing the Fire UI website

1. Run `npm ci`, `npm run check`, and `npm test` on the merged source.
2. Run `npm run build:site`. The publishable files land in `build/pages/`.
3. Sync the contents to a separate checkout of `gh-pages`. Review deletions and additions before committing, then push the branch. Keep `.nojekyll` so GitHub serves the export as-is.
4. In GitHub **Settings → Pages**, select **Deploy from a branch**, then `gh-pages` and `/ (root)`.

Only the allowlisted files in `scripts/export-site.mjs` go into the site. The export is tested under a project URL such as `/fire-ui/`, not just `/`. GitHub Pages availability depends on your plan and the repository’s visibility. Pushing the branch alone does not enable hosting.
