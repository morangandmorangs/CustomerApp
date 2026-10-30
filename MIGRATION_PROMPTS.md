# MIGRATION_PROMPTS.md

Paste these into Claude Code, in order. Start the session like this so it can read the web code:

```bash
cd ~/Developer/CustomerApp
claude --add-dir ~/Developer/local-mart/localMart-FE --add-dir ~/Developer/local-mart/localMart-BE
```

Run `/clear` between steps so context stays small. Every prompt assumes `MIGRATION.md` is read first.

---

## 0. Orientation (read-only, no edits)

```
Read MIGRATION.md, CLAUDE.md, AGENTS.md and design.md in CustomerApp. Then explore
localMart-FE/src (customer side only: Home, Category, Common/Cart, Checkout, pages/Account,
pages/Customer/Auth, redux-store, lib). Don't edit anything.

Report: (1) what is already built in CustomerApp vs. still a PlaceholderScreen,
(2) anything in MIGRATION.md that is out of date versus the real code, (3) your answer
to each open decision in section 6 with a recommendation. Keep it under 40 lines.
```

## 1. Config and API client

```
Following MIGRATION.md sections 2, 4 and 5: set up the API layer in CustomerApp.
- Add EXPO_PUBLIC_API_URL to src/config/app-config.ts with a sensible dev default and a
  comment about LAN IP / 10.0.2.2 / localhost. Don't read or print any .env file.
- Port localMart-FE/src/lib/baseQueryWithAuthGuard.ts and redux-store/apiSlice.ts using the
  state approach we agreed in step 0. Keep the {success,message,data} envelope handling and
  the UNAUTHENTICATED / TOKEN_EXPIRED / TOKEN_INVALID logout behaviour.
- Check the SDK 57 docs before using any Expo API. Use `npx expo install` for packages.
Finish with `npx expo lint` and `npx tsc --noEmit` and show me the results.
```

## 2. Catalog types, data and category screens

```
Port the catalog to CustomerApp.
1. Copy localMart-FE/src/lib/catalog/types.ts into src/data/ (or merge with src/data/types.ts).
   Drop web-only fields like /public image paths; images become expo-image sources.
   Keep the rule that a Product has EITHER variants OR price/stockCount.
2. Port categories, products and festiveKits as mock data in src/data/, plus an async
   fetch function in the style of fetchHomeFeed() so we can swap in the real API later.
3. Build src/app/category/[slug].tsx and the four sections (Fresh, Grocery, Food, Medicine)
   from localMart-FE/src/Category/, as mobile components styled with tokens.ts, AppText and Icon.
   Reuse ProductMedia, QuantityControl and StockLine logic, not their CSS.
   Rx items must show "Upload prescription", never "Add".
4. Wire the Home category chips and service cards to navigate to these routes.
Run lint and tsc. Then run the app (`npx expo start`) and tell me what to check on a device.
```

## 3. Cart

```
Port the cart from localMart-FE (cartSlice.ts, lib/cart.ts, lib/useCartDraft.ts,
Common/Cart/CartPage.tsx).
- Keep every rule in MIGRATION.md section 4 (stock cap, variant line keys, no zero lines, Rx).
- Replace the placeholder cart count in src/state/app-state.tsx with the real cart so there is
  a single source of truth. Don't duplicate state.
- Persist the cart with AsyncStorage (install via `npx expo install`).
- Build src/app/(tabs)/cart.tsx, padded with useFloatingBottomInset(), and make the
  FreeDeliveryBar use the real cart total against freeDeliveryThreshold.
Lint and typecheck when done.
```

## 4. Auth

```
Port customer sign-in. Read localMart-FE/src/lib/firebasePhoneAuth.ts,
firebaseGoogleAuth.ts, pages/Customer/Auth/SignInPage.tsx, redux-store/Services/CustomerApi.ts
and the BE route behind POST /customers/auth/firebase if it exists in localMart-BE.

The Firebase WEB SDK doesn't work in React Native. First fetch the SDK 57 docs and tell me
the recommended native approach and whether it needs a development build. Wait for my OK
before installing anything. Then implement: sign-in screen, token stored in expo-secure-store,
token attached by the base query, logout on the auth-guard codes, and a guard so signed-out users
who tap checkout or profile are sent to sign-in.
Don't print any Firebase config values.
```

## 5. Profile, addresses and wallet

```
Port localMart-FE/src/pages/Account/* (ProfileCard, DetailsCard, DeliveryAreaCard,
WalletCard, QuickLinksCard, SignOutCard) plus the CustomerApi address endpoints and
lib/api/wallet.ts into CustomerApp as mobile screens: (tabs)/profile, wallet, and an
address picker opened from the Home location button.
Replace the placeholderSession address and wallet balance in app-config.ts / app-state.tsx
with real data from the API. Use design.md for visual language. Skip PartnerStatusCard
(merchant/driver). Lint and typecheck.
```

