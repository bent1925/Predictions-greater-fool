// Polymarket: do combos attract risky gamblers, or change them? (+ hedging check on combo legs)
//
// Runs in a browser tab open on https://gamma-api.polymarket.com (paste into the console).
// Polymarket's APIs block the server-side sandbox, so the data pull and the analysis both run
// in the page. Results used in the doc are in data/risky_gamblers_results.json.
//
// Steps (each starts a background job; poll the status objects G, W, H, P):
//   1. G: sample up to 12 single-game NBA/NFL/NHL/MLB events per month (Oct 2025 - Nov 2026, >$20k volume)
//   2. W: from each game's moneyline trades, sample up to 25 buyers ($5+ buys) -> wallets
//   3. H: pull each wallet's full trade history (data-api /v2/trades?user=) and parlay positions
//         (/v2/positions/combos?user=, open+lost and RESOLVED_WIN), aggregated by wallet-month:
//         single-game buy $ by price bucket (<10c, 10-20c, 20-50c, 50c+), sells, other buys, parlays.
//   4. analyze(): Tests A-C.  evstudy(): month-by-month event study around first parlay.
//   5. P / p3(): big parlays ($100+) and their legs' 5-minute price history around purchase (Test D).

window.G = {status: 'run', games: [], log: []};
(async () => {
  const re = /^(nba|nfl|nhl|mlb)-[a-z0-9]+-[a-z0-9]+-\d{4}-\d{2}-\d{2}$/;
  const months = []; for (let y = 2025, m = 10; !(y == 2026 && m == 12);) { months.push([y, m]); m++; if (m == 13) { m = 1; y++; } }
  for (const [y, m] of months) {
    const a = `${y}-${String(m).padStart(2, '0')}-01`; const nm = m == 12 ? [y + 1, 1] : [y, m + 1];
    const b = `${nm[0]}-${String(nm[1]).padStart(2, '0')}-01`;
    let pool = [];
    for (const tag of ['nba', 'nfl', 'nhl', 'mlb']) {
      for (let off = 0; off < 1000; off += 100) {   // gamma caps limit at 100
        const e = await fetch(`https://gamma-api.polymarket.com/events?tag_slug=${tag}&closed=true&end_date_min=${a}&end_date_max=${b}&limit=100&offset=${off}`).then(r => r.json()).catch(() => []);
        for (const x of e) { if (!re.test(x.slug)) continue; const mk = (x.markets || []).find(k => k.slug == x.slug) || (x.markets || [])[0]; if (mk && +x.volume > 20000) pool.push([x.slug, mk.conditionId, +x.volume]); }
        if (e.length < 100) break;
      }
    }
    pool.sort(() => Math.random() - 0.5);
    G.games.push(...pool.slice(0, 12).map(p => [...p, `${y}-${m}`]));
    G.log.push(`${y}-${m}:${pool.length}`);
  }
  G.status = 'done';
})();

window.W = {status: 'wait', wallets: {}, done: 0};
(async () => {
  while (G.status != 'done') await new Promise(r => setTimeout(r, 2000));
  W.status = 'run';
  for (const [slug, cid, vol, mon] of G.games) {
    const per = {}; let cur = '';
    for (let p = 0; p < 3; p++) {
      const j = await fetch(`https://data-api.polymarket.com/v2/trades?condition=${cid}&limit=1000${cur ? '&cursor=' + cur : ''}`).then(r => r.json()).catch(() => null);
      if (!j || !j.data) break;
      for (const t of j.data) { if (t.side == 'BUY' && t.size * t.price >= 5) per[t.proxy_wallet] = 1; }
      cur = j.pagination && j.pagination.has_more ? j.pagination.next_cursor : ''; if (!cur) break;
    }
    const ws = Object.keys(per).sort(() => Math.random() - 0.5).slice(0, 25);
    for (const w of ws) if (!W.wallets[w]) W.wallets[w] = mon;
    W.done++;
  }
  W.status = 'done';
})();

