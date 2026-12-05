# NUVA website: how it works (reference guide for Claude Code)

This guide describes a reference screen recording of the finished site. You cannot watch the video, so this file and the screenshots in `nuva-reference-frames/` stand in for it. **Open the screenshots (they are numbered in scroll order) while you build each section.** The screenshot number is given in `[#NN]` tags below.

The recording shows one continuous scroll from the header down through the buy section, then the cart drawer and a checkout page. After that the recording jumps back to the top.

> **Not shown in the recording:** a footer, an FAQ section, a "Story" section, and mobile layout. The nav links to Story, Formula, Ritual and FAQ, but the recording never reaches an FAQ or footer. Build those sensibly in the same style, and treat them as your own design decisions. Do not claim they match the reference.

---

## 1. What this site is

A single-page, scroll-driven product story for a fictional vitamin brand, **nuva.** It sells one product, **Nuva Daily Complete** (30 vegan capsules, $39/month on subscription or $45 one-time). The page works like a film: most of the first 70% is pinned, scroll-scrubbed animation, then it settles into a normal storefront (buy box, cart drawer, checkout).

Tone: warm, calm, premium, wellness. Short punchy headlines with one italic serif word in orange.

## 2. Design system (read this first)

**Colors** (approximate, sampled from video frames, so adjust by eye against the screenshots):

| Role | Value |
|---|---|
| Page cream (main background) | `#F1E8D7` (hero), `#E8E1C7` (slightly darker sections) |
| Forest green (dark sections, headlines, cards) | `#223D2A` |
| Orange (CTAs, italic accents, cap color, badges) | `#D95D2F` to `#E0622F` |
| Mustard / butter (testimonial card) | `#EFD08C` |
| Body text | near-black `#1E1E1A` and a muted grey-brown for secondary text |

**Typography**
- Headlines: a heavy, tight grotesque sans (extra-bold, tight negative letter-spacing, very large). Similar to Inter Tight / Archivo / Hanken Grotesk at weight 800.
- Accent word in headlines: **italic high-contrast serif**, in orange on light backgrounds (in cream/gold on green and photo backgrounds). Similar to Instrument Serif / Fraunces Italic. Pattern: `One capsule.` / `*Every* vitamin.`
- Body and UI: a clean geometric sans at regular/medium weight.
- Eyebrows: tiny uppercase, wide letter-spacing (for example `THE FORMULA`, `THE RITUAL`, `THE SWAP`, `REAL MORNINGS`, `STEP INSIDE THE FORMULA`).
- Section tags like `[01]` and `07:30` or `DAY 07` are small, orange, monospace-like.

**Shapes and surfaces**
- Heavy rounding: cards about 20–28px radius, buttons and chips fully pill-shaped.
- Frosted glass (backdrop blur + translucent cream) is used for the nav and the "Twist. Pop. Pour." panel.
- Soft, large, low-opacity shadows. There are no hard borders; where a border appears it is hairline, about 1px at low opacity.
- A subtle paper-grain / noise texture sits on the cream background.
- The rounded outer frame and dark surround in the video belong to the screen recording. They are **not** part of the site.

**Recurring motifs:** capsule/pill shapes (orange cap + translucent yellow half), the frosted bottle with an orange arch label and a sun icon, and the "✺" asterisk-sun glyph.

## 3. Global elements

### Floating navigation pill `[#01]`
- Fixed, centered at the top, always visible. It is a pill with frosted glass.
- Left to right: logo `nuva.` (heavy sans, green, orange dot), links **Story · Formula · Ritual · FAQ**, an orange pill button **Buy now** with a nested lighter sub-pill `$39/mo ⌄`, and a circular **cart button** (bag icon) with a small orange count badge (`0` at the start).
- It **adapts to the section behind it**: on cream it is light glass with dark text. Over the dark green section `[#13–#14]` it becomes a dark, translucent grey-green pill with light text. Over photos it stays a light frosted pill.
- Clicking **Buy now** should scroll to the buy box. Clicking the cart opens the cart drawer. Nav links smooth-scroll to their sections.
- At the very first frame of the recording the nav is present, so it has no hide-on-scroll behavior.

### Scrolling feel
Smooth, inertial scrolling (Lenis or similar). Most of the animation below is **scroll-scrubbed**: progress is tied to scroll position, not time, so it reverses when scrolling back up. A good stack is **GSAP + ScrollTrigger** with pinned sections.