## 6. Checkout and orders

```
Port localMart-FE/src/Checkout/CheckoutPage.tsx, scheduleSlice.ts, Home/components/ScheduleDelivery.tsx
and redux-store/Services/OrderApi.ts. Build checkout.tsx as a stack screen outside the tabs
(no floating bottom nav) and an orders list for the "Order again" tab.
Check the BE order routes before assuming payloads. If the BE is missing something the app
needs, don't change localMart-BE: list the gaps for me instead.
```

## 7. Search, notifications, plans (optional)

```
Port, in separate commits: (a) search from Home/components/SearchBar + MobileSearch,
(b) push notifications from lib/firebaseMessaging.ts using expo-notifications (check SDK 57
docs, flag dev-build needs, list the BE endpoint we'd need), (c) Plan-features/AiDietPlannerPage
and MonthlyPlanCart. Do (a) first and stop for review.
```

## 8. Release prep

```
Read ZComplete.txt. Prepare CustomerApp for EAS builds: ask me for the bundle identifier and
Android package name, set ios.bundleIdentifier and android.package in app.json, create eas.json
with development/preview/production profiles, and run `npx expo-doctor`. Don't run any
`eas build` or `eas submit` command, just give me the exact commands.
```

---

## Handy one-liners

**Port a single component**
```
Port localMart-FE/src/<path> to CustomerApp as a React Native component in src/components/.
Use AppText, Icon and tokens.ts only. No CSS, no hex, no fontWeight. Mention anything you
dropped because it was web-only.
```

**Check parity with the web**
```
Compare <feature> in localMart-FE with CustomerApp. List business rules or edge cases from
the web that the mobile version is missing. Don't fix anything yet.
```

**Review before commit**
```
Run `npx expo lint` and `npx tsc --noEmit`. Then review `git diff` for hard-coded colours,
fontWeight, unused imports, missing useFloatingBottomInset(), and secrets. Fix what you find
and propose a commit message.
```

**When Claude drifts to web habits**
```
Re-read MIGRATION.md section 2 and 5. Redo this using React Native primitives, expo-router,
tokens and `npx expo install`. Fetch the SDK 57 docs rather than relying on memory.
```

---

## 2b. Hero (animated waves + stamp + quick-category card) and support bot

