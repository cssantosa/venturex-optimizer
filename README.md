# VentureX Transfer Optimizer

**Purpose:** Help you compare **Capital One miles** when planning **US → international** trips, with a focus on **business class** cash fares from live search and how they stack up against **airline transfer partners** (ratios, promos, and optional award observations). I made this using Cursor within a day because I have the VentureX card and want to see if it's possible to fly to Asia in business class.

## What it does

- **Partner directory** — Active partners, transfer ratios, and in-window bonuses from Supabase (`transfer_partners`, `transfer_promotions`).
- **Flight search** — Live Google Flights–style results via **SerpAPI**, proxied through a **Supabase Edge Function** so your API key stays server-side. Metro airports (e.g. Dallas → DFW/DAL) can be searched together. Not all airports exist within it
- **Value hints** — For each result, shows transfer-oriented options using `partner_value_ranges` (cpp range + single `transfer_multiplier`) and, when present, **observed** award miles from `award_price_observations`.

Always confirm transfer rules and promos on [Capital One’s transfer partner page](https://www.capitalone.com/learn-grow/money-management/venture-miles-transfer-partnerships/) before moving miles.

For **current month transfer bonuses** across programs (including Capital One when listed), see [Frequent Miler — Current point transfer bonuses](https://frequentmiler.com/current-point-transfer-bonuses/). Use it to update `transfer_promotions` in Supabase; verify anything critical in your Capital One account before transferring.

## Run locally

```bash
npm install
npm run dev
```

## Environment (`.env.local`)

```bash
VITE_SUPABASE_URL=https://<project>.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=<anon_or_publishable_key>
VITE_SUPABASE_ANON_KEY=<anon_key_if_your_edge_function_requires_bearer>
```

## Supabase: live flights (SerpAPI)

1. Deploy the function:

```bash
supabase functions deploy serpapi-flight-search
```

2. Set the secret:

```bash
supabase secrets set SERPAPI_API_KEY=your_serpapi_key
```

3. If the function uses JWT verification, align with your project (e.g. `verify_jwt` in function config) and use the matching key in the client.

If live search fails or returns no rows, the app can fall back to **local mock routes** for demos.

## Optional data tables

- **`partner_value_ranges`** — Per partner + cabin: `cpp_min`, `cpp_max`, `transfer_multiplier` (airlines only recommended).
- **`award_price_observations`** — Route + cabin + partner: observed `miles_required` (and optional `taxes_and_fees`) for hybrid “observed vs modeled” rows in search results.

Seed and manage these in the Supabase SQL editor; RLS should allow `select` for the keys your app uses.

## Stack

React (Vite) + TypeScript + Tailwind, Supabase (Postgres + Edge Functions), SerpAPI for flight pricing.
