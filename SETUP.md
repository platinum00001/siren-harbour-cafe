# Siren Harbour Cafe: Setup Guide

Live: https://siren-harbour-cafe.vercel.app  ·  Repo: https://github.com/platinum00001/siren-harbour-cafe  ·  Hosting: Vercel (team `platinumlimollc-8104`, project `siren-harbour-cafe`)

## 0. Placeholders the owner must fill in (nothing below was invented)
| What | Where (CMS at `/admin` → "Contact, links & ordering" unless noted) | Shows as now |
|--|--|--|
| **Street number** (the site says only "Water St") | `street` in `settings.json`, and `streetAddress` + map text in `index.html` / `tools/build_pages.py` | "Water St (street number: PLACEHOLDER)" |
| **Phone** (`phone`, `tel` as +1508…) | settings | hidden everywhere until set |
| **Public email** | `email` | hidden |
| **Hours** | CMS "Hours" | "Hours coming soon", no open/closed badge |
| **Prices** | not listed on purpose; edit `priceNote` / add to descriptions | "See the counter" |
| **Social links**: Facebook, Instagram, TikTok, X, Google Business | settings | footer shows "Social links coming soon" |
| **Square ordering link** | `squareOnlineUrl` | "Order" buttons say Coming soon |
| **Discounts** (locals, first responders & military, students & teachers, bagel card) | CMS "Discounts & perks" | labelled "Placeholder: details coming soon" |
| **Special events** (3 example events + inquiry card) | CMS "Special events" | labelled "Date to be announced" |
| **Menu items** | CMS "Menu" | a starting list; confirm every item, bagel flavor and drink |
| **Pizza**: set `pizzaStatus` to `live` and add `pizzaOrderUrl` when delivery starts | settings | "Coming soon" + notify-me list |
| **Owner name / about story** | `about` section in `tools/build_pages.py` | generic |

Never add bar-named drinks or mocktails: the owner considers them triggering. The site and tests are clean of those words.

