# Basis — Technology, translated.

Evidence-led smartphone analysis. Every phone follows **Spec → Hardware → Capability → Real-world benefit → Best use case**, and every score is computed from sourced factors.

## Commands

```bash
npm install
npm run dev            # local dev server
npm run validate       # data validation only
npm run test:scoring   # scoring + matcher tests
npm run build          # sync registry → validate → tests → static export to ./out
npm run new-phone -- "Brand" "Model"   # draft file for a new phone
npm run serve          # serve ./out on http://localhost:4173
```

Requires Node 22.18+. On Netlify, Cloudflare and Vercel the site address is detected automatically; set `NEXT_PUBLIC_SITE_URL=https://your-domain` once you have a domain. **Going live: see `docs/DEPLOY.md`. Keeping it current: `docs/UPDATING.md`.**

Browser tests (optional): `npm i -D playwright && npx playwright install chromium && node scripts/e2e.cjs` after a build.

## Structure

- `data/phones/*.ts` — one typed file per phone. `index.ts` is generated; files starting with `_` are unpublished drafts.
- `lib/rubrics.ts` — every factor, rubric and weight (shared by all phones).
- `lib/scoring.ts` — the only place scores are computed.
- `lib/matcher.ts`, `lib/compare.ts` — Find My Phone and comparisons, derived from scores. Scores under 60% evidence coverage are "provisional" and never rank or win.
- `lib/understand.ts` — the "describe what you need" box: plain words → priorities and filters, with every step shown.
- `components/LiveCompare.tsx` — pick any two phones on /compare/ and the comparison renders instantly.
- `scripts/validate.ts` — fails the build on missing sources, mislabelled evidence, unreleased phones, hand-typed scores, etc.
- `app/reference.css` — the original design reference, untouched. `app/globals.css` extends it.

Adding a phone is data-only: see `docs/ADDING-A-PHONE.md`.
