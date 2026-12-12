// Pre-registered contamination price tests (plan: papers/contamination-price-tests-plan.md).
// Run in the built-in browser on a https://kalshi.com tab: from that origin, in-page fetch to
// api.elections.kalshi.com and gamma-api.polymarket.com is allowed (CORS OK).
//
// Test 1: Kalshi vs Polymarket price of the cheap side (3-25c) on the same NBA/NHL playoff games,
//         15 min before game end and 60 min before start. Gap = Kalshi - Polymarket (cents).
//         Primary: mean late gap 2026 playoffs - 2025 playoffs, game bootstrap.
// Test 2: Kalshi bid-ask spread of the two moneyline markets, 60 min before start and at the
//         game midpoint, 2026 playoffs - 2025 playoffs.
// Test 3: Kalshi combos (KXMVECROSSCATEGORY) in 60 random hours Oct 20 - Dec 10 2026. For each
//         NBA/NFL/NHL moneyline side used as a leg: usage = combo $ containing it / that market's
//         own volume. Outcome = won - pregame mid (5 min before start). Compare top vs bottom
//         third of usage inside price bands.
//
// Inputs from the Polymarket side (built in polymarket_mlb_rollout.js-style pulls on a
// gamma-api tab): KM = [{e: Kalshi event, k1, k2: Kalshi team codes (k1 = Polymarket first team),
// gst: start ts, end: game end ts (last Polymarket trade between 1.5c and 98.5c)}], and
// PMS = "KEY,lateFirstTeamPriceCents,preFirstTeamPriceCents,firstWon;..." (KEY = NBA25APR15ATLORL
// in Polymarket codes).

const KB = 'https://api.elections.kalshi.com/trade-api/v2';
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function getJSON(u) {
  for (let t = 0; t < 4; t++) {
    try { const r = await fetch(u); if (r.ok) return await r.json(); } catch (e) {}
    await sleep(1500);
  }
  return null;
}
function lcg(seed) { let s = seed; return () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }; }
const mean = a => a.reduce((s, x) => s + x, 0) / a.length;
function bootDiff(A, B, f, seed) { // 95% range of mean(B) - mean(A), resampling games
  const rnd = lcg(seed), d = [];
  for (let i = 0; i < 2000; i++) {
    const a = A.map(() => A[Math.floor(rnd() * A.length)]), b = B.map(() => B[Math.floor(rnd() * B.length)]);
    d.push(mean(b.map(f)) - mean(a.map(f)));
  }
  d.sort((x, y) => x - y); return [d[50], d[1949]];
}

// ---------- Tests 1 and 2: Kalshi minute candles for both team markets ----------
window.KC = window.KC || {};
async function kPull(KM) {
  const jobs = []; for (const g of KM) for (const k of [g.k1, g.k2]) jobs.push([g, g.e + '-' + k]);
  let i = 0;
  const work = async () => { while (i < jobs.length) { const [g, t] = jobs[i++]; if (KC[t]) continue;
    const r = await getJSON(`${KB}/historical/markets/${t}/candlesticks?start_ts=${g.gst - 4200}&end_ts=${g.end + 120}&period_interval=1`);
    KC[t] = r && r.candlesticks ? r.candlesticks.map(c => [c.end_period_ts, +c.volume > 0 ? +c.price.close : null, c.yes_bid.close, c.yes_ask.close, +c.volume]) : 'fail'; } };
  await Promise.all([work(), work(), work(), work()]);
}
// last trade within the 10 minutes before T (cents); bid-ask spread at T (cents)
const lastTrade = (c, T) => { let v = null; for (const x of c) { if (x[0] > T) break; if (x[0] > T - 600 && x[1] != null) v = Math.round(x[1] * 100); } return v; };
const spreadAt = (c, T) => { let v = null; for (const x of c) { if (x[0] > T) break; if (x[2] != null && x[3] != null) v = Math.round((x[3] - x[2]) * 100); } return v; };

function buildGames(KM, PMS) {
  const canon = { MTL: 'MON', VGK: 'LAS', CGY: 'CAL', UTA: 'UTAH', LA: 'LAK', TBL: 'TB', NJD: 'NJ' }; const C = x => canon[x] || x;
  const PM = {}; for (const r of PMS.split(';')) { const [k, a, b, w] = r.split(','); PM[k] = { late: a === '' ? null : +a, pre: b === '' ? null : +b, w: +w }; }
  const out = [];
  for (const g of KM) {
    const m = g.e.match(/^KX(NBA|NHL)GAME-(\d\d[A-Z]{3}\d\d)/); const p = PM[m[1] + m[2] + C(g.k1) + C(g.k2)]; if (!p) continue;
    const a = KC[g.e + '-' + g.k1], b = KC[g.e + '-' + g.k2]; const L = g.end - 900, P = g.gst - 3600, M = Math.round((g.gst + g.end) / 2);
    out.push({ e: g.e, lg: m[1], yr: m[2].slice(0, 2), pm: p,
      k: { l1: lastTrade(a, L), l2: lastTrade(b, L), p1: lastTrade(a, P), p2: lastTrade(b, P),
           sp: [spreadAt(a, P), spreadAt(b, P)], sm: [spreadAt(a, M), spreadAt(b, M)] } });
  }
  return out;
}
// cheap side = team whose two-exchange average price is 3-25c
function gapOf(g, when) {
  const pk1 = when == 'late' ? g.k.l1 : g.k.p1, pk2 = when == 'late' ? g.k.l2 : g.k.p2, pp = g.pm[when]; if (pp == null) return null;
  const a1 = pk1 != null ? (pk1 + pp) / 2 : null;
  if (a1 != null && a1 >= 3 && a1 <= 25) return { gap: pk1 - pp, price: a1, won: g.pm.w == 1 ? 100 : 0 };
  const pp2 = 100 - pp, a2 = pk2 != null ? (pk2 + pp2) / 2 : null;
  if (a2 != null && a2 >= 3 && a2 <= 25) return { gap: pk2 - pp2, price: a2, won: g.pm.w == 0 ? 100 : 0 };
  return null;
}
function test1(GAMES, when, lgs) {
  const sel = y => GAMES.filter(g => g.yr == y && lgs.includes(g.lg)).map(g => gapOf(g, when)).filter(Boolean);
  const A = sel('25'), B = sel('26');
  return { when, lgs: lgs.join('+'), n25: A.length, n26: B.length, gap25: mean(A.map(x => x.gap)), gap26: mean(B.map(x => x.gap)),
    diff: mean(B.map(x => x.gap)) - mean(A.map(x => x.gap)), ci: bootDiff(A, B, x => x.gap, 12345),
    wonMinusPrice25: mean(A.map(x => x.won - x.price)), wonMinusPrice26: mean(B.map(x => x.won - x.price)) };
}
function test2(GAMES, when, lgs) {
  const sv = g => { const s = (when == 'pre' ? g.k.sp : g.k.sm).filter(x => x != null); return s.length ? mean(s) : null; };
  const sel = y => GAMES.filter(g => g.yr == y && lgs.includes(g.lg)).map(sv).filter(x => x != null);
  const A = sel('25'), B = sel('26');
  return { when, lgs: lgs.join('+'), n25: A.length, n26: B.length, spread25: mean(A), spread26: mean(B), diff: mean(B) - mean(A), ci: bootDiff(A, B, x => x, 777) };
}

// ---------- Test 3: combo usage of moneyline legs ----------
window.T3 = window.T3 || { hours: [], combos: [], pages: 0, err: 0 };
function t3Hours() { const rnd = lcg(4242), start = Date.UTC(2026, 9, 20) / 1000, N = 51 * 24, set = new Set();
  while (set.size < 60) set.add(Math.floor(rnd() * N)); T3.hours = [...set].sort((a, b) => a - b).map(h => start + h * 3600); }
