---
name: loco-tns-page-builder
description: Build or restyle any page of the loco_tns Tunisian-heritage sneaker store (React + Vite + react-router) in the established dark-bronze, woven-textile design. Use whenever the task is to create, redesign, or extend a storefront page such as Shop, Product detail, Cart, Checkout, About, Contact, Login, Account, Orders, Wishlist or 404, even if the request only says "make the X page" or "match the homepage". Keeps every page on the same identity, tokens, components and data logic as HomePage.
---

# loco_tns page builder

Build pages that look like the same store as `HomePage`. The identity is **Tunisian weaving meets streetwear**: near-black surfaces, bronze accents, woven bands, arch outlines, quiet type. Change layout per page, never the identity.

## 0. Before you write anything

1. Read the existing `HomePage.jsx` and `HomePage.css`. They are the source of truth. If this file and the code disagree, follow the code.
2. Check whether shared files exist (`src/styles/loco-tokens.css`, `SiteHeader`, `SiteFooter`, `Logo`, `Icon`). If they do not, extract them from `HomePage` first, then import them. Do not copy-paste the header and footer into every page.
3. Do not invent API endpoints, fields or routes. Use only what `HomePage` already calls (`/api/products`, `/api/products/:id/images`) and what the user names. If a page needs an endpoint that is not known, build the UI against clearly named props or a small data hook and tell the user which endpoint is assumed.
4. Reference images, mockups and logos supplied by the user win over anything below.

## 1. Stack and file conventions

- React function components, `react-router-dom` (`Link`), cart from `useCart()` (`addItem`, `openCart`, `items`).
- One page = one folder: `PageName.jsx` + `PageName.css`. Named export (`export function ShopPage()`).
- CSS is plain CSS, scoped by a **page prefix and root class**. Homepage uses `hp` / `.hp`. Use `sp` (shop), `pd` (product), `ct` (cart), `ck` (checkout), `ab` (about), `cn` (contact), `au` (auth), `ac` (account), `nf` (404). Every selector starts with the root class, for example `.sp .sp-card`.
- API base: `const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080"`.
- Reuse these helpers unchanged: `fetchJson(url, signal)`, `getPrimaryImage(images)`. Price format is TND with no decimals: `Math.round(Number(price) || 0) + " TND"`.
- Data effects always use `AbortController`, ignore `AbortError`, and render loading, error and empty states.
- Keep all data and cart logic as it is. Restyling must not change what is fetched or how the cart works.

## 2. Design tokens

Declare on the page root (or in `loco-tokens.css`):

```css
--bg:#0c0b0a; --bg-2:#141211; --card:#151311;
--ink:#f3ece2; --muted:#9a9187; --line:rgba(255,255,255,.08);
--gold:#c08a57; --gold-bright:#d9a56f; --gold-ink:#1b1109;
--red:#b3261e; --weave-red:#7d1713; --cream:#efe4d2;
--display:"Outfit","Inter",sans-serif;
```

- Fonts: Outfit (headings, logo, big numbers, weight 500-600), Inter (everything else). Import both from Google Fonts at the top of the CSS.
- Titles are sentence case or lowercase brand (`loco_tns` is always lowercase with the underscore). Small labels (eyebrows, section titles) are uppercase with wide letter-spacing (`.2em` to `.34em`) in `--gold`.
- Body 0.85-0.95rem, muted copy in `--muted`. Large page titles `clamp(2.4rem, 5vw, 4rem)`, weight 500, letter-spacing `-0.03em`.
- Radii: cards 12-14px, buttons 2-6px (rectangular, not pills) except badges and filter chips (999px).
- Never use pure white backgrounds. Never use gradients as decoration, except overlay gradients that keep text readable on photos.
- Gold is the only accent. Red is only for "Sold out", errors and the drop countdown.

## 3. Signature components

Every page uses at least three of these so it reads as loco_tns.

