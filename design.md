# Local Mart — Design Spec (Home Screen)

A hyperlocal shopping app: groceries, vegetables & livestock, local shops, medicines and services from sellers near the user. This file is the source of truth for the home screen's look and layout. Follow it exactly; where something is marked `[PLACEHOLDER]`, wire it to real data or config.

---

## 1. Design tokens

### Colors
| Token | Hex | Use |
|---|---|---|
| `brand` | `#1E4D3A` | Header background, active nav icon/text, primary icon color |
| `brand-tint` | `#E6F0E1` | Active nav pill, vegetable tiles, icon chips |
| `leaf` | `#4A8526` | Header gradient's left end, bar beside section titles |
| `accent` | `#F4B23E` | Festive banner bg, selected category underline |
| `accent-ink` | `#2A1A04` | Text + button on accent banner |
| `bg` | `#F6F4EE` | App background (warm off-white) |
| `surface` | `#FFFFFF` | Search bar, cards, bottom nav, delivery bar |
| `text` | `#1B1D1A` | Primary text |
| `text-muted` | `#4D514B` | Secondary text |
| `text-nav` | `#3E423C` | Inactive nav labels/icons |
| `on-brand` | `#FFFFFF` | Text on header (selected chip) |
| `on-brand-muted` | `#E4EEE8` | Unselected category chips on header |
| `border` | `#DEDCD5` | Hairlines, dismiss button border |
| `divider` | `#D9D7D0` | Divider inside search bar |
| `badge` | `#D9412B` | "NEW" badge |
| `ink-dark` | `#141613` | Wallet balance pill |

Service cards (`serviceTints`: 135° gradient from top-left to bottom-right / title and icon / subtitle):
- Vegetables & Livestock, crimson: `#C9283E` → `#7A0C1C` / `#FFFFFF` / `#FFE3E6`
- Local Shops, white: `#FFFFFF` → `#ECEAE2` / `#1B1D1A` / `#4D514B`, with a 1px `border` edge so it stands off the screen's `bg`
- Medicines, dark blue: `#2A5CA0` → `#0B2447` / `#FFFFFF` / `#D3E2F6`
- Services, black: `#3A3E37` → `#121411` / `#FFFFFF` / `#D2D6CE`

Title and subtitle are at least 4.5:1 everywhere along each gradient. The Rx tag keeps the old light blue (`rxTint`).

Product-tile tints (bg / icon):
- Vegetables: `#E6F0E1` / `#3F6B35`
- Livestock, Meat & Fish: `#F5E3DC` / `#8A3B22`
- Snacks & Drinks: `#FBEBC9` / `#8A5A0B`

Shadow (floating bars): `0 4px 18px rgba(20,30,20,0.12)`

### Typography
- Font: **Montserrat** (Google Fonts, weights 400/500/600/700/800). Fallback: system sans.
- Scale:
  - Hero (screen titles): 26 / 800 / line-height 1.15
  - Section heading (h2): 20 / 800
  - Banner title: 22 / 800 / 1.15
  - Service card title: 17 / 800 / 1.2
  - Body / location / search: 15–16 / 500
  - Delivery bar title: 15 / 800; subtitle 13 / 400
  - "See all" link: 14 / 700, color `brand`
  - Tile label, chip label, nav label: 12 / 600 (selected chip 700, active nav 800)
  - Wordmark ("LOCAL MART" in the home header): 22 / 800, uppercase, letter-spacing 0.04em
  - Eyebrow ("FESTIVE SPECIAL"): 12–13 / 800, uppercase, letter-spacing 0.08em
  - Badge: 9–11 / 700–800

### Spacing & shape
- Screen side padding: 16px. Section gap: 26px. Header top padding: 22px; header internal gap 14px.
- Radii: search 14, cards/banner 18, product tiles 16, bottom nav 26 (items 20), the banner's button 8, round buttons = full circle.
- Touch targets ≥ 44px. Search bar height 52. Header icon buttons 48×48.
- Icons: outline/stroke style, 1.6–2px stroke, rounded caps & joins (e.g. Lucide). No emoji.
- Reference frame: 390px wide phone.

---

## 2. Screen structure (top → bottom)

