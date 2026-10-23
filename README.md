# Basis — Technology, translated.

Evidence-led smartphone analysis. Every phone follows **Spec → Hardware → Capability → Real-world benefit → Best use case**, and every score is computed from sourced factors.

## Commands

```bash
npm install
npm run dev            # local dev server
npm run validate       # data validation only
npm run test:scoring   # scoring + matcher tests
npm run build          # validate → scoring tests → static export to ./out
npm run serve          # serve ./out on http://localhost:4173
```

Set `NEXT_PUBLIC_SITE_URL=https://your-domain` before `npm run build` so canonical URLs, Open Graph, JSON-LD and the sitemap use the real domain.

Browser tests (optional): `npm i -D playwright && npx playwright install chromium && node scripts/e2e.cjs` after a build. The script uses `@sparticuz/chromium`; swap `executablePath` for Playwright's own Chromium if you install it.

## Structure

- `data/phones/*.ts` — one typed file per phone. `data/phones/index.ts` registers them.
- `lib/rubrics.ts` — every factor, rubric and weight (shared by all phones).
- `lib/scoring.ts` — the only place scores are computed.
- `lib/matcher.ts`, `lib/compare.ts` — Find My Phone and comparisons, derived from scores.
- `scripts/validate.ts` — fails the build on missing sources, mislabelled evidence, unreleased phones, hand-typed scores, etc.
- `app/reference.css` — the original design reference, untouched. `app/globals.css` extends it.

Adding a phone is data-only: see `docs/ADDING-A-PHONE.md`.
