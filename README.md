# Black Friday Verdict — a real deal finder, checked live

An entry for make.fun's **Build the best real Black Friday deal finder** bounty
(`black-friday-deal-finder-01`).

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/Arkaeppz/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/Arkaeppz/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

![Black Friday Verdict board](screenshots/1-board.jpg)

**Black Friday Verdict** is a deal finder built around 30 real Black Friday
deals, every one read live on Fri 27 Nov 2026 from a named deals source that
states the store and both prices — no invented listings, no pre-opening
prices:

- **The board** — 30 deals across 12 categories and 7 stores (Amazon, Best
  Buy, Walmart, Target, B&H, Newegg, Sephora), each card showing product,
  store, sale price, usual price, discount, check time, source, and the
  store link.
- **Honest verdicts** — every deal is graded TRUE LOW (7), STRONG (16),
  ROUTINE (6) or INFLATED (1), with an evidence line that says why. Three
  deals are deliberately labelled routine or inflated: a board that calls
  everything a hot deal is an ad, not a finder.
- **Search and filters that work** — search text, category, store and a
  minimum-discount filter, plus sorting by best verdict, biggest discount,
  lowest price or biggest dollar saving, with a live result count.
- **Compare stores** — the same product at two stores for three hero
  products (AirPods Pro 3, MacBook Air M5, Switch 2 bundle), with the
  cheaper store flagged.
- **Deal pages** — each deal opens a detail page with the verdict reasoning,
  the check record and the discount maths, so a shopper can verify it.
- **Phone layout** — the board collapses to a single column with the
  controls stacked, and the stats strip reflows to four across.

The site is plain static files (ES modules, CSS, no build step, no network
loads at all — typographic cards, no product photos). Run it with
`node serve.ts` and open http://localhost:8080.