window.H = {status: 'wait', res: {}, i: 0, err: 0};
(async () => {
  while (W.status != 'done') await new Promise(r => setTimeout(r, 3000));
  H.status = 'run';
  const sg = /^[a-z0-9]+-[a-z0-9]+-[a-z0-9]+-\d{4}-\d{2}-\d{2}/;   // single-game event slugs, any sport
  const ym = ts => new Date(ts * 1000).toISOString().slice(0, 7);
  const bk = p => p < 0.10 ? 0 : p < 0.20 ? 1 : p < 0.50 ? 2 : 3;
  const list = Object.entries(W.wallets);
  const get = async u => { for (let k = 0; k < 3; k++) { try { const r = await fetch(u); if (r.ok) return await r.json(); } catch (e) {} await new Promise(r => setTimeout(r, 1500 * (k + 1))); } H.err++; return null; };
  async function one(w, mon) {
    const R = {c: mon, f: 1e12, l: 0, n: 0, cap: 0, m: {}};
    const M = k => R.m[k] || (R.m[k] = {b: [0, 0, 0, 0], nb: 0, s: 0, o: 0, cb: 0, cc: 0, cl: 0});
    let cur = '', p = 0;
    do {
      const j = await get(`https://data-api.polymarket.com/v2/trades?user=${w}&limit=1000${cur ? '&cursor=' + cur : ''}`); if (!j || !j.data) break; p++;
      for (const t of j.data) {
        R.n++; R.f = Math.min(R.f, t.timestamp); R.l = Math.max(R.l, t.timestamp); const x = M(ym(t.timestamp)); const c = t.size * t.price;
        if (sg.test(t.event_slug || '')) { if (t.side == 'BUY') { x.b[bk(t.price)] += c; x.nb++; } else x.s += c; } else if (t.side == 'BUY') x.o += c;
      }
      cur = j.pagination && j.pagination.has_more ? j.pagination.next_cursor : '';
    } while (cur && p < 25);
    if (cur) R.cap = 1;   // >25k trades: almost always a bot; dropped in analysis
    for (const st of ['', '&status=RESOLVED_WIN']) {
      let cc = '', q = 0;
      do {
        const j = await get(`https://data-api.polymarket.com/v2/positions/combos?user=${w}&limit=100${st}${cc ? '&cursor=' + cc : ''}`); if (!j || !j.data) break; q++;
        for (const c of j.data) { if (c.outcome_index !== 0) continue; const x = M((c.first_entry_at || '').slice(0, 7)); x.cb++; x.cc += +c.entry_cost_usdc || 0; x.cl += c.legs_total || 0; }
        cc = j.pagination && j.pagination.has_more ? j.pagination.next_cursor : '';
      } while (cc && q < 30);
    }
    H.res[w] = R;
  }
  let idx = 0;
  await Promise.all([0, 1, 2, 3, 4].map(async () => { while (idx < list.length) { const [w, mon] = list[idx++]; try { await one(w, mon); } catch (e) { H.err++; } H.i++; } }));
  H.status = 'done';
})();

