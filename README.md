# Northstar ERP — demo

Beautiful ERP skeleton for a conference demo. No login, no real DB.

Data lives only in a server-side in-memory mock, behind a real service/repository
layering (`server/`, see AGENTS.md). Pages and Server Actions call services,
which enforce the business rules (order state machine, stock reservation,
one invoice per order, paying once). "Reset demo data" in the sidebar restores
the seed (one at-risk order, three overdue invoices, low-stock items).

Stack: Next.js (App Router) + TypeScript, plain CSS. No agent code yet —
that layer decides after the app exists.

```bash
npm install
npm run dev    # http://localhost:3000
npm run build && npm start
npm test       # service tests
```

Pages: Dashboard `/`, Orders `/orders`, Inventory `/inventory`,
Invoices `/invoices`, Customers `/customers`.

Note: in-memory mock resets on server restart. Fine for a local demo;
a deployed serverless instance may reset on cold start.