```
Port the web Home hero to CustomerApp as a mobile component. Read-only references in
localMart-FE/src: Home/components/Hero.tsx, Common/GradientWaves.tsx, Home/components/Stamp.tsx,
Home/components/CategoryQuickCard.tsx, Home/components/SupportBot.tsx, lib/api/support.ts,
and the .lm-hero / .lm-quick rules in Home/Home.css. Read MIGRATION.md, design.md and AGENTS.md
first, and fetch the SDK 57 docs before using any Expo/RN API.

1. Hero container (src/components/home/hero.tsx)
   - Rounded panel with the brand gradient as the fallback background, the animated waves behind
     the content (absolute fill, pointerEvents none, clipped by the panel's own overflow hidden
     and borderRadius), and the quick-category card on top.
   - Waves palette: horizon #0f3b2c, wave #15573f, crest #bfe8cf. Add these as tokens in
     src/constants/tokens.ts (hero.horizon / wave / crest), never hard-coded in the component.
   - Waves must respect reduced motion: use AccessibilityInfo.isReduceMotionEnabled() and
     render a static frame (speed 0) when it is on.

2. GradientWaves: the web version is an `ogl` WebGL shader and it will not run in React Native.
   Do NOT add ogl. Pick the lightest option that works on Android + iOS in a dev build and tell me
   the choice before building it. Candidates in order of preference:
   (a) react-native-svg paths animated with react-native-reanimated (already installed),
   (b) @shopify/react-native-skia with a shader (needs `npx expo install`, check SDK 57 support),
   (c) a static gradient (expo-linear-gradient or SVG) if animation hurts performance.
   Keep the shader's visual idea: layered sine waves, brand-green with mint crests, subtle grain
   optional. Target 60fps on a mid-range Android; if not, fall back to (c).

3. Stamp (src/components/home/stamp.tsx)
   - Round badge with text running around the rim, an icon in the centre, a hand-pressed tilt
     (-6deg) and a "press" entrance animation (scale-in with overshoot, delay 0.7s) plus a slow
     40s rotation of the ring text. Rebuild with react-native-svg (Circle, Defs, Path, Text,
     TextPath) and reanimated. Ring text: "VERIFIED SELLERS • EVERY LISTING REVIEWED • ".
   - Centre icon: shield, via the Icon registry (add "shield" to icon.tsx if missing).
   - Accessibility: the ring text is decorative; give the stamp an accessibilityLabel of
     "Verified sellers, every listing reviewed". The web version hides it below 1100px wide,
     so on mobile place it overlapping the hero's bottom-right corner only if it does not cover
     the category tiles; otherwise skip it on screens narrower than 360 dp.

4. Quick-category card (src/components/home/category-quick-card.tsx)
   - White card, "Shop by category" heading with a SHOP tag, a 2x2 grid of category tiles
     (image thumbnail, badge with tileLabel, title), a divider, then "Plan smarter" with the
     AI Diet Planner row (sparkle icon, AI tag, arrow) and the plan shortcuts.
   - Data from the catalog config ported in prompt 2 (CATEGORIES, categoryPath). Rx categories
     get the distinct rx tile style plus a text tag, never colour alone.
   - Tiles navigate with expo-router <Link>/router.push to /category/[slug] (typed routes).
     The AI planner links to /plan/ai-diet-planner; if that route does not exist yet, create a
     PlaceholderScreen for it rather than a dead link.
   - Images through expo-image with a placeholder; touch targets >= 44 dp; accessibilityRole
     "link" and a label per tile.

5. Where it goes: top of the Home scroll in src/app/(tabs)/index.tsx, below the search/category
   header from design.md. It must not break the existing floating bottom area: keep
   useFloatingBottomInset() padding.

6. Support bot behaviour (from the web note in Hero.tsx)
   The web rule: hide the support bot over the hero / Home, and show it on the sign-in screen when
   it is reached from checkout (/signin?redirect=/checkout) and on /checkout. The note in the web
   source stops mid-sentence ("Instead show ..."), so DO NOT guess the end of it: ask me what
   should appear on Home instead of the bot (nothing, a help icon in the header, or a
   "Need help?" row) before implementing that part.
   Implementation once confirmed:
   - A single <SupportBot/> mounted once in src/app/_layout.tsx, shown as a floating button that
     opens a bottom sheet chat (react-native Modal or the existing sheet pattern if there is one).
   - Visibility is a pure function of the current route: use usePathname() and
     useLocalSearchParams() from expo-router. Visible only on /checkout and on /sign-in when
     redirect=/checkout. Hidden everywhere else including Home.
   - Position it above the floating bottom area / keyboard, never over the checkout CTA.
   - Port the chat logic from lib/api/support.ts (SUPPORT_OPENING_TOPICS, askSupportBot,
     SupportMessage, follow-up chips, human-handoff). Greeting text:
     "Hi — support bot here. Ask about delivery, an order, your ration plan or the wallet, or
     pick a topic below." Keep Escape-key logic out (no keyboard on mobile); the Android
     hardware back button and swipe-down must close the sheet and return focus.

Constraints: tokens.ts + AppText + Icon only, no hex, no fontWeight, no emoji, no manual
useMemo/useCallback (React Compiler is on). Web export is statically rendered, so any animation or
AccessibilityInfo read must happen in an effect, not during first render.

Done = `npx expo lint` and `npx tsc --noEmit` clean, then tell me exactly what to look at on
device: waves animate and stop with Reduce Motion, stamp animates once, tiles route correctly,
bot is absent on Home and present on /checkout and /sign-in?redirect=/checkout.
```

---

## 2c. "AI + Planning" cards and the plan features behind them

What the web has (read-only, in localMart-FE/src):
- Hero card "Plan smarter": AI Diet Planner row -> `/ai-diet-planner`; two plan tiles
  (Daily Ration + Wallet, Occasional Order) -> `#plan` anchor.
- `Home/components/PlanSection.tsx` = `DailyRationCard` + `FestiveRationCard` (the `#plan` target).
- `Plan-features/AiDietPlannerPage.tsx`, `Home/components/{DietPlanUpload,DietPlanResults}.tsx`,
  `Plan-features/{MonthlyPlanCart.tsx,leanBulkPlan.ts}`, `lib/api/{dietPlan,ration,wallet}.ts`,
  `Home/components/{WalletTile,ScheduleDelivery}.tsx`, `lib/catalog/festiveKits.ts`.

