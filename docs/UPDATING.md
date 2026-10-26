# Keeping Basis up to date

Two different kinds of "update":

**1. Everything that's computed — automatic already.** Scores, comparisons (every phone against every other), Find My Phone, the library, sitemap and sources page are all recalculated from the data on every build. Add or correct one phone file and everything that depends on it updates.

**2. New phones and new test results — need research.** Basis's promise is that every number has a source. That rules out scraping a spec database and publishing it blindly: those sites carry pre-release rumours, regional mix-ups and errors, and Basis would inherit them. So new data goes through a research step, then the build's checks, then (optionally) your approval.

## The update loop

```
weekly scheduled task (Claude)            GitHub                     host (Vercel/Netlify/Cloudflare)
───────────────────────────────           ──────                     ────────────────────────────────
look for phones released since last run
research each one from manufacturer
  pages + GSMArena/Notebookcheck/DXOMARK
fill new tests into existing phones   ──► pull request with the  ──► preview build; if you merge,
  (e.g. a battery test that came out)      new/changed files           the live site updates
run npm run build (all checks must pass)   + summary of sources
```

- A phone is only added once it has actually been **released**, never from leaks or announcements alone (the build enforces this).
- Anything that can't be sourced stays "Data pending" and shows as such on the site.
- Every new phone, and every English sentence that changed, also needs its Arabic in `data/phones-ar/` (see `ADDING-A-PHONE.md`). The build warns about untranslated sentences.
- You review the pull request and merge it. You can switch to auto-merge later if you trust the results, but reviewing a few first is wise.

## Doing it by hand

`npm run new-phone -- "Brand" "Model"`, fill it in, rename, build. See `ADDING-A-PHONE.md`.
