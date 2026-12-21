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

## Ask Basis (AI advisor, free via Groq)

- UI: `components/Advisor.tsx`, page `/ask/`. Hidden until switched on: set `NEXT_PUBLIC_ASK_BASIS=on` in Vercel → Settings → Environment Variables and redeploy.
- Backend: Supabase edge function `advisor` (project `kyerqqlwkusedouyhkex`, source in `supabase/functions/advisor/`). It reads phones from the live site's `/data/phones.json` (generated every build by `scripts/export-data.ts`), so it always matches what's published. Scores come from copies of `lib/{rubrics,scoring,types}.ts` in `_lib/` — re-copy them and redeploy after changing scoring.
- Uses Groq's free tier (no card): models `openai/gpt-oss-120b`, then `llama-3.3-70b-versatile`, then `openai/gpt-oss-20b` if one hits its limit. Needs the secret `GROQ_API_KEY` in Supabase → Edge Functions → Secrets (free key from console.groq.com). Until then it replies "The advisor isn't configured yet."
- The free tier allows about 8,000 tokens/minute and 200,000/day per model, so each question sends a lean catalogue (~4k tokens) and the site caps usage at 120 questions/day and 10 per visitor per hour.
- Rate limits are stored in the `advisor_requests` table.

## License

Basis is open source under the MIT License. See [LICENSE](LICENSE).
