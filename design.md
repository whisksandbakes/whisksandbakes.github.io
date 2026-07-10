# Whisks & Bakes — Design Decisions

Site for a professional homebaker (Instagram: https://www.instagram.com/whisks.bakes/).
Decisions agreed on 2026-07-09.

## Hosting and deployment
- GitHub Pages (free), dedicated account `whisksandbakes`, user-site repo
  `whisksandbakes.github.io`, published at https://whisksandbakes.github.io (decided 2026-07-10).
- Custom domain possible later: only `site` in astro.config.mjs changes.
- GitHub Actions workflow builds and deploys on every push to main.

## Stack
- Astro static site generator. Mobile-first responsive CSS.
- All catalog data in `products.json` (and `reviews.json`). Adding/editing a product = edit JSON + drop image + push. No code changes needed for content updates.

## Orders
- No backend. Order page builds a cart; "Place order" opens `wa.me/<number>` with a prefilled WhatsApp message containing items, quantities, and total. The order arrives as a WhatsApp message to the baker.
- WhatsApp number: placeholder for now, single config constant.

## Reviews
- Review form sends the review to the baker's WhatsApp via the same wa.me prefill.
- Approved reviews are added to `reviews.json` and published on next push (moderation by curation).
- A few existing reviews will be seeded at launch (to be provided).

## Payments
- Not at launch. Seam left for UPI: `upi://pay` deep link + QR code on the order confirmation step.

## Brand
- Name: Whisk Bakes. Logo from Instagram page or provided later.

## Catalog (first set, from the baker)
Products: Brownie, Cream cakes, Tres leches cake, Dream cake, Jar cakes, Vancho cake, Red velvet.
Cake flavors: Butterscotch, Black forest, White forest, Nutty bubble, Rosemilk, Pistachio,
Ferrero Rocher, Rasmalai, Chocolate, Choco truffle, Strawberry, Blueberry, Pineapple, Mango.

## Catalog rules (agreed 2026-07-09)
- Flavor list applies to cream cakes and jar cakes. Schema: any product may carry a `flavors` array.
- Pricing lives entirely in `products.json`, per product: kg-based (0.5 / 1 kg options) or per-piece,
  as fits the product. Placeholder prices at build time, clearly marked to edit before launch.
- Order captures: flavor, weight/pieces, quantity, eggless or with egg, message on cake,
  pickup or delivery, needed-by date, customer name.

## Baker bio (added 2026-07-09)
- "Meet the baker" section on the main page: a paragraph about her and the passion behind
  the baking. Text lives in `src/data/site.json` (`bio`), placeholder until she writes it.

## Ordering UX (agreed 2026-07-09)
- Explicitly NOT a form-style page. Experience-first flow:
  browse gallery, tap a product, pick options via chips/steppers in a bottom sheet,
  "Add to box", floating box drawer, one final details step, then a single
  "Send order on WhatsApp" button that opens the prefilled wa.me message.

## Photos
- Free-license food photos (or styled placeholders) shipped now; replacing a photo = drop a file
  with the same name into `public/images/products/`.

## Changes agreed 2026-07-09 (round 2)
- Brand name is "Whisks & Bakes" (was "Whisk Bakes").
- Kg products accept custom weights above 1 kg: typed input, validated to
  1.5-10 kg in 0.5 steps, priced at `perKgPrice` x weight (`perKgPrice` per
  product in products.json, placeholder = the 1 kg price until real rates come).
- Every product sheet has an optional free-text "Notes for the baker" field
  (allergies, texture/sweetness preferences). Shown in the box and included
  per item in the WhatsApp order message.

## Open items
- Real prices (edit `products.json`)
- Existing reviews text (seed `reviews.json`)
- WhatsApp number, UPI ID, logo file (single config: `src/data/site.json`)
