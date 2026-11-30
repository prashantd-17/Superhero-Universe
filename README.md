# The Superhero Universe

The official web platform for **@thesuperhero_universe** — a dark, cinematic, sci-fi
character archive and community hub for Marvel & DC fans.

Built with **Angular 20** (standalone components, SCSS, RxJS, SSR + prerendering,
zone-based change detection). No UI frameworks, no state libraries — clean,
modular architecture with a hard data-source boundary so the frontend can be
repointed to a real backend later without a rewrite. Contact enquiries are sent
directly to a separately hosted email endpoint; this project adds no email backend.

---

## Quick start

```bash
npm install
npm start            # dev server with SSR at http://localhost:4200
npm run build        # production build (browser + server bundles, 7 prerendered routes)
node dist/superhero-universe/server/server.mjs   # run the production server
```

Node 20+ required.

## Pages

| Route               | What it is                                                                            |
| ------------------- | ------------------------------------------------------------------------------------- |
| `/`                 | Home — hero, universe countdown, explore grid, trending, facts, timeline              |
| `/characters`       | Full character database (563 entries), search + universe/alignment filters            |
| `/characters/:slug` | Character dossier — power stats, biography, appearance, work, connections             |
| `/movies`           | 155 live-action films + selected animation/TV; real posters, search, filters & paging |
| `/movies/:slug`     | SSR movie dossier — real poster, verified credits, synopsis & source links            |
| `/lore`             | Comics & Lore archive, cosmic entities, interactive MCU/DCU timeline                  |
| `/battle-arena`     | Side-by-side 6-stat hero comparison with local fan voting                             |
| `/products`         | Fan shop (affiliate links, JSON-driven, no payments)                                  |
| `/instagram`        | Follow funnel for @thesuperhero_universe                                              |
| `/contact`          | Brand collaborations, sponsorships, partnerships and general enquiries                |
| `**`                | 404 page                                                                              |

## Architecture

```
src/app
├── core/                    # Singleton business logic — no templates
│   ├── config/              #   APP_CONFIG (brand, API, ads) — single edit point
│   ├── models/              #   Internal domain models (Superhero, Movie, Product, …)
│   ├── data-access/         #   Data source abstractions + implementations
│   │   ├── character/       #     CharacterDataSource (abstract)
│   │   │   └── akabab-…     #     Akabab API (CDN) + bundled snapshot fallback
│   │   ├── movie/           #     Verified film archive + keyless live poster refresh
│   │   └── product/         #     JSON V1 product list
│   ├── services/            #   Character/Movie/Product/Lore/Fact/Seo/Ad/Asset services
│   └── state/               #   Generic StateStore<T> (idle/loading/success/error)
├── shared/                  # Reusable UI kit (cards, badges, skeletons, states)
└── features/                # One folder per route (page + private sub-components)
```

Key decisions:

- **Data-source boundary.** The UI only ever sees internal `Superhero`/`Movie`/
  `Product` models via `CharacterDataSource` & co. Swapping Akabab for a backend
  = replacing one `useClass` in `app.config.ts` (marked "DATA SOURCE SWAP POINT").
- **Server strategy.** Seven static routes are **prerendered** at build time,
  including the contact page. Movie archive/detail routes render their bundled
  catalog with **SSR**, including query-string filters, real poster markup and
  structured data. Character data still loads after hydration. Online poster
  refresh also runs after hydration, so no SSR route waits for a third-party API.
- **SEO.** `SeoService` owns titles, meta, canonical and JSON-LD per page.
  Movie details have full `Movie`/`TVSeries` metadata on the server and update
  when navigating between titles. Character details upgrade slug-derived SEO
  after loading. No `title` on routes — the router would clobber the service.
- **State.** One generic `StateStore<T>` powers every feature state; on error
  the previous data is kept so the layout never collapses.
- **Ads.** `AdSlot` + `AdService` are in place but **off by default** — enable
  per placement in `core/config/app-config.ts` once a network is configured.
- **Resilience.** Character data: jsDelivr CDN primary, bundled 563-entry
  snapshot fallback (works fully offline/air-gapped).
- **Accessibility.** Skip link, semantic landmarks, focus-visible styles,
  `prefers-reduced-motion` disables all animation.

## Contact form delivery

The `/contact` page uses the existing endpoint in
`src/app/core/config/app-config.ts` (`defaultAppConfig.contactEmailEndpoint`).
The frontend preserves the legacy three-field JSON shape — `name`, `email`, and
`message`. Enquiry type, an optional subject, optional company / brand name,
and the visitor's message are composed into the `message` value; no unverified
top-level fields are sent. The page also exposes the previously public contact
email and the configured Instagram profile as direct alternatives. No mail
server, provider SDK, database, or new backend is included in this repository.

The global floating WhatsApp link reads `defaultAppConfig.brand.whatsappNumber`
in `src/app/core/config/app-config.ts`. It is configured for the supplied Indian
mobile number as `918010608406` (country code `91` plus the 10-digit mobile
number). Keep the number in international digits-only format: omit `+`, spaces,
parentheses, and hyphens. The link uses the official `https://wa.me/<number>`
Click to Chat URL with a prefilled message and never sends it automatically. An
empty or invalid number hides the link rather than opening a contact picker.