**Woven band.** A vertical band on the left edge of the page header or hero, 56px wide, full height. Horizontal version (20px high) closes a page or divides sections.

```css
.band-v::before{content:"";position:absolute;inset:0 auto 0 0;width:56px;z-index:1;
 background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='56' height='112' viewBox='0 0 56 112'%3E%3Crect width='56' height='112' fill='%237d1713'/%3E%3Crect width='6' height='112' fill='%23141210'/%3E%3Crect x='6' width='3' height='112' fill='%23efe4d2'/%3E%3Crect x='47' width='3' height='112' fill='%23efe4d2'/%3E%3Crect x='50' width='6' height='112' fill='%23141210'/%3E%3Cg fill='%23141210' stroke='%23efe4d2' stroke-width='2'%3E%3Cpolygon points='28,4 46,28 28,52 10,28'/%3E%3Cpolygon points='28,60 46,84 28,108 10,84'/%3E%3C/g%3E%3Cg fill='%23c08a57'%3E%3Cpolygon points='28,16 36,28 28,40 20,28'/%3E%3Cpolygon points='28,72 36,84 28,96 20,84'/%3E%3C/g%3E%3C/svg%3E") 0 0/56px 112px repeat-y;
 box-shadow:6px 0 18px rgba(0,0,0,.55)}
```

Keep page content clear of the band (left padding at least 84px on desktop, 76px on mobile). Navigation arrows and counters must not sit under it unless they are meant to overlap it.

**Arch outline.** A thin bronze arch (stroke `--gold`, 1.5px, with an inner dashed arch) behind a hero product or title. Opacity 0.35-0.6. Decorative only, `aria-hidden`.

**Diamond section title.** Rule, small diamond icon, uppercase gold label (`letter-spacing:.34em`), diamond icon, rule. Use for every major section.

**Eyebrow.** Small uppercase gold line with a short rule after it. Use once per page header, not above every heading.

**Buttons.**
- Primary: solid `--gold`, text `--gold-ink`, uppercase, `.14em` tracking, 2px radius, hover `--gold-bright`. One per view.
- Outline: 1px `--gold` border, gold text, 5px radius, hover fills gold. Used on cards.
- Ghost: 1px gold border, ink text, hover 15% gold wash.
- Disabled or sold out: `--line` border, `--muted` text, no pointer events.

**Badges.** Gold pill "New" / "Limited", red pill "Sold out". Top-left of the image.

**Product card.** Dark card, image panel, name (500), price in gold, outline "Shop now" button, disabled "Sold out" when `stock_quantity <= 0`. White-background product photos sit on a light panel with `mix-blend-mode: multiply`. For transparent PNGs use the dark panel `#1b1917` plus a faint diamond pattern and no blend mode.

**Feature strip and perks.** Icon in gold, label in ink, 1px dividers. Copy: Premium Quality, Tunisian Inspired, Fast Delivery, Secure Payment / Handwoven Textiles, Small-Batch Drops, Cash on Delivery.

**Countdown chip.** Red-tinted block bottom-right of a hero, "New drop in" + `DD : HH : MM : SS`, `role="timer"`.

**Footer.** Logo and tagline, columns Shop / About / Help / Contact in gold uppercase headings, social icons, copyright and legal links. Always the shared `SiteFooter`.

## 4. Layout rules

- Page order: shared header, page header (band + eyebrow + title + one sentence), main content, perks or drop-list strip, shared footer.
- Page header is dark `--bg-2`, 200-260px tall on desktop, left band, optional arch and product art on the right.
- Content max width 1200px, side padding 40px (20px on mobile). Sections separated by 1px `--line`, not by margin alone.
- Grids: products 4 columns desktop, 2 tablet, 2 narrow mobile. Gap 16-22px.
- Breakpoints: 1000px (grids collapse), 800px (nav links hide, bands shrink, hero stacks), 480px (single-column forms).
- Motion: only fades on slide changes and hover feedback. Wrap in `@media (prefers-reduced-motion: reduce)` to disable.

