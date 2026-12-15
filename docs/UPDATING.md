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
- Every change that moves a score is logged on the public **What changed** page (`/changes/`, RSS at `/changes/feed.xml`). See below.
- You review the pull request and merge it. You can switch to auto-merge later if you trust the results, but reviewing a few first is wise.

## The "What changed" log

Scores move whenever evidence or the method changes, so every move is logged with its date and reason.

- **When:** after changing anything in `data/phones/` or `lib/rubrics.ts` / `lib/scoring.ts`, run `npm run changelog` before `npm run build`, and commit `data/changelog.ts` and `data/changelog-snapshot.json` in the same PR. The build fails while the snapshot doesn't match the computed scores (`scripts/check-changelog.ts`, part of `npm run validate`), so a score can't change silently. The weekly update runs it once per PR, after the research is done.
- **What it does:** `scripts/changelog.ts` compares every phone's computed scores and counted evidence with the snapshot and appends dated entries: *new phone*, *new evidence* / *evidence update* (which factors moved, and what that did to each area, the overall score and coverage), *removed*, and *method change* when scores moved without any change in evidence. When evidence and method change together, the old evidence is re-scored with the new method first, so each entry shows only its own part. It reads only the files in the repo, never the git history, so it works anywhere. The Vercel build doesn't run it.
- **Method changes:** the script prints a warning when it finds one. Describe it in plain English in that entry's `note` in `data/changelog.ts` (or pass `--note "…"`), and add the Arabic to `lib/i18n-ar.ts`; the build checks the translation.
- **Options:** `--date YYYY-MM-DD` (default: today, UTC). Entries are append-only; never edit the figures in them.
- **History:** entries up to 25 October 2026 were rebuilt from the git history by `scripts/changelog-backfill.ts` (one-off; needs the full history). Its evidence entries are re-scored on the current rubric; its method entries use each version's own scoring code just before and after the change.

## Warranty and local buying facts

Warranty pages change rarely but without notice. When reviewing a brand, re-open its warranty pages in `data/warranty.ts` and update `checked`; when reviewing a phone, re-open the country pages in `data/local-buy.ts`. If a page no longer states a fact, remove it (it becomes Data pending) rather than keeping an old figure.

## Doing it by hand

`npm run new-phone -- "Brand" "Model"`, fill it in, rename, `npm run changelog`, build. See `ADDING-A-PHONE.md`.

## SEO (search engines)

The public name is **Basis Phones**, because plain "Basis" is also a cordless office phone and a Dutch word for entry-level phones. Every page title ends in ` | Basis Phones` and leads with what people search.

- **Titles and descriptions** for fixed pages live in `PAGE_META` in `lib/seo.ts` (wrap each string in `msg()` and add the Arabic to `lib/i18n-ar.ts`). Phone, comparison and explainer ones are generated there from the data, so a new phone needs no SEO work beyond a unique verdict headline. A phone title only says "battery test" when the phone has a counted independent battery result.
- **Limits:** titles about 60 characters (hard max 75), descriptions 70 to 165 (aim for 150 to 160). Arabic pages must have Arabic titles.
- **Checks:** `npm run validate` runs `scripts/check-seo.ts` (unique, in-language, in-limits titles and descriptions for every page in both languages). `npm run build` ends with `scripts/check-out.ts`, which reads the built `out/` pages: one `<h1>`, `<html lang>`, absolute canonical, reciprocal hreflang, JSON-LD that parses with absolute URLs, the structured data each page type needs, and a sitemap with real `lastmod` dates. Fix the page, never the check.
- **Structured data** is built in `lib/jsonld.ts`: `Organization` and `WebSite` on each home page, `BreadcrumbList` on every other page, `ItemList` on `/phones/`, `/best/` and `/learn/`. Don't add `Review`, `AggregateRating` or `SearchAction` (the check fails on them): Basis rating its own pages is a self-serving review, and there is no site search.
- **Sitemap `lastmod`** comes from the "What changed" log (or a phone's `analysisUpdated` month). A page with no real date gets none.

### IndexNow (Bing, Yandex, DuckDuckGo)

Google ignores IndexNow; it learns from the sitemap in Search Console. For the others, `npm run indexnow` (or the manual **IndexNow ping** workflow in the Actions tab) sends every URL in the live sitemap to `api.indexnow.org`. It is opt-in, is not part of `npm run build`, sends only public page addresses, and never fails (problems are printed, exit code stays 0). Run it after a deploy that added or changed pages. The key file `public/<key>.txt` is public on purpose, like the Search Console token; don't delete it. Also add the site once in **Bing Webmaster Tools** (it can import from Search Console).

## EU energy label (data/eu-label.ts)

Display only, never scored. Open the phone's record in EPREL's normal website (https://eprel.ec.europa.eu/screen/product/smartphonestablets20231669, search by "Model identifier" or "Brand or trademark"), confirm the model identifier is this exact phone from an official brand page (Samsung: the model code on its EU buy page; Apple: https://support.apple.com/en-us/108044, the "other countries and regions" number), and copy only the figures the record shows. Class letters are images on the list card; the detail page gives the endurance, cycles, falls, IP, update years and repair index. The card shows nothing for phones without an entry. Pixel records in EPREL carry only codes (e.g. G4HCD) with no product names, so Pixels wait for an official Google page that maps them.
## Easy picks (/easy/)

`lib/easy.ts` lists a phone when all three hold: its brand has an entry in `data/easy-modes.ts` (an official help page, opened, that documents a simplified mode), `software-support-years` is evidenced at 5 years or more, and its battery group is solid and at least the market median. Nothing is typed by hand: picks change as evidence changes. Validate checks every entry (`checkEasyModes`). Opened 2026-12-15: Samsung Easy mode, Google Simple View, Honor Simple mode, Apple Assistive Access. Other brands (Xiaomi, OPPO, realme, vivo, Motorola, Nothing, Infinix, Tecno) have no entry yet, so the page says Basis has not opened their page yet; add one only after opening the brand's own page.