---

## 4. Sections in scroll order

### 4.1 Hero `[#01]`
- Cream background with a warm peach radial glow behind the bottle.
- Top-left: a small pill badge with a sun icon, `NUVA DAILY COMPLETE`.
- Huge two-line headline, top-left, forest green, extra-bold: **"One capsule."**
- Right side, mid-height: **"*Every*"** (orange italic serif, large) stacked over **"vitamin."** (green extra-bold, right-aligned).
- Center, bottom-anchored: large frosted-glass supplement bottle with an orange cap. Inside are orange and cream capsules. The label reads `MULTIVITAMIN / nuva. / Daily Complete / One capsule. Every vitamin.` with an orange arch tag at the bottom (sun icon, `30 VEGAN CAPSULES`). Three loose capsules float around it (left, right-upper, right-lower), orange cap with a yellow half.
- Bottom-left: paragraph *"23 essential vitamins & minerals, one clean capsule, every morning. Your entire supplement shelf — finally simplified."* (the word "finally" is italic), then an orange pill button **"Start your ritual →"**.
- Bottom-right: a small mouse icon with the label `SCROLL TO OPEN`.
- The hero is the page's resting state and has a subtle load-in animation.

### 4.2 Hero exit: "curtain" `[#02]`
As you scroll, the hero text and bottle scale and fade down slightly. A slightly darker cream panel with a **curved (rounded-dome) top edge rises from the bottom** like a curtain and covers the hero.

### 4.3 "The average shelf…" `[#03–#04]` (pinned scene)
- Darker cream (`#E8E1C7`). Centered statement, medium-weight sans: **"The average shelf holds *nine* bottles and nine reminders."** (`nine` in orange italic serif).
- Small white pill chips with a mini capsule icon fade in and scatter around the text: *Vitamin D3, Vitamin C, B12, Iron, Magnesium, Folate, Zinc, Omega-3, Biotin*. They drift in and then fade out or converge as the scene changes.

### 4.4 "Nuva holds one capsule." `[#05]`
- The statement swaps to **"Nuva holds *one* capsule."** with the text moving up near the top-third.
- A single glossy 3D-looking capsule (orange cap, translucent half with golden powder, soft orange glow underneath) sits in the center, horizontal.

### 4.5 "Open it. Everything's inside." `[#06]`
- The headline crossfades to **"Open it. *Everything's* inside."** The capsule stays center.
- The capsule then transforms into the **full bottle** (a cross-dissolve or morph from the capsule to the bottle, which rises into the center).

### 4.6 "Twist. Pop. Pour." (the signature animation) `[#07–#09]`
A pinned, scroll-scrubbed sequence:
1. The bottle is upright and centered. A **frosted glass card** (translucent cream, blurred backdrop, rounded rectangle) appears above it with the headline **"Twist. Pop. *Pour.*"** (Pour is orange italic serif). Below it the subline appears: **"23 nutrients, released in one move."**
2. The **cap unscrews and flies off**. It spins and tumbles to the lower-left, and ends up lying on the "floor" as a flat orange disc with a soft shadow.
3. The **bottle tilts and rotates to lie on its side**, mouth pointing left. The glass card fades out.
4. **Capsules pour out** and spill to the left, ending as a large pile of orange-and-cream two-tone capsules in the bottom-left. They bleed off the left edge. There is a soft floor shadow, and the bottle sits bottom-center to right.
5. **Four feature cards** fade in across the top (small glass cards, `[01]` to `[04]`, tiny orange index, bold title, two-line description):
   - `[01]` **Complete** — 23 essential vitamins & minerals in active, body-ready forms.
   - `[02]` **One a day** — One capsule with breakfast. Nothing to sort or remember.
   - `[03]` **Clean** — Vegan capsule. No fillers, binders, sugar or artificial colours.
   - `[04]` **Slow-release** — A delayed-release shell that's gentle on the stomach.
   Cards are slightly staggered in opacity. Then they and the bottle/pile scroll upward and out together.

Implementation hint: build this from separate transparent PNG/WebP layers (bottle body, cap, individual capsules, shadow) animated with transforms on a scrubbed GSAP timeline. A pre-rendered image sequence on a `<canvas>` is also fine for the pour.