async function t3Pull() { // combos created in each sampled hour; keep NBA/NFL/NHL moneyline legs
  const re = /^KX(NBA|NFL|NHL)GAME-/; let i = 0;
  const work = async () => { while (i < T3.hours.length) { const h = T3.hours[i++]; let cur = '';
    do { const r = await getJSON(`${KB}/markets?series_ticker=KXMVECROSSCATEGORY&min_created_ts=${h}&max_created_ts=${h + 3600}&limit=1000${cur ? '&cursor=' + cur : ''}`);
      if (!r || !r.markets) { T3.err++; break; } T3.pages++;
      for (const m of r.markets) { const v = +m.volume_fp || 0; if (!v) continue;
        const legs = (m.mve_selected_legs || []).filter(l => re.test(l.market_ticker)).map(l => l.market_ticker + ':' + l.side); if (!legs.length) continue;
        // combo $ ~ contracts traded x last price
        T3.combos.push([h, Math.round(v * (+m.last_price_dollars || 0) * 100) / 100, legs.join(' '), (m.mve_selected_legs || []).length, m.result]); }
      cur = r.cursor; } while (cur); } };
  await Promise.all([work(), work(), work()]); T3.done = true;
}
async function t3Meta() { // per game: start (= expected_expiration_time - 3h, checked vs Polymarket gameStartTime), volume, result, mid 5 min pre-start
  const evs = new Set(); for (const c of T3.combos) for (const l of c[2].split(' ')) evs.add(l.split(':')[0].replace(/-[A-Z0-9]+$/, ''));
  T3.ev = {}; const list = [...evs]; let i = 0;
  const work = async () => { while (i < list.length) { const e = list[i++]; const r = await getJSON(`${KB}/events/${e}?with_nested_markets=true`);
    if (!r || !r.event) { T3.ev[e] = 'fail'; continue; }
    const ms = r.event.markets, start = Date.parse(ms[0].expected_expiration_time) / 1000 - 3 * 3600, ser = r.event.series_ticker, o = { start, m: {} };
    for (const m of ms) { const c = await getJSON(`${KB}/series/${ser}/markets/${m.ticker}/candlesticks?start_ts=${start - 3600}&end_ts=${start}&period_interval=1`);
      let bid = null, ask = null;
      if (c && c.candlesticks) for (const k of c.candlesticks) { if (k.end_period_ts > start - 300) break;
        const b = k.yes_bid && k.yes_bid.close_dollars, a = k.yes_ask && k.yes_ask.close_dollars; if (b != null && a != null) { bid = +b; ask = +a; } }
      o.m[m.ticker] = { v: +m.volume_fp || 0, res: m.result, bid, ask }; }
    T3.ev[e] = o; } };
  await Promise.all([work(), work(), work(), work()]); T3.metaDone = true;
}