### 2.1 Header (green gradient bg, white text)
- Background: `headerGradient` in tokens, a left-to-right sweep from grass green (`#4A8526`) to dark leaf green (`#235214`). It runs straight across so the status-bar fill, title block, sticky search row and chip strip line up with no seam. The left end is kept just dark enough for white text at 4.5:1, so don't lighten it.
- Rings: three nested see-through white circles (`headerRings` in tokens; 8%, 10% and 12% white, radii 210px (`sizes.headerRing`), 72% and 45% of that) spreading from the screen's top-right corner. Each header piece (status bar strip, title block, sticky search row, chip strip) draws them over the gradient with the centre shifted by its own distance from the top of the screen (the home screen measures the pieces' heights), so the circles join up across them. The status bar strip doesn't scroll, so its slice moves up with the page (an `Animated` translate on the scroll offset). The outer circle stops short of the chip strip's bottom, so it never meets the page in a line. Only the outer circle reaches the address text, which keeps it above 4.5:1; check that before making them bigger.
1. **Top row** — a column on the left, two buttons on the right, centred vertically:
   - Wordmark `LOCAL MART` (`wordmark` type, white; amber fails contrast on the green gradient). It's the screen's heading for screen readers; there is no hero line under it.
   - **Location console** button: pin icon + `Home · Ulubari, Guwahati` [PLACEHOLDER: user's saved address] + chevron-down. Opens address picker.
   - Right: **Wallet** button (48px circle, translucent white bg `rgba(255,255,255,0.12)`, 1.5px border `rgba(255,255,255,0.35)`, wallet icon) with a dark pill `₹0` [PLACEHOLDER: wallet balance] overlapping its bottom edge. Then **Notifications** button (same translucent 48px circle, bell icon). It opens `/notifications`, a placeholder until there's a customer notifications feed. Don't show an unread dot until there's real data for it.
2. **Search row** (sticky) — the search bar filling the width, then the **Profile** button on its right (gap 12): a 40px white circle with a 20px user icon in `brand`, and `hitSlop` keeping the touch area at 44.
   - **Search bar** — white, radius 14, height 52: search icon, input with rotating placeholder (e.g. `Search "fresh rohu fish"`), 1px divider, mic button (voice search). Must have an accessible label.
3. **Category strip** — horizontal scroll, no scrollbar, bleeds to screen edges. Each chip: 24px icon above a 12px label, ~72–80px wide. Selected chip: white, bold, 44×4px accent underline at the bottom (rounded top corners). Unselected: `on-brand-muted`.
   - Chips (store-wide, regardless of seller): **All**, **Offers**, **Local Made**. Make this list data-driven — festive chips change by season.

### 2.2 Banners (radius 18, picture fills the card)
- Written by admins in the admin app; the app reads the live ones from `GET /api/banners`, lowest position first. Each has a picture, a title, and optionally a description and an offer line.
- Card: the picture covers the whole card, anchored right (so admins put the subject on the right). Over its left side a `brand` scrim (`bannerScrim` in tokens) fades out to the picture, and on it, left-aligned and vertically centred: the offer line as an amber tag (bg `accent`, `accent-ink` text, pill type), the title, the description (2 lines), and a white `Shop Now` button (bg `surface`, `text` colour, radius 8). Text is `on-brand` white.
- **Designed banners** (no picture, `design: { theme, art }`): the card is the theme's `background` (`bannerThemes` in tokens) with the drawing (`BannerArt`) on the right instead of the picture and scrim: a big `disc` with the art's main icon, two small `bubble` badges with its other icons, and a faint `ring`. Text, tag and button take the theme's `ink`, `tag`/`tagInk` and `button`/`buttonInk`. The art keys and their icons are in `banner-art.tsx`; an unknown theme or art draws `forest` / `shops`.
- Size: 2:1, at most 260 tall, growing if the text needs more. On a phone the text runs across 62% of the card in `cardTitle` / caption; from a 600-wide card (desktop browser) it runs across 50% in `hero` / body.
- One banner fills the width. Several form a carousel bleeding to the screen edges, each card leaving 28px of the next one showing:
  - Swipe, or drag with a mouse on web, and the strip snaps to a card. A drag past 15% of a card moves on; a shorter one falls back.
  - Dots under the strip (gap 12) show which banner is in view: 6px `border` circles, the current one an 18px `brand` pill. They are indicators, not buttons.
  - It moves on by itself every 5 s (`bannerIntervalMs` in app config), wrapping to the first, but not while a finger or mouse is on it, and never when the system asks for reduced motion.
- Tapping a card opens the banner screen (`/banner/[id]`): picture (or the design's drawing, centred), offer tag, title, the full description and a `Start shopping` button.
- None live, or the request fails: the section is left out.

### 2.3 "What do you need today?" — 4 service cards
2×2 grid, gap 12. Each card: radius 18, padding 16, min-height 128, its gradient from §1, icon (34px) top, title + one-line subtitle bottom. Each is a link to its section.
- **Vegetables & Livestock** — "Fresh from local farms"
- **Local Shops** — "Kirana, bakeries & more"
- **Medicines** — "From nearby pharmacies"
- **Services** — "Electricians, tailors, repairs"

### 2.3b "Plan smarter" cards
The AI Diet Planner card and the two plan tiles (Daily Ration + Wallet, Occasional Order) are white with a 1.5px `leaf` border (`planTints` in tokens). The AI card: dark title, `text-muted` subtitle, sparkles and arrow in `leaf` on a `brand-tint` box, and a mint "AI" tag. The plan tiles: olive ink (`#4D5C10`) and a lime "PLAN" tag (`#EEF4D6`) so it shows on white.

### 2.4 Product category rails (repeat per section)
Header row: h2 left, `See all` link right. Every home section title (`SectionHeader`: this one, §2.3 and "Plan smarter") has a 4×20px rounded `leaf` bar 8px to its left. Below: **4-column grid, 2 rows (8 items)**, gap 14 vertical / 10 horizontal. Each tile: square image box (radius 16, tinted bg) + centered 12px label underneath (wraps to 2 lines max).
Product images replace the placeholder icons — use real product photos (transparent PNG / object-fit: contain) on the tinted bg.
- **Vegetables:** Onion, Potato, Tomato, Leafy Greens, Brinjal, Green Chilli, Cauliflower, Fresh Fruits
- **Livestock, Meat & Fish:** Desi Chicken, Duck, Farm Eggs, Rohu Fish, Goat Meat, Pork, Pigeon, Dry Fish
- **Snacks & Drinks:** Chips & Namkeen, Biscuits, Cold Drinks, Juices, Tea & Coffee, Mishti, Pitha, Ice Cream
Sections and their items should come from the backend/category API, not be hard-coded.

### 2.5 Floating bottom area (sticky, 12px side margin, 10px gap)
1. **Free-delivery bar** — white, radius 18, shadow. Left: 40px `brand-tint` circle with scooter icon. Text: `Get FREE delivery` / `on orders above ₹[AMOUNT]` [PLACEHOLDER: config]. Right: 44px round dismiss (×) button; dismissal persists for the session.
2. **Bottom nav** — white pill, radius 26, shadow, 4 equal columns: **Home** (active: pill in the header's green, `headerGradient`, with a white icon and 800 label), **Order Again**, **Categories**, **Cart**. Icon 24px above 12px label. Cart should show an item-count badge when non-empty.
Add bottom padding to the scroll content so the last rail isn't hidden behind these bars; respect safe-area insets.

---

## 3. Behavior
- Header scrolls away with content; consider keeping the search bar sticky once header leaves view.
- Category chip tap → filters/navigates to that category feed; selected state moves underline.
- Location tap → address sheet; wallet → wallet screen; profile → profile screen.
- All tappable cards/tiles are real buttons/links with focus states and accessible names; icon-only buttons need `aria-label` / accessibility labels.
- Text contrast ≥ 4.5:1 (all token pairs above meet it).
- Loading state: skeleton tiles in the same grid shapes.

## 4. Don'ts
- No gradients other than the header backdrop (§2.1), the banner scrim (§2.2), the service cards (§2.3) and the active tab pill (§2.5). No emoji icons, and no Inter/Roboto/Arial.
- Don't copy Blinkit branding or assets — layout pattern only.
- Don't hard-code prices, balances, or addresses.