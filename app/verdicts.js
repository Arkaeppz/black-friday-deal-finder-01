// Verdicts: the honest "is it really a deal" signal. Each verdict has a label
// a shopper can read at a glance, a short plain-English meaning, and a score
// the "best verdict first" sort uses. The score keeps true lows above strong
// deals and pushes routine and inflated listings to the bottom, so the best
// deals are the first thing a shopper sees.
export const VERDICTS = {
  'true-low': { label: 'TRUE LOW', score: 4, blurb: 'Lowest price on record' },
  strong: { label: 'STRONG', score: 3, blurb: 'A real cut, worth acting on' },
  routine: { label: 'ROUTINE', score: 2, blurb: 'A saving, but a small one' },
  inflated: { label: 'INFLATED', score: 1, blurb: 'Headline % overstates the cut' },
};

export function verdictOf(deal) {
  return VERDICTS[deal.verdict] ?? VERDICTS.routine;
}

// Discount percent from the two prices, rounded to a whole number. The site
// never trusts a source's stated percent — it recomputes it here.
export function discountPct(deal) {
  if (!deal.was || deal.was <= 0) return 0;
  return Math.round(((deal.was - deal.price) / deal.was) * 100);
}

// A deal score out of 100, computed — never assigned by hand — from the two
// facts a shopper cares about: how honest the verdict is, and how deep the
// cut runs. The verdict tier sets the base (a true low starts at 70, an
// inflated listing at 5); the discount depth adds up to 28 more, so a deep
// strong deal can approach a shallow true low but never pass a deep one.
// The score is a ranking aid printed on every card; the evidence line still
// carries the reasoning behind it.
const SCORE_BASE = { 'true-low': 70, strong: 50, routine: 25, inflated: 5 };

export function dealScore(deal) {
  const base = SCORE_BASE[deal.verdict] ?? SCORE_BASE.routine;
  return Math.min(98, base + Math.round(discountPct(deal) * 0.4));
}

export function savedAmount(deal) {
  return deal.was - deal.price;
}

export function verdictCounts(list) {
  const counts = { 'true-low': 0, strong: 0, routine: 0, inflated: 0 };
  for (const d of list) if (counts[d.verdict] !== undefined) counts[d.verdict] += 1;
  return counts;
}
