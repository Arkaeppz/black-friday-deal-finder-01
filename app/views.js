// Views: the HTML for each screen, built from the deal data. Every deal card
// shows the same complete set of facts — product, store, sale price, usual
// price, discount, verdict badge with its evidence line, check time, source
// and the store link — so a card is useful on its own, at any size.
import { money, wibTime } from './format.js';
import { dealScore, discountPct, savedAmount, verdictOf } from './verdicts.js';

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export function dealCard(d) {
  const v = verdictOf(d);
  const pct = discountPct(d);
  return `<article class="card v-${d.verdict}">
    <div class="card-top"><span class="cat">${esc(d.category)}</span><span class="store">${esc(d.store)}</span></div>
    <h3><a href="#/deal/${d.id}">${esc(d.title)}</a></h3>
    <div class="prices"><span class="now">${money(d.price)}</span><span class="was">${money(d.was)}</span><span class="pct">−${pct}%</span></div>
    <div class="verdict"><span class="badge">${v.label}</span><span class="score" title="Deal score: verdict tier plus discount depth, computed on this page"><b>${dealScore(d)}</b><i>deal score</i></span></div>
    <div class="save">You save ${money(savedAmount(d))} · ${v.blurb}</div>
    <p class="evidence">${esc(d.evidence)}</p>
    <div class="meta">Checked ${wibTime(d.checked)} · ${esc(d.source)}</div>
    <a class="shop" href="${esc(d.url)}" target="_blank" rel="noopener">View at ${esc(d.store)} ↗</a>
  </article>`;
}

export function dealRows(list) {
  if (!list.length) return `<p class="empty">No deals match those filters. Loosen the discount or clear the search.</p>`;
  return list.map(dealCard).join('\n');
}

export function dealDetail(d) {
  const v = verdictOf(d);
  const pct = discountPct(d);
  return `<article class="detail">
    <p class="crumbs"><a href="#/">← All deals</a> · ${esc(d.category)} · ${esc(d.store)}</p>
    <h2>${esc(d.title)}</h2>
    <div class="prices big"><span class="now">${money(d.price)}</span><span class="was">${money(d.was)}</span><span class="pct">−${pct}%</span></div>
    <div class="save">You save ${money(savedAmount(d))} off the usual price.</div>
    <div class="verdict big"><span class="badge">${v.label}</span><span class="score"><b>${dealScore(d)}</b><i>deal score</i></span><span class="v-blurb">${v.blurb}</span></div>
    <h3>Why this verdict</h3>
    <p class="evidence big">${esc(d.evidence)}</p>
    <h3>Checked, not guessed</h3>
    <ul class="facts">
      <li><b>Price checked:</b> ${wibTime(d.checked)} (Fri 27 Nov 2026)</li>
      <li><b>Read from:</b> ${esc(d.source)}</li>
      <li><b>Store:</b> ${esc(d.store)} — the link below opens this product at the store</li>
      <li><b>Discount maths:</b> ${money(d.was)} − ${money(d.price)} = ${money(savedAmount(d))}, which is ${pct}% off</li>
      <li><b>Deal score:</b> ${dealScore(d)} of 100 — the ${v.label} tier sets the base and the ${pct}% discount depth adds the rest; the same formula scores every card on the board</li>
    </ul>
    <a class="shop big" href="${esc(d.url)}" target="_blank" rel="noopener">View at ${esc(d.store)} ↗</a>
    <p class="note">Prices move during Black Friday — confirm the price at checkout before you pay.</p>
  </article>`;
}

export function compareView(compares) {
  const blocks = compares.map((c) => {
    const best = Math.min(...c.rows.map((r) => r.price));
    const rows = c.rows.map((r) => {
      const pct = Math.round(((r.was - r.price) / r.was) * 100);
      const isBest = r.price === best;
      return `<tr class="${isBest ? 'best' : ''}">
        <td class="c-store">${esc(r.store)}${isBest ? ' <span class="best-tag">CHEAPEST</span>' : ''}</td>
        <td class="c-price">${money(r.price)}</td>
        <td>${money(r.was)}</td>
        <td>−${pct}%</td>
        <td class="c-src">${esc(r.source)}</td>
        <td><a href="${esc(r.url)}" target="_blank" rel="noopener">View ↗</a></td>
      </tr>`;
    }).join('\n');
    return `<section class="compare-block">
      <h3>${esc(c.product)}</h3>
      <p class="compare-note">${esc(c.note)}</p>
      <table class="compare-table">
        <thead><tr><th>Store</th><th>Sale price</th><th>Usual</th><th>Off</th><th>Source</th><th></th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </section>`;
  }).join('\n');
  return `<div class="compare-page">
    <h2>Same product, two stores — who is actually cheaper?</h2>
    <p class="lede">Three hero products priced at two stores each, every price read on Fri 27 Nov 2026. A deal can look hot at one store and still lose to the same product elsewhere.</p>
    ${blocks}
  </div>`;
}

export function missing() {
  return `<p class="empty">That deal is not on this board. <a href="#/">Back to all deals</a></p>`;
}