### 4.7 "Step inside the formula" → sunlight reveal `[#10–#12]`
- On plain cream, the small eyebrow `STEP INSIDE THE FORMULA` sits centered.
- A **vertical capsule-shaped window** (pill shape, with a thin cream rim) containing a sunset-meadow photo rises from the bottom of the screen. It grows and rotates slightly (about 90° at times, like a capsule turning) and then **expands to full-bleed** (animate `clip-path` or width/height/border-radius from a pill to full screen).
- Full-screen photo: Tuscan-style golden-hour hills, cypress trees, a winding path, and red poppies and wildflowers in the foreground. Eyebrow `SOURCED, NOT SYNTHESISED FOR SHOW`. Headline in white, extra-bold, with a text-fade-up reveal: **"Grown in sunlight."** / **"*Sealed* in one capsule."** (Sealed in italic serif.) The headline starts lower and semi-transparent and rises into place.
- The nav stays light frosted over this photo.

### 4.8 Photo → circle → green section `[#13]`
The photo section shrinks back to a pill/capsule shape, rotates, and **collapses to a small dark-green circle** on cream. The circle then **grows (a circular clip reveal)** until it fills the screen, turning the whole page forest green. The nav pill darkens as the green takes over.

### 4.9 The Formula (green section) `[#14]`
- Forest green background. Left column:
  - Eyebrow `THE FORMULA`
  - Headline with a **count-up number**: **"0 → 23 nutrients."** then **"*Zero* guesswork."** (Zero in cream/gold italic serif). The number counts from 0 to 23 as the section enters.
  - Paragraph: *"Every nutrient in its most absorbable form, dosed to close the everyday gaps — not to flood you with megadoses."*
  - Footnote with an orange dot: *"8 of the 23 shown · full panel on every label"*
- Right: the bottle (smaller, upright) in the center of a thin circular **orbit ring**. Eight cream pill chips sit on the ring, each with an orange dot, a nutrient name and a dose in orange. They **rotate slowly around the bottle** (continuous or scroll-driven), and the nav may sit above them as it scrolls:
  `Vitamin C 80 mg · Vitamin D3 25 µg · Vitamin B12 10 µg · Folate 400 µg · Zinc 10 mg · Magnesium 100 mg · Vitamin K2 75 µg · Iodine 150 µg`
- The orbit is elliptical, so chips look like they pass in front of and behind the bottle.

### 4.10 "Fewer pills. More you." (photo section) `[#15–#17]`
- The green section scrolls up and away. Below it is a **blurred, enlarged lifestyle photo** (a smiling bearded man in a linen shirt holding the Nuva bottle toward the light, with plants in the window behind).
- A sharp, **rounded-square crop of the same photo starts small in the center and expands** until it becomes a large rounded rectangle inset with about 34px of margin. The blurred version stays behind it, darkened.
- Bottom-left headline in cream, extra-bold: **"Fewer pills."** appears first, then a second line **"*More* you."** (More in gold italic serif, "you." bold sans) fades up from blurred and low.
- At the bottom, a cream **curved sheet** rises up to push this section out.

### 4.11 Ingredient marquee `[#18]`
- A short band on cream with **two lines of large looping text**, moving in opposite directions (a marquee):
  - Line 1: bold green sans, separated by ✺: `Magnesium ✺ Iodine ✺ K2 ✺ Selenium ✺ …` (continues with other nutrients)
  - Line 2: orange italic serif: `…slow-release ✺ sugar free ✺ vegan ✺ no fillers ✺ …`
- Scroll-linked horizontal drift is ideal. A constant loop also works.

### 4.12 The Ritual: pinned horizontal scroll `[#19]`
- Left side, **pinned**: eyebrow `THE RITUAL`, headline **"Thirty seconds a *day.*"** (three lines; "day." in orange italic serif).
- Right side: a row of **four tall cards** that **scroll horizontally** as you scroll vertically. The cards pass behind the pinned heading and fade out at the heading edge on the left. Each card = a photo on top (rounded), then an orange small label with a leading dash, a title, a one-line description, and a small round icon at the right:
  1. `— 07:30` **Wake** — "One capsule with a glass of water at breakfast." (hand holding a capsule beside a glass of water, bottle behind)
  2. `— DAY 07` **Settle** — "Your body gets the same complete dose every single morning." (bottle tipped on a stone slab with capsules)
  3. `— DAY 30` **Feel it** — "Steady energy, fewer gaps, one less thing to think about." (spinach, almonds, turmeric spoon, blueberries, capsules)
  4. `— DAY 31` **Refill** — "A compostable refill pouch arrives before you run out." (bottle in shallow water with sparkling light, capsules)