// Analysis for Test 3. The planned usage measure (combo $ / market $) leaks the outcome
// (in-game combos pile onto the leading team; a settled combo's last price moves to its result),
// so the main version counts only combos created before the start and divides by the game's
// total contracts (same denominator for both sides).
function t3Rows() {
  const N = {}; // pre-start combo count per team side
  for (const c of T3.combos) for (const l of c[2].split(' ')) {
    const [t, side] = l.split(':'), e = t.replace(/-[A-Z0-9]+$/, ''), ev = T3.ev[e]; if (!ev || typeof ev != 'object') continue;
    const ts = Object.keys(ev.m); let team = t; if (side == 'no') { if (ts.length != 2) continue; team = ts.find(x => x != t); }
    if (c[0] + 3600 <= ev.start) N[team] = (N[team] || 0) + 1;
  }
  const rows = [];
  for (const [e, ev] of Object.entries(T3.ev)) { if (typeof ev != 'object') continue;
    const gv = Object.values(ev.m).reduce((s, m) => s + m.v, 0), gn = Object.keys(ev.m).reduce((s, t) => s + (N[t] || 0), 0);
    for (const t of Object.keys(ev.m)) { const m = ev.m[t];
      if ((m.res != 'yes' && m.res != 'no') || m.bid == null || m.ask == null || m.ask < m.bid || m.ask == 0 || !m.v) continue;
      const mid = (m.bid + m.ask) / 2 * 100;
      rows.push({ e, t, lg: t.slice(2, 5), mid, won: m.res == 'yes' ? 100 : 0,
        uGameVol: (N[t] || 0) / gv, uShare: gn >= 20 ? (N[t] || 0) / gn : null, uOwnVol: (N[t] || 0) / m.v }); } }
  return rows;
}
function t3Est(R, seed) { // R rows with .u; top minus bottom third of u within 5 price bands, averaged
  R = R.filter(r => r.u != null).map(r => ({ ...r }));
  for (let b = 0; b < 5; b++) { const band = R.filter(r => Math.min(4, Math.floor(r.mid / 20)) == b).sort((x, y) => x.u - y.u);
    band.forEach((r, i) => { r.band = b; r.ter = Math.floor(3 * i / band.length); }); }
  const est = rows => { const d = [], per = []; for (let b = 0; b < 5; b++) {
      const top = rows.filter(r => r.band == b && r.ter == 2), bot = rows.filter(r => r.band == b && r.ter == 0); if (!top.length || !bot.length) continue;
      const x = mean(top.map(r => r.won - r.mid)) - mean(bot.map(r => r.won - r.mid)); d.push(x); per.push({ band: b * 20, nTop: top.length, diff: x }); }
    return { avg: mean(d), per }; };
  const full = est(R), byG = {}; for (const r of R) (byG[r.e] = byG[r.e] || []).push(r); const G = Object.values(byG);
  const rnd = lcg(seed), bs = [];
  for (let i = 0; i < 2000; i++) { const rows = []; for (let j = 0; j < G.length; j++) rows.push(...G[Math.floor(rnd() * G.length)]); bs.push(est(rows).avg); }
  bs.sort((a, b) => a - b); return { nSides: R.length, nGames: G.length, est: full.avg, ci: [bs[50], bs[1949]], perBand: full.per };
}
// e.g. t3Est(t3Rows().map(r => ({ ...r, u: r.uGameVol })), 99)

