# ShopLedger

## Stack

Node.js with Express and `body-parser`; a static browser UI in HTML/CSS/vanilla JavaScript; JSON file persistence in `data/db.json`.

## Module map

- `routes/products.js` — reads products and active coupons.
- `routes/orders.js` — lists, creates, and cancels orders.
- `routes/customers.js` — lists customers and records settlements.
- `routes/reports.js` — serves dashboard, GST reconciliation, pricing preview, and export endpoints.
- `lib/coupons.js` — normalizes, validates, calculates, and lists coupons.
- `lib/dates.js` — formats and normalizes dates and returns fiscal years.
- `lib/inventory.js` — finds products and checks, reserves, releases, and summarizes inventory.
- `lib/invoice.js` — computes invoice figures and renders invoice HTML.
- `lib/ledger.js` — manages customer balances, Khata charges, reversals, and settlements.
- `lib/orders.js` — adds, gets, cancels, and lists orders.
- `lib/pricing.js` — computes subtotals, discounts, GST totals, and line breakdowns.
- `lib/reports.js` — computes dashboard summary and GST reconciliation data.
- `lib/store.js` — reads, writes, and appends audit entries to the JSON database.
- `lib/tax.js` — resolves GST rates and splits CGST/SGST.

## Commands

```sh
node server.js
node --test
```

## Rules

1. Write characterization tests before changing behaviour.
2. Change only the module(s) the ticket is about.
3. Tests never read or write `data/db.json`; they use in-memory data.
4. Add no dependencies.
5. Make the smallest fix that works.

## Current ticket

Invoice total and GST breakdown do not match what the customer was billed.

Allowed files: `lib/invoice.js` (`lib/tax.js` only if truly needed).