- Cards are slightly translucent cream with soft shadows. After the last card, the pin releases and the page continues.

### 4.13 The Swap: comparison `[#20–#21]`
- Eyebrow `THE SWAP`, headline **"One capsule vs. *the shelf.*"** (italic orange), subline *"Nine bottles of guesswork, or one capsule that covers it."*
- Two side-by-side cards, about 290px wide each (at roughly 974px viewport width), with a small circular `VS` badge between them:
  - **Left (cream card):** an illustration of many amber/white supplement bottles on a wooden shelf (labels D3, B12, Magnesium, Zinc, K2, Vitamin C, Folate, Iodine, Omega-3). Label `SEPARATE BOTTLES`, big **"6–9 pills a day"**. Rows with ✕ icons: `Cost per month — $80+`, `Bottles to reorder — 9`, `Fillers & binders — Often`, `Vegan — Rarely`.
  - **Right (forest-green card, slightly taller and lifted):** the Nuva bottle at top with a glow. Label `NUVA DAILY COMPLETE`, big **"1 capsule a day"**. Rows with orange ✓ icons: `Cost per month — $39`, `Bottles to reorder — 1`, `Fillers & binders — None`, `Vegan — Always`. An orange full-width pill button **"Make the swap"** (scrolls to the buy box).
- Entrance: the left card slides in from the left and the right from the right. They fade up from a faded/greyed state to full color, and the rows reveal one by one (staggered).
- Footnote below: *"Shelf figures compare buying the same core nutrients as separate supplements."*

### 4.14 Testimonials: "Mornings, rewritten." `[#22–#23]`
- Left column (**sticky**): eyebrow `REAL MORNINGS`, headline **"Mornings, *rewritten.*"**, text *"What changes when the whole shelf becomes one capsule, in our subscribers' words."*, a pill with six overlapping round avatars and the text *"Different people, different mornings, *one capsule.*"*, and a text link **"Make the swap →"** with an orange underline.
- Right column: a **stack of quote cards**. Each card slides up from below and **sticks** while the next card slides over it, with a slight scale and shadow on the covered card (the sticky "card stack" effect). Each card has a large quote mark at top-left, a tag pill at top-right, the quote in medium-weight sans, a hairline divider, then an avatar, name, role and tenure, with a small sun icon at the right. Colors alternate:
  1. **Cream/tan** — tag `REPLACED 7 BOTTLES` — "I used to line up seven bottles every morning and still forgot half of them. Now it's one capsule with my coffee and I'm out the door." — *Maya R., Product designer · subscriber for 8 months*
  2. **Forest green** — tag `STUCK WITH IT` — "Night shifts wrecked every routine I tried. This is the one habit that actually stuck: the bottle lives next to my keys." — *Daniel O., Night-shift worker · subscriber for a year*
  3. **Mustard** — tag `LABEL READER` — "I checked the label against my old shelf. Same essentials, far less clutter, and nothing on the list I can't pronounce." — *Priya S., Teacher · subscriber for 5 months*
  4. **Orange** — tag `NEVER RUNS OUT` — "The refill pouch turning up before I run out is my favourite part. I genuinely haven't thought about vitamins in months." — *Tom H., (role and tenure small and unclear in the recording; invent a plausible one)*
  5. **Cream** — tag `365 MORNINGS` — "Honestly, I bought it for the bottle. I stayed because it's the first supplement I've taken every single day for a year." — *Aisha K., Weekend runner · subscriber for a year*
  6. **Forest green** — tag `CALMER MORNINGS` — "One capsule instead of a handful made my mornings feel calmer. Small change, surprisingly big difference." — *Leo M., Architect · subscriber for 4 months*
- When the last card is placed, the sticky release lets the page scroll on to the buy section.

### 4.15 Buy section: "Your whole shelf, in one." `[#24–#25]`
Two-column layout.

**Left: gallery.** A large rounded product image (a warm sunlit travertine plinth with the bottle and olive branch shadows), with a small pill badge `30-day supply` at the top-left. Below it, **five square thumbnails** in a row (bottle on plinth, bottle on stone with pills, bottle in water, hand with capsule and glass, ingredients flat-lay). The active thumb gets a dark green outline. **Clicking a thumbnail crossfades the large image** (and the large image area is sticky while the right column scrolls slightly).

