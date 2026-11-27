// Small formatters, one job each. Money is always US dollars with cents only
// when they are not zero; times are shown in WIB, the timezone the deals
// were checked in.
export function money(n) {
  const s = n.toFixed(2);
  return '$' + (s.endsWith('.00') ? s.slice(0, -3) : s);
}

export function wibTime(iso) {
  const d = new Date(iso);
  const day = d.toLocaleDateString('en-GB', { timeZone: 'Asia/Jakarta', weekday: 'short', day: 'numeric', month: 'short' });
  const time = d.toLocaleTimeString('en-GB', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit', hour12: false });
  return `${day} ${time} WIB`;
}
