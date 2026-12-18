# Rentalz

![Next.js](https://img.shields.io/badge/Next.js-App%20Router-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-06B6D4?logo=tailwindcss&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)

Rentalz is a full-stack vehicle rental web application built with Next.js, TypeScript, and PostgreSQL. Users can browse available vehicles, filter by location or category, view vehicle details, create an account, book vehicles, and manage reservations from a personal dashboard.

In addition to its core product features, this repository serves as a hands-on sandbox for implementing end-to-end DevOps practices—including containerization, CI/CD pipelines, infrastructure automation, and production deployments.

![Rentalz Hero](Screenshots/hero.png)

## Features

- **Vehicle browsing** — Explore vehicles with search/filtering, category selection, sorting, and availability views.
- **Vehicle details** — Dedicated vehicle pages with pricing and rental information.
- **Authentication** — Sign up, log in, log out, and session-based current-user handling.
- **Bookings** — Create and cancel vehicle bookings.
- **Dashboard** — View and manage your bookings in one place.
- **Locations** — Location-aware vehicle browsing.
- **Contact form** — Send messages directly through the app.
- **PostgreSQL-backed** — Application data is stored in Postgres, with schema initialization handled automatically by the app.

## Screenshots

### Vehicle Listings & Filtering
![Trending Vehicles](Screenshots/trending.png)

### Browse by Category
![Vehicle Categories](Screenshots/categories.png)

## DevOps Roadmap

- [x] **Local Containerization** — PostgreSQL service managed via Docker Compose
- [ ] **Application Containerization** — Multi-stage production `Dockerfile` for the Next.js app
- [ ] **Continuous Integration (CI)** — Automated linting, TypeScript checks, build verification, and container image builds
- [ ] **Infrastructure & Configuration** — Automated server provisioning and configuration management
- [ ] **Continuous Deployment (CD)** — Reverse proxy setup, TLS, and automated deployments
- [ ] **Observability** — Health checks, log aggregation, and resource monitoring

## Tech Stack

- **Framework:** [Next.js](https://nextjs.org/) (App Router), React, TypeScript
- **Styling:** [Tailwind CSS](https://tailwindcss.com/) + shadcn/ui-style components
- **Database:** [PostgreSQL](https://www.postgresql.org/) via [`pg`](https://node-postgres.com/)
- **Local Infrastructure:** Docker Compose

## Project Structure

```text
app/               # App Router pages and API routes
  api/             # Backend route handlers (auth, vehicles, bookings, locations, messages)
  vehicles/        # Vehicle listing and detail pages
  bookings/        # Booking flow
  dashboard/       # User dashboard
  login/           # Sign-in page
  signup/          # Sign-up page
components/        # Shared UI components
lib/               # Client helpers, auth utilities, DB access
types/             # Shared TypeScript types
public/            # Static assets
Screenshots/       # README preview images
docker-compose.yml
```

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (LTS recommended)
- [pnpm](https://pnpm.io/) (declared package manager)
- [Docker](https://www.docker.com/) (for the local PostgreSQL database)

### 1. Install dependencies

```bash
pnpm install
```

### 2. Configure environment variables

Create a local environment file from the example:

```bash
cp .env.example .env
```

Set your local credentials in `.env` (this file is gitignored and is the only place passwords are stored):

```env
POSTGRES_DB=rentalz
POSTGRES_USER=postgres
POSTGRES_PASSWORD=changeme
DATABASE_URL=postgres://postgres:changeme@localhost:5432/rentalz
```

`docker-compose.yml` reads the `POSTGRES_*` values from `.env`, and the Next.js app reads `DATABASE_URL` from the same file. Keep the password in both variables in sync.

### 3. Start the database

```bash
pnpm db:up
```

This starts a local PostgreSQL 16 container using `docker-compose.yml`.

### 4. Run the development server

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available Scripts

| Command | Description |
| --- | --- |
| `pnpm dev` | Start the Next.js development server |
| `pnpm build` | Create a production build |
| `pnpm start` | Start the production server |
| `pnpm db:up` | Start the local PostgreSQL container |
| `pnpm db:down` | Stop the local PostgreSQL container |
| `pnpm db:logs` | Follow PostgreSQL container logs |

## Environment Variables

| Variable | Description | Example |
| --- | --- | --- |
| `POSTGRES_DB` | Database created by the local Docker container | `rentalz` |
| `POSTGRES_USER` | Database user created by the local Docker container | `postgres` |
| `POSTGRES_PASSWORD` | Password for that user (keep it in `.env`, never commit it) | `changeme` |
| `DATABASE_URL` | PostgreSQL connection string used by the app | `postgres://postgres:changeme@localhost:5432/rentalz` |

## Database Notes

- The local Docker setup creates a `rentalz` database using the `POSTGRES_USER` and `POSTGRES_PASSWORD` values from `.env`.
- Database tables are initialized automatically by the app on first use (see `lib/db/client.ts`).

## Deployment

Rentalz is a standard Next.js application and can be deployed to any Node.js hosting platform or containerized infrastructure. Ensure the `DATABASE_URL` environment variable is configured in your deployment environment.

## License

No license file is currently included in this repository.
