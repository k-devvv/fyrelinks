# Implementation Plan: FyreLinkz India Multi-Category Buying Hub

**Branch**: `india-buying-hub` (from `main`)  
**Marketplace**: Amazon India (`amazon.in` via `/go/amazon-in-*` + `FYRE_AFF_AMAZON_IN`)  
**Architecture**: 100% static Next.js 15 export (`output: "export"`) on Cloudflare Pages — zero backend, zero fake/scraped prices.

## Baseline & Guardrails (Verified Intact)
- All **149 articles** in `lib/content/` (`3` content files) pass `node scripts/verify-content.cjs` and MUST remain untouched.
- `app/layout.tsx`, `components/AdSlot.tsx`, `components/Analytics.tsx`, `app/[category]/[slug]/page.tsx`, and `app/finance/page.tsx` are restored/intact and MUST remain untouched.
- `Navbar.tsx` and `app/sitemap.ts` already include `/buy` and all 12 `/buy/[slug]` routes.

## Audit Findings (Concrete Gaps & Bugs to Fix)
1. **Verification not wired into `npm run check` (`package.json` & `scripts/verify-buy-guides.cjs`)**:
   - `package.json` `"check"` script does not run `node scripts/verify-buy-guides.cjs`.
   - `scripts/verify-buy-guides.cjs` only tests `defaults` in `recommendGuide()` — it does not exhaustively test all option combinations, `tier.goSlug` redirect resolution with `FYRE_AFF_AMAZON_IN`, `GUIDE_GROUPS` coverage, or invalid/`__proto__` slug handling in `getBuyGuide()`.
2. **Recommendation edge cases (`lib/buy-guides.ts` & `lib/redirects.ts`)**:
   - In `laptop-finder`, selecting `workload: "gpu"` with `budget: "entry"` (Under ₹45,000) returns the `₹85k+` RTX 4060 tier without clarifying the budget mismatch in `summary`.
   - In `chargers-power-banks`, selecting `devices: "laptop"` + `priority: "battery"` recommends `45W–65W PD` output in `specs`, yet routes to `amazon-in-powerbank-20k` (which searches `20000mah+22.5w+pd+power+bank`). Adding `amazon-in-powerbank-65w` for laptop-capable PD power banks aligns the Amazon.in query with the spec.
3. **`BuyMatcher` state sync & 2-tier layout (`components/BuyMatcher.tsx`)**:
   - `useState<Record<string, string>>(initialValues)` initializes only on mount; if `slug` prop changes without unmounting, `values` holds stale selections from the prior guide. Must sync via `useEffect` on `slug` / `initialValues`.
   - Tier grid hardcodes `md:grid-cols-3`, leaving an orphan column for the 8 guides that define 2 tiers.
   - Primary CTA `SmartLink` on 360px viewports needs `w-full text-center sm:w-auto`, and `<select>` needs `min-w-0 max-w-full`.
4. **360px mobile filter wrapping & search bar squishing (`components/BuyHubDirectory.tsx`)**:
   - `sm:flex-row` puts search input next to 4 group buttons at `640px`, squeezing the search input. Use `lg:flex-row lg:items-center lg:justify-between` with `min-w-0` on the search wrapper.
   - Group filter buttons lack `whitespace-nowrap`, `aria-pressed={active}`, and comfortable `360px` spacing/tap height (`py-2`).
5. **Orphaned `/live` route (`components/Footer.tsx`)**:
   - `Navbar.tsx` replaced `["Live feed", "/live"]` with `["Buying Hub", "/buy"]`, leaving `app/live/page.tsx` unlinked in both header and footer. Restore `<Link href="/live">Live AI feed</Link>` in `Footer.tsx`.
6. **Cross-links & dark-mode contrast (`app/buy/[slug]/page.tsx`, `app/buy/page.tsx`, `app/page.tsx`)**:
   - `/buy/laptop-finder` mentions the AI laptop guide in FAQ plain text only; `app/buy/[slug]/page.tsx` lacks a clickable cross-link to `/hardware/best-laptop-for-ai-india` (and `/hardware/vram-calculator`). *(Note: `app/hardware/best-laptop-for-ai-india/page.tsx` is outside current worker file ownership; cross-links from `/`, `/buy`, and `/buy/laptop-finder` point to it cleanly.)*
   - `.breadcrumbs` in `app/buy/page.tsx` and `app/buy/[slug]/page.tsx` lacks `flex-wrap`, risking tight horizontal layout on 360px.
   - `app/page.tsx` `.fx-panel.fx-research` uses `className="fx-more"` (`color: var(--accent)`) on `background: var(--ink)`, which has low contrast in `[data-theme="dark"]` (`#ff7a45` on `#f1f0f4`). Use `.fx-research-link` (`color: var(--paper)` with accent underline) defined in `app/theme.css`.

