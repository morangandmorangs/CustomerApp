# MIGRATION.md — porting the customer side of localMart-FE into CustomerApp

Read this before porting anything from the web client. It is the hand-off from the
web app (`localMart-FE`, Vite + React 19 + Redux) to this app (Expo SDK 57,
React Native 0.86, expo-router). `CLAUDE.md`, `AGENTS.md` and `design.md` still win on
conflicts: tokens, `AppText`, `Icon`, no `fontWeight`, no hard-coded hex, `npx expo install`.

## 0. Getting the web code in front of Claude

Claude Code only sees the directory it was started in. Start it with the web repo attached:

```bash
cd ~/Developer/CustomerApp
claude --add-dir ~/Developer/local-mart/localMart-FE --add-dir ~/Developer/local-mart/localMart-BE
# or, inside a running session:  /add-dir ~/Developer/local-mart/localMart-FE
```

Treat both extra directories as **read-only references**. All edits go in `CustomerApp`.
Never read or echo `localMart-FE/.env`, `credFE.txt` or `notes.txt` (live credentials).
Config values go into `app.json`/`EXPO_PUBLIC_*` env vars the user sets themselves.

## 1. What the web app is (source of truth: `localMart-FE/src`)

| Area | Web location | Notes |
|---|---|---|
| Catalog types | `lib/catalog/types.ts` | `Category`, `SubCategory`, `Product`, `ProductVariant`, `Restaurant`. Pure TS, portable as is. |
| Catalog mock data | `lib/catalog/{categories,products,festiveKits}.ts` | Images are web paths (`/public/mock`) or Pexels URLs; must become `expo-image` sources. |
| Cart | `redux-store/Slices/cartSlice.ts`, `lib/cart.ts`, `lib/useCartDraft.ts` | Line key is `productId` or `productId::variantId`; `increment` is capped by stock `max`; Rx items never go straight to the cart. |
| Schedule | `redux-store/Slices/scheduleSlice.ts` | Scheduled delivery. |
| Auth slice | `redux-store/Slices/authSlice.ts` | Customer token. `staffAuthSlice` is merchant/admin/driver: **do not port**. |
| API | `redux-store/apiSlice.ts`, `Services/{CustomerApi,OrderApi,ProductApi,NotificationApi}.ts`, `lib/api/{wallet,ration,dietPlan,support}.ts` | RTK Query. Responses are wrapped in `{ success, message, data }` and unwrapped with `transformResponse`. |
| Auth guard | `lib/baseQueryWithAuthGuard.ts` | On error `code` in `UNAUTHENTICATED`, `TOKEN_EXPIRED`, `TOKEN_INVALID` it dispatches logout. Matches the BE error contract in `localMart-BE/src/types/error.types.ts`. |
| Customer auth | `lib/firebasePhoneAuth.ts`, `lib/firebaseGoogleAuth.ts`, `pages/Customer/Auth/SignInPage.tsx` | Firebase ID token is POSTed to `/customers/auth/firebase`, BE returns `{ token, isNew, ... }`. |
| Screens | `Home/`, `Category/`, `Common/Cart/`, `Checkout/`, `Plan-features/`, `pages/Account/` | Web layout, see §3. |
| Out of scope | `pages/{Admin,Merchant,Driver}`, `Shared/Role*`, `config/MainConfigRoutes/{admin,merchant,driver}.routes.ts`, `hooks/useStaffSession.ts`, `hooks/useOrderAlerts.ts` | Customer app only. |

Backend: `localMart-BE` (Express 5 + Mongoose). Base URL for the web is `VITE_API_URL`,
default `http://localhost:8080/api`.

## 2. Translation table: web → React Native

