# Deployment Guide — Japahub Feedback

How to deploy the Japahub Feedback portal (Next.js 14 App Router + Drizzle ORM + PostgreSQL + Clerk) to production.

- [Stack & how it runs](#stack--how-it-runs)
- [Production environment variables](#production-environment-variables)
- [Option A — Deploy to Vercel (recommended)](#option-a--deploy-to-vercel-recommended)
- [Option B — Any Node host / Docker](#option-b--any-node-host--docker)
- [Database: create the schema in production](#database-create-the-schema-in-production)
- [Clerk: production setup](#clerk-production-setup)
- [Make an account an admin](#make-an-account-an-admin)
- [Post-deploy smoke test](#post-deploy-smoke-test)
- [Notes & gotchas](#notes--gotchas)

---

## Stack & how it runs

- **Framework:** Next.js 14 (App Router). Pages fetch data in Server Components and mutate through Server Actions — there is **no separate API server** to deploy.
- **Rendering:** the feedback pages call `noStore()` / use `unstable_cache`, so they are **server-rendered on demand** (dynamic). The host must run the Next.js Node server (`next start`) — a purely static export will not work.
- **Database:** PostgreSQL accessed via `@vercel/postgres` (works with Vercel Postgres **and** Neon serverless). Schema is managed with Drizzle; all tables are prefixed `feedback_app_*`.
- **Auth:** Clerk (hosted sign-in modal). No custom auth server.

---

## Production environment variables

Only these three are **required** — they are the entire runtime configuration. Set them in your host's environment / secrets manager (never commit them).

| Variable | Required | Used by | Notes |
| --- | --- | --- | --- |
| `POSTGRES_URL` | ✅ | `@vercel/postgres` (runtime) and `drizzle.config.ts` (migrations) | Full Postgres connection string. Use the **pooled** connection for the app. Must include `?sslmode=require`. |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | ✅ | Clerk (browser + server) | Use the **production** key (`pk_live_…`). Exposed to the client (that's expected for a publishable key). |
| `CLERK_SECRET_KEY` | ✅ | Clerk (server only) | Use the **production** key (`sk_live_…`). Keep secret. |

**Notes**
- The code reads `POSTGRES_URL` directly (`drizzle.config.ts`); the Clerk keys are read automatically by the Clerk SDK from the environment. There are no other `process.env` reads in the app.
- `.env.example` also lists `POSTGRES_PRISMA_URL`, `POSTGRES_URL_NON_POOLING`, `POSTGRES_USER/HOST/PASSWORD/DATABASE`, etc. **These are not read by this app's code.** They only appear automatically if you use **Vercel Postgres** (Vercel injects the whole set) — harmless to have, but only `POSTGRES_URL` is functionally needed. If you run migrations with a driver that dislikes pooled URLs, keep a `POSTGRES_URL_NON_POOLING` around for that step (see below).
- No Clerk redirect URLs are needed — sign-in uses `mode="modal"` with a dynamic `forceRedirectUrl`.

Example (values illustrative):

```bash
POSTGRES_URL="postgresql://USER:PASSWORD@HOST-pooler.REGION.aws.neon.tech/DB?sslmode=require"
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY="pk_live_xxxxxxxxxxxxxxxxxxxx"
CLERK_SECRET_KEY="sk_live_xxxxxxxxxxxxxxxxxxxx"
```

---

## Option A — Deploy to Vercel (recommended)

Best fit — zero server config, and Next.js/`@vercel/postgres` are first-class.

1. **Push the repo** to GitHub/GitLab/Bitbucket.
2. In Vercel: **New Project → Import** the repo. Framework preset auto-detects **Next.js**.
3. **Build settings** (defaults are correct):
   - Install command: `pnpm install`
   - Build command: `pnpm build` (`next build`)
   - Output: `.next` (managed by Vercel)
4. **Database:**
   - Easiest: add **Vercel Postgres** (Storage tab) — it injects `POSTGRES_URL` and the related vars automatically.
   - Or use an external **Neon** DB and add `POSTGRES_URL` manually under **Settings → Environment Variables** (Production).
5. **Environment variables:** add `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY` (production Clerk keys) for the **Production** (and **Preview**, if you want previews to work) environments. Add `POSTGRES_URL` here too if not using Vercel Postgres.
6. **Deploy.** After the first deploy, **create the schema** in the production DB — see [Database](#database-create-the-schema-in-production).
7. Configure **Clerk** for your Vercel domain — see [Clerk](#clerk-production-setup).

> Pin the Node version if needed: Vercel **Settings → General → Node.js Version** (use 20.x). See [Notes](#notes--gotchas).

---

## Option B — Any Node host / Docker

Works on Render, Railway, Fly.io, a VPS, etc. You need a Node runtime that stays running.

**Build & start:**

```bash
pnpm install --frozen-lockfile
pnpm build          # next build
pnpm start          # next start — serves on $PORT (default 3000)
```

**Dockerfile (example):**

```dockerfile
FROM node:20-alpine AS base
RUN corepack enable
WORKDIR /app

FROM base AS deps
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

FROM base AS build
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# Build-time env: NEXT_PUBLIC_* must be present at build (baked into client bundle)
ARG NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
ENV NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=$NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
RUN pnpm build

FROM base AS runner
ENV NODE_ENV=production
COPY --from=build /app ./
EXPOSE 3000
CMD ["pnpm", "start"]
```

Provide `POSTGRES_URL`, `CLERK_SECRET_KEY`, and `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` at runtime (and the publishable key at **build** time too — see gotchas). For a smaller image you can enable Next.js `output: 'standalone'` in `next.config.mjs` and copy `.next/standalone`.

---

## Database: create the schema in production

The app expects the `feedback_app_*` tables to exist. Point Drizzle at the **production** `POSTGRES_URL` and push the schema **once** (and again whenever `src/db/schema.ts` changes).

```bash
# with production POSTGRES_URL exported in your shell / CI
pnpm db:push          # drizzle-kit push:pg — interactive confirm
```

- `db:push` is **interactive** (it asks to confirm). For **CI/non-interactive** environments, generate SQL and apply it instead:
  ```bash
  pnpm exec drizzle-kit generate:pg      # writes SQL to ./db/migrations
  # then apply ./db/migrations/*.sql to the DB with psql or your migration runner
  ```
- If the migration step (node-postgres `pg` driver) rejects a **pooled** URL or the `channel_binding=require` param, run it against the **non-pooling / direct** connection string (`POSTGRES_URL_NON_POOLING`) with just `?sslmode=require`. The running app keeps using the pooled `POSTGRES_URL`.
- Run this from a machine/CI that can reach the DB — Vercel's build step is **not** guaranteed network access to your DB, so prefer running migrations from CI or locally against the prod DB.

---

## Clerk: production setup

1. In the **Clerk Dashboard**, create/select a **Production** instance and copy its `pk_live_…` / `sk_live_…` into your env vars.
2. **Add your production domain(s)** (e.g. `feedback.japahub.com`, and your `*.vercel.app` preview domain if used) under the instance's allowed domains / origins.
3. Configure production DNS / CNAME records Clerk asks for (Clerk provisions its Frontend API on a subdomain for `pk_live` keys).
4. Set up the sign-in/sign-up options (email, social providers) you want — the app just opens Clerk's hosted modal.
5. `next.config.mjs` already whitelists `img.clerk.com` for user avatars (`images.remotePatterns`) — no change needed.

> Test (`pk_test_…`) keys work on `localhost` and `*.vercel.app` but are **not** for production traffic. Switch to `pk_live_…`/`sk_live_…` before going live.

---

## Make an account an admin

Admins can change feedback **statuses** (Suggestion / Planned / In-Progress / Live), see the **Admin** link + `/admin` dashboard, and edit/delete **any** feedback. Everyone else can only edit/delete their own feedback and can't change status.

The app decides who is an admin from the Clerk session claim `sessionClaims.metadata.role === 'admin'` (see `src/lib/auth.ts`), which is fed from the user's Clerk **public metadata**. Setting it up is two one-time dashboard steps:

### 1. Expose public metadata in the session token (once per Clerk instance)
By default the session token does **not** include public metadata, so the role check would always fail. Add it once:

1. Clerk Dashboard → **Configure → Sessions → Customize session token** (Edit).
2. Add this claim and save:
   ```json
   {
     "metadata": "{{user.public_metadata}}"
   }
   ```

Do this for **each** instance you use (Development and Production are separate).

### 2. Flag a specific user as admin
1. Clerk Dashboard → **Users** → open the user you want to promote.
2. **Metadata → Public metadata → Edit**, set:
   ```json
   {
     "role": "admin"
   }
   ```
   Save. (Use **public** metadata — not private/unsafe — because the app reads it from the session token.)
3. Have that user **sign out and back in** (or wait for the session to refresh) so the new claim is in their token.

### Verify
Signed in as that user: the **Admin** link appears in the header, `/admin` loads the full feedback list with per-row status dropdowns, and the Edit Feedback form shows the **Update Status** field. To revoke, remove the `role` key from the user's public metadata.

> Tip: to grant admin programmatically instead of via the dashboard, use the Clerk Backend API / SDK: `clerkClient.users.updateUserMetadata(userId, { publicMetadata: { role: 'admin' } })`.

---

## Post-deploy smoke test

After deploying and pushing the schema:

1. Load `/` → the board renders (empty until feedback is submitted), teal Japahub theme, white header with logo.
2. Load `/roadmap` → columns render (Planned / In-Progress / Live).
3. Click **Sign In** → Clerk modal opens and authenticates on your production domain.
4. **Add Feedback** (`/feedback/new`, protected) → submit with a category (e.g. *Opportunities*) → it appears on the board; **upvote** works; open it and **add a comment**.
5. Check host logs for no `POSTGRES_URL` / Clerk "Missing publishable key" errors.

---

## Notes & gotchas

- **Node version:** build/run on **Node 20.x LTS**. Node 24 works locally but is newer than Next 14.2.0 targets; 20.x is the safe production choice. (`package.json` has no `engines` field — pin it on the host, or add one.)
- **`NEXT_PUBLIC_` vars are baked in at build time.** `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` must be present during `next build`, not just at runtime — set it in the build environment (Vercel does this automatically; for Docker pass it as a build ARG).
- **pnpm build scripts:** `pnpm-workspace.yaml` records build-script approvals (`allowBuilds`) so `pnpm install` / `pnpm build` don't fail with `ERR_PNPM_IGNORED_BUILDS` on pnpm 10+. Keep this file. If your CI still prompts, run `pnpm approve-builds` or set `--config.confirmModulesPurge=false` as appropriate.
- **Line endings:** Prettier is set to `endOfLine: 'auto'` so `pnpm lint` (run during `pnpm build`) passes on both CRLF and LF checkouts — relevant if you build on Windows CI.
- **Database region:** for lowest latency, host the app and the Postgres DB in the **same region** (e.g. Vercel + Neon both in `us-east-1`). Serverless Postgres + serverless functions across regions adds noticeable latency per query.
- **Secrets:** `.env` is gitignored — never commit it. Rotate the Clerk secret and DB password if they were ever shared in plaintext (e.g. in chat or a ticket).
- **Migrations & data:** changing enum values in `src/db/schema.ts` (e.g. feedback categories) requires a migration against a live DB with data — plan an `ALTER TYPE ... ADD VALUE` path rather than a drop/recreate once real feedback exists.
- **Caching:** reads use Next cache tags (`feedbacks`, `comments`, `votes`) invalidated by Server Actions via `revalidateTag`/`revalidatePath`. No external cache/Redis to provision.