## Step Checklist

### Phase 1: Baseline & Audit (Done)
- [x] Branch `india-buying-hub` created from `main` (`27bb294`).
- [x] Site shell, `AdSlot`, `Analytics`, and 149 `lib/content/` articles restored and verified.
- [x] Plan & architecture audit completed and documented in `PLAN.md`.

### Phase 2: Catalog, Redirects & Check Wiring (`@catalog-engineer`)
Owned files ONLY: `package.json`, `scripts/verify-buy-guides.cjs`, `lib/buy-guides.ts`, `lib/redirects.ts`
- [ ] **`package.json`**: Add `&& node scripts/verify-buy-guides.cjs` to the `"check"` script.
- [ ] **`lib/redirects.ts`**: Add `"amazon-in-powerbank-65w"` (`https://www.amazon.in/s?k=20000mah+65w+pd+power+bank`, `env: "FYRE_AFF_AMAZON_IN"`, `mode: "param"`, `param: "tag"`).
- [ ] **`lib/buy-guides.ts`**:
  - Update `laptop-finder` `recommendGuide()` so `workload === "gpu" && budget !== "pro"` clarifies in `summary` that 8GB+ RTX laptops start around ₹75k–₹85k+.
  - Update `chargers-power-banks` `recommendGuide()` so `devices === "laptop" && priority === "battery"` uses `goSlug: "amazon-in-powerbank-65w"`.
- [ ] **`scripts/verify-buy-guides.cjs`**: Exhaustively test all `field.options` combinations per guide, verify all reachable `rec.goSlug` and `tier.goSlug` values exist in `REDIRECT_MAP` and resolve with `FYRE_AFF_AMAZON_IN`, verify `GUIDE_GROUPS` coverage, and verify `getBuyGuide` handles unknown/`__proto__` slugs safely.
- [ ] Run `node scripts/verify-buy-guides.cjs` and `node scripts/verify-link-policy.cjs`.

### Phase 3: UI, Routes & Accessibility (`@ui-engineer`)
Owned files ONLY: `components/BuyMatcher.tsx`, `components/BuyHubDirectory.tsx`, `components/Footer.tsx`, `app/page.tsx`, `app/buy/page.tsx`, `app/buy/[slug]/page.tsx`
- [ ] **`components/BuyMatcher.tsx`**:
  - Add `useEffect` to reset `values` to `initialValues` whenever `slug` / `initialValues` changes.
  - Add `min-w-0 max-w-full` on `<select>`, `w-full text-center sm:w-auto` on the recommendation CTA `SmartLink`, and `md:grid-cols-2` when `guide.tiers.length === 2` (else `md:grid-cols-3`).
- [ ] **`components/BuyHubDirectory.tsx`**:
  - Use `lg:flex-row lg:items-center lg:justify-between` on the search/filter container and `min-w-0` on the search wrapper.
  - Use `flex-wrap gap-2 w-full lg:w-auto` on the filter group and `whitespace-nowrap px-3 py-2 text-xs` + `aria-pressed={active}` on each filter button for clean 360px wrapping.
- [ ] **`components/Footer.tsx`**:
  - Preserve `/live` link (`<Link href="/live">Live AI feed</Link>`) under `Tech & AI Guides`.
- [ ] **`app/buy/[slug]/page.tsx`**:
  - Pass `key={guide.slug}` to `<BuyMatcher key={guide.slug} slug={guide.slug} />`.
  - Add `flex-wrap` to `.breadcrumbs`.
  - Render a contextual cross-link block when `guide.slug === "laptop-finder"` linking to `/hardware/best-laptop-for-ai-india` and `/hardware/vram-calculator`.
- [ ] **`app/buy/page.tsx`**:
  - Add `flex-wrap` to `.breadcrumbs` and keep `/buy/laptop-finder` + `/hardware/best-laptop-for-ai-india` cross-linked in `.planner-related`.
- [ ] **`app/page.tsx`**:
  - Add `shrink-0 whitespace-nowrap` to the hero `"All 12 matchers"` link.
  - Replace `className="fx-more"` inside `.fx-panel.fx-research` with `className="fx-research-link inline-flex items-center gap-1.5"` for dark-mode contrast.

### Phase 4: QA & Build Verification (`@verifier`)
- [ ] Run `npm run check` and `npm run build` in `d:\fyrelinks`.
- [ ] Test exported `out/` in headless Playwright across desktop (`1440px`, light + dark mode) and mobile (`360px`) on `/`, `/buy`, `/buy/ac-tonnage` (interactive select updates), `/buy/laptop-finder`, `/hardware/vram-calculator`, and a sample article route with zero console/HTTP/page errors and zero horizontal overflow.
- [ ] Capture full-window verification screenshots and report final `[done]` summary to `@coordinator`.