// ---- Tests A-C. window.MMT: drop wallets whose single-game sells exceed MMT x buys (1e9 = keep all; 0.5 = strict)
window.MMT = 1e9;
window.analyze = function () {
  const ML = []; for (let y = 2025, m = 1; y < 2027;) { ML.push(`${y}-${String(m).padStart(2, '0')}`); m++; if (m == 13) { m = 1; y++; } }
  const mi = k => ML.indexOf(k);
  const W2 = []; const drop = {cap: 0, mm: 0, small: 0};
  for (const [w, R] of Object.entries(H.res)) {
    if (R.cap) { drop.cap++; continue; }
    let B = 0, S = 0; for (const x of Object.values(R.m)) { B += x.b.reduce((a, b) => a + b, 0); S += x.s; }
    if (B < 50) { drop.small++; continue; } if (S > window.MMT * B) { drop.mm++; continue; }
    const fm = new Date(R.f * 1000).toISOString().slice(0, 7); let fc = null;
    for (const k of Object.keys(R.m).sort()) if (R.m[k].cb > 0) { fc = k; break; }
    const months = {};
    for (const [k, x] of Object.entries(R.m)) { const b = x.b.reduce((a, c) => a + c, 0); if (b >= 20 && mi(k) >= 0) months[k] = {ls: (x.b[0] + x.b[1]) / b, b}; }
    W2.push({w, fm, fc, months});
  }
  const mean = a => a.length ? a.reduce((s, x) => s + x, 0) / a.length : NaN;
  const boot = (units, fn, n = 500) => { const r = []; for (let i = 0; i < n; i++) { const s = []; for (let j = 0; j < units.length; j++) s.push(units[Math.floor(Math.random() * units.length)]); r.push(fn(s)); } r.sort((a, b) => a - b); return [r[Math.floor(n * 0.025)], r[Math.floor(n * 0.975)]]; };
  const f2 = x => (100 * x).toFixed(1);
  const out = {n: W2.length, drop};
  // Test B: within-wallet longshot share by months since first trade
  const bins = [[0, 0], [1, 2], [3, 5], [6, 11], [12, 99]];
  const tenFn = ws => { const acc = bins.map(() => []); for (const W of ws) { const ks = Object.keys(W.months); if (ks.length < 2) continue; const m0 = mean(ks.map(k => W.months[k].ls)); const fi = mi(W.fm) < 0 ? -1 : mi(W.fm); for (const k of ks) { const t = fi < 0 ? 99 : mi(k) - fi; const bi = bins.findIndex(([a, b]) => t >= a && t <= b); if (bi >= 0) acc[bi].push(W.months[k].ls - m0); } } return acc.map(a => mean(a)); };
  const ten = tenFn(W2); out.tenure = bins.map((b, i) => [b.join('-'), f2(ten[i])]);
  out.tenure_diff_last_vs_first = [f2(ten[3] - ten[0]), ...boot(W2, s => { const t = tenFn(s); return t[3] - t[0]; }, 200).map(f2)];
  // Test C (summary): 3 months before vs after first parlay, minus never-parlay wallets over the same months
  const did = ws => { const diffs = []; const ctrl = ws.filter(W => !W.fc); for (const W of ws) { if (!W.fc) continue; const E = mi(W.fc); const PRE = [E - 3, E - 2, E - 1].map(i => ML[i]), POST = [E + 1, E + 2, E + 3].map(i => ML[i]); const pre = PRE.filter(k => k && W.months[k]), post = POST.filter(k => k && W.months[k]); if (!pre.length || !post.length) continue; const d = mean(post.map(k => W.months[k].ls)) - mean(pre.map(k => W.months[k].ls)); const cd = []; for (const C of ctrl) { const a = PRE.filter(k => k && C.months[k]), b = POST.filter(k => k && C.months[k]); if (a.length && b.length) cd.push(mean(b.map(k => C.months[k].ls)) - mean(a.map(k => C.months[k].ls))); } diffs.push([d, mean(cd)]); } return diffs; };
  const D = did(W2);
  out.firstcombo = {n: D.length, adopter_change: f2(mean(D.map(x => x[0]))), control_change: f2(mean(D.map(x => x[1]))), did: f2(mean(D.map(x => x[0] - x[1]))), ci: boot(D, s => mean(s.map(x => x[0] - x[1])), 1000).map(f2)};
  // Test A: newcomers' longshot share in their first two months, joined before vs after launch
  const first2 = W => { const i = mi(W.fm); const ks = [ML[i], ML[i + 1]].filter(x => x && W.months[x]); return ks.length ? mean(ks.map(x => W.months[x].ls)) : null; };
  const grp = (a, b) => W2.filter(W => W.fm >= a && W.fm <= b);
  const preN = grp('2025-10', '2026-05').map(first2).filter(x => x != null), postN = grp('2026-07', '2026-11').map(first2).filter(x => x != null);
  out.newcomers = {pre: [preN.length, f2(mean(preN))], post: [postN.length, f2(mean(postN))], diff: f2(mean(postN) - mean(preN)), ci: boot([...preN.map(x => [0, x]), ...postN.map(x => [1, x])], s => mean(s.filter(x => x[0]).map(x => x[1])) - mean(s.filter(x => !x[0]).map(x => x[1])), 1000).map(f2)};
  const cal = ['2026-08', '2026-09', '2026-10', '2026-11'];
  const cmp = g => { const v = []; for (const W of g) { const ks = cal.filter(k => W.months[k]); if (ks.length) v.push(mean(ks.map(k => W.months[k].ls))); } return v; };
  const A = cmp(W2.filter(W => W.fm < '2026-06')), Bv = cmp(W2.filter(W => W.fm >= '2026-06'));
  out.samemonths = {earlier: [A.length, f2(mean(A))], joined_after: [Bv.length, f2(mean(Bv))]};
  return out;
};

