# Siren Harbour Cafe

Website for **Siren Harbour Cafe**: New York-style bagels, coffee and light bites on the Woods Hole harbour (Falmouth, MA), by Eel Pond, near the Steamship Authority ferry. Pizza delivery is "coming soon" with a notify-me list.

- **Live:** https://siren-harbour-cafe.vercel.app
- **Repo:** https://github.com/platinum00001/siren-harbour-cafe
- **Model:** the structure and style of [capeislandcafe.com](https://capeislandcafe.com), built from the same pattern as [bourne-breakfast-club](https://github.com/platinum00001/bourne-breakfast-club).

## What is on the site
Home (hero, featured items, **Build Your Own Bagel**, full menu, **pizza coming soon + notify-me**, special events, catering teaser, discounts, order, hours, map, about, contact), **Catering & Events** (inquiry form), **Community** (recovery-friendly, welcoming vibe + support links), **Ask Us** helper (type or speak; answers from a JSON knowledge base), Privacy (with `#data-deletion`), Terms, 404, sitemap, robots, manifest, OG share image and CafeOrCoffeeShop JSON-LD.

## How it works
Plain static HTML/CSS/JS, no build step for content. Everything the owner edits lives in `content/*.json` and is editable at **/admin** (Sveltia CMS). The HTML pages are generated once by `python3 tools/build_pages.py` (only needed if you change page layout).

| File | Purpose |
|--|--|
| `content/settings.json` | Address, phone, email, social links, **`squareOnlineUrl`**, pizza status, API URL |
| `content/menu.json`, `byo.json`, `events.json`, `discounts.json`, `hours.json` | Menu, bagel builder, events, discounts, hours |
| `content/ask-kb.json` | Ask Us answers |
| `supabase/` | Edge function source and SQL for the forms backend |
| `tests/` | `path-check.sh` and the headless `site-check.js` |

Forms (contact, catering, pizza notify) post to the Supabase edge function `siren-harbour-api` and save to schema `siren_harbour` (private, insert-only RLS). Only the publishable key is in the site.

Read **SETUP.md** for placeholders to fill, Square ordering, editing via /admin, Supabase notes and custom domains.

Images are AI-generated illustrations (see `graphics-src/`), not photos of the real cafe.
