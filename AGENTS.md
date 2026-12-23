# Client-Side Agent Instructions (Next.js marketing site)

> **Directives for the Anonymize marketing site.** This repo was split out of the engine repo's `marketing/` folder on 2026-11-20, with its history.
> Cross-repo rules (which repo owns what, what the site may claim, brand assets) live in [`anonymize-docs`](https://github.com/jamesconsultingllc/anonymize-docs):
> read [`repos.md`](https://github.com/jamesconsultingllc/anonymize-docs/blob/develop/repos.md) and [`writing/product-claims.md`](https://github.com/jamesconsultingllc/anonymize-docs/blob/develop/writing/product-claims.md) before changing copy.
> If you cloned the repos side by side, the same files are at `../anonymize-docs/`.
> General engineering rules (vertical slices, security, observability) follow the engine repo's [root `AGENTS.md`](https://github.com/jamesconsultingllc/anonymize/blob/develop/AGENTS.md).
> Before implementing a feature, identify which parts of Anonymize it affects and follow the [shared feature workflow](https://github.com/jamesconsultingllc/anonymize-docs/blob/develop/AGENTS.md#feature-workflow).

> **Scope note (pre-launch).** This site is a small static-export landing page. Its `package.json` is intentionally minimal: framework + brand assets only. The package lists below describe the **target stack for future client projects in this org** (and for when this site grows beyond the landing page). Treat them as guidance, not as a checklist of things that must already be installed — add them when the corresponding capability is needed (forms → `react-hook-form` + `zod`; tests → `vitest`; etc.).

---

## Defaults (apply to every change)

These five rules apply to every change, in this repo and every other Anonymize repo
([decision 0012](https://github.com/jamesconsultingllc/anonymize-docs/blob/develop/decisions/0012-engineering-defaults.md)).
They apply **now**, whatever the scope note above says about packages. A PR that can't
meet one says so in its description and why.

### 1. Secure by default (OWASP)

The site is a static export, so most server-side OWASP risks don't apply. These do:

- **No secrets in the bundle.** Nothing in `NEXT_PUBLIC_*`, source or `public/` that
  isn't safe to publish.
- **Security headers at the host.** `output: 'export'` can't set headers, so the hosting
  config sets them: a Content Security Policy with no `unsafe-eval` and no inline script
  unless hashed, `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`,
  `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` that turns off
  what the site doesn't use, and `frame-ancestors 'none'`. Record the config in this repo.
- **No third-party scripts by default.** Analytics, chat widgets, fonts or embeds from
  another origin need a decision in `anonymize-docs` first, must respect the privacy
  page, and load only after consent where the law requires it.
- **External links** that open a new tab use `rel="noopener noreferrer"`.
- **Forms** (when added): validate with `zod` on the client and again wherever the data
  lands, post only over HTTPS to an endpoint we control, and never collect more than the
  form needs.
- **Dependencies:** pin exact versions for anything that runs in the browser, keep
  Dependabot alerts at zero, and pin GitHub Actions to a commit SHA.
- **Claims are a security matter here.** A page that overstates what Anonymize does can
  lead someone to share data they think is protected. `assert-product-claims.sh` must pass.

### 2. Accessible

WCAG 2.1 AA, as in [Accessibility Requirements](#accessibility-requirements), on every
page now. Before merge, run an axe check (browser extension or `@axe-core/playwright`)
on each changed page in light and dark themes and fix every violation. Respect
`prefers-reduced-motion` for every `framer-motion` animation.

### 3. Localizable

The website publishes the Desktop manual. Follow Desktop's `docs/manual/`.
Update English and Spanish in the same PR, including any other pages the
change affects. Describe only what the released or preview build does.

- Keep new user-facing copy out of JSX logic: put it in one place per page or component
  (a `copy` object at the top of the file, or a shared messages file) so it can move to
  `i18next` without hunting through markup.
- Never build sentences by joining fragments; use whole sentences with placeholders.
- Use CSS logical properties (`ms-`, `me-`, `ps-`, `pe-`) so RTL works later.
- Set `lang` on `<html>`, and format dates and numbers with `Intl`.
- Adopt `react-i18next` (see [Localization Requirements](#localization-requirements))
  when a second language is planned.

### 4. Modular

One component per section in `components/`, shared primitives in `components/ui/`. A
component doesn't reach into another component's internals.

### 5. Extensible

New pages and sections are added as new files, not as branches inside existing
components. Brand values (colors, type, spacing) come from the design tokens in
`globals.css`, never hard-coded in a component.

---

## Integration and E2E tests

This is a static site with no API, so it needs browser tests rather than API integration tests:

| Suite | Required when | How to run | Where it runs |
|---|---|---|---|
| Exported site smoke test (`.github/workers/dev_smoke.py`) | Any change to routes, headers, redirects or host policy | See the build job in `.github/workflows/site-policy.yml` | CI, on every pull request |
| Browser tests (`tests/manual.browser.test.mjs`) | Any new or changed page, navigation, theme or layout. New pages outside the manual need their own browser test. Each needs a light and dark axe check, keyboard use and 320 px layout | Build, then `npm run test:manual:browser` | By hand. CI does not run it yet |

### When work is Done

- A work item is Done only when every suite its change needs, from the table above, has run and passed
  on the final code. Link the run, or paste the result, in the work item.
- A skipped, cancelled or missing run is not a pass. Check that the job really ran.
- If a suite can't run yet, leave the work item open, say why in it, and link the work item that
  will fix the suite. Only the owner can accept the gap, and that decision is recorded in the item.
- Never skip, weaken or delete a scenario to get a green run. A flaky scenario gets its own work item.
- A change that doesn't alter behavior, such as docs or a refactor, needs no new scenarios, but the
  existing suites must still pass.

---

## Recommended Packages (target stack)

These are the packages we reach for when scaffolding a **new** client-side project, or when this site grows beyond the current static landing page. They are **not** required for the current site build — add each one only when the corresponding capability is actually needed. Versions will drift — use latest stable.

### Core Runtime

| Package | Purpose |
|---------|---------|
| `react` / `next` / `vite` | Framework (pick one per project) |
| `typescript` | Type safety — **strict mode required** |
| `tailwindcss` | Utility-first CSS (mobile-first) |
| `@tanstack/react-query` | Server state management, caching, mutations |
| `react-hook-form` | Form state + validation |
| `zod` | Schema validation (shared with API contracts) |
| `react-router-dom` | Client-side routing |
| `react-helmet-async` | Per-page SEO `<title>` and meta tags |

### Auth (MSAL / Entra)

| Package | Purpose |
|---------|--------|
| `@azure/msal-browser` | MSAL.js browser auth (Entra External ID / B2C) |
| `@azure/msal-react` | React hooks + components for MSAL |

### BDD / TDD / Unit Testing

| Package | Purpose |
|---------|---------|
| `vitest` | Unit test runner (fast, Vite-native) |
| `@testing-library/react` | Component testing — test behavior, not implementation |
| `@testing-library/jest-dom` | DOM assertion matchers |
| `@testing-library/user-event` | Realistic user interaction simulation |
| `msw` | Mock Service Worker — API mocking at the network level |
| `@faker-js/faker` | Realistic test data generation |

### BDD + E2E Testing

| Package | Purpose |
|---------|---------|
| `@playwright/test` | Cross-browser E2E tests |
| `playwright-bdd` | Gherkin `.feature` files running as Playwright E2E tests |

### Accessibility Testing

| Package | Purpose |
|---------|---------|
| `@axe-core/playwright` | axe accessibility engine in Playwright E2E tests |
| `jest-axe` | axe assertions in Vitest/Jest unit tests |
| `eslint-plugin-jsx-a11y` | Lint-time a11y rule enforcement |

### Localization (i18n)

| Package | Purpose |
|---------|---------|
| `react-i18next` + `i18next` | Runtime translation framework |
| `i18next-browser-languagedetector` | Auto-detect user locale |
| `eslint-plugin-i18next` | Lint rule: flag hardcoded user-facing strings |
| `i18next-parser` | Extract translation keys from code, detect missing translations |

### Logging & Telemetry

| Package | Purpose |
|---------|---------|
| `@opentelemetry/api` | OTel trace/metric API (vendor-neutral) |
| `@opentelemetry/sdk-trace-web` | Browser tracing SDK |
| `@opentelemetry/sdk-metrics` | Browser metrics SDK |
| `@opentelemetry/exporter-trace-otlp-http` | Export traces to collector |
| `@opentelemetry/instrumentation-fetch` | Auto-instrument `fetch` calls |
| `@opentelemetry/instrumentation-document-load` | Page load performance spans |

### Code Quality

| Package | Purpose |
|---------|---------|
| `eslint` | Linting |
| `prettier` | Formatting — **required, not optional** |
| `eslint-plugin-react-hooks` | React hooks rules |
| `@typescript-eslint/eslint-plugin` | TypeScript-specific lint rules |
| `eslint-plugin-jsx-a11y` | Accessibility lint rules |
| `eslint-plugin-i18next` | Flag hardcoded user-facing strings |
| `eslint-plugin-import` | Import ordering and grouping |

---

## TypeScript Strict Mode — Non-Negotiable

`tsconfig.json` **must** have `"strict": true`. Never disable these individually:

```jsonc
{
  "compilerOptions": {
    "strict": true,               // Enables ALL strict checks
    // NEVER set these to false:
    // "strictNullChecks": false   ← defeats TypeScript's core value
    // "noImplicitAny": false      ← allows untyped code to slip in
  }
}
```

---

## Project Structure (Vertical Slices)

Organize by **feature**, not by layer:

```
src/
├── features/
│   ├── orders/                  # One vertical slice
│   │   ├── components/
│   │   │   ├── OrderList.tsx
│   │   │   └── OrderList.test.tsx
│   │   ├── hooks/
│   │   │   ├── use-orders.ts
│   │   │   └── use-orders.test.ts
│   │   ├── api/
│   │   │   └── orders-api.ts
│   │   ├── types/
│   │   │   └── order.ts
│   │   ├── locales/
│   │   │   ├── en.json
│   │   │   └── es.json
│   │   └── orders.feature        # BDD spec for this slice
│   └── auth/                     # Another vertical slice
│       └── ...
├── shared/                       # Truly shared utilities only
│   ├── components/
│   ├── hooks/
│   └── lib/
├── generated/
│   └── memorypack/              # Auto-generated TS types from C# DTOs
├── app/                          # Routes / pages (thin wrappers)
└── test/
    ├── setup.ts                  # Vitest global setup
    ├── msal-mocks.tsx            # Reusable MSAL auth test utilities
    ├── msw-handlers.ts           # MSW request handlers
    └── e2e/                      # Playwright E2E tests
        └── features/             # .feature files + step defs
```

---

## MemoryPack DTO Generation

When the backend uses MemoryPack, **auto-generate TypeScript types from C# DTOs** so API contracts stay in sync:

### package.json Scripts

```json
{
  "scripts": {
    "gen:dtos": "dotnet build ../Shared/MyApp.Shared.csproj",
    "predev": "npm run gen:dtos",
    "prebuild": "npm run gen:dtos",
    "pretest": "npm run gen:dtos"
  }
}
```

C# DTOs use `[MemoryPackable]` + `[GenerateTypeScript]` → generated TS classes with `serialize()` / `deserialize()` appear in `src/generated/memorypack/`.

---

## API Client Pattern (MemoryPack + Auth)

Wrap `fetch` with token injection and binary serialization:

```typescript
/**
 * Authenticated API client with MemoryPack binary support.
 * Acquires MSAL token silently, falls back to interactive redirect.
 * Sends Accept: application/x-memorypack for binary responses.
 */
export async function apiClient<T>(
  path: string,
  options: {
    method?: string;
    body?: Uint8Array | object;
    deserialize: (buf: Uint8Array) => T;
  }
): Promise<T> {
  const token = await acquireTokenSilentOrRedirect();

  const response = await fetch(`/api${path}`, {
    method: options.method ?? "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/x-memorypack",
      ...(options.body instanceof Uint8Array
        ? { "Content-Type": "application/x-memorypack" }
        : options.body
          ? { "Content-Type": "application/json" }
          : {}),
    },
    body: options.body instanceof Uint8Array
      ? options.body
      : options.body
        ? JSON.stringify(options.body)
        : undefined,
  });

  if (!response.ok) {
    const error = await response.json();
    throw new ApiError(error.code, error.message, response.status, error.details);
  }

  const buf = new Uint8Array(await response.arrayBuffer());
  return options.deserialize(buf);
}

// Usage with auto-generated DTO:
const profile = await apiClient("/auth/me", {
  deserialize: (buf) => UserProfileResponse.deserialize(buf),
});
```

---

## Auth Pattern (MSAL + Route Guards)

### Provider

```tsx
/**
 * Singleton MSAL instance. Initialize once, gate the app on completion.
 */
const msalInstance = new PublicClientApplication(msalConfig);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    msalInstance.initialize().then(() => {
      msalInstance.handleRedirectPromise();
      setInitialized(true);
    });
  }, []);

  if (!initialized) return <LoadingSpinner />;

  return <MsalProvider instance={msalInstance}>{children}</MsalProvider>;
}
```

### Policy-Based Route Guards

```tsx
/**
 * Route guard that checks role-based policies.
 * Unauthenticated users are redirected to MSAL login.
 * Unauthorized users see a 403 page.
 */
export function ProtectedRoute({
  policy,
  children,
}: {
  policy: "RequireAuthenticated" | "RequireClient" | "RequireAdministrator";
  children: React.ReactNode;
}) {
  const { isAuthenticated, roles } = useAuth();

  if (!isAuthenticated) {
    triggerLoginRedirect();
    return null;
  }

  if (!satisfiesPolicy(policy, roles)) return <ForbiddenPage />;

  return <>{children}</>;
}
```

---

## React Query Error Boundary

Route critical API errors (401, 403) to a global error boundary while letting validation errors surface inline:

```tsx
/**
 * Determines if an error should propagate to ApiErrorBoundary.
 * 401/403 → boundary handles (re-auth or forbidden page).
 * 400/422 → inline handling (form errors, toasts).
 */
function shouldThrowApiError(error: Error): boolean {
  if (error instanceof ApiError) {
    return [401, 403, 0].includes(error.status);
  }
  return true; // Unknown errors always throw
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      gcTime: 10 * 60 * 1000,
      retry: 1,
      throwOnError: shouldThrowApiError,
    },
  },
});
```

---

## Auth Test Mocks

Create reusable MSAL test utilities to avoid boilerplate in every test file:

```tsx
// test/msal-mocks.tsx
import { vi } from "vitest";

/** Set mock auth state for tests. */
export function setMockAuthState(overrides: {
  isAuthenticated?: boolean;
  roles?: string[];
  userId?: string;
}) {
  vi.mocked(useAuth).mockReturnValue({
    isAuthenticated: overrides.isAuthenticated ?? true,
    roles: overrides.roles ?? ["Client"],
    user: { id: overrides.userId ?? "test-user-id", name: "Test User" },
    login: vi.fn(),
    logout: vi.fn(),
  });
}

/** Test wrapper with all required providers. */
export function TestProviders({ children }: { children: React.ReactNode }) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return (
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>{children}</MemoryRouter>
    </QueryClientProvider>
  );
}
```

---

## Lazy Loading (Route-Level Code Splitting)

**Lazy-load page components** to reduce initial bundle size:

```tsx
import { lazy, Suspense } from "react";

const Dashboard = lazy(() => import("./pages/Dashboard"));
const Assets = lazy(() => import("./pages/Assets"));
const Settings = lazy(() => import("./pages/Settings"));

function App() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <Routes>
        <Route path="/dashboard" element={
          <ProtectedRoute policy="RequireClient">
            <Dashboard />
          </ProtectedRoute>
        } />
        {/* ... */}
      </Routes>
    </Suspense>
  );
}
```

---

## Accessibility Requirements

### Rules

- Semantic HTML elements (`<button>`, `<nav>`, `<main>`, `<article>`)
- ARIA attributes where semantic HTML is insufficient
- Keyboard navigation for all interactive elements
- Visible focus indicators (never `outline: none` without replacement)
- Color contrast: 4.5:1 for text, 3:1 for large text
- Alt text for all images and meaningful icons
- Screen reader support with labels and live regions
- **Skip-to-content link** as the first focusable element in every layout
- Form labels associated with inputs
- Minimum 44x44px touch targets

### Skip Link Pattern

```tsx
{/* First element inside <body> / root layout */}
<a
  href="#main-content"
  className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:p-4 focus:bg-background focus:text-foreground"
>
  Skip to main content
</a>

{/* Target */}
<main id="main-content">{children}</main>
```

### Testing Pattern

```tsx
// Unit test with jest-axe
import { axe, toHaveNoViolations } from "jest-axe";
expect.extend(toHaveNoViolations);

it("should have no a11y violations", async () => {
  const { container } = render(<OrderList orders={mockOrders} />);
  expect(await axe(container)).toHaveNoViolations();
});

// E2E test with @axe-core/playwright
import AxeBuilder from "@axe-core/playwright";

test("order page passes a11y", async ({ page }) => {
  await page.goto("/orders");
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
});
```

---

## Localization Requirements

> **Multilingual phase only.** These rules apply once a second language is planned and
> `react-i18next` is installed. Until then, follow [Defaults rule 3](#3-localizable):
> copy kept out of markup, whole sentences, logical CSS properties.

### Rules

- **Never hardcode user-facing strings** — always use `t()` from `react-i18next`
- API returns error codes; client localizes messages
- Support RTL layouts (CSS logical properties: `ms-`, `me-`, `ps-`, `pe-` in Tailwind)
- Format dates/numbers/currencies per locale (use `Intl` APIs)
- Account for text expansion (30-50% longer than English)
- Use ICU message format for pluralization

### Translation File Structure

```json
// src/features/orders/locales/en.json
{
  "orders": {
    "title": "My Orders",
    "empty": "No orders found",
    "status": {
      "pending": "Pending",
      "shipped": "Shipped",
      "delivered": "Delivered"
    },
    "count": "{{count}} order",
    "count_other": "{{count}} orders"
  }
}
```

### CI Check

Run `i18next-parser` in CI to fail on missing keys:

```bash
npx i18next-parser --fail-on-update
```

---

## Mobile Responsiveness

**Mobile-first CSS approach.** Design for mobile viewport first, enhance for desktop.

### Rules

- Base styles target mobile; use `sm:`, `md:`, `lg:`, `xl:` to add desktop complexity
- Touch-friendly: minimum 44x44px interactive targets
- No horizontal scrolling on any viewport
- Responsive tables: card layout on mobile or horizontal scroll
- Minimum 16px body text
- Collapsible sidebar → hamburger on mobile
- Test on real devices, not just browser dev tools

### Pattern

```tsx
{/* Mobile-first responsive grid */}
<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
  {orders.map(order => <OrderCard key={order.id} order={order} />)}
</div>

{/* Responsive table → cards on mobile */}
<div className="hidden md:block">
  <OrderTable orders={orders} />
</div>
<div className="md:hidden space-y-4">
  {orders.map(order => <OrderCard key={order.id} order={order} />)}
</div>
```

---

## Authorization (Frontend)

1. **Hide, Don't Disable** — Unauthorized features must be **hidden entirely**
2. **Conditional Rendering** — Check permissions before rendering
3. **Route Guards** — Redirect unauthorized access
4. **No Client-Side Trust** — UI hiding is UX only; always enforce server-side

```tsx
// ✅ Correct: Hide unauthorized features
{hasPermission("users:manage") && <MenuItem>Manage Users</MenuItem>}

// ❌ Incorrect: Disabled but visible
<MenuItem disabled={!hasPermission("users:manage")}>Manage Users</MenuItem>
```

---

## Error Handling (Frontend)

- API returns error codes — client maps to localized messages via `t(`errors.${code}`)`
- Use React Error Boundaries for unexpected crashes
- Show user-friendly messages, never stack traces
- Log errors to telemetry backend with correlation IDs

```tsx
function handleApiError(error: ApiError) {
  const message = t(`errors.${error.code}`, {
    defaultValue: t("errors.UNKNOWN"),
    ...error.details,
  });
  toast.error(message);
}
```

---

## Logging & Telemetry (Frontend)

### Structured Browser Logging

```typescript
// ✅ Correct: Structured context object
logger.info("Order placed", {
  orderId: order.id,
  userId,
  amount: order.total,
  itemCount: order.items.length,
  correlationId: ctx.correlationId,
});

// ❌ Incorrect: Template literal
logger.info(`Order ${order.id} placed by ${userId}`);
```

### Tracing (Browser)

```typescript
import { trace } from "@opentelemetry/api";

const tracer = trace.getTracer("my-app-client");

async function fetchOrders(): Promise<Order[]> {
  return tracer.startActiveSpan("fetchOrders", async (span) => {
    try {
      const orders = await api.getOrders();
      span.setAttribute("order.count", orders.length);
      return orders;
    } catch (err) {
      span.recordException(err as Error);
      span.setStatus({ code: SpanStatusCode.ERROR });
      throw err;
    } finally {
      span.end();
    }
  });
}
```

### What to Track (Frontend-Specific)

- Page views and navigation timing
- Core Web Vitals (LCP, FID/INP, CLS)
- API call duration and failure rates
- User interactions (clicks, form submissions) — anonymized
- Client-side errors (unhandled rejections, error boundaries)

---

## Documentation (TypeScript)

Use JSDoc for all public exports:

```typescript
/**
 * Fetches paginated orders for the current user.
 *
 * @param page - Page number (1-indexed)
 * @param pageSize - Number of items per page (default 20)
 * @returns Paginated order list with total count
 * @throws {ApiError} When the API request fails
 *
 * @example
 * const { data, isLoading } = useOrders({ page: 1, pageSize: 20 });
 */
export function useOrders(params: OrderQueryParams) { ... }
```

---

## Client-Side Checklist (Pre-Merge)

- [ ] `tsconfig.json` has `"strict": true` — no exceptions
- [ ] User-facing copy kept out of markup (Defaults rule 3); once multilingual, all strings use `t()`
- [ ] Multilingual phase: `eslint-plugin-i18next` enabled — flags missed hardcoded strings
- [ ] `eslint-plugin-jsx-a11y` enabled — flags a11y violations at lint time
- [ ] Components pass `jest-axe` and `@axe-core/playwright` checks
- [ ] Skip-to-content link present in every layout
- [ ] Mobile layout tested at 320px, 375px, 768px, 1024px, 1440px
- [ ] Unauthorized features hidden (not disabled) via policy-based route guards
- [ ] API errors mapped to localized messages via error codes
- [ ] React Query error boundary routes 401/403 to global handler
- [ ] OTel tracing on API calls and critical user flows
- [ ] Core Web Vitals tracked
- [ ] BDD `.feature` files written before implementation
- [ ] 90%+ test coverage on new code (enforced in CI)
- [ ] Multilingual phase: `i18next-parser` reports no missing translation keys
- [ ] Route-level lazy loading with `React.lazy` + `Suspense`
- [ ] Generated MemoryPack types up-to-date (`gen:dtos` runs in pre-hooks)
- [ ] Reusable auth test mocks used (no per-test MSAL boilerplate)
- [ ] Prettier configured and enforced