// ---- Test C (month by month): gap vs never-parlay wallets in the same calendar month, relative to months -3..-1
window.evstudy = function () {
  const ML = []; for (let y = 2025, m = 1; y < 2027;) { ML.push(`${y}-${String(m).padStart(2, '0')}`); m++; if (m == 13) { m = 1; y++; } }
  const mi = k => ML.indexOf(k);
  const W2 = [];
  for (const [w, R] of Object.entries(H.res)) { if (R.cap) continue; let B = 0; for (const x of Object.values(R.m)) B += x.b.reduce((a, b) => a + b, 0); if (B < 50) continue; let fc = null; for (const k of Object.keys(R.m).sort()) if (R.m[k].cb > 0) { fc = k; break; } const months = {}; for (const [k, x] of Object.entries(R.m)) { const b = x.b.reduce((a, c) => a + c, 0); if (b >= 20 && mi(k) >= 0) months[k] = (x.b[0] + x.b[1]) / b; } W2.push({fc, months}); }
  const mean = a => a.length ? a.reduce((s, x) => s + x, 0) / a.length : NaN;
  const ctrl = {}; for (const k of ML) ctrl[k] = mean(W2.filter(W => !W.fc && W.months[k] != null).map(W => W.months[k]));
  const ks = [-6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5]; const units = [];
  for (const W of W2) { if (!W.fc) continue; const E = mi(W.fc); const r = {}; for (const k of ks) { const m = ML[E + k]; if (m && W.months[m] != null && !isNaN(ctrl[m])) r[k] = W.months[m] - ctrl[m]; } const pre = [-3, -2, -1].filter(k => r[k] != null); if (pre.length < 1) continue; const base = mean(pre.map(k => r[k])); const rr = {}; for (const k of ks) if (r[k] != null) rr[k] = r[k] - base; units.push(rr); }
  const prof = us => ks.map(k => mean(us.filter(u => u[k] != null).map(u => u[k])));
  const p = prof(units); const B = []; for (let i = 0; i < 300; i++) { const s = []; for (let j = 0; j < units.length; j++) s.push(units[Math.floor(Math.random() * units.length)]); B.push(prof(s)); }
  return {n: units.length, rows: ks.map((k, i) => { const v = B.map(b => b[i]).filter(x => !isNaN(x)).sort((a, b) => a - b); return [k, units.filter(u => u[k] != null).length, (100 * p[i]).toFixed(1), (100 * v[Math.floor(v.length * 0.025)]).toFixed(1), (100 * v[Math.floor(v.length * 0.975)]).toFixed(1)]; })};
};

// ---- Test D (Polymarket): big parlays and their legs' prices around the purchase.
// Only parlays bought since ~Oct 20 2026 have 5-minute price history (older ones come back empty).
window.P = {status: 'run', done: {}, out: [], i: 0, err: 0, mk: {}};
(async () => {
  const get = async u => { for (let k = 0; k < 3; k++) { try { const r = await fetch(u); if (r.ok) return await r.json(); } catch (e) {} await new Promise(r => setTimeout(r, 1500 * (k + 1))); } P.err++; return null; };
  const market = async id => { if (P.mk[id] !== undefined) return P.mk[id]; const m = await get(`https://gamma-api.polymarket.com/markets/${id}`); P.mk[id] = m ? {tok: JSON.parse(m.clobTokenIds || '[]'), gs: m.gameStartTime || null, slug: m.slug} : null; return P.mk[id]; };
  while (true) {
    const todo = Object.entries(H.res).filter(([w, r]) => !P.done[w] && Object.values(r.m).some(x => x.cb > 0));
    if (!todo.length) { if (H.status == 'done') break; await new Promise(r => setTimeout(r, 20000)); continue; }
    for (const [w] of todo) {
      P.done[w] = 1;
      for (const st of ['', '&status=RESOLVED_WIN']) {
        let cc = '', q = 0;
        do {
          const j = await get(`https://data-api.polymarket.com/v2/positions/combos?user=${w}&limit=100${st}${cc ? '&cursor=' + cc : ''}`); if (!j || !j.data) break; q++;
          for (const c of j.data) {
            if (c.outcome_index !== 0 || (+c.gross_entry_cost_usdc || 0) < 100) continue;
            const t0 = Math.floor(Date.parse(c.first_entry_at) / 1000);
            const rec = {w: w.slice(2, 10), t0, cost: +c.gross_entry_cost_usdc, px: +c.entry_avg_price_usdc, nl: c.legs_total, legs: []};
            for (const L of (c.legs || [])) {
              const mm = L.market && L.market.market_id ? await market(L.market.market_id) : null; if (!mm || !mm.tok[L.leg_outcome_index]) continue;
              const h = await get(`https://data-api.polymarket.com/v2/prices-history?token_id=${mm.tok[L.leg_outcome_index]}&start=${t0 - 7200}&end=${t0 + 7200}&bucket_seconds=300&limit=100`);
              const ser = (h && h.data || []).map(d => [Math.round((d.timestamp - t0) / 60), d.price]);
              rec.legs.push({slug: mm.slug, typ: L.market.sports_market_type || '', gs: mm.gs, win: L.leg_status, ser});
            }
            P.out.push(rec);
          }
          cc = j.pagination && j.pagination.has_more ? j.pagination.next_cursor : '';
        } while (cc && q < 20);
      }
      P.i++;
    }
  }
  P.status = 'done';
})();

// Price change of the bought leg (cents) between two offsets (minutes from purchase); bootstrap over parlays.
window.p3 = function (minCost) {
  const offs = [-60, -30, -5, 5, 15, 30, 60]; const at = (ser, o) => { let v = null; for (const [k, p] of ser) { if (k <= o) v = p; } return v; };
  const legs = [];
  for (const c of P.out) { if (c.cost < minCost) continue; for (const L of c.legs) { if (!L.ser || L.ser.length < 20) continue; const gs = L.gs ? Date.parse(L.gs.replace(' ', 'T').replace('+00', 'Z')) / 1000 : null; const pre = gs ? (gs - c.t0) / 60 : null; legs.push({cid: c.w + c.t0, pre, p: offs.map(o => at(L.ser, o)), cost: c.cost}); } }
  const ix = o => offs.indexOf(o); const mean = a => a.reduce((s, x) => s + x, 0) / a.length;
  function stat(f, a, b) { const by = {}; for (const L of legs) { if (!f(L)) continue; const pa = L.p[ix(a)], pb = L.p[ix(b)]; if (pa == null || pb == null) continue; (by[L.cid] = by[L.cid] || []).push(pb - pa); } const ks = Object.keys(by); if (!ks.length) return null; const all = ks.flatMap(k => by[k]); const m = mean(all); const bs = []; for (let i = 0; i < 1000; i++) { const s = []; for (let j = 0; j < ks.length; j++) s.push(...by[ks[Math.floor(Math.random() * ks.length)]]); bs.push(mean(s)); } bs.sort((x, y) => x - y); return [(100 * m).toFixed(2), (100 * bs[25]).toFixed(2), (100 * bs[975]).toFixed(2), all.length, ks.length]; }
  const ok = L => { const p = L.p[ix(-5)]; return p != null && p > 0.03 && p < 0.97; };
  const pg = L => ok(L) && L.pre != null && L.pre > 60;   // game starts more than an hour after the purchase
  const o = {}; for (const [n, f] of [['all', ok], ['pregame', pg]]) o[n] = {pre: stat(f, -30, -5), p5: stat(f, -5, 5), p15: stat(f, -5, 15), p30: stat(f, -5, 30), p60: stat(f, -5, 60)};
  return o;
};