// ---------- Late-game fade: hindsight end time vs live-knowable clock ----------
// RS[event] = {t: first team market, res, start, q: [[ts, yes_bid, yes_ask], ...]} from
// /series/{s}/markets/{t}/candlesticks (start .. start+4.5h, 1-min), for NBA/NHL games in T3.ev.
// 'end' mode times the trade X min before the game's actual end (last minute with mid 2-98c),
// which is only known afterwards. 'clock' mode uses start + median game length - X, which a
// trader knows live. Fade = buy the favorite at its ask when the other side is 3-20c; pay
// Kalshi taker fee 0.07P(1-P).
window.RS = window.RS || {};
async function rsPull() {
  const list = Object.entries(T3.ev).filter(([e, v]) => typeof v == 'object' && Object.keys(v.m).length == 2 && /^KX(NBA|NHL)GAME/.test(e));
  let i = 0;
  const work = async () => { while (i < list.length) { const [e, v] = list[i++]; const t = Object.keys(v.m)[0], ser = e.split('-')[0];
    const c = await getJSON(`${KB}/series/${ser}/markets/${t}/candlesticks?start_ts=${v.start}&end_ts=${v.start + 4.5 * 3600}&period_interval=1`);
    RS[e] = c && c.candlesticks ? { t, res: v.m[t].res, start: v.start, q: c.candlesticks.map(k => [k.end_period_ts,
      k.yes_bid && k.yes_bid.close_dollars != null ? +k.yes_bid.close_dollars : null, k.yes_ask && k.yes_ask.close_dollars != null ? +k.yes_ask.close_dollars : null]) } : 'fail'; } };
  await Promise.all([work(), work(), work(), work()]);
}
function rsAnalyze() {
  const med = a => { a = [...a].sort((x, y) => x - y); return a[Math.floor(a.length / 2)]; };
  const G = Object.entries(RS).filter(([e, v]) => typeof v == 'object' && (v.res == 'yes' || v.res == 'no'));
  for (const [e, v] of G) { let end = null; for (const x of v.q) if (x[1] != null && x[2] != null) { const m = (x[1] + x[2]) / 2; if (m > 0.02 && m < 0.98) end = x[0]; } v.end = end; v.lg = e.slice(2, 5); }
  const dur = {}; for (const lg of ['NBA', 'NHL']) dur[lg] = med(G.filter(([e, v]) => v.lg == lg && v.end).map(([e, v]) => (v.end - v.start) / 60));
  const q = (c, T) => { let r = null; for (const x of c) { if (x[0] > T) break; if (x[1] != null && x[2] != null) r = [x[1], x[2]]; } return r; };
  const rnd = lcg(5), out = { dur, nGames: G.length };
  for (const lg of ['NBA', 'NHL']) for (const mode of ['end', 'clock']) for (const off of [30, 15, 5]) {
    const rows = [];
    for (const [e, v] of G) { if (v.lg != lg || !v.end) continue;
      const T = mode == 'end' ? v.end - off * 60 : v.start + Math.round((dur[lg] - off) * 60); const qq = q(v.q, T); if (!qq) continue;
      const [bid, ask] = qq; if (ask - bid > 0.05) continue; const mid = (bid + ask) / 2, c1 = mid < 0.5, lp = c1 ? mid : 1 - mid; if (lp < 0.03 || lp > 0.2) continue;
      const cost = (c1 ? 1 - bid : ask) * 100, fmid = (c1 ? 1 - mid : mid) * 100, won = (c1 ? v.res == 'no' : v.res == 'yes') ? 100 : 0;
      rows.push({ net: won - cost - 7 * (cost / 100) * (1 - cost / 100), mid: won - fmid }); }
    const b = []; for (let i = 0; i < 2000; i++) b.push(mean(rows.map(() => rows[Math.floor(rnd() * rows.length)].net))); b.sort((x, y) => x - y);
    out[lg + ' ' + mode + '-' + off] = { n: rows.length, mid: mean(rows.map(r => r.mid)), net: mean(rows.map(r => r.net)), ci: [b[50], b[1949]] };
  }
  return out;
}