**Right: buy box.**
- Eyebrow `NUVA DAILY COMPLETE · 30 CAPSULES`
- Headline **"Your whole shelf, *in one.*"**
- Text: *"23 essential vitamins and minerals in one clean, vegan capsule. Take it with breakfast and you're done for the day."*
- Four small outlined tag pills: `23 nutrients` · `1 capsule a day` · `Vegan` · `30-day supply`
- **Two selectable plan cards (radio-style):**
  - **Subscribe & save** (selected by default, dark green outline, subtle cream-to-white fill) with an orange pill `Save 13%`. *"Delivered monthly · $1.30 a day"*. Price **$39** with a strikethrough **$45**. Two orange-check bullets: *Skip, pause or cancel anytime* and *Compostable refill pouch every month*.
  - **One-time purchase** — *"Single 30-day bottle · $1.50 a day"* — **$45**
- Row: a **quantity stepper** pill (`- 1 +`) and a big orange pill **"Add to cart | $39"** (the price updates with plan and quantity).
- A full-width forest-green pill **"⚡ Buy now · express checkout"**.
- Below: a lock icon and `Secure checkout`, with small payment-method badges: VISA, Mastercard, AMEX, PayPal, Apple Pay, GPay, shop.
- A hairline divider, then three small trust items with orange icons: *Free shipping over $35 · 30-day money-back · Compostable refills*.

### 4.16 Cart drawer `[#26]`
- Clicking **Add to cart** slides a **right-hand drawer** in (about 270px wide in the recording, full height, cream, rounded left corners), with a dimming/blurring overlay over the page. The nav cart badge updates.
- Contents:
  - Header: **"Your cart (1)"** and a close ✕.
  - A forest-green info bar: *"Free shipping on every Nuva order"* (truck icon).
  - Line item card: bottle thumbnail, **Nuva Daily Complete**, *"Subscribe & save · Delivered monthly · skip or cancel anytime"*, price **$39** with strikethrough **$45**, a mini `- 1 +` stepper and a **Remove** link.
  - Pinned bottom block: `Subtotal $39` · `Shipping Free` · `Subscription saving −$6` (the saving in orange).
  - Orange full-width **"Checkout | $39"** button.
  - A divider, `OR EXPRESS CHECKOUT`, then three dark-green buttons: **Shop Pay · Apple Pay · G Pay**.
  - Footer note: *"Secure checkout · 30-day money-back guarantee"*.
- The drawer has a soft spring/ease-out slide-in. A ripple circle appears at the click point.

### 4.17 Checkout page `[#27–#28]`
Clicking **Checkout** causes a blurred cross-fade into a full-page checkout (it looks like a Shopify-style one-page checkout restyled in the Nuva palette). Two columns, form on the left and summary on the right (the right is a slightly darker tan panel with a vertical divider).

**Left (form):** `nuva.` logo at the top (small), then:
- **Contact** — Email field, checkbox *"Email me with news and offers"*, and a `Sign in` link at the right.
- **Delivery** — Country/Region select (`United States`), First name / Last name, Address (with a search icon), Apartment/suite (optional), City / State (select) / ZIP code, Phone (optional), checkbox *"Save this information for next time"*.
- **Shipping method** — a muted box: *"Enter your shipping address to view available shipping methods."*
- **Payment** — *"All transactions are secure and encrypted."* Inside a muted box: lock icon and *"You'll enter your card on the next step, on Shopify's secure checkout. Your details carry over."* with small payment badges.
- Orange full-width **"Continue to payment"** button, then a `Terms and policies` link.
The left column scrolls.

**Right (summary):** the line item with a thumbnail and a black quantity badge `1`, "Nuva Daily Complete / Subscribe & save", `$39.00`. Below it: `Subtotal $39.00`, `Shipping — Enter shipping address`, and **Total** `USD $39.00` (bold).

After this, the recording ends and loops to the hero.

---

## 5. Interaction summary (quick checklist)

