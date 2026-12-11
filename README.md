# Northstar ERP — demo

Beautiful ERP skeleton for a conference demo. No login, no real DB.

Data lives only in a server-side in-memory mock (`lib/db.ts`). Server Actions
in `lib/actions.ts` mutate it: order status, stock +/−, mark invoice paid,
and "Reset demo data" in the sidebar restores the seed (one at-risk order,
three overdue invoices, low-stock items).

Stack: Next.js (App Router) + TypeScript, plain CSS. No agent code yet —
that layer decides after the app exists.

```bash
npm install
npm run dev    # http://localhost:3000
npm run build && npm start
```

Pages: Dashboard `/`, Orders `/orders`, Inventory `/inventory`,
Invoices `/invoices`, Customers `/customers`.

Note: in-memory mock resets on server restart. Fine for a local demo;
a deployed serverless instance may reset on cold start.
