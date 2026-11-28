// The deal finder: search, filters, sorting and hash routes. The deals live
// in data.js, so the site needs no network to show them; each card links out
// to its store. window.__shotReady is false while a page renders and true
// once it is on screen, so a screenshot script knows when to capture.
//
//   #/            the board: search + filters + sort, 45 checked deals
//   #/compare     same product at two stores, side by side
//   #/deal/<id>   one deal, with its verdict evidence and check record
import { deals, compares, CHECKED_DAY } from './data.js';
import { dealRows, dealDetail, compareView, missing } from './views.js';
import { dealScore, discountPct, savedAmount, verdictCounts, VERDICTS } from './verdicts.js';

const app = document.getElementById('app');

const CATEGORIES = [...new Set(deals.map((d) => d.category))].sort();
const STORES = [...new Set(deals.map((d) => d.store))].sort();
const counts = verdictCounts(deals);

const state = { q: '', category: 'all', store: 'all', verdict: 'all', minPct: 0, sort: 'score' };

function sortList(list) {
  const arr = [...list];
  if (state.sort === 'discount') return arr.sort((a, b) => discountPct(b) - discountPct(a) || savedAmount(b) - savedAmount(a));
  if (state.sort === 'price') return arr.sort((a, b) => a.price - b.price);
  if (state.sort === 'saving') return arr.sort((a, b) => savedAmount(b) - savedAmount(a));
  return arr.sort((a, b) => dealScore(b) - dealScore(a) || discountPct(b) - discountPct(a));
}

function filtered() {
  const q = state.q.trim().toLowerCase();
  return sortList(deals.filter((d) => {
    if (q && !(d.title + ' ' + d.store + ' ' + d.category).toLowerCase().includes(q)) return false;
    if (state.category !== 'all' && d.category !== state.category) return false;
    if (state.store !== 'all' && d.store !== state.store) return false;
    if (state.verdict !== 'all' && d.verdict !== state.verdict) return false;
    if (discountPct(d) < state.minPct) return false;
    return true;
  }));
}

// The active-filter strip: every filter that is not at its default becomes
// a chip a shopper can read at a glance and clear with one click, next to a
// result count set in large type. This strip is what proves, on screen,
// that the search and filters above are really doing something.
const SORT_LABELS = { score: 'best deal score', discount: 'biggest discount', price: 'lowest price', saving: 'biggest saving ($)' };

function activeChips() {
  const chips = [];
  if (state.q.trim()) chips.push({ key: 'q', label: `Search: “${state.q.trim()}”` });
  if (state.category !== 'all') chips.push({ key: 'category', label: `Category: ${state.category}` });
  if (state.store !== 'all') chips.push({ key: 'store', label: `Store: ${state.store}` });
  if (state.verdict !== 'all') chips.push({ key: 'verdict', label: `Verdict: ${VERDICTS[state.verdict].label}` });
  if (state.minPct > 0) chips.push({ key: 'minPct', label: `${state.minPct}% off or more` });
  if (state.sort !== 'score') chips.push({ key: 'sort', label: `Sorted: ${SORT_LABELS[state.sort]}` });
  return chips;
}

function statusHtml(list) {
  const chips = activeChips();
  const chipRow = chips.length
    ? `<div class="chips"><span class="chips-label">Filters on:</span>${chips.map((c) => `<span class="chip">${c.label}<button type="button" data-clear="${c.key}" aria-label="Clear filter ${c.label}">×</button></span>`).join('')}</div>`
    : '';
  return `${chipRow}<p class="count" id="count"><b>${list.length}</b> of ${deals.length} deals match · all prices checked ${CHECKED_DAY}</p>`;
}

function options(values, current, allLabel) {
  return `<option value="all"${current === 'all' ? ' selected' : ''}>${allLabel}</option>` +
    values.map((v) => `<option${current === v ? ' selected' : ''}>${v}</option>`).join('');
}