| Web | CustomerApp |
|---|---|
| `react-router-dom` (`Link`, `useNavigate`, `useParams`) | `expo-router` (`Link`, `router`, `useLocalSearchParams`). Routes are files in `src/app/`. `/category/:slug/:sub` becomes `src/app/category/[slug]/[sub].tsx`. Typed routes are on, so route strings are type-checked. |
| `div`, `span`, `p`, `button`, `img`, `input` | `View`, `AppText`, `Pressable`, `expo-image` `Image`, `TextInput` |
| `*.css`, Tailwind, `styles/tokens.css` | `StyleSheet.create` plus `src/constants/tokens.ts`. Map each CSS variable to an existing token or add one there. Never inline hex. |
| `import.meta.env.VITE_*` | `process.env.EXPO_PUBLIC_*` (read via `src/config/app-config.ts`). |
| `redux-persist` + IndexedDB (`idbStorage.ts`, `localforage`) | Persist cart/schedule with `@react-native-async-storage/async-storage`. Persist the **auth token** with `expo-secure-store`, not AsyncStorage. |
| Redux Toolkit store | Keep RTK **only if** the user confirms (§6). Otherwise the existing `src/state/app-state.tsx` context holds placeholders and must be reconciled with the cart slice, not duplicated. |
| `fetchBaseQuery` + `API_URL` on `localhost:8080` | `fetchBaseQuery` works on RN, but `localhost` does not reach the dev machine from a device. Use `EXPO_PUBLIC_API_URL` set to the LAN IP (physical device), `10.0.2.2` (Android emulator) or `localhost` (iOS simulator). |
| CORS | Not applicable to native requests. Only Expo **web** (`npm run web`, different origin) would need an entry in `localMart-BE/src/config/allowOrigins.ts`. |
| Firebase **web** SDK phone auth with reCAPTCHA | Not usable in RN. Use `@react-native-firebase/auth` (needs a dev build, not Expo Go) or another native phone-OTP flow. The BE contract (`ID token -> /customers/auth/firebase`) stays the same. Check the Expo docs for the SDK 57 recommendation first. |
| Google sign-in (`firebaseGoogleAuth.ts`) | Native Google sign-in via a config plugin. Needs a dev build. |
| `firebaseMessaging.ts` (web push) | `expo-notifications` plus a device push token. BE needs a token-registration endpoint (flag, don't invent). |
| `react-hot-toast` | A small `Toast` component or `ToastAndroid`/an Expo-compatible lib. Ask before adding a dependency. |
| `ogl` `GradientWaves.tsx`, `Logo.css` animation | Drop, or `react-native-reanimated` / `expo-glass-effect` if the design needs it. |
| `Header`, `Footer`, `Hero`, `MobileSearch`, `SupportBot` | The mobile Home is already designed in `design.md` (header, search, category chips, banner, service cards). Port **behaviour and data**, not the layout. `Footer` has no mobile equivalent; `Info` pages go in Profile. |
| `window`, `localStorage`, `matchMedia` (`useMediaQuery`) | Delete. Use `useWindowDimensions` only if truly needed. |
| `<a target="_blank">` | `expo-web-browser` or `Linking`. |
| Emoji / inline SVG icons (`Home/components/Icons.tsx`) | Lucide through `Icon`; add new names to the registry in `icon.tsx`. |

## 3. Mapping screens

| Web screen | Target route in `src/app/` | Status in CustomerApp |
|---|---|---|
| `Home/Home.tsx` | `(tabs)/index.tsx` | Built per `design.md`, mock data via `fetchHomeFeed()` |
| `Category/CategoryPage.tsx` (+ `sections/{Fresh,Grocery,Food,Medicine}Section`) | `category/[slug].tsx` | Placeholder |
| `Category/RestaurantPage.tsx` | `restaurant/[id].tsx` | Not started |
| `Common/Cart/CartPage.tsx` | `(tabs)/cart.tsx` | Placeholder |
| `Checkout/CheckoutPage.tsx` | `checkout.tsx` (stack) | Not started |
| `Plan-features/AiDietPlannerPage.tsx`, `MonthlyPlanCart.tsx` | `plan/...` | Not started, low priority |
| `pages/Account/*` | `(tabs)/profile.tsx` plus `wallet`, `address` | Placeholder |
| `pages/Customer/Auth/SignInPage.tsx` | `sign-in.tsx` (modal/stack) | Not started |
| `Home/components/{LocationPicker,WalletTile,ScheduleDelivery,SearchBar}` | Address sheet, wallet, schedule, search screens | Placeholder |

## 4. Business rules that must survive the port

1. Cart quantity can never exceed `stockCount` (`increment` receives `max`).
2. Products with `requiresPrescription` never go directly to the cart; they use the upload-prescription flow (`lib/cart.ts`).
3. A product has **either** `variants` **or** a fixed `price`/`stockCount`, never both.
4. Cart removes a line at quantity 0 instead of storing 0.
5. API responses use the `{ success, message, data }` envelope; errors use `{ success:false, message, code? }`. Key off `code`, never message text.
6. Auth-expiry codes (`UNAUTHENTICATED`, `TOKEN_EXPIRED`, `TOKEN_INVALID`) log the user out everywhere.
7. Free-delivery threshold and money formatting come from `app-config.ts` and `formatCurrency`.
8. Data stays in the same shape as `fetchHomeFeed()`: tint and icon fields are token or registry **keys**, not colours.

## 5. Working rules for the port

- Docs first: this is Expo SDK 57. Fetch `https://docs.expo.dev/versions/v57.0.0/` or `https://docs.expo.dev/llms.txt` before touching any Expo/RN API. Don't rely on memory.
- Install with `npx expo install <pkg>`, never `npm install <pkg>`. Flag anything that needs a **development build** instead of Expo Go.
- Don't create or edit `ios/` or `android/`. Native config belongs in `app.json` and config plugins.
- Don't run `npm run reset-project`. Don't touch the unused template leftovers listed in `CLAUDE.md`.
- Scroll screens inside tabs must pad with `useFloatingBottomInset()`.
- Web is statically rendered, so don't read client-only state on first render.
- React Compiler is on: no manual `useMemo`/`useCallback` without profiling.
- Port one slice at a time: types, then data/API, then state, then screen. After each: `npx expo lint` and `npx tsc --noEmit`.
- Never copy secrets. Don't print `.env` contents.
- Commit inside `CustomerApp` only (its own git repo). Don't modify `localMart-FE` or `localMart-BE`; if the BE needs a change (push-token endpoint, new field), write it up as a note for the user.

## 6. Decisions to confirm with the user (don't assume)

1. **State**: reuse Redux Toolkit + RTK Query from the web (fastest, same API layer), or keep the Context approach in `app-state.tsx`?
2. **Auth**: native Firebase (`@react-native-firebase`, needs dev build) or an OTP flow through the BE?
3. **Mock vs real API**: switch `fetchHomeFeed()` to the real BE now, or port the screens on mock data first?
4. **Scope**: is the AI diet planner / monthly plan in the first release?
5. **Images**: bundle the web `/public/mock` images into `assets/`, or keep remote URLs?

## 7. Suggested order

1. Config + API client (`EXPO_PUBLIC_API_URL`, base query, error/`code` handling)
2. Catalog types + mock data, category screens
3. Cart state + cart screen
4. Auth + token storage
5. Profile, addresses, wallet
6. Checkout + orders
7. Notifications, plans, polish, EAS build (see `ZComplete.txt`)

Use `MIGRATION_PROMPTS.md` for ready-made prompts for each step.
