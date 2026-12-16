# telsync-admin

Next.js (App Router) + React 19 + TypeScript + Tailwind CSS v4.

## Commands

- `pnpm dev` - development server on http://localhost:3000
- `pnpm build` / `pnpm start` - production build and server
- `pnpm typecheck` - generate route types, then run TypeScript
- `pnpm format` - oxfmt

## Project structure

- `src/app/layout.tsx` - root layout: fonts, metadata, toast provider
- `src/app/globals.css` - Tailwind import and all component CSS
- `src/app/(admin)/` - pages that share the sidebar/topbar shell; the group name is not part of the URL
- `src/app/login/` - sign-in page, outside the shell
- `src/components/ui/` - shared primitives (Button, Icon, Modal, Status, ...)
- `src/components/layout/app-shell.tsx` - sidebar, topbar and mobile navigation
- `src/components/features/` - interactive client components, one per screen area
- `src/data/` - mock data; replace with real data fetching
- `src/lib/navigation.ts` - navigation items and breadcrumb titles

## Conventions

- Pages are Server Components. Put `"use client"` on the smallest component that needs state or events.
- Navigate with `<Link>` (or `ButtonLink`), not click handlers.
- Show toasts with `useToast()`.
- Export components as default exports and import through the `@/` alias.
- CSS outside a cascade layer overrides Tailwind utilities. Put global element styles inside `@layer base`.

## Placeholders

- There is no authentication. `/login` accepts anything and admin routes are public.
- Forms and actions only show toasts; nothing is saved.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
