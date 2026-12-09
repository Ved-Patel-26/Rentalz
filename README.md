# Rentalz

Rentalz is a full-stack vehicle rental web app built with Next.js. It lets users browse available vehicles, filter by location/category, view vehicle details, create an account, book vehicles, and manage bookings from a personal dashboard.

## Features

- **Vehicle browsing** — Explore vehicles with search/filtering, category selection, sorting, and availability views.
- **Vehicle details** — Dedicated vehicle pages with pricing and rental information.
- **Authentication** — Sign up, log in, log out, and session-based current-user handling.
- **Bookings** — Create and cancel vehicle bookings.
- **Dashboard** — View and manage your bookings in one place.
- **Locations** — Location-aware vehicle browsing.
- **Contact form** — Send messages through the app.
- **PostgreSQL-backed** — Application data is stored in Postgres, with schema initialization handled by the app.

## Tech Stack

- [Next.js](https://nextjs.org/) (App Router) + React + TypeScript
- [Tailwind CSS](https://tailwindcss.com/) + shadcn/ui-style components
- [PostgreSQL](https://www.postgresql.org/) via [`pg`](https://node-postgres.com/)
- Docker Compose for local database setup

## Project Structure

```text
app/            # App Router pages and API routes
  api/          # Backend route handlers (auth, vehicles, bookings, locations, messages)
  vehicles/     # Vehicle listing/detail pages
  bookings/     # Booking flow
  dashboard/    # User dashboard
  login/        # Sign-in page
  signup/       # Sign-up page
components/     # Shared UI components
lib/            # Client helpers, auth utilities, DB access
types/          # Shared TypeScript types
public/         # Static assets
docker-compose.yml
```

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (LTS recommended)
- [pnpm](https://pnpm.io/) (the project declares `pnpm` as the package manager)
- [Docker](https://www.docker.com/) (for the local PostgreSQL database)

### 1. Install dependencies

```bash
pnpm install
```

### 2. Configure environment variables

Create a local environment file from the example:

```bash
cp .env.example .env.local
```

Update `.env.local` as needed:

```env
DATABASE_URL=postgres://postgres:postgres@localhost:5432/rentalz
```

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
| `DATABASE_URL` | PostgreSQL connection string used by the app | `postgres://postgres:postgres@localhost:5432/rentalz` |

## Database Notes

- The local Docker setup creates a `rentalz` database with the default `postgres` / `postgres` credentials.
- Database tables are initialized automatically by the app on first use (see `lib/db/client.ts`).

## Deployment

This is a standard Next.js application and can be deployed to platforms that support Node.js (for example, Vercel). Make sure the `DATABASE_URL` environment variable is configured in your deployment environment.

## License

No license file is currently included in this repository.