## 5. Page recipes

Use the recipe as a starting layout, then adapt to the user's request.

**Shop.** Header band with title "The collection". Weave filter chips (All, Kilim, Stripe, Atlas, Velvet) each with a 22px swatch, plus sort select. One large featured "drop" card spanning two columns and two rows, with a "38 of 120 pairs left" progress bar, then product cards. Closing woven divider with "Load more pairs".

**Product detail.** Left: large image panel with thumbnails (use `/images` endpoint), arch behind. Right: eyebrow (weave name), name, price, stock line ("Only 8 left" under 10), size chips (disabled when unavailable), quantity stepper, primary "Add to cart" (`addItem(product, qty)` then `openCart()`), outline wishlist button, accordion for Details, Materials, Delivery. Below: "You may also like" using product cards.

**Cart.** If it is a page: item rows (thumb, name, size, quantity stepper, price, remove), sticky summary card (subtotal, delivery "Free across Tunisia", total in TND), primary "Checkout". Empty state: arch icon, "Your bag is empty", primary "Shop the drop".

**Checkout.** Two columns: form on the left (contact, address with governorate select, phone), summary on the right. Payment is Cash on delivery by default, shown as a selected radio card. Validate inline, errors in `--red` under the field, never alert().

**About / Our story.** Alternate image and text halves like the homepage story section. Sections: Rooted in Tunisia, the weaving process (3 steps with diamond markers, only because it is a real sequence), artisans, sustainability, and a closing drop-list strip.

**Contact.** Left: form (name, email, subject, message). Right: info card (email, phone, Tunis store address, hours) and social icons. Success state replaces the form with a confirmation message.

**Login / Sign up.** Centered card on `--bg-2` with the vertical band on the left of the viewport, logo on top, one primary button, link to the other mode, inline errors.

**Account and Orders.** Left nav list (Profile, Orders, Addresses, Wishlist), right content. Orders as bordered rows with status badges: gold = processing, muted = delivered, red = cancelled.

**Wishlist.** Product grid reusing the product card with a remove action.

**404.** Large "404" in outline text, one sentence, primary "Back to shop", woven band along the top.

## 6. Copy

Short, warm, confident. Heritage plus street. Examples: "More than sneakers. A piece of our culture." / "Rooted in Tunisia, made for the streets." / "Every pair tells a story." Prices in TND. Delivery is free across Tunisia. Payment includes cash on delivery. Do not use lorem ipsum, and do not invent claims (certifications, ratings, stock counts) the user has not given. Placeholder numbers must be obviously derived from real data or clearly marked as sample.

## 7. Accessibility and quality floor

- Semantic landmarks (`header`, `nav`, `main`, `section`, `footer`), one `h1` per page.
- Every icon button has `aria-label`. Decorative art has `aria-hidden="true"`. Images have meaningful `alt`.
- Visible focus: `outline: 2px solid var(--gold-bright); outline-offset: 3px`.
- Contrast: body text `--ink` on dark, muted text only for secondary info. Gold text only at 14px and above or in bold.
- Forms: real `<label>`s, `type` and `autocomplete` set, errors linked with `aria-describedby`.
- Works at 360px wide with no horizontal scroll.

## 8. Delivery checklist

Before reporting done, confirm each:

- [ ] Uses shared header and footer, tokens, and page prefix
- [ ] At least three signature components are present
- [ ] No data, route or cart logic changed unless asked
- [ ] Loading, error, empty and sold-out states exist
- [ ] Responsive at 1100, 900, 560 and 360px
- [ ] No gradients as decoration, no pure white surfaces, gold is the only accent
- [ ] Prices in TND, brand written `loco_tns`
- [ ] Files delivered as `PageName.jsx` and `PageName.css`, with a one-line note of any assumed endpoint or missing asset