# 貓有煮意 MEOW!DEA — Weekly Meal Planner

**Live:** https://zhuyi-rho.vercel.app — click **免登入試用 Demo** on the login page to try it without an email.

A meal-planning web app built for a real user: my friend Sherry, who cooks four dinners a week and packs the leftovers as next-day lunchboxes. Every Sunday she had to decide what to cook, check what's in season, and write a shopping list by hand.

貓有煮意 plans the week for her, lets her adjust it, and turns it into one merged shopping list.

<p>
  <img src="docs/screenshots/home.png" width="250" alt="Home: this week's menu" />
  <img src="docs/screenshots/plan.png" width="250" alt="Plan: adjust portions and swap dishes" />
  <img src="docs/screenshots/shopping.png" width="250" alt="Shopping list grouped by section" />
</p>

## What it does

- **Plans the week** — picks dishes from a database of 209 home recipes, following Sherry's rules: one main (meat or seafood) plus one vegetable dish per day, in season, no repeats. The rules also support excluding ingredients she doesn't eat.
- **Adjusts portions** — each day can be cooked for four, for two, or skipped; the shopping list follows.
- **Swaps dishes** — tap ⇄ on any dish to get three alternatives of the same kind that still follow the rules.
- **Builds the shopping list** — merges the same ingredient across days (1 onion + ½ onion → 1.5 onions), groups items by store section, leaves out pantry staples like soy sauce and salt, and lets her tick items off in the store.
- **Knows the calendar** — Thursday's meat is flagged to defrost early; from Friday the home screen switches to planning next week (Taipei time).
- **Private per user** — email one-time-code login; every user only ever sees their own menus.

## Tech stack

| | |
| --- | --- |
| Framework | Next.js 15 (App Router, Server Components, Server Actions) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 (design tokens from the Figma design) |
| Backend | Supabase — Postgres, Auth (email OTP), Row Level Security |
| Testing | Vitest — 36 unit tests on the planning, season, week and shopping logic |
| CI / Deploy | GitHub Actions (typecheck, lint, tests on every PR) · Vercel |

## How it's built

- **Rules as pure functions.** All planning logic lives in `lib/` with no UI or database code, so it can be tested on its own. Randomness is passed in as a parameter, which makes "random" picks deterministic in tests.
- **Security in the database, not the app.** Row Level Security policies (`auth.uid() = user_id`) guarantee users can't read each other's data, even if a query forgets to filter.
- **Read with links, write with forms.** Browsing (like viewing swap candidates) is plain navigation; anything that changes data goes through a Server Action.
- **One feature per branch.** Every change went through a pull request with CI checks before merging.

A generated map of every page, component and function (and who uses what) lives in [`docs/PROJECT_MAP.md`](docs/PROJECT_MAP.md); it updates itself on every `npm run dev`.

## Project structure

```
app/          pages — the folder name is the URL (app/plan → /plan)
components/   shared UI pieces
lib/          logic and data access, no UI
supabase/     schema, migrations and the recipe seed data
```

## Running locally

1. Create a Supabase project and run `supabase/schema.sql`, then `supabase/recipes_seed.sql`.
2. Copy your project URL and publishable key into `.env.local`:
   ```
   NEXT_PUBLIC_SUPABASE_URL=...
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=...
   ```
3. Install and run:
   ```bash
   npm install
   npm run dev
   ```

Other scripts: `npm run test:run`, `npm run typecheck`, `npm run lint`, `npm run build`.

## Credits

UX research, UI design and development by [Tsan-Yuan Su](https://sutsanyuan-portfolio.vercel.app/). Product idea and feedback by Sherry Huang.