| Element | Behavior |
|---|---|
| Nav links | Smooth-scroll to sections. Pill restyles on dark and light backgrounds. |
| Buy now / Make the swap / Start your ritual | Scroll to the buy section (or the Ritual for "Start your ritual"). |
| Cart button | Opens the cart drawer (also opens after Add to cart). |
| Hero → shelf → capsule → bottle → pour | Pinned, scrubbed timeline, reversible. |
| Photo pill → full-bleed → circle → green | Clip-path/size animation, scrubbed. |
| 0 → 23 counter | Counts up as the Formula section enters. |
| Orbit chips | Rotate around the bottle on an elliptical path. |
| Ritual cards | Pinned horizontal scroll. |
| Swap cards | Slide in from both sides, rows stagger. |
| Testimonial stack | Sticky card stack. |
| Gallery thumbs | Click → crossfade the main image, green outline on active. |
| Plan cards | Radio behavior. Price on the Add to cart button updates. |
| Qty stepper | +/− in the buy box and in the cart (min 1). |
| Cart drawer | Slide-in with overlay. Totals update. Remove empties the cart. |
| Checkout | Full-page form, summary reflects cart. |

## 6. Build notes and priorities

1. **Layout first, then motion.** Build the static layout for every section from the screenshots, then add pinned/scrubbed animation one section at a time.
2. **Suggested stack:** plain HTML/CSS/JS or React/Next.js, **GSAP + ScrollTrigger**, **Lenis** for smooth scroll. Keep the checkout and cart as local UI state unless told to wire a real backend.
3. **Assets:** the reference uses photorealistic product renders and lifestyle photos (bottle, capsules, meadow, man with bottle, ritual cards, travertine plinth). If real images are not provided, use clearly labelled placeholders at the right aspect ratios and keep all image paths in one config so they can be swapped. Do not try to recreate photos in CSS.
4. **Responsive:** only a ~974×690 desktop-ish viewport is shown. Design a sensible tablet/mobile layout yourself: stack columns, make the Ritual a swipeable row, and turn the nav into a compact pill or menu.
5. **Accessibility:** respect `prefers-reduced-motion` (fall back to simple fades with no pinning). Use real `<button>`s and focus states, and keep text contrast legible on photo sections.
6. **Copy:** use the text above verbatim. It is exactly what appears in the reference.

## 7. Screenshot index (`nuva-reference-frames/`)

| # | File | Shows |
|---|---|---|
| 01 | `01-hero` | Hero at rest |
| 02 | `02-hero-curtain-rising` | Dome-shaped cream curtain covering the hero |
| 03 | `03-shelf-nine-bottles` | "Nine bottles and nine reminders" |
| 04 | `04-shelf-chips-scattering` | Chips scattered around the statement |
| 05 | `05-nuva-holds-one-capsule` | Single capsule |
| 06 | `06-open-it-everythings-inside` | "Open it. Everything's inside." |
| 07 | `07-twist-pop-pour-glass-card` | Glass card over upright bottle |
| 08 | `08-cap-off-bottle-tipping` | Cap flying off, bottle tilting |
| 09 | `09-pile-and-feature-cards` | Spilled pile + 4 feature cards |
| 10 | `10-step-inside-pill-window` | Pill-shaped photo window rising |
| 11 | `11-sunlight-text-rising` | Meadow full-bleed, headline fading up |
| 12 | `12-sunlight-fullbleed` | Meadow headline in place |
| 13 | `13-circle-iris-to-green` | Green circle expanding |
| 14 | `14-formula-orbit-chips` | Formula section with orbit chips |
| 15 | `15-portrait-expanding` | Portrait photo expanding |
| 16 | `16-fewer-pills` | "Fewer pills." |
| 17 | `17-fewer-pills-more-you` | "Fewer pills. More you." |
| 18 | `18-ingredient-marquee` | Two-line marquee |
| 19 | `19-ritual-horizontal-cards` | Ritual cards |
| 20 | `20-swap-compare-cards` | Comparison cards entering |
| 21 | `21-swap-rows-then-testimonials` | Comparison rows + first testimonial |
| 22 | `22-testimonial-stack-green-mustard` | Testimonial stack |
| 23 | `23-testimonial-stack-orange` | Testimonial stack (orange card) |
| 24 | `24-product-buybox` | Buy section |
| 25 | `25-gallery-thumb-switched` | Gallery thumb clicked |
| 26 | `26-cart-drawer` | Cart drawer |
| 27 | `27-checkout-page` | Checkout page |
| 28 | `28-checkout-scrolled` | Checkout, scrolled |

If anything here conflicts with a screenshot, **the screenshot wins**. If something is not covered (footer, FAQ, Story, mobile), say so and propose a design in the same style instead of guessing silently.