```
Port the "AI + Planning" feature set to CustomerApp. Read MIGRATION.md, design.md and AGENTS.md
first, fetch the SDK 57 docs before any Expo/RN API, and read every web file listed above before
writing code. Do prompts 2, 2b and 3 (catalog, hero, cart) first; this depends on them.
Work in four reviewable steps and stop after each for my OK.

STEP 1 - Hero "Plan smarter" section (inside category-quick-card from 2b)
- AI Diet Planner row: sparkle mark, title + "AI" tag, subtitle "Upload a diet plan, get a
  ready-to-order list", arrow. Routes to /plan/ai-diet-planner.
- Two plan tiles: "Daily Ration + Wallet" (calendar icon) and "Occasional Order" (gift icon), each
  with a "PLAN" tag. On web both link to the #plan anchor, which does not exist on mobile.
  Route them to /plan (screen in step 2), with Daily Ration opening the first section and
  Occasional Order the second (use a route param, e.g. /plan?focus=festive).
- Every card carries a text tag, never colour alone (Family type: product | ai | plan | rx).
  Add any new tint to tokens.ts, not hex in components.

STEP 2 - Plan screen (src/app/plan/index.tsx): ration + festive kits
- Daily Ration card: weekday toggle row (M T W T F S S, default Mon-Fri, accessibility label =
  full day name, aria-pressed -> accessibilityState.selected), "Morning slot - pause anytime",
  the wallet tile, and buttons "Start Daily Ration" and "Add wallet".
  Rule: food delivery runs on working days only (WORKDAYS in lib/api/ration.ts) - keep the
  constant and decide with me how Sat/Sun are shown (disabled vs hidden) before building.
- Occasion Ration Kits card: list FESTIVE_KITS (period eyebrow, name, contents). The Durga Puja
  kit is the current season, so surface it first and tie it to the festive banner on Home.
  Buttons "Plan a festival" and "Pay in parts from wallet".
- saveRationSchedule() is a TODO mock on web that returns signedIn:false. Port it as the same
  stub in src/data/ with the same TODO(api), do not invent a backend endpoint. If a call needs
  signing in, route to /sign-in?redirect=/plan.
- Wallet tile: loading / signedOut / ready / error states exactly as hooks/useWallet.ts. Money
  is integer paise, never floats. Reuse the existing formatCurrency in the app, do not copy the
  web Intl.NumberFormat helper without checking it on Hermes (en-IN) first.
- Replace web-only bits: window.setTimeout, useEffect cancel flags are fine but no `window`.

STEP 3 - AI Diet Planner flow (src/app/plan/ai-diet-planner.tsx)
- Phases from the web page: idle -> uploading/analysing (staged progress text) -> results.
- Upload: web uses a <input type=file>/dropzone. On mobile use expo-document-picker for PDF and
  expo-image-picker for camera/photos (install with `npx expo install`, check SDK 57 docs and
  whether either needs a dev build or permission strings in app.json). Show a bottom sheet with
  "Choose PDF", "Photo library", "Take photo".
- Validation, ported from validateDietPlanFile but for {uri, mimeType, size}, not File:
  allowed pdf/jpg/png; max 10 MB (DIET_PLAN_MAX_BYTES); reject empty files. Keep the exact error
  strings. State clearly in code that this is a convenience check, the server must re-validate.
- Analysis: keep the mock matcher (MOCK_ITEMS) behind an async function in src/data/ so the flow
  runs with no server; same DietPlanItem shape (productId, name, sourceText, quantity, unit,
  confidence 0-1). Low-confidence items must be visibly flagged for review.
- HARD INVARIANT (copy it as a comment): the diet planner is food-only. No medicine / Rx product
  may ever appear in results. Anything Rx goes through the pharmacist-verified prescription flow.
  Add a runtime guard that drops/refuses any item whose product requiresPrescription.
- Results screen = DietPlanResults: editable quantities, add all to cart via the real cart
  (respect the stock cap and variant line keys from prompt 3), then Checkout.
- Signed-out user tapping analyse: send to /sign-in?redirect=/plan/ai-diet-planner, and after
  sign-in return and keep the chosen file.

STEP 4 - Suggested monthly plan cart (Lean Bulk)
- Port leanBulkPlan.ts as pure TS (PLAN_DAYS 30, DAILY_KCAL, DAILY_MEALS, generateMonthlyPlan,
  rounding up to whole shop packs). It has an `emoji` field per ingredient: the design forbids
  emoji, so replace with Icon registry names or a category thumbnail.
- MonthlyPlanCart: shopper can only reduce (or re-add up to) the suggested quantity, per-line
  QuantityControl (reuse the mobile one from prompt 2), running total and count, sticky checkout
  bar padded with useFloatingBottomInset().
- The web passes the plan through react-router `navigate(..., { state: { plan } })`. expo-router
  routes cannot carry objects, so write the chosen lines into the cart state (single source of
  truth) and navigate to /checkout with no payload. Signed out -> /sign-in?redirect=/checkout.
- generateMonthlyPlan was wrapped in useMemo on web. React Compiler is on here: no manual memo.

Cross-cutting
- Support bot visibility rule from 2b applies: shown on /checkout and /sign-in?redirect=/checkout
  only, so it is hidden on all plan screens.
- Never expose the Firebase config, tokens or .env contents.
- Keep each step to its own commit inside CustomerApp. `npx expo lint` and `npx tsc --noEmit`
  clean before you ask me to review, and tell me what to try on a device for that step.
```
