# Whisks & Bakes

Static site for Whisks & Bakes, a home bakery. Built with Astro, hosted on GitHub Pages,
orders and reviews arrive on WhatsApp. Design decisions live in [design.md](design.md).

## Everyday edits (no code knowledge needed)

All content lives in three JSON files under `src/data/`. Edit, commit, push to `main`,
and the site redeploys automatically.

| I want to... | Edit this |
|---|---|
| Add / remove / rename a product, change a price | `src/data/products.json` |
| Change a product photo | Replace the file in `public/images/products/` (keep the same name) |
| Add or edit flavors | `flavors` list in `src/data/products.json` |
| Publish a review that arrived on WhatsApp | `src/data/reviews.json` (newest first) |
| Change the bio, tagline, WhatsApp number, Instagram | `src/data/site.json` |

### Adding a product

1. In `src/data/products.json`, copy an existing block inside `"products"` and edit it.
   `id` must be unique. `hasFlavors: true` shows the flavor picker.
   `options` are the size/price choices shown as chips.
   `perKgPrice` (kg products only) enables the "More than 1 kg" typed weight:
   customers can enter 1.5 to 10 kg in half-kilo steps, charged at that rate per kg.
   Every product sheet also has a free-text "Notes for the baker" field
   (allergies, extra chocolatey, less sweet...) that rides along in the WhatsApp order.
2. Add `public/images/products/<id>.jpg` (roughly 900px wide, landscape).
3. Commit and push.

## Before sharing the link (one-time TODOs)

- [ ] `src/data/site.json`: set the real `whatsappNumber` (country code + number, digits only).
- [ ] `src/data/products.json`: replace placeholder prices with real ones.
- [ ] `src/data/reviews.json`: replace the sample reviews with real ones.
- [ ] `src/data/site.json`: let the baker rewrite `bio` in her own words.
- [ ] Replace stock photos with photos of the actual bakes (same filenames).

## How orders and reviews work

No backend. "Send order on WhatsApp" opens `wa.me/<number>` with the whole order
prefilled (items, sizes, flavors, total, name, date, pickup/delivery, cake message).
The customer presses send in WhatsApp; the order lands in the baker's chat.
Reviews use the same flow, then get curated into `reviews.json`.

## UPI (later)

When ready: set `upiId` in `src/data/site.json`, then add a `upi://pay?pa=<upiId>&pn=Whisk%20Bakes&am=<amount>` link
(and a QR code) to the box drawer next to the WhatsApp button. The amount is already computed in
`src/scripts/app.js` (`total` in the send-order handler).

## Development

```sh
npm install
npm run dev       # local preview at http://localhost:4321
npm run build     # production build into dist/
```

## Deployment (GitHub Pages)

Hosted from the `whisksandbakes` GitHub account as a user site:
repo `whisksandbakes.github.io`, published at https://whisksandbakes.github.io.

1. Repo Settings → Pages → Source: **GitHub Actions** (one-time).
2. Every push to `main` runs `.github/workflows/deploy.yml` and publishes the site.

If the repo name or hosting changes, update `site`/`base` in `astro.config.mjs`.

## Photo credits

Placeholder photos are from Unsplash (free license), fetched July 2026.
Replace them with real photos of the bakes when available.
