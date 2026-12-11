# AutoService CRM

Full-stack auto service management application, built as a production-oriented portfolio project.

It combines a **public multilingual auto service website** with a **role-based CRM** for managing clients, vehicles, appointments, repair orders and repair work items.

**Live demo:** <https://autoservice-formula1.vercel.app>

> **Project status:** active development. The public website, authentication, and the core CRM (clients, cars, appointments, repairs) are implemented. Public online booking, invoices and notifications are still in progress — see the [roadmap](#roadmap).

---

## Table of contents

- [Features](#features)
- [Roles and permissions](#roles-and-permissions)
- [Business workflows](#business-workflows)
- [Tech stack](#tech-stack)
- [Architecture](#architecture)
- [Data model](#data-model)
- [Authentication and security](#authentication-and-security)
- [API reference](#api-reference)
- [Frontend routes](#frontend-routes)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [Scripts](#scripts)
- [Testing](#testing)
- [Deployment](#deployment)
- [Internationalization](#internationalization)
- [Roadmap](#roadmap)
- [Author](#author)

---

## Features

### Public website

- Polish, English and Ukrainian locales (`pl`, `en`, `uk`) with localized routes
- Responsive layout, light and dark themes
- Services catalog and individual service pages (data from the API, localized)
- Public mechanic profiles with specializations, work directions and certificates
- Portfolio of completed works with before/after images and category filtering
- Warranty, repair process, reviews and contacts sections
- SEO metadata and dynamically generated Open Graph images

### Authentication

- Registration with **email verification** (localized emails, resend with rate limit)
- Login with short-lived access tokens and rotating refresh tokens in `httpOnly` cookies
- **Forgot / reset password** flow (localized emails)
- Silent session restore on page load and automatic token refresh on `401`

### CRM dashboard (authenticated)

- Role-aware navigation, quick actions and dashboard summary counters (cars, appointments, active and completed repairs) plus a recent-activity feed
- **Clients** — searchable list and detail page with the client's cars, repairs and appointments
- **Cars** — list, details, create, edit, delete; photo upload straight to Cloudinary (server-signed); repair history per car
- **Appointments** — list with search and pagination, create, details, status actions, conflict detection
- **Repairs** — repair requests with a full status workflow, repair items (works and parts), client approval of additional work
- **Profile** page for the current user

### Backend

- REST API (`/api/v1`) with shared request/response contracts
- Request validation with Zod; consistent error format with `code` and `requestId`
- Role-based access control **plus object-level checks in services** (e.g. a client only sees their own cars, a mechanic only sees assigned work)
- Structured request logging (Pino), Helmet, CORS allowlist (including Vercel preview deployments), rate limiting
- Health endpoints for liveness/readiness probes and graceful shutdown
- Integration tests running against an in-memory MongoDB

---

## Roles and permissions

There are four roles: `owner`, `manager`, `mechanic`, `client`. New registrations always become `client`.

| Capability                        | Owner |     Manager     | Mechanic |       Client        |
| --------------------------------- | :---: | :-------------: | :------: | :-----------------: |
| View public website               |   ✓   |        ✓        |    ✓     |          ✓          |
| View all clients                  |   ✓   |        ✓        | ✓ (list) |          —          |
| View cars                         |  all  |       all       | assigned |         own         |
| Create car                        |   ✓   | ✓ (for clients) |    —     |         own         |
| Update car                        |   ✓   |        ✓        |    —     |         own         |
| Delete car                        |   ✓   |        —        |    —     |         own         |
| Create appointment                |   ✓   |        ✓        |    —     |   for themselves    |
| Edit appointment                  |   ✓   |        ✓        |    —     | own, only `pending` |
| Confirm / cancel / no-show        |   ✓   |        ✓        |    —     |          —          |
| Start / complete appointment      |   ✓   |        ✓        | assigned |          —          |
| Create repair request             |   ✓   |        ✓        |    —     |          ✓          |
| Accept / cancel repair            |   ✓   |        ✓        |    —     |          —          |
| Start / pause / resume / complete |   ✓   |        ✓        | assigned |          —          |
| Request approval for extra work   |   ✓   |        ✓        | assigned |          —          |
| Approve extra work                | phone |      phone      |    —     |     in the app      |
| Create services (catalog)         |   ✓   |        ✓        |    —     |          —          |

> Route-level checks live in `authorize(...)` middleware; the fine-grained rules above are enforced in the service layer of each module (`apps/api/src/modules/*`).

### Creating staff accounts

There is no admin UI for staff yet. Register a normal account, verify the email, and then change the user's `role` (`owner`, `manager` or `mechanic`) directly in MongoDB.

---

## Business workflows

### Appointment status

```mermaid
stateDiagram-v2
    [*] --> pending
    pending --> confirmed: confirm (owner, manager)
    pending --> cancelled: cancel
    confirmed --> in_progress: start
    confirmed --> cancelled: cancel
    confirmed --> no_show: no-show
    in_progress --> completed: complete
    completed --> [*]
    cancelled --> [*]
    no_show --> [*]
```

- A car or a mechanic cannot have two overlapping appointments in `pending`, `confirmed` or `in_progress` — the API returns `409 Conflict`.
- Clients can edit only their own appointments, and only while they are `pending`.
- Status changes are applied atomically; a concurrent change returns `409` with a "reload the appointment" message.

### Repair status

```mermaid
stateDiagram-v2
    [*] --> pending
    pending --> accepted: accept (owner, manager)
    pending --> cancelled: cancel
    accepted --> in_progress: start
    in_progress --> waiting_parts: waiting for parts
    waiting_parts --> in_progress: resume
    in_progress --> awaiting_approval: request approval
    awaiting_approval --> in_progress: approve
    awaiting_approval --> cancelled: cancel
    in_progress --> completed: complete
    completed --> [*]
    cancelled --> [*]
```

- **Requesting approval requires at least one repair item.**
- Approval is recorded with `approvedAt`, `approvedBy` and `approvedVia`: clients approve in the app (`client`), managers and owners record an approval given by `phone`.
- Repairs in `awaiting_approval`, `completed` or `cancelled` cannot be edited.
- Repair items are either `work` or `part`, and their source is either `client` or `service`.

---

## Tech stack

### Frontend (`apps/web`)

- [Next.js](https://nextjs.org/) 16 (App Router), [React](https://react.dev/) 19, TypeScript
- [Tailwind CSS](https://tailwindcss.com/) 4, [shadcn/ui](https://ui.shadcn.com/) with [Base UI](https://base-ui.com/), Font Awesome
- [next-intl](https://next-intl.dev/) for i18n, [next-themes](https://github.com/pacocoursey/next-themes) for themes
- [TanStack Query](https://tanstack.com/query/latest) for server state, [Axios](https://axios-http.com/) for HTTP
- [Sonner](https://sonner.emilkowal.ski/) toasts, [date-fns](https://date-fns.org/), [react-day-picker](https://daypicker.dev/), [Embla Carousel](https://www.embla-carousel.com/)

### Backend (`apps/api`)

- [Node.js](https://nodejs.org/) 24, [Express](https://expressjs.com/) 5, TypeScript (ESM)
- [MongoDB](https://www.mongodb.com/) with [Mongoose](https://mongoosejs.com/) 9
- [Zod](https://zod.dev/) 4 for validation and environment parsing
- [jose](https://github.com/panva/jose) (JWT, HS256) and [bcrypt](https://github.com/kelektiv/node.bcrypt.js) (12 rounds)
- [Pino](https://getpino.io/) + `pino-http`, [Helmet](https://helmetjs.github.io/), `cors`, `cookie-parser`, `express-rate-limit`, `http-errors`
- [Cloudinary](https://cloudinary.com/) for car photos (signed direct uploads)
- [Brevo](https://www.brevo.com/) transactional email API for verification and password reset emails

### Shared (`packages/contracts`)

- Zod schemas, DTO types, enums, API error codes and response shapes shared by web and API

### Testing and tooling

- [Vitest](https://vitest.dev/), [Supertest](https://github.com/ladjs/supertest), [mongodb-memory-server](https://github.com/typegoose/mongodb-memory-server), Testing Library (jsdom) for the web app
- npm workspaces, ESLint, Prettier, `tsx`, `concurrently`

---

## Architecture

```text
autoservice-formula1/
├── apps/
│   ├── api/                      # Express REST API
│   └── web/                      # Next.js frontend
├── packages/
│   └── contracts/                # Shared Zod schemas, DTOs, enums, error codes
├── package.json                  # Workspaces and root scripts
├── .node-version                 # Node 24
└── README.md
```

### `apps/api`

Feature modules follow the same layout: `routes → controller → service → model`, with a `mapper` that converts Mongoose documents to DTOs from `@autoservice/contracts`.

```text
apps/api/src/
├── app.ts                  # Express app: middleware, routers, error handling
├── index.ts / server.ts    # Bootstrap, MongoDB connection, graceful shutdown
├── config/                 # env (Zod), logger, MongoDB, Cloudinary
├── middleware/             # authenticate, authorize, validate-body/params,
│                           # rate-limit, error-handler, not-found-handler
├── modules/
│   ├── user/               # register, login, refresh, logout, current user
│   ├── sessions/           # refresh-token sessions
│   ├── email-verifications/
│   ├── password-reset/
│   ├── clients/
│   ├── cars/               # CRUD + Cloudinary upload signature
│   ├── appointments/       # CRUD + status transitions + conflict detection
│   ├── repairs/            # repair workflow + repair items
│   ├── dashboard/          # role-scoped summary counters
│   ├── services/           # public services catalog
│   ├── mechanics/          # public mechanic profiles
│   ├── specializations/ work-directions/ completed-works/
│   ├── counters/           # sequential user IDs and service sort order
│   └── health/
├── utils/                  # JWT, tokens, mail, CORS origin check, API errors
└── test/                   # in-memory MongoDB setup and factories
```

### `apps/web`

```text
apps/web/src/
├── app/[locale]/
│   ├── (marketing)/        # public pages
│   ├── (auth)/             # login, register, verify-email, forgot/reset password
│   └── (dashboard)/dashboard/   # authenticated CRM
├── components/             # ui (shadcn), common, layout, states, locale, theme
├── features/
│   ├── auth/               # auth API, guard, dialogs
│   ├── dashboard/          # appointments, cars, clients, profile, summary
│   └── marketing/          # services, mechanics, completed works, contacts…
├── providers/              # auth, TanStack Query, mobile menu
├── lib/api/                # Axios client, in-memory access token store
├── i18n/ messages/         # next-intl routing and en/pl/uk dictionaries
├── config/                 # routes, site config
└── proxy.ts                # next-intl locale routing
```

### `packages/contracts`

Everything that crosses the network boundary is defined once here: request schemas, response schemas and types, enums (roles, statuses, car attributes, service categories), locale list and API error codes. Both applications import `@autoservice/contracts`, so frontend and backend types cannot drift apart.

---

## Data model

| Model                                      | Purpose                                                                                        |
| ------------------------------------------ | ---------------------------------------------------------------------------------------------- |
| `users`                                    | Accounts with `role`, `emailVerified`, `isActive`; sequential public `userId` from a counter   |
| `sessions`                                 | Hashed refresh tokens with expiry                                                              |
| email verification / password reset tokens | Hashed one-time tokens with expiry                                                             |
| `cars`                                     | Owner, brand/model/year, VIN (unique), license plate, mileage, body/fuel/transmission, photos  |
| `appointments`                             | Client, car, service, assigned mechanic, time slot, status, optional link to a repair          |
| `repairs`                                  | Client, car, mechanic, status, diagnosis, costs, mileage, before/after photos, approval record |
| repair items                               | Works and parts of a repair: quantity, unit price, total price, source                         |
| `services`                                 | Public catalog entries with category, icon, slug, localized translations                       |
| `mechanics`                                | Public profiles with localized text, certificates, specializations, work directions            |
| `specializations`, `work-directions`       | Lookup data for mechanics and services                                                         |
| completed works                            | Public portfolio entries with before/after images and localized text                           |
| `counters`                                 | Atomic counters (user IDs, service sort order)                                                 |

---

## Authentication and security

**Token model**

- **Access token** — JWT (HS256), valid for **10 minutes**, sent as `Authorization: Bearer …`. The frontend keeps it **in memory only**.
- **Refresh token** — random 32-byte value, stored **hashed (SHA-256)** in the database and sent as an `httpOnly` cookie scoped to `/api/v1/auth`. It is **rotated on every refresh** and valid for 1 day.
- In production the cookies are `Secure` and `SameSite=None` (frontend and API are deployed on different origins); in development they are `SameSite=Lax`.
- On the client, concurrent `401` responses share a single refresh request, and a failed request is retried once with the new token.
- Logging in replaces any existing session of that user.

**Other measures**

- Password policy: at least 12 characters with lowercase, uppercase, a digit and a special character; hashed with bcrypt (12 rounds).
- Email verification tokens are valid for 1 hour; password reset tokens for 15 minutes and are single-use. Resetting a password invalidates all sessions.
- The password reset request always returns the same response, whether or not the email exists.
- Rate limits: 300 requests per 15 minutes on `/api`, 3 verification-email resends per 15 minutes.
- Helmet, an explicit CORS allowlist (`CORS_ORIGINS`), and optional matching of Vercel preview URLs for one project and team.
- Cloudinary uploads are signed on the server; the API secret never reaches the browser.

---

## API reference

Base URL: `/api/v1`. Health checks are outside the versioned prefix.

**Success response**

```json
{ "status": 200, "success": true, "message": "…", "data": {} }
```

**Error response**

```json
{
  "status": 400,
  "success": false,
  "code": "VALIDATION_ERROR",
  "message": "Invalid request body.",
  "details": {},
  "requestId": "…"
}
```

`requestId` is also returned in the `x-request-id` header and appears in server logs.

### Health

| Method | Path            | Description                                 |
| ------ | --------------- | ------------------------------------------- |
| GET    | `/health/live`  | Process is running                          |
| GET    | `/health/ready` | `200` when MongoDB is connected, else `503` |

### Auth — `/auth`

| Method | Path                         | Access        | Description                                        |
| ------ | ---------------------------- | ------------- | -------------------------------------------------- |
| POST   | `/register`                  | public        | Create a `client` account, send verification email |
| POST   | `/login`                     | public        | Returns user and access token, sets refresh cookie |
| POST   | `/refresh`                   | cookie        | Rotate refresh token, return new access token      |
| POST   | `/logout`                    | cookie        | End the session                                    |
| GET    | `/me`                        | authenticated | Current user                                       |
| GET    | `/verify-email?token=`       | public        | Confirm email                                      |
| POST   | `/resend-verification-email` | authenticated | Resend verification (rate limited)                 |
| POST   | `/request-reset-email`       | public        | Send password reset email                          |
| POST   | `/reset-password`            | public        | Set a new password with a reset token              |

### Public catalog

| Method | Path                                       | Description                       |
| ------ | ------------------------------------------ | --------------------------------- |
| GET    | `/services`, `/services/:slug`             | Services catalog                  |
| GET    | `/mechanics`, `/mechanics/:id`             | Mechanic profiles                 |
| GET    | `/completed-works`, `/completed-works/:id` | Completed works portfolio         |
| GET    | `/specializations`, `/specializations/:id` | Specializations                   |
| GET    | `/work-directions`, `/work-directions/:id` | Work directions                   |
| POST   | `/services`                                | Create a service (owner, manager) |

### CRM (authenticated)

| Method       | Path                                 | Roles                        | Description                             |
| ------------ | ------------------------------------ | ---------------------------- | --------------------------------------- |
| GET          | `/dashboard/summary`                 | all                          | Role-scoped counters                    |
| GET          | `/clients`                           | owner, manager, mechanic     | List clients                            |
| GET          | `/clients/:clientId`                 | all (clients: self)          | Client details                          |
| GET          | `/cars`, `/cars/:carId`              | all (scoped)                 | List / get cars                         |
| POST         | `/cars`                              | owner, manager, client       | Create a car                            |
| POST         | `/cars/photo-upload-signature`       | owner, manager, client       | Cloudinary upload signature             |
| PATCH        | `/cars/:id`                          | role + ownership checks      | Update a car                            |
| DELETE       | `/cars/:id`                          | owner, client (own)          | Delete a car                            |
| GET          | `/appointments`, `/appointments/:id` | all (scoped)                 | List / get appointments                 |
| POST         | `/appointments`                      | owner, manager, client       | Create an appointment                   |
| PATCH        | `/appointments/:id`                  | owner, manager, client (own) | Update an appointment                   |
| PATCH        | `/appointments/:id/confirm`          | owner, manager               | `pending → confirmed`                   |
| PATCH        | `/appointments/:id/start`            | owner, manager, mechanic     | `confirmed → in_progress`               |
| PATCH        | `/appointments/:id/complete`         | owner, manager, mechanic     | `in_progress → completed`               |
| PATCH        | `/appointments/:id/cancel`           | owner, manager               | `pending/confirmed → cancelled`         |
| PATCH        | `/appointments/:id/no-show`          | owner, manager               | `confirmed → no_show`                   |
| GET          | `/repairs`, `/repairs/:id`           | all (scoped)                 | List / get repairs                      |
| GET          | `/repairs/clients/:clientId/history` | all (scoped)                 | Repair history of a client              |
| POST         | `/repairs`                           | owner, manager, client       | Create a repair request                 |
| PATCH        | `/repairs/:id`                       | owner, manager, mechanic     | Update a repair                         |
| POST         | `/repairs/:id/accept`                | owner, manager               | `pending → accepted`                    |
| POST         | `/repairs/:id/start`                 | owner, manager, mechanic     | `accepted → in_progress`                |
| POST         | `/repairs/:id/waiting-parts`         | owner, manager, mechanic     | `in_progress → waiting_parts`           |
| POST         | `/repairs/:id/resume`                | owner, manager, mechanic     | `waiting_parts → in_progress`           |
| POST         | `/repairs/:id/request-approval`      | owner, manager, mechanic     | `in_progress → awaiting_approval`       |
| POST         | `/repairs/:id/approve`               | owner, manager, client       | `awaiting_approval → in_progress`       |
| POST         | `/repairs/:id/cancel`                | owner, manager               | `pending/awaiting_approval → cancelled` |
| POST         | `/repairs/:id/complete`              | owner, manager, mechanic     | `in_progress → completed`               |
| GET/POST     | `/repairs/:id/items`                 | role + access checks         | List / add repair items                 |
| PATCH/DELETE | `/repairs/:id/items/:itemId`         | role + access checks         | Update / delete a repair item           |

List endpoints support pagination (`page`, `limit`) and, where relevant, `search` and filters such as `status`.

---

## Frontend routes

All routes are prefixed with a locale: `/pl`, `/en`, `/uk`.

| Area      | Routes                                                                                                                        |
| --------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Public    | `/`, `/services`, `/services/[slug]`, `/mechanics`, `/mechanics/[id]`, `/warranty`, `/contacts`, `/booking`                   |
| Auth      | `/login`, `/register`, `/verify-email`, `/forgot-password`, `/reset-password`                                                 |
| Dashboard | `/dashboard`, `/dashboard/profile`, `/dashboard/settings`                                                                     |
|           | `/dashboard/clients`, `/dashboard/clients/[id]`                                                                               |
|           | `/dashboard/cars`, `/dashboard/cars/new`, `/dashboard/cars/[id]`, `/dashboard/cars/[id]/edit`, `/dashboard/cars/[id]/repairs` |
|           | `/dashboard/appointments`, `/dashboard/appointments/new`, `/dashboard/appointments/[id]`                                      |
|           | `/dashboard/repairs`, `/dashboard/repairs/[id]`                                                                               |

Dashboard routes are protected on the client by an auth guard, and the navigation and quick actions are filtered by role. All data is protected by the API.

---

## Getting started

### Requirements

- **Node.js 24** (`>=24.0.0 <25.0.0`, see `.node-version`)
- npm
- A MongoDB database (MongoDB Atlas works out of the box — the API builds a `mongodb+srv://` URI)
- For the full feature set: a Cloudinary account (car photos) and a Brevo account (emails)

### Install

```bash
git clone https://github.com/Vlad-Rzaiev/autoservice-formula1.git
cd autoservice-formula1
git checkout dev
npm install
```

Install once from the repository root — workspaces install everything.

### Configure

```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
```

Fill in the values — see [Environment variables](#environment-variables).

### Run

```bash
npm run dev
```

This builds `@autoservice/contracts`, starts it in watch mode, and starts the web app and the API.

| App      | URL                            |
| -------- | ------------------------------ |
| Frontend | `http://localhost:3000`        |
| API      | `http://localhost:7777`        |
| REST API | `http://localhost:7777/api/v1` |

Run one app only: `npm run dev:web` or `npm run dev:api`. Use `npm run dev:turbo` to run the frontend with Turbopack (the default dev server uses Webpack).

---

## Environment variables

### API — `apps/api/.env`

| Variable                                                               | Required | Description                                                                 |
| ---------------------------------------------------------------------- | :------: | --------------------------------------------------------------------------- |
| `NODE_ENV`                                                             |    —     | `development` (default), `test` or `production`                             |
| `PORT`                                                                 |    —     | HTTP port (default `7777`)                                                  |
| `MONGODB_USER`, `MONGODB_PASSWORD`                                     |    ✓     | Database credentials (URL-encoded automatically)                            |
| `MONGODB_URL`                                                          |    ✓     | Cluster host, e.g. `cluster0.xxxxx.mongodb.net`                             |
| `MONGODB_DB`                                                           |    ✓     | Database name                                                               |
| `CORS_ORIGINS`                                                         |    —     | Comma-separated allowed origins (default `http://localhost:3000`)           |
| `VERCEL_PROJECT_NAME`, `VERCEL_TEAM_SLUG`                              |    —     | Allow Vercel preview URLs of that project (`<project>-*-<team>.vercel.app`) |
| `JWT_ACCESS_SECRET`                                                    |    ✓     | Secret for signing access tokens (use a long random value)                  |
| `FRONTEND_URL`                                                         |    ✓     | Base URL used in links inside emails                                        |
| `BREVO_API_KEY`, `BREVO_FROM`                                          |    ✓     | Brevo API key and verified sender address                                   |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` |    ✓     | Cloudinary credentials                                                      |
| `CLOUDINARY_CAR_PHOTOS_FOLDER`                                         |    ✓     | Asset folder for car photos                                                 |

The API validates the database settings at startup and exits with a clear error if they are invalid. `JWT_ACCESS_SECRET` and the Cloudinary variables are required at import time, so the API will not start without them.

### Web — `apps/web/.env.local`

| Variable               | Description                                       |
| ---------------------- | ------------------------------------------------- |
| `NEXT_PUBLIC_API_URL`  | API base URL, e.g. `http://localhost:7777/api/v1` |
| `NEXT_PUBLIC_SITE_URL` | Public site URL, e.g. `http://localhost:3000`     |

Never commit real credentials or secrets.

---

## Scripts

### Root

| Command                                               | Description                                       |
| ----------------------------------------------------- | ------------------------------------------------- |
| `npm run dev`                                         | Contracts (watch) + web + API                     |
| `npm run dev:web` / `dev:api` / `dev:turbo`           | Run a single app / Turbopack                      |
| `npm run build`                                       | Build contracts → web → API                       |
| `npm run build:contracts` / `build:web` / `build:api` | Build a single package                            |
| `npm run start:api`                                   | Start the compiled API (`apps/api/dist`)          |
| `npm run typecheck`                                   | Build contracts, then type-check every workspace  |
| `npm run lint`                                        | ESLint in every workspace                         |
| `npm run test`                                        | Tests in every workspace                          |
| `npm run format` / `format:check`                     | Prettier (write / check)                          |
| `npm run verify`                                      | Format, lint, typecheck, test and build in one go |

### Per workspace

```bash
npm run test -w apps/api          # API integration tests
npm run test:watch -w apps/api
npm run test -w apps/web          # frontend unit tests
npm run test -w @autoservice/contracts
```

---

## Testing

- **API** — Vitest + Supertest against an isolated `mongodb-memory-server` instance. The database is wiped after every test, so tests never touch a real database. Covered areas include authentication and authorization middleware, appointments, cars, clients, repairs and repair items, the dashboard, services, completed works, password reset, CORS and request-id handling.
- **Contracts** — Vitest unit tests for service and error schemas.
- **Web** — Vitest + Testing Library (jsdom) for shared UI states, the language switcher, route helpers, the API error helper and the marketing services feature.

---

## Deployment

The two applications are deployed independently:

```text
Next.js frontend  →  Vercel
Express API       →  any Node.js 24 host  →  MongoDB Atlas
```

- Set `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_SITE_URL` for the frontend build.
- Set `CORS_ORIGINS` and `FRONTEND_URL` on the API to the production frontend origin.
- Because the frontend and the API live on different origins, production cookies are `Secure` + `SameSite=None` — the API must be served over **HTTPS**.
- Build and start the API with `npm run build:api` and `npm run start:api`.
- Use `/health/live` and `/health/ready` for platform health checks. The API shuts down gracefully on `SIGTERM`/`SIGINT`.
- Production URLs are not hardcoded in the API; they come from environment variables.

---

## Internationalization

- Locales: 🇵🇱 `pl`, 🇬🇧 `en`, 🇺🇦 `uk` (routing handled by `next-intl`)
- UI strings live in `apps/web/src/messages/{en,pl,uk}/*.json`, split by area (`auth`, `dashboard`, `marketing`, `services`, …) with identical keys in every locale
- Services, mechanics and completed works store their text in all three languages in the database
- Verification and password-reset emails are sent in the user's current locale

---

## Roadmap

### Done

- [x] npm workspaces monorepo with shared contracts
- [x] Multilingual public website (services, mechanics, completed works, warranty)
- [x] Authentication: registration, email verification, login, refresh, logout, password reset
- [x] Role-based access control with object-level checks
- [x] Protected dashboard with role-based navigation and summary counters
- [x] Clients, cars (with photo upload), appointments (with conflict detection)
- [x] Repair workflow with repair items and client approval
- [x] Centralized error handling, request logging, rate limiting, health checks
- [x] API integration tests on in-memory MongoDB

### In progress / planned

- [ ] Public booking flow (the `/booking` page is a placeholder)
- [ ] Contacts page form
- [ ] Repairs list page in the dashboard
- [ ] Mobile appointment cards
- [ ] Settings page
- [ ] Staff and user management UI (roles are currently changed in the database)
- [ ] Invoices
- [ ] Notifications
- [ ] Calendar view for appointments
- [ ] Dashboard charts and statistics
- [ ] Repair photo workflow (before/after photos are supported by the data model)
- [ ] Sitemap and `robots.txt`
- [ ] Frontend test coverage for the dashboard and authentication

---

## Author

**Vlad Rzaiev** — [GitHub](https://github.com/Vlad-Rzaiev)

## License

This project is developed as a portfolio and educational project. Check the repository for the current licensing terms before reusing the source code.