// ---------- Real game clock from ESPN play-by-play ----------
// site.api.espn.com is fetchable from the kalshi.com tab. Each play has a wallclock (time of day).
// NBA clock counts down (720 -> 0 per quarter); NHL clock counts up (0 -> 1200 per period).
window.ESP = window.ESP || { sb: {}, pbp: {} };
async function espPull() {
  const sp = { NBA: 'basketball/nba', NHL: 'hockey/nhl' }, days = [];
  for (let d = Date.UTC(2026, 9, 19); d <= Date.UTC(2026, 11, 11); d += 86400000) days.push(new Date(d).toISOString().slice(0, 10).replace(/-/g, ''));
  const jobs = []; for (const lg of ['NBA', 'NHL']) for (const d of days) jobs.push([lg, d]); let i = 0;
  const w1 = async () => { while (i < jobs.length) { const [lg, d] = jobs[i++]; const s = await getJSON(`https://site.api.espn.com/apis/site/v2/sports/${sp[lg]}/scoreboard?dates=${d}`);
    for (const ev of (s && s.events) || []) { const c = ev.competitions[0]; ESP.sb[ev.id] = { lg, date: Date.parse(ev.date) / 1000, teams: c.competitors.map(x => x.homeAway + ':' + x.team.abbreviation) }; } } };
  await Promise.all([w1(), w1(), w1(), w1()]);
  // match: same league, ESPN start within 20 min of Kalshi start, a team code overlaps (first 2 letters)
  const sbl = Object.entries(ESP.sb); ESP.match = {};
  for (const [e, v] of Object.entries(RS)) { if (typeof v != 'object') continue; const lg = e.slice(2, 5), codes = e.split('-')[1].slice(7);
    const c = sbl.filter(([id, s]) => s.lg == lg && Math.abs(s.date - v.start) <= 1200 && s.teams.some(t => codes.includes(t.split(':')[1].slice(0, 2))));
    if (c.length == 1) ESP.match[e] = c[0][0]; }
  const ids = Object.entries(ESP.match); let j = 0;
  const toS = s => { if (!s) return null; const p = String(s).split(':'); return p.length == 2 ? (+p[0]) * 60 + (+p[1]) : +p[0]; };
  const w2 = async () => { while (j < ids.length) { const [e, id] = ids[j++]; const lg = e.slice(2, 5);
    const d = await getJSON(`https://site.api.espn.com/apis/site/v2/sports/${sp[lg]}/summary?event=${id}`); if (!d || !d.plays) { ESP.pbp[e] = 'fail'; continue; }
    ESP.pbp[e] = d.plays.filter(x => x.wallclock && x.period && x.period.number >= (lg == 'NBA' ? 4 : 3))
      .map(x => [Date.parse(x.wallclock) / 1000, x.period.number, toS(x.clock && x.clock.displayValue), x.homeScore, x.awayScore]); } };
  await Promise.all([w2(), w2(), w2(), w2()]); ESP.done = true;
}
function clockAnalyze() { // cheap side (3-20c) at fixed game-clock moments vs X min before the actual end
  const q = (c, T) => { let r = null; for (const x of c) { if (x[0] > T) break; if (x[1] != null && x[2] != null) r = [x[1], x[2]]; } return r; };
  const rnd = lcg(11);
  const rowAt = (v, T) => { const qq = q(v.q, T); if (!qq) return null; const [bid, ask] = qq; if (ask - bid > 0.05) return null;
    const mid = (bid + ask) / 2, c1 = mid < 0.5, lp = c1 ? mid : 1 - mid; if (lp < 0.03 || lp > 0.2) return null;
    const won = (c1 ? v.res == 'yes' : v.res == 'no') ? 100 : 0, cost = (c1 ? 1 - bid : ask) * 100;
    return { lp: lp * 100, longWon: won, wmp: won - lp * 100, net: (100 - won) - cost - 7 * (cost / 100) * (1 - cost / 100) }; };
  const boot = (rows, k) => { const b = []; for (let i = 0; i < 2000; i++) b.push(mean(rows.map(() => rows[Math.floor(rnd() * rows.length)][k]))); b.sort((x, y) => x - y); return [b[50], b[1949]]; };
  const summ = rows => ({ n: rows.length, price: mean(rows.map(r => r.lp)), winPct: mean(rows.map(r => r.longWon)), wmp: mean(rows.map(r => r.wmp)), ci: boot(rows, 'wmp'), fadeNet: mean(rows.map(r => r.net)), fadeCi: boot(rows, 'net') });
  const out = {}, games = Object.entries(ESP.pbp).filter(([e, p]) => Array.isArray(p) && p.length && typeof RS[e] == 'object' && (RS[e].res == 'yes' || RS[e].res == 'no'));
  const cps = { NBA: [[4, 360], [4, 180], [4, 60]], NHL: [[3, 600], [3, 300], [3, 120]] };
  for (const lg of ['NBA', 'NHL']) { const G = games.filter(([e]) => e.slice(2, 5) == lg);
    for (const [per, X] of cps[lg]) { const rows = [];
      for (const [e, p] of G) { const pl = p.find(x => x[1] == per && x[2] != null && (lg == 'NBA' ? x[2] : 1200 - x[2]) <= X); if (!pl) continue; const r = rowAt(RS[e], pl[0]); if (r) rows.push(r); }
      out[`${lg} clock ${X / 60}min left`] = summ(rows); }
    for (const m of [15, 5]) { const rows = []; for (const [e, p] of G) { const r = rowAt(RS[e], p[p.length - 1][0] - m * 60); if (r) rows.push(r); } out[`${lg} hindsight end-${m}`] = summ(rows); } }
  return out;
}
