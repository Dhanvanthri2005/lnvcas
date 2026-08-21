## Reality check first

Your uploaded project is **LNV CAS ERP** (College Administration System — students, fees, reports, activity logs) built on **Vite + react-router-dom v7 + Tailwind v3 + Supabase**. This Lovable workspace is a **TanStack Start v1 + Tailwind v4** template. That mismatch matters because:

- **Routing layer must change.** react-router-dom's `<BrowserRouter>/<Routes>` can't live here — the sandbox and preview are wired for TanStack Router's file-based routes. I'll re-express your routes as `src/routes/*.tsx` files. Every page component body, context, service, hook, and Supabase call stays byte-identical — only the router shell changes.
- **Tailwind config moves from JS to CSS.** Your `tailwind.config.js` becomes `@theme` tokens in `src/styles.css`. Same class names still work in your JSX.
- **Everything else is untouched.** `src/contexts/*`, `src/services/*`, `src/utils/*`, `src/charts/*`, form logic, validation, Supabase queries, PDF/Excel generation, auth flow — all copied verbatim as `.jsx`.

If the router/Tailwind adaptation counts as "changing logic" in your book, stop me now. Otherwise this is the only viable path.

## New design signature

One instantly-recognizable move applied everywhere:

- **The rail.** Sidebar active item = 3px solid `#4274D9` left accent bar + tinted `#4274D9/8%` background + blue icon. Every list row, tab, and stepper reuses that same left-accent pattern. This is the "signature."
- **Palette (locked, applied with restraint).** Bg `#FCFFE7` (page canvas only), surfaces `#FFFFFF`, primary/nav `#4274D9`, CTA `#D90000` (submit/save/pay only), text `#1F2937`, meta `#6B7280`, borders `#E5E7EB`. Semantic status: green submitted, amber pending, red overdue.
- **Typography.** Display: **Fraunces** (distinctive serif, tight tracking) for H1/H2 and empty-state hero text — carries identity. Body/UI: **Inter Tight**. Data/tabular: **JetBrains Mono** for fee amounts, receipt numbers, IDs. Scale: 12/13/14/16/20/28/36. Weights: 400 body, 500 UI, 600 headings.
- **Radii.** `sm 6 / md 10 / lg 14 / pill 999`. No blanket rounded-2xl.
- **Shadows.** Two levels only — `resting` (1px hairline + 1px soft) and `raised` (used on modals, dropdowns, hover cards). No default drop shadows on cards; cards get a 1px `#E5E7EB` border instead.
- **Motion.** 180ms cubic-bezier(0.2, 0, 0, 1). Buttons: 1px lift + 4% darken on hover, 98% scale on active. No bouncing.
- **Empty states.** Hand-drawn minimal line illustration + Fraunces headline + one action. Same illustration family used across empty tables, empty search, empty grades — that repetition is part of the identity.

## Scope, in order

**Turn 1 (this one — foundation):**
1. Strip TanStack template placeholder from `src/routes/index.tsx`, `src/router.tsx` stays.
2. Copy your entire codebase in: `src/contexts/`, `src/services/`, `src/utils/`, `src/charts/`, `src/config/`, `src/pages/`, `src/components/`, `src/layouts/`, `src/assets/`, `public/`, `supabase-schema.sql`.
3. Install missing runtime deps: `react-router-dom` is dropped; add `@supabase/supabase-js`, `react-hook-form`, `@hookform/resolvers`, `zod`, `react-hot-toast`, `framer-motion`, `recharts`, `jspdf`, `jspdf-autotable`, `xlsx`, `lucide-react`.
4. Build the design system in `src/styles.css`: tokens (colors/radii/shadows/type), Fraunces + Inter Tight + JetBrains Mono via root-route `<link>`, base resets.
5. Rebuild shared primitives with the new system, same APIs as your originals so page code doesn't change: `Button`, `Card`, `Badge`, `Input`, `Modal`, `SearchBar`, `Pagination`, `Skeleton`, `StatCard`, `EmptyState`, `Avatar`.
6. Rebuild `Sidebar`, `Navbar`, `DashboardLayout` with the signature rail treatment.
7. Wire TanStack routes: `/login`, `/dashboard`, `/students`, `/students/$id`, `/fees`, `/search`, `/reports`, `/activity`, with `_authenticated` layout gate replacing `ProtectedRoute`.
8. Root providers (`ThemeProvider`, `AuthProvider`, `AppProvider`, `Toaster`) mounted in `__root.tsx`.
9. Wire your Supabase env: I'll surface `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` as secrets you paste in.

**Turn 2:** Screen-by-screen visual pass — Dashboard KPIs + charts, Students table (sticky header, refined row states, mobile card fallback), Student Detail, Fees + receipt modal + PDF, Reports, Activity Logs, Search, Login.

**Turn 3:** Polish — every button/hover/focus/loading/disabled state, empty-state illustrations, toast styling, form validation styling, responsive tablet/mobile passes, accessibility (focus rings, contrast on `#D90000`, semantic headings).

## Technical section

- **Router mapping:** `src/routes/__root.tsx` mounts all providers + `<Toaster />`. `src/routes/_authenticated.tsx` = layout gate (reads AuthContext, redirects to `/login` if not authed) rendering `<DashboardLayout />` around `<Outlet />`. Children: `_authenticated.dashboard.tsx`, `_authenticated.students.index.tsx`, `_authenticated.students.$id.tsx`, `_authenticated.fees.tsx`, `_authenticated.search.tsx`, `_authenticated.reports.tsx`, `_authenticated.activity.tsx`. Public: `login.tsx`, catch-all redirects to `/dashboard`.
- **Navigation shim:** Your pages use `useNavigate` and `<Link>` from react-router-dom. I'll add a tiny compat shim `src/lib/router-compat.ts` re-exporting TanStack equivalents so page bodies stay unchanged.
- **Tailwind v4 tokens:** Your custom `primary/secondary/accent` scales become CSS variables under `@theme` — same utility class names still resolve.
- **Backend:** Your Express dev server (`backend/`) isn't in the upload. Everything is Supabase-direct from the client, so no server functions needed. `services/supabase.js` reads `import.meta.env.VITE_SUPABASE_URL/ANON_KEY`.
- **Assets:** Your favicon `.jfif` and `hero.png` copy into `public/` and `src/assets/`.
- **Removed:** react-router-dom, the Vite v8 lock, `tailwind.config.js`, `postcss.config.js`, `backend/` (not uploaded), `nodemon`, `concurrently`, `express`, `cors`, `chokidar`.

## What will look different immediately

The Firebase-style flat template feel is gone. You'll see: cream page canvas with white cards on hairline borders, a signature blue left-accent rail on the sidebar and every active list row, one deliberate red CTA per screen, Fraunces on page titles paired with Inter Tight body, monospaced fee amounts in the tables, and 180ms hover lifts everywhere buttons live.

Reply "go" and I start Turn 1. If you want to change the type pairing, the signature move, or the scope order — say so first.