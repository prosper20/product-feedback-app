# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
pnpm dev          # Start Next.js dev server (App Router)
pnpm build        # Production build
pnpm start        # Serve production build
pnpm lint         # ESLint (type-checked rules — requires a valid tsconfig project)
pnpm db:push      # Push Drizzle schema to Postgres (no migration files; drizzle-kit push:pg)
pnpm db:studio    # Open Drizzle Studio
```

There is no test suite. `pnpm` is the package manager (see `pnpm-lock.yaml`).

## Environment

Copy `.env.example` to `.env`. Requires Vercel Postgres vars (`POSTGRES_URL` etc. — `POSTGRES_URL` is what `drizzle.config.ts` reads) and Clerk keys (`NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`).

## Architecture

Next.js 14 App Router feedback board. Server Components fetch data; Server Actions mutate it. There is no API route layer — the client calls Server Actions directly.

**Three-layer data flow:**
- `src/db/` — Drizzle schema (`schema.ts`) and the singleton `db` client (`index.ts`, backed by `@vercel/postgres`). All tables are prefixed `feedback_app_*` via `pgTableCreator`; `drizzle.config.ts` filters on that prefix, so never create unprefixed tables.
- `src/data-access/` — the ONLY place that touches `db`. One file per entity (`feedbacks`, `comments`, `votes`, `users`). Read functions are wrapped in `unstable_cache` with cache tags (`'feedbacks'`, `'comments'`, `'votes'`); mutations are plain async functions.
- `src/app/**/actions.ts(x)` — `'use server'` Server Actions that orchestrate data-access calls, enforce auth, and call `revalidateTag`/`revalidatePath`. When you add or change a mutation, revalidate the matching tag or the read will serve stale data.

**Auth (Clerk):** `src/middleware.ts` protects `/feedback/new` and `/feedback/edit/*`. App users are mirrored into the local `users` table lazily — `getUserAction` in `src/app/actions.ts` creates a DB row from the Clerk user on first interaction. Server Actions call `currentUser()` and throw if unauthenticated.

**Routing conventions:**
- Route dirs use colocated `_components/` folders (underscore = not a route).
- Central route constants live in `src/lib/routes.ts` — use them instead of hardcoding paths.
- Key routes: `/` (suggestions list), `/roadmap`, `/feedback/[id]` (detail + comments), `/feedback/new`, `/feedback/edit/[id]`.

**Domain model:** `feedbacks` have a `category` and `status` (both Postgres enums defined in `schema.ts`). `comments` self-reference via `parentId` for one level of nested replies (loaded through the `ParentComment` relation in `getComments`). `votes` is a composite-PK join table (userId + feedbackId) enforcing one upvote per user; `giveVoteAction` checks for a duplicate before inserting and incrementing `feedbacks.upvotes`.

**Roadmap vs. suggestions:** both derive from a single `getFeedbacks()` call, then split client-side by status in `src/lib/utils.ts` (`getSuggestionsData` = status `suggestion`; `getRoadmapData` = everything else, plus per-status counts). The roadmap page calls `noStore()` for fresh data.

**Sorting/filtering:** the home feedback list is driven by URL search params, mapped through the `SortOption` enum (`src/types/index.ts`) inside `getFeedbacks`'s `orderBy`. Category filtering is also param-based; `'all'` means no filter.

## Types & validation

- Zod form schemas and their inferred types live in `src/types/form.ts`; enum options (`categoryArr`, `statusArr`) are re-exported from the Drizzle schema so DB enums and form validation stay in sync.
- Domain types: `S*` = inferred select row, `I*` = inferred insert row (from `schema.ts`); composed app types (`TFeedback`, `TComment`, `StatusData`) live in `src/types/index.ts`.

## Conventions

- SVGs are imported as React components via `@svgr/webpack` (configured in `next.config.mjs`).
- `@/*` path alias maps to `src/*`.
- `cn()` (clsx + tailwind-merge) in `src/lib/utils.ts` is the standard class-merging helper.
- Status colors are defined in `tailwind.config.ts` and consumed via `statusColors` in `src/lib/statuses.ts`.
- ESLint uses type-checked rules plus `eslint-plugin-drizzle` and Prettier-as-a-rule; prefer inline `type` imports (enforced).
