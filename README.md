<div align="center">

<a href="https://github.com/dev-nobre/EmberDesk/actions/workflows/ci.yml"><img src="https://github.com/dev-nobre/EmberDesk/actions/workflows/ci.yml/badge.svg" alt="CI" /></a>
<img src="https://img.shields.io/badge/Status-In%20Development-f97316?style=flat-square" />
<img src="https://img.shields.io/badge/Version-0.1.0-853DD8?style=flat-square" />
<img src="https://img.shields.io/badge/License-MIT-22c55e?style=flat-square" />

<br/><br/>

# 🔥 EmberDesk

**A multi-tenant helpdesk and ticketing system for IT support companies.**

</div>

---

## Overview

EmberDesk is being built for IT companies that provide support to several clients. Each IT company (tenant) has its own isolated workspace with a `super_admin`, admins and agents. Tickets and assets belong to a client, and an agent linked to specific clients only sees their data.

The project is in active development. This README describes only what exists today; planned work is listed in the [roadmap](#roadmap).

---

## What works today

**Backend (REST API)**

- Company registration with a `super_admin` account (enabled only when `ALLOW_COMPANY_REGISTRATION=true`), login, `GET /me` logout and password change. The session is a JWT in an `HttpOnly`, `SameSite=Lax` cookie (persistent for 7 days with "remember me", otherwise a browser-session cookie); unsafe requests require the `X-Requested-With: EmberDesk` header and an allowed `Origin`. Changing the password or deactivating a user revokes existing sessions
- Roles `super_admin`, `admin` and `agent`, with route-level restrictions
- Company settings: `GET /api/company` and `PATCH /api/company` (super_admin only) for the name and the IANA time zone; the slug never changes
- Multi-tenant isolation by a `company` field on every document
- Users: list, create, update and deactivate (super_admin manages admins and agents, admin manages agents, nobody deactivates themselves); an agent's linked customers can be replaced in a single update, only with customers of the same company
- Customers: list (with the number of unresolved tickets), read (admins also see the linked agents), create, update, deactivate, link and unlink agents
- Assets: list, read, create, update and delete, with the machine user (free text) and a responsible team member who must handle the asset's customer; each asset gets a client token (shown once, stored only as a SHA-256 hash, regenerable) for a public, rate-limited update route reserved for a future desktop client
- Categories: two-level hierarchy per company with colour and default priority, case- and accent-insensitive unique names among siblings; every new company (and the seed) starts with a preset set. Admins create, rename and deactivate them
- Ticket statistics (`GET /api/tickets/stats`) within the user's scope; "resolved today" uses the company's time zone (default `America/Sao_Paulo`)
- Tickets: sequential number per company (atomic counter), server-side search (every term must match title, description, customer, requester, category or `#number`, ignoring accents and case), filters by status, priority, category (including subcategories), assignee and customer, counts per status, "assume", comments, rating, first-response and resolution timestamps (reopening clears the resolution and its rating)

**Frontend**

- Tailwind design tokens and shared UI components (buttons, fields, badges, avatars, accessible modal, pagination, table, toasts)
- Lazy-loaded routes, error boundary and 404 page
- Interface in English and Portuguese (Brazil): follows the browser language, with a switcher on the login page, the sidebar and Settings; dates follow the chosen language. API error messages are in Portuguese
- Keyboard and screen-reader basics: labelled fields, skip link, visible focus, focus-trapped modal, reduced motion

- Login page
- Dashboard with clickable statistic cards (open, in progress, resolved today, unassigned, assigned to me, critical, average first response) and recent tickets
- Tickets list with status tabs and counts, search and filters kept in the URL, category column, and a "new ticket" modal with two-level category, suggested priority and optional asset of the selected customer
- Ticket detail page: properties, assume, comments and rating
- Team page (admins only): members, roles, status and the customers each agent handles
- Settings page: account details, password change (signs out the other sessions) and company name and time zone
- Customers list with accent-insensitive search and a "new customer" modal; customer page with tickets, assets, linked agents, edit and deactivate
- Assets grid with search and filters; create and edit modal with responsible member; the client token is shown once after creation or regeneration

**Known limitations**

- Reports, knowledge base, notifications and settings pages do not exist yet; the sidebar only lists the pages that exist.
- Search uses a regular expression over a denormalized field; it is fine for small volumes but should move to a text index as data grows.

---

## Tech Stack

| Layer    | Technology                                                   |
| -------- | ------------------------------------------------------------ |
| Frontend | React 19, Vite 8, Tailwind CSS 4, React Router 7, Axios      |
| Backend  | Node.js (ESM), Express 4, Mongoose 9, jsonwebtoken, bcryptjs |
| Database | MongoDB Atlas (free tier)                                    |
| Icons    | Lucide React                                                 |
| Tooling  | ESLint, Prettier, node:test, Playwright, Axe                 |

---

## Project Structure

```
EmberDesk/
├── frontend/          # React + Vite application
│   └── src/
│       ├── components/
│       ├── contexts/
│       ├── hooks/
│       ├── pages/
│       └── services/
├── backend/           # Node.js + Express API
│   └── src/
│       ├── controllers/
│       ├── middleware/
│       ├── models/
│       └── routes/
└── docs/              # Privacy and security notes
```

---

## Getting Started

### Prerequisites

- Node.js 24 or newer
- A MongoDB database (MongoDB Atlas free tier works). Use the standard `mongodb://` connection string with the host list; SRV (`mongodb+srv://`) lookups are blocked on some networks.

### Installation

```bash
git clone https://github.com/dev-nobre/EmberDesk.git
cd EmberDesk
npm ci
cd backend
npm ci
cd ../frontend
npm ci
```

### Environment

Copy `backend/.env.example` to `backend/.env` and fill in your own values. Never commit the `.env` file. The API validates the variables at start-up and exits with the names of the invalid ones (values are never printed).

| Variable                     | Description                                                                          |
| ---------------------------- | ------------------------------------------------------------------------------------ |
| `PORT`                       | API port (default `5000`)                                                            |
| `MONGO_URI`                  | MongoDB connection string                                                            |
| `JWT_SECRET`                 | Long random secret used to sign the tokens                                           |
| `ALLOW_COMPANY_REGISTRATION` | `true` enables `POST /api/auth/register`; keep `false` in production                 |
| `TRUST_PROXY`                | Number of reverse proxies in front of the API (`0` locally, `1` behind a host proxy) |

### Seed

After filling the `SEED_*` variables, create the demo company and its `super_admin`. Running it again does not duplicate anything and never resets the password.

```bash
# backend/
npm run seed
```

### Running

```bash
# backend/
npm run dev

# frontend/
npm run dev
```

- Frontend: `http://localhost:5173` (open this one; Vite proxies `/api` to the API, so the session cookie stays on the same origin)
- API: `http://localhost:5000` (health check at `/api/health`, which also pings the database)

### Scripts

| Folder      | Script                 | Description                                                                   |
| ----------- | ---------------------- | ----------------------------------------------------------------------------- |
| root        | `npm run format`       | Format the repository with Prettier                                           |
| root        | `npm run format:check` | Check formatting                                                              |
| `backend/`  | `npm run dev`          | Start the API with `node --watch`                                             |
| `backend/`  | `npm start`            | Start the API                                                                 |
| `backend/`  | `npm run lint`         | Lint the backend                                                              |
| `backend/`  | `npm test`             | Run the API tests (in-memory MongoDB)                                         |
| `backend/`  | `npm run seed`         | Create the demo company, its `super_admin` and preset categories (idempotent) |
| `frontend/` | `npm run dev`          | Start the Vite dev server                                                     |
| `frontend/` | `npm run build`        | Production build                                                              |
| `frontend/` | `npm run lint`         | Lint the frontend                                                             |
| `frontend/` | `npm run test:e2e`     | Playwright end-to-end and accessibility (Axe) tests against an in-memory API  |

---

## Roadmap

- [x] Multi-tenant authentication (JWT) and role-based access control
- [x] Ticket CRUD with comments and ratings
- [x] Customer and asset management (basic)
- [ ] Input validation, rate limiting, security headers and automated tests
- [x] Cookie-based session (`HttpOnly`)
- [x] Hierarchical ticket categories with default priority
- [x] Ticket detail page and server-side search
- [x] Dashboard statistics ("resolved today")
- [ ] Team management, branches and groups
- [ ] Knowledge base with Markdown editor
- [ ] Reports and notifications
- [x] Settings
- [ ] Privacy policy, cookie policy and terms of use
- [ ] CI and deployment
- [ ] Desktop client and end-user portal (phase 2)
- [ ] Light mode and responsive layout (phase 2)

---

## Deploy (Vercel)

The repository deploys as a single Vercel project: the frontend is served as static files and the API runs as one Vercel Function (`api/index.mjs` → `backend/src/serverless.js`), both on the same domain, so the session cookie and the CSRF origin check work unchanged. `vercel.json` holds the build, the rewrites and the security headers of the static site.

1. Import the GitHub repository in Vercel, keeping the root directory as `./` (the settings come from `vercel.json`).
2. Add the environment variables (Production): `MONGO_URI`, `JWT_SECRET` (a new random value, different from the local one), `CORS_ORIGINS` (optional on Vercel: the production domain is always allowed; list extra origins here, comma separated), `TRUST_PROXY=1` and `ALLOW_COMPANY_REGISTRATION=false`.
3. In MongoDB Atlas → Network Access, allow `0.0.0.0/0`: Vercel Functions have no fixed IP, so access relies on the database user and its password.
4. Deploy, then open `/api/health`: it should answer `{"status":"ok"}`.

Preview deployments use other domains, so signing in there is refused by the origin check unless their URL is added to `CORS_ORIGINS`.

Every pull request and every push to `main` runs, on GitHub Actions: Prettier check, backend lint and API tests (in-memory MongoDB), frontend lint and build, `npm audit` of production dependencies, and the Playwright + Axe end-to-end suite. No secret is needed: the tests never touch a real database.

## Documentation

- [Privacy notes](docs/privacy.md)
- [Security notes](docs/security.md)

---

## License

This project is licensed under the [MIT License](LICENSE).

---

<div align="center">

Built by [Gustavo Nobre](https://github.com/dev-nobre)

</div>