The browser sends JSON as `text/plain;charset=UTF-8` through Angular's
fetch-backed `HttpClient` so it can inspect an HTTP response. The client allows
up to 60 seconds for Render's sleeping service to wake. A 2xx response without
an explicit rejection is presented as a service acknowledgement only — it does
**not** prove that an email reached the recipient's inbox. Non-2xx responses,
timeouts, and unreadable CORS/network failures retain the entered form values
and allow a retry. The implementation does not fall back to `sendBeacon()`,
which cannot confirm endpoint acceptance or mailbox delivery.

**External service checks still required:**

1. The only configured request target is
   `https://thumbnail-backend-g1bn.onrender.com/send-email`; keep it public and
   do not add SMTP credentials or private keys to `APP_CONFIG` or browser code.
2. The hosted service must accept a JSON object carried as `text/plain` with
   exactly `name`, `email`, and `message`, then include the composed message in
   its email. Additional fields remain folded into `message` until support for
   another contract is verified.
3. The deployed site's origin must be allowed by the endpoint's CORS policy so
   the browser can read the response. `text/plain` avoids a preflight, but does
   not remove the need for `Access-Control-Allow-Origin`.
4. Verify the service returns an acknowledgement only after accepting the
   request, then send a real test and confirm it reaches the configured inbox.
   A 2xx status alone is not proof of receipt.

The portfolio's backend implementation and recipient mailbox are not available
in this repository. A synthetic POST from this sandbox failed during TLS setup
(`curl` exit 35, `SSL_ERROR_SYSCALL`) before any HTTP response was received, so
the live parser, CORS policy, response semantics, recipient configuration, and
actual email delivery remain unverified. No backend or alternate email provider
is introduced here.

## Deploy (Render — Node/SSR Web Service)

This app ships as an Angular **SSR** (Express) server — **not** a static site.
The Express server renders detail pages server-side (critical for SEO), serves
`/sitemap.xml` and `/robots.txt` dynamically with the correct origin, and
proxies the live poster-refresh endpoint.

### 1-Click blueprint

A `render.yaml` is included. On Render, choose "Blueprint" and point it at this
repo, or create a **Web Service** with these settings:

| Setting        | Value                                                  |
| -------------- | ------------------------------------------------------ |
| Runtime        | Node                                                   |
| Build command  | `npm ci && npm run build`                              |
| Start command  | `node dist/superhero-universe/server/server.mjs`       |
| Health check   | `/healthz`                                             |

### Environment variables

- `PORT` — set automatically by Render (the server binds `0.0.0.0:$PORT`).
- `SITE_URL` (recommended) — your canonical public origin, e.g.
  `https://superhero-universe.onrender.com` or your custom domain. Used for
  canonical URLs, OG tags, `sitemap.xml` and `robots.txt`.
- `NG_ALLOWED_HOSTS` (optional) — comma-separated extra hostnames for Angular's
  SSR host allowlist. Leave blank to rely on `SITE_URL`.

### SEO out of the box

- `/sitemap.xml` is generated dynamically from the deploy origin (no `{{ROOT}}`
  placeholders to replace).
- `/robots.txt` is generated dynamically and points to the dynamic sitemap.
- Character & movie detail routes render full HTML on the server
  (`RenderMode.Server`) so Google sees their title/description/OG without
  executing JavaScript.
- Homepage + landing routes are prerendered at build time for fastest TTFB.

## Content & data sources (what is real, what is curated)

- **Characters (563):** real data from the Akabab Superhero API v0.3.0
  (`/all.json`), mapped to the internal model. Publisher variants
  (e.g. "Superman Prime One-Million") are bucketed under the "Other" universe.
- **Movies:** 161 entries, including **155 released live-action films** (99 Marvel,
  56 DC), one selected animated film and five selected series. Credits and
  descriptions live in `core/data-access/movie/data/`; every entry has a reference
  link. Real studio/Wikimedia artwork loads online, with keyless background poster
  checks via `/api/movie-posters`, cached for 24 hours. No fabricated ratings or
  runtime values. Scope, year conventions and maintenance: [movie catalog guide](docs/movie-catalog.md).
- **Products:** manually curated JSON in `core/data-access/product/data/`, ready
  for a CMS/DB replacement.
- **Lore, facts, timeline:** real, well-documented comics history, curated in
  `core/services/lore/lore-data.ts`. **No invented comic history** — where
  real data is missing, the UI simply omits the field.
- **Battle voting:** local-only (localStorage) in V1, ready to lift to a
  backend behind the same service interface.

## Future (scaffolded, not built)

- Swap `CharacterDataSource` → own API/database (single DI change).
- Optional licensed movie metadata/rating provider (the current poster refresh requires no API key).
- Battle-arena voting backend, community features, universe map, global search.
- Admin/backend and payments are explicitly out of V1 scope.

## Movie archive checks

```bash
npm run test:server             # Catalog integrity + poster API/cache/security tests
npm run test:ci                 # Angular component/service/filter tests; requires Chrome/Chromium
npm run movies:refresh-posters  # Check current Wikimedia artwork and update the fallback URL snapshot
```

Set `CHROME_BIN` if Chrome is not on the standard path. Poster refresh leaves the
snapshot untouched if the upstream lookup fails or is incomplete. Production
builds do not fetch Google Fonts at build time; the existing browser font links
remain in place. External poster images still require internet access.
