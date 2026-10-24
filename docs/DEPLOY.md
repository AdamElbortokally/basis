# Putting Basis online

**Live site: https://basis-phones.vercel.app** (Vercel, auto-deploys from `main` on GitHub).

> ⚠️ **Do not use Netlify for this site.** Since mid-2026 every `*.netlify.app` site — and reportedly custom domains hosted on Netlify too — is unreachable from Egypt (WE, Orange, Vodafone) without a VPN. Tested from Cairo on 23 Oct 2026: Netlify blocked, Vercel and GitHub Pages fine. Always test a new host from Egypt **with VPN off**.

Basis builds to plain static files (the `out/` folder). There is no server and no database, so it is fast, cheap (free tiers are enough) and has very little that can break. Any static host works.

## Why Netlify / Cloudflare were failing before

1. **The build stopped on purpose** if `NEXT_PUBLIC_SITE_URL` wasn't set. It now picks up the host's own address automatically (Netlify, Cloudflare, Vercel, Render) and only warns if nothing is found.
2. **Old Node version.** The data checks run TypeScript directly, which needs Node 22.18 or newer. Hosts default to older Node. The repo now pins Node 22 (`.nvmrc`, `.node-version`, `netlify.toml`, `engines` in `package.json`).

## Option A — fastest, no account setup beyond a login (2 minutes)

1. Run `npm install` then `npm run build` on your computer (or use the ready-built `basis-site-ready-to-upload.zip`, unzipped).
2. Go to **app.netlify.com/drop** and drag the **`out`** folder onto the page.
3. You get a live `https://….netlify.app` address immediately. Rename it under Site configuration → Change site name.

Same idea on Cloudflare: Workers & Pages → Create → **Upload assets / drag and drop** → upload the `out` folder.

Downside: every update means building and dragging again. Use Option B for "always up to date".

## Option B — recommended: GitHub + automatic deploys

Every change pushed to GitHub (including new phones added by the scheduled update task) goes live by itself in about a minute.

1. Create a GitHub repository and push this folder to it.
2. Pick one host and import the repo:
   - **Vercel** ← **in use.** vercel.com → Add New → Project → import the repo → Deploy. Settings are detected automatically. On the free Hobby plan, pushes to a private repo only deploy when the commit author is the Vercel account owner, so commit as AdamElbortokally.
   - **Netlify**: Add new site → Import an existing project → pick the repo. `netlify.toml` already sets the build command (`npm run build`), the output folder (`out`) and Node 22.
   - **Cloudflare**: Workers & Pages → Create → Import a repository. Build command `npm run build`, deploy command `npx wrangler deploy` (`wrangler.jsonc` points it at `out`). If you use Cloudflare *Pages* instead, set the output directory to `out`.
3. When you buy a domain, add it in the host's Domains settings, then set the environment variable `NEXT_PUBLIC_SITE_URL=https://yourdomain.com` and redeploy, so the sitemap and social previews use it.

## After it's live

- Submit `https://yourdomain/sitemap.xml` in Google Search Console so phone pages get indexed. Comparisons run live on `/compare/?a=…&b=…` and are not pre-built.
- Fill in `SITE.contactEmail` in `lib/site.ts` once a real inbox exists (it is deliberately empty until then).
