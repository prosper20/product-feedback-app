# Japahub Feedback

The feedback portal for [Japahub](https://japahub.com) — where the Japahub community shares ideas, reports bugs, upvotes suggestions, and follows what the team is building on the roadmap.

### Tech Stack
- [Next.js](https://nextjs.org/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Drizzle ORM](https://drizzle-orm.com/)
- [PostgreSQL](https://www.postgresql.org/)
- [Clerk](https://clerk.dev/)
- [React Hook Form](https://react-hook-form.com/)
- [TypeScript](https://www.typescriptlang.org/)

## Getting Started

### Prerequisites
- **Node.js** 18.17+ (tested on Node 20 and 24)
- **pnpm** (`npm install -g pnpm`)
- A **PostgreSQL** database — a serverless [Neon](https://neon.tech/) or [Vercel Postgres](https://vercel.com/storage/postgres) instance works out of the box with the `@vercel/postgres` driver.
- A **[Clerk](https://clerk.dev/)** application for authentication.

### 1. Install dependencies
```bash
pnpm install
```

### 2. Configure environment variables
Copy the example file and fill in your own values:
```bash
cp .env.example .env
```
The app only requires these keys:

| Variable | Where to get it |
| --- | --- |
| `POSTGRES_URL` | Your Neon / Vercel Postgres connection string |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk dashboard → API Keys |
| `CLERK_SECRET_KEY` | Clerk dashboard → API Keys |

### 3. Create the database schema
Push the Drizzle schema (creates the `feedback_app_*` tables):
```bash
pnpm db:push
```
Optionally inspect the database with Drizzle Studio:
```bash
pnpm db:studio
```

### 4. Run in development
```bash
pnpm dev
```
Open [http://localhost:3000](http://localhost:3000).

### Build & run for production
```bash
pnpm build   # create an optimized production build
pnpm start   # serve the build on http://localhost:3000
```

### Deployment
See **[docs/DEPLOYMENT.md](./docs/DEPLOYMENT.md)** for full deployment steps (Vercel or any Node host), the production environment variables needed, database/Clerk setup, and deployment notes.

### Useful commands
```bash
pnpm lint        # run ESLint + Prettier checks
pnpm db:studio   # open Drizzle Studio
```

### Notes
- **pnpm build scripts** — build-script approvals for optional dependencies are recorded in `pnpm-workspace.yaml` so `pnpm install` and `pnpm <script>` run without prompting. Run `pnpm approve-builds` if you later need one of them built.
- **Windows line endings** — Prettier is configured with `endOfLine: 'auto'` so `pnpm lint` / `pnpm build` pass regardless of CRLF vs LF checkouts.

