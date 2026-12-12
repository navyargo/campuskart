# CampusKart: prototype

A clickable prototype of a student delivery and campus-life app for Indian hostel and PG students, with a budget system that works across every pillar.

**Pillars:** MoveIn · MessFlex (₹99 meals, pass, group orders) · FromHome (scheduled care packages) · RoomieReset (semester kits with roommate split) · **Budget** (soft/hard limits, category budgets, Budget Mode, streaks, insights, parent allowance).

All data is mocked and saved in the browser's `localStorage`. There is no backend.

## Run locally

```bash
npm install
npm run dev        # http://localhost:5173
```

## Things to try
1. Go through onboarding (allowance → category split → soft/hard limit → parent link → savings goal).
2. Home → toggle **Budget Mode** and watch listings filter to what fits today's budget.
3. Budget → switch to **Hard** limit, then add the Cheese Burger meal and check out. The over-limit sheet offers swap / group / borrow / cool-off / ask parent.
4. Sidebar → **Pretend it's 11 pm** to test the Late-night category.
5. Ask a parent for a top-up, then switch to the **👪 Parent** view to approve it, load money, or schedule an exam box.
6. Sidebar → **Reset demo data** to start over.

## Build & deploy

```bash
npm run build      # outputs static files to dist/
npm run preview    # serve the production build locally
```

`vite.config.js` uses `base: './'` and hash routing, so `dist/` works on any static host:
- **Vercel / Netlify:** import the GitHub repo. Build command `npm run build`, output directory `dist`.
- **GitHub Pages:** publish the `dist/` folder (e.g. with the `gh-pages` package or a Pages GitHub Action).

## Structure
```
src/
  data.js          mock menu, vendors, campus, kits
  store.jsx        state (reducer + localStorage) and budget maths
  App.jsx          shell, navigation, hash router
  components/ui.jsx  ring, bar, sheet, toast, item card…
  screens/         Onboarding, Home, Food, Checkout, Budget, Pass, FromHome, Reset, MoveIn, Parent
```
