# Evently — Event Ticket Booking System

A full-stack event discovery and ticket booking SPA built with React, TypeScript, Express, PostgreSQL and Prisma. It supports customer registration/login, event search, seat inventory, bookings, cancellations, and administrator event management.

## Repository layout

```text
/backend
  /prisma       Prisma schema and admin seed
  /src
    /config     Environment and Prisma client
    /controllers HTTP request handlers
    /middleware JWT authorization and centralized errors
    /repositories Database access
    /routes      API route definitions
    /services    Business rules and transactional workflows
    /validators  Zod request schemas
  /tests        Jest unit tests
/frontend
  /src
    /components Shared layout and event card
    /context     Authentication state
    /pages       Explore, auth, bookings and admin screens
    /services    API client
    /test        Vitest setup
/prompts        AI usage and review notes
```

## Requirements

- Node.js 20.19+ (Node 22 recommended)
- npm 10+
- PostgreSQL 15+

## Local setup

1. Clone the repository and install dependencies:

   ```bash
   npm install
   ```

2. Create a PostgreSQL database named `event_booking`.

3. Copy `.env.example` to `backend/.env` and set a strong `JWT_SECRET`, database URL, and administrator credentials. Copy `frontend/.env.example` to `frontend/.env` and set `VITE_API_URL` if the API is not running at the local default. Never commit either `.env` file.

4. Generate the Prisma client, apply the development migration and seed the administrator:

   ```bash
   npm run prisma:generate --workspace backend
   npm run db:migrate --workspace backend
   npm run db:seed --workspace backend
   ```

5. Start the API and SPA in separate terminals:

   ```bash
   npm run dev:backend
   npm run dev:frontend
   ```

   API: `http://localhost:4000` (health check: `/health`)
   SPA: `http://localhost:5173`

The administrator is created from `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` in `.env`. The seed script upserts the account and assigns the ADMIN role. Change the seed password before exposing the deployment publicly.

## Environment variables

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | Signing key (at least 24 characters; use a long random value) |
| `JWT_EXPIRES_IN` | Token lifetime, e.g. `1d` |
| `PORT` | API port (default 4000) |
| `CLIENT_URL` | Allowed browser origin |
| `ADMIN_NAME` | Seed administrator display name |
| `ADMIN_EMAIL` | Seed administrator email |
| `ADMIN_PASSWORD` | Seed administrator password |
| `VITE_API_URL` | Frontend API base URL |

## API overview

All `/api` routes except `/api/auth/register` and `/api/auth/login` require `Authorization: Bearer <token>`.

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register a customer |
| POST | `/api/auth/login` | Public | Login and receive JWT |
| POST | `/api/events` | Admin | Create event |
| GET | `/api/events` | Authenticated | List upcoming events |
| GET | `/api/events/search` | Authenticated | Search by name, venue, category, date and price |
| PUT | `/api/events/:id` | Admin | Update event |
| DELETE | `/api/events/:id` | Admin | Delete event without bookings |
| POST | `/api/events/:id/book` | Authenticated | Book tickets: `{ "tickets": 2 }` |
| POST | `/api/events/:id/add-seats` | Admin | Add inventory: `{ "seats": 50 }` |
| GET | `/api/bookings/me` | Authenticated | List own bookings |
| POST | `/api/bookings/:id/cancel` | Owner | Cancel an eligible booking |

Prices are integer paise throughout the API and database. The UI formats them as rupees. Duplicate event codes return HTTP 409. Validation failures return HTTP 400. Booking/cancellation use serializable database transactions; inventory decrements use a conditional database update and transaction conflicts are retried a bounded number of times.

## Tests and coverage

Backend tests use Jest and Supertest is included for HTTP-level test additions. Frontend tests use Vitest, React Testing Library and jsdom.

Run:

```bash
npm test
npm run test:coverage --workspace backend
npm run test:coverage --workspace frontend
npm run build
```

**Execution status in the authoring environment:** Jest and Vitest could not execute because npm dependency installation was blocked by DNS/network failure (`EAI_AGAIN registry.npmjs.org`). A syntax-only parse of 37 TypeScript/TSX files completed with zero syntax diagnostics, but this is not a type-check or passing test run. No test count, coverage percentage, or successful production build is claimed. Run the commands above in a network-enabled environment after `npm install`; replace this note with the real command output before submission.

See [`TEST_REPORT.md`](./TEST_REPORT.md) for the actual verification attempts and outstanding checks.

## Screenshots

No application screenshots are included yet. Capture real screenshots after running the app locally and add them under `docs/screenshots/`. Recommended views: Explore dashboard, search results, login, My Bookings, Admin event form and Admin event list. Do not use mockups or generated images as evidence of a running application.

## Deployment

A typical deployment uses a managed PostgreSQL database, one Node API service, and a static frontend host.

1. Provision PostgreSQL and set a private `DATABASE_URL` on the API host.
2. Set `JWT_SECRET`, `JWT_EXPIRES_IN`, `CLIENT_URL`, and the admin seed variables in the API environment.
3. Build the backend with `npm run build --workspace backend` and run database migrations using the deployment migration workflow (`prisma migrate deploy`).
4. Run the seed script once with a strong administrator password, then remove or rotate any bootstrap credentials.
5. Deploy the API with `npm run start --workspace backend`.
6. Build the frontend with `VITE_API_URL` pointing to the deployed API's `/api` endpoint, then publish the generated `frontend/dist` directory.
7. Configure HTTPS, restrictive CORS origins, database backups, application logging, and secret rotation. Do not expose database credentials or JWT secrets in frontend variables.

Before production use, add rate limiting, email verification/password reset, structured audit logging, and an operational monitoring policy.

## My AI Usage

AI assistance was used for:

- Scaffolding the monorepo and TypeScript configurations.
- Drafting the Prisma data model, API layers, validation schemas and business services.
- Drafting the React screens, shared components and responsive styles.
- Drafting initial automated tests and project documentation.
- Identifying follow-up verification and deployment tasks.

**My reflection:**



## Assessment checklist

- [ ] Install dependencies successfully.
- [ ] Apply migrations to a real PostgreSQL instance.
- [ ] Run the full backend and frontend test suites; fix any failures.
- [ ] Generate and review real coverage reports.
- [ ] Run production builds and manually test all API flows.
- [ ] Capture real screenshots and add them to `docs/screenshots/`.
- [ ] Deploy API and SPA; verify CORS, authentication and database connectivity.
- [ ] Review the generated Git history and complete the reflection above.
