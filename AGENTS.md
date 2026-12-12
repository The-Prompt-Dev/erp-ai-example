# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

`CLAUDE.md` is a symlink to `AGENTS.md`. Edit either; the Next.js block below is written by `next dev`, so keep it intact.

## Commands

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
npm test           # vitest, service-level tests only
npx vitest run -t "cancel restocks"   # single test by name
npx tsc --noEmit
```

No linter is configured.

## Architecture

Conference-demo "Northstar ERP": Next.js App Router + TypeScript, plain CSS, no auth, no real DB. The backend is built like a real app on mocked data, so a real database or an agent can be added without touching pages. Path alias `@/*` maps to the repo root.

**Layering (one rule: pages and Server Actions only call services):**

```
app/*/page.tsx  ─┐
lib/actions.ts  ─┴→ getServices()  →  server/<domain>/service.ts  →  repository (interface)  →  in-memory impl
```

- `server/<domain>/` for `orders`, `invoices`, `inventory` (products), `customers`, `activity`, plus read-only `dashboard`. Each holds `schema.ts` (types + zod input schemas + pure helpers), `repository.ts` (interface + in-memory impl) and `service.ts`.
- **Services** are `createXService(repos)` factories returning plain async functions `(ctx, input) => view`. Input is `unknown` and parsed with the exported zod schema, so each function is a ready-made tool signature. They return view objects with joins done (e.g. `OrderView.customer`), so pages never join.
- **`Ctx`** is `{ actor: "user" | "agent", now }`. Pass `getCtx()` from the edge. Never call `new Date()` inside a service; use `ctx.now`.
- **Errors:** services throw `DomainError` subclasses (`server/shared/errors.ts`). `lib/actions.ts` turns them into `{ error }` for `components/ActionForm.tsx` (`useActionState`); anything else rethrows.
- **Wiring:** `server/container.ts` builds the repos from `server/seed.ts` and keeps them on `globalThis` (survives dev hot reload). `server/index.ts` is the only import for app code (`getServices`, `getCtx`, `DomainError`, `resetDemoData`). Tests use `createContainer(buildSeed(now))` for a fresh store.
- Repositories copy on read and write, so mutating a returned object does nothing until `save()`.

**Domain rules (live in services, covered by `server/services.test.ts`):**
- Money is integer cents; format with `lib/format.ts` only at the edge.
- Orders have lines `{sku, quantity, unitPriceCents}`; the total is derived. Status moves follow `TRANSITIONS` in `orders/schema.ts`.
- Creating an order reserves stock (all or nothing, `InsufficientStock`). Cancelling is only possible before Shipped and never with a Paid invoice. It restocks and voids an unpaid invoice.
- One invoice per order, for the order total. "Overdue" (invoice) and "At risk" (order) are derived from dates and `ctx.now`, never stored.
- Every mutation appends to the activity log with `ctx.actor`.
- Seed dates are relative to now. State resets on server restart, and serverless instances don't share it.

**Agent (`agent/`, panel `components/AgentPanel.tsx`, actions `lib/agent-actions.ts`):** OpenAI Agents SDK; `agent/model.ts` uses `OPENAI_API_KEY` (Responses API) or falls back to `OPENROUTER_API_KEY`. Tools in `agent/tools.ts` wrap the services and call them with `getCtx("agent", role)`, so they inherit business rules, permissions (`server/shared/permissions.ts`) and the activity log. Write tools never run directly: they create a proposal (`agent/approvals.ts`) that a person approves in the panel. External content goes through `agent/guardrails.ts`. RAG over `docs/politicas` (`agent/rag.ts`) and skills in `skills/*/SKILL.md` (`agent/skills.ts`). Each branch `paso-N` is one step of the talk; `agent/paso.ts` names it.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