function board() {
  const list = filtered();
  return `
  <section class="stats" aria-label="Board summary">
    <div><b>${deals.length}</b><span>deals checked</span></div>
    <div><b>${STORES.length}</b><span>stores</span></div>
    <div><b>${CATEGORIES.length}</b><span>categories</span></div>
    <div><b>${counts['true-low']}</b><span>true lows</span></div>
    <div><b>${counts.strong}</b><span>strong</span></div>
    <div><b>${counts.routine}</b><span>routine</span></div>
    <div><b>${counts.inflated}</b><span>inflated</span></div>
  </section>
  <section class="controls">
    <input id="q" type="search" placeholder="Search a product, store or category…" value="${state.q.replace(/"/g, '&quot;')}" aria-label="Search deals">
    <select id="f-cat" aria-label="Filter by category">${options(CATEGORIES, state.category, 'All categories')}</select>
    <select id="f-store" aria-label="Filter by store">${options(STORES, state.store, 'All stores')}</select>
    <select id="f-verdict" aria-label="Filter by verdict">
      <option value="all"${state.verdict === 'all' ? ' selected' : ''}>All verdicts</option>
      ${Object.entries(VERDICTS).map(([key, v]) => `<option value="${key}"${state.verdict === key ? ' selected' : ''}>${v.label} only</option>`).join('')}
    </select>
    <select id="f-min" aria-label="Minimum discount">
      <option value="0"${state.minPct === 0 ? ' selected' : ''}>Any discount</option>
      <option value="25"${state.minPct === 25 ? ' selected' : ''}>25% off or more</option>
      <option value="40"${state.minPct === 40 ? ' selected' : ''}>40% off or more</option>
      <option value="50"${state.minPct === 50 ? ' selected' : ''}>50% off or more</option>
    </select>
    <select id="f-sort" aria-label="Sort deals">
      <option value="score"${state.sort === 'score' ? ' selected' : ''}>Sort: best deal score</option>
      <option value="discount"${state.sort === 'discount' ? ' selected' : ''}>Sort: biggest discount</option>
      <option value="price"${state.sort === 'price' ? ' selected' : ''}>Sort: lowest price</option>
      <option value="saving"${state.sort === 'saving' ? ' selected' : ''}>Sort: biggest saving ($)</option>
    </select>
  </section>
  <div id="status">${statusHtml(list)}</div>
  <div class="grid" id="grid">${dealRows(list)}</div>`;
}

function render() {
  window.__shotReady = false;
  const hash = location.hash || '#/';
  const detail = hash.match(/^#\/deal\/([^/?]+)/);
  if (hash.startsWith('#/compare')) {
    document.title = 'Compare the same product at two stores | Black Friday Verdict';
    app.innerHTML = compareView(compares);
  } else if (detail) {
    const found = deals.find((d) => d.id === decodeURIComponent(detail[1]));
    document.title = `${found ? found.title : 'Not found'} | Black Friday Verdict`;
    app.innerHTML = found ? dealDetail(found) : missing();
  } else {
    document.title = 'Black Friday Verdict — 45 real deals, checked live and scored';
    app.innerHTML = board();
    const grid = app.querySelector('#grid');
    const status = app.querySelector('#status');
    const refresh = () => {
      const list = filtered();
      grid.innerHTML = dealRows(list);
      status.innerHTML = statusHtml(list);
    };
    app.querySelector('#q').addEventListener('input', (e) => { state.q = e.target.value; refresh(); });
    app.querySelector('#f-cat').addEventListener('change', (e) => { state.category = e.target.value; refresh(); });
    app.querySelector('#f-store').addEventListener('change', (e) => { state.store = e.target.value; refresh(); });
    app.querySelector('#f-verdict').addEventListener('change', (e) => { state.verdict = e.target.value; refresh(); });
    app.querySelector('#f-min').addEventListener('change', (e) => { state.minPct = Number(e.target.value); refresh(); });
    app.querySelector('#f-sort').addEventListener('change', (e) => { state.sort = e.target.value; refresh(); });
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

// Clearing a chip resets that one filter to its default and re-renders the
// board, so the controls above and the chips below never disagree.
app.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-clear]');
  if (!btn) return;
  const key = btn.getAttribute('data-clear');
  if (key === 'q') state.q = '';
  if (key === 'category') state.category = 'all';
  if (key === 'store') state.store = 'all';
  if (key === 'verdict') state.verdict = 'all';
  if (key === 'minPct') state.minPct = 0;
  if (key === 'sort') state.sort = 'score';
  render();
});

window.addEventListener('hashchange', render);
render();