## 1. Square ordering (Cape Island Cafe uses Square)
Order buttons are driven by ONE value: `squareOnlineUrl` in `content/settings.json`. Blank = buttons are disabled and say "Coming soon". Set it and every Order button (nav, builder, order section) becomes a live link.
1. squareup.com/dashboard (the account for this cafe's location) → **Items → Item Library**: add bagels, schmears, drinks, modifiers and prices.
2. **Online → Square Online → Get started**: create the free site. In **Fulfillment** enable **Pickup** (and **Delivery** when pizza launches). Set pickup hours and prep time.
3. Publish. Your link is usually `https://YOUR-STORE.square.site` (Online → Website → Settings → Domains). For a single item, deposit or gift card use **Payments → Online Checkout → Payment links** or a Square gift-card page (like `https://app.squareup.com/gift/.../order` that Cape Island Cafe uses).
4. Paste the URL into `squareOnlineUrl` (CMS or edit JSON), commit. Test with a small real order, then refund it.
5. For pizza delivery: add pizza to the same Square site (or a Square Online "Delivery" fulfillment, or a delivery partner link), put its link in `pizzaOrderUrl` and set `pizzaStatus` to `live`; the "Order pizza delivery" button appears.
Square fees and plans change; check current pricing first.

## 2. Editing content: `/admin` (Sveltia CMS)
Open https://siren-harbour-cafe.vercel.app/admin/ . It edits the JSON files and commits to GitHub.
1. The editor needs a GitHub account with **write access** to `platinum00001/siren-harbour-cafe` (Repo → Settings → Collaborators).
2. As that user: GitHub → Settings → Developer settings → Fine-grained tokens → new token, repository `siren-harbour-cafe`, permission **Contents: Read and write**. In /admin choose "Sign in with GitHub using token" and paste it. Do not share the token.
3. Optional "Sign in with GitHub" button: deploy a free OAuth proxy (sveltia-cms-auth on Cloudflare Workers) and add `base_url:` under `backend:` in `admin/config.yml`.
4. **One-time:** Vercel has no GitHub login connection yet, so this project was deployed from the CLI and saves do not auto-deploy. Fix: Vercel → Account Settings → Authentication → Login Connections → Connect GitHub; then project `siren-harbour-cafe` → Settings → Git → Connect `platinum00001/siren-harbour-cafe` (branch `main`). Until then an admin runs `npx vercel deploy --prod --scope platinumlimollc-8104` from a checkout.
5. Page layout (headings, About, Community, Privacy text) lives in `tools/build_pages.py`; edit it and run `python3 tools/build_pages.py`.

## 3. Supabase (project `james-sites`, ref `oiousqgzqcjanikglkxl`)
- **Schema** `siren_harbour` (own schema; not exposed through the Data API; no other schema, Site URL or auth trigger was touched). Tables: `contact_messages`, `catering_inquiries`, `pizza_notify`. RLS on; `anon` can only INSERT. A trigger limits each hashed client to 8 inserts per hour per table. SQL: `supabase/migrations/001_siren_harbour_schema.sql`.
- **Edge function** `siren-harbour-api` (verify_jwt off, source in `supabase/functions/siren-harbour-api/index.ts`). Actions: `contact`, `catering`, `pizza_notify`. URL: `https://oiousqgzqcjanikglkxl.supabase.co/functions/v1/siren-harbour-api`. Inserts run as role `anon`, so RLS applies; the service-role key is never used. CORS allows siren-harbour-cafe*.vercel.app, platinum00001.github.io, sirenharbourcafe.com / sirenharborcafe.com and localhost.
- **Client key:** only the publishable key (`sb_publishable_…`) is in `settings.json`.
- **Reading submissions:** Supabase dashboard → Table editor → schema `siren_harbour`, or SQL: `select * from siren_harbour.catering_inquiries order by created_at desc;`
- **Email notifications (optional):** no email sender is configured on this project. To get an email per submission, create a free Resend account and set edge-function secrets `RESEND_API_KEY`, `NOTIFY_TO` (comma-separated), optional `NOTIFY_FROM` (a verified sender; the default `onboarding@resend.dev` only delivers to the Resend account owner). Until then submissions are saved only; check the table. Add a catch-all like `leads@yourdomain` later.
- **Delete test data:** `delete from siren_harbour.contact_messages where name like 'ZZTEST%'; delete from siren_harbour.catering_inquiries where name like 'ZZTEST%'; delete from siren_harbour.pizza_notify where email like 'zztest-%';`
- Member logins are not needed yet. If you add them later use the standard package (profiles, RLS, redirect URL `https://siren-harbour-cafe.vercel.app/**` under Auth → URL Configuration).

## 4. Ask Us helper
Runs in the browser from `content/ask-kb.json` plus the live menu, events, discounts and hours JSON. Add an answer by adding an object under `intents` (CMS: "Ask Us answers"). `actions[].href` can be `tel`, `facebook`, `order`, `directions`, `contact`, `#section` or a URL; buttons with no value (for example `tel` while the phone is blank) are skipped. Only add facts the owner confirmed. Voice uses the browser Web Speech API (Chrome, Edge, Safari); typing always works.

## 5. Custom domain
Checked 2026-12-08 with Verisign RDAP (`.com`): `sirenharbourcafe.com` **404 not found = appears available**, `sirenharborcafe.com` **appears available**, `sirenharbourbagels.com` and `sirenharborbagels.com` and `woodsholebagels.com` also appear available. `sirenharbour.cafe` looked unregistered but the `.cafe` registry check was inconclusive; confirm at a registrar. Control check: `syrenharbour.com` returns 200 (registered), so the lookup works. Note: `syrenharbour.com` (Syren Harbour Bar & Restaurant, a separate business) is already taken and is not this site.
Recommendation: **sirenharbourcafe.com** (matches the brand spelling); consider `sirenharborcafe.com` too for the American spelling.
Connect on Vercel: project → Settings → Domains → add the domain (and `www`, redirect to apex). DNS: `A @ 76.76.21.21`, `CNAME www cname.vercel-dns.com` (use the values Vercel shows). After it is live, update the domain in `tools/build_pages.py` (`URL`, rerun it), `content/settings.json` (`siteUrl`), `admin/config.yml`, `supabase/.../index.ts` CORS list (already includes the two .com names).
Standing hosting rule: new sites without their own real domain can also go on a `name.healthandwellnessmaps.com` subdomain (GitHub Pages CNAME plus a Hostinger DNS CNAME). That needs DNS access and was not done here.
Free email (hello@domain): Cloudflare Email Routing or ImprovMX forward to Gmail; add "Send mail as" in Gmail.

## 6. Social handles
Not created and not checked here. Reserve the same handle everywhere (for example `sirenharbourcafe`) on Facebook, Instagram, TikTok and X, then paste the URLs into settings; the footer links appear automatically.

## 7. Local preview and tests
```bash
python3 -m http.server 8765                       # open http://localhost:8765
tests/path-check.sh                               # no root-absolute links, no secrets
NODE_PATH=/path/to/node_modules node tests/site-check.js http://localhost:8765 ./out   # needs playwright-core + Chrome
FORMS=1 ... node tests/site-check.js https://siren-harbour-cafe.vercel.app ./out       # also submits real test rows (ZZTEST); delete them afterwards (section 3)
```
