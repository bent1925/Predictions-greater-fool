// Polymarket: larger-sample rerun of Tests A-C (do combos attract risky gamblers, or change them?)
//
// Same idea as browser/polymarket_wallet_risk.js, with these changes:
//  - games sampled from 7 groups: nba, nfl, nhl, mlb, ncaa-basketball (college basketball), cfb, soccer
//    (gamma tag slugs), Oct 2025 - Nov 2026, >$20k volume. Round 1: 5 per group-month; round 2: 6 more.
//    748 games, ~25 buyers ($5+) each -> 12,007 wallets.
//  - trade history capped at 10 pages (10,000 trades); capped wallets (mostly bots) are dropped.
//  - progress saved to IndexedDB so a closed tab doesn't lose the pull.
//  - tests() reports Tests A-C for any subset of sampled sports.
// Run in a tab on https://gamma-api.polymarket.com. Results: data/risky_gamblers_results_big.json.

window.idb = {
  open: () => new Promise((res, rej) => { const r = indexedDB.open('riskdb', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => res(r.result); r.onerror = rej; }),
  put: async (k, v) => { const db = await idb.open(); return new Promise((res, rej) => { const t = db.transaction('kv', 'readwrite'); t.objectStore('kv').put(v, k); t.oncomplete = res; t.onerror = rej; }); },
};

const TAGS = ['nba', 'nfl', 'nhl', 'mlb', 'ncaa-basketball', 'cfb', 'soccer'];
const SG = /^[a-z0-9]+-[a-z0-9]+-[a-z0-9]+-\d{4}-\d{2}-\d{2}$/;

async function sampleGames(perGroup, used) {
  const games = [];
  const months = []; for (let y = 2025, m = 10; !(y == 2026 && m == 12);) { months.push([y, m]); m++; if (m == 13) { m = 1; y++; } }
  for (const [y, m] of months) {
    const a = `${y}-${String(m).padStart(2, '0')}-01`; const nm = m == 12 ? [y + 1, 1] : [y, m + 1]; const b = `${nm[0]}-${String(nm[1]).padStart(2, '0')}-01`;
    for (const tag of TAGS) {
      let pool = [];
      for (let off = 0; off < 1500; off += 100) {
        const e = await fetch(`https://gamma-api.polymarket.com/events?tag_slug=${tag}&closed=true&end_date_min=${a}&end_date_max=${b}&limit=100&offset=${off}`).then(r => r.json()).catch(() => []);
        for (const x of e) {
          if (!SG.test(x.slug) || used.has(x.slug)) continue;
          const mk = (x.markets || []).find(k => k.slug == x.slug) || (x.markets || []).slice().sort((p, q) => (+q.volume || 0) - (+p.volume || 0))[0];
          if (mk && +x.volume > 20000) pool.push([x.slug, mk.conditionId, +x.volume, tag]);
        }
        if (e.length < 100) break;
      }
      pool.sort(() => Math.random() - 0.5); games.push(...pool.slice(0, perGroup).map(p => [...p, `${y}-${m}`]));
    }
  }
  return games;
}

async function sampleWallets(games, known) {
  const nw = {}; let idx = 0;
  await Promise.all([0, 1, 2, 3].map(async () => {
    while (idx < games.length) {
      const [slug, cid, vol, tag, mon] = games[idx++]; const per = {}; let cur = '';
      for (let p = 0; p < 3; p++) {
        const j = await fetch(`https://data-api.polymarket.com/v2/trades?condition=${cid}&limit=1000${cur ? '&cursor=' + cur : ''}`).then(r => r.json()).catch(() => null);
        if (!j || !j.data) break;
        for (const t of j.data) if (t.side == 'BUY' && t.size * t.price >= 5) per[t.proxy_wallet] = 1;
        cur = j.pagination && j.pagination.has_more ? j.pagination.next_cursor : ''; if (!cur) break;
      }
      for (const w of Object.keys(per).sort(() => Math.random() - 0.5).slice(0, 25)) if (!known[w] && !nw[w]) nw[w] = mon + '|' + tag;
    }
  }));
  return nw;
}

// Per-wallet history: identical to polymarket_wallet_risk.js except the 10-page cap and rounding.
async function walletHistory(w, mon) {
  const sg = /^[a-z0-9]+-[a-z0-9]+-[a-z0-9]+-\d{4}-\d{2}-\d{2}/;
  const ym = ts => new Date(ts * 1000).toISOString().slice(0, 7);
  const bk = p => p < 0.10 ? 0 : p < 0.20 ? 1 : p < 0.50 ? 2 : 3;
  const get = async u => { for (let k = 0; k < 4; k++) { try { const r = await fetch(u); if (r.ok) return await r.json(); if (r.status == 429) await new Promise(r => setTimeout(r, 5000)); } catch (e) {} await new Promise(r => setTimeout(r, 1500 * (k + 1))); } return null; };
  const R = {c: mon, f: 1e12, l: 0, n: 0, cap: 0, m: {}};
  const M = k => R.m[k] || (R.m[k] = {b: [0, 0, 0, 0], nb: 0, s: 0, o: 0, cb: 0, cc: 0, cl: 0});
  let cur = '', p = 0;
  do {
    const j = await get(`https://data-api.polymarket.com/v2/trades?user=${w}&limit=1000${cur ? '&cursor=' + cur : ''}`); if (!j || !j.data) { R.fail = 1; break; } p++;
    for (const t of j.data) {
      R.n++; R.f = Math.min(R.f, t.timestamp); R.l = Math.max(R.l, t.timestamp); const x = M(ym(t.timestamp)); const c = t.size * t.price;
      if (sg.test(t.event_slug || '')) { if (t.side == 'BUY') { x.b[bk(t.price)] += c; x.nb++; } else x.s += c; } else if (t.side == 'BUY') x.o += c;
    }
    cur = j.pagination && j.pagination.has_more ? j.pagination.next_cursor : '';
  } while (cur && p < 10);
  if (cur) R.cap = 1;
  if (!R.cap) for (const st of ['', '&status=RESOLVED_WIN']) {
    let cc = '', q = 0;
    do {
      const j = await get(`https://data-api.polymarket.com/v2/positions/combos?user=${w}&limit=100${st}${cc ? '&cursor=' + cc : ''}`); if (!j || !j.data) { R.fail = 1; break; } q++;
      for (const c of j.data) { if (c.outcome_index !== 0) continue; const x = M((c.first_entry_at || '').slice(0, 7)); x.cb++; x.cc += +c.entry_cost_usdc || 0; x.cl += c.legs_total || 0; }
      cc = j.pagination && j.pagination.has_more ? j.pagination.next_cursor : '';
    } while (cc && q < 30);
  }
  return R;
}

window.H = {res: {}};
async function runAll() {
  const g1 = await sampleGames(5, new Set());
  const W = await sampleWallets(g1, {});
  const g2 = await sampleGames(6, new Set(g1.map(g => g[0])));
  Object.assign(W, await sampleWallets(g2, W));
  const list = Object.entries(W); let idx = 0;
  const saver = setInterval(() => idb.put('H', H.res), 60000);
  await Promise.all([...Array(10).keys()].map(async () => { while (idx < list.length) { const [w, mon] = list[idx++]; if (H.res[w]) continue; try { H.res[w] = await walletHistory(w, mon); } catch (e) {} } }));
  clearInterval(saver); await idb.put('H', H.res);
}

// ---- Tests A-C for wallets sampled from sports where flt(tag) is true.
// mmt: drop wallets whose single-game sells exceed mmt x buys (1e9 keeps all).
window.build = function (flt, mmt) {
  const ML = []; for (let y = 2025, m = 1; y < 2027;) { ML.push(`${y}-${String(m).padStart(2, '0')}`); m++; if (m == 13) { m = 1; y++; } }
  const W2 = []; const drop = {cap: 0, mm: 0, small: 0, fail: 0};
  for (const [w, R] of Object.entries(H.res)) {
    const tag = R.c.split('|')[1]; if (!flt(tag)) continue;
    if (R.cap) { drop.cap++; continue; } if (R.fail) { drop.fail++; continue; }
    let B = 0, S = 0; for (const x of Object.values(R.m)) { B += x.b.reduce((a, b) => a + b, 0); S += x.s; }
    if (B < 50) { drop.small++; continue; } if (S > mmt * B) { drop.mm++; continue; }
    const fm = new Date(R.f * 1000).toISOString().slice(0, 7); let fc = null;
    for (const k of Object.keys(R.m).sort()) if (R.m[k].cb > 0) { fc = k; break; }
    const months = {}; for (const [k, x] of Object.entries(R.m)) { const b = x.b.reduce((a, c) => a + c, 0); if (b >= 20 && ML.indexOf(k) >= 0) months[k] = (x.b[0] + x.b[1]) / b; }
    W2.push({fm, fc, months, tag});
  }
  return {ML, W2, drop};
};
window.tests = function (flt, mmt = 1e9, nb = 500) {
  const {ML, W2, drop} = build(flt, mmt); const mi = k => ML.indexOf(k);
  const mean = a => a.length ? a.reduce((s, x) => s + x, 0) / a.length : NaN;
  const boot = (units, fn, n = nb) => { const r = []; for (let i = 0; i < n; i++) { const s = []; for (let j = 0; j < units.length; j++) s.push(units[Math.floor(Math.random() * units.length)]); r.push(fn(s)); } r.sort((a, b) => a - b); return [r[Math.floor(n * 0.025)], r[Math.floor(n * 0.975)]]; };
  const f2 = x => (100 * x).toFixed(2);
  const out = {n: W2.length, drop, base: f2(mean(W2.flatMap(W => Object.values(W.months))))};
  // Test B: months 6-11 after the first trade vs the first month, within wallet
  const tenUnits = [];
  for (const W of W2) { const fi = mi(W.fm); if (fi < 0) continue; const m0 = W.months[W.fm]; if (m0 == null) continue; const later = Object.keys(W.months).filter(k => { const t = mi(k) - fi; return t >= 6 && t <= 11; }); if (!later.length) continue; tenUnits.push(mean(later.map(k => W.months[k])) - m0); }
  out.B = {n: tenUnits.length, est: f2(mean(tenUnits)), ci: boot(tenUnits, mean).map(f2)};
  // Test A: first two months, joined Oct 2025-May 2026 vs Jul-Nov 2026
  const first2 = W => { const i = mi(W.fm); if (i < 0) return null; const ks = [ML[i], ML[i + 1]].filter(x => x && W.months[x] != null); return ks.length ? mean(ks.map(x => W.months[x])) : null; };
  const pre = W2.filter(W => W.fm >= '2025-10' && W.fm <= '2026-05').map(first2).filter(x => x != null);
  const post = W2.filter(W => W.fm >= '2026-07' && W.fm <= '2026-11').map(first2).filter(x => x != null);
  out.A = {pre: [pre.length, f2(mean(pre))], post: [post.length, f2(mean(post))], diff: f2(mean(post) - mean(pre)), ci: boot([...pre.map(x => [0, x]), ...post.map(x => [1, x])], s => mean(s.filter(x => x[0]).map(x => x[1])) - mean(s.filter(x => !x[0]).map(x => x[1]))).map(f2)};
  // Test C: event study around first parlay, vs never-parlay wallets in the same calendar month
  const ctrl = {}; for (const k of ML) ctrl[k] = mean(W2.filter(W => !W.fc && W.months[k] != null).map(W => W.months[k]));
  const ks = [-6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5]; const units = [];
  for (const W of W2) {
    if (!W.fc) continue; const E = mi(W.fc); const r = {};
    for (const k of ks) { const m = ML[E + k]; if (m && W.months[m] != null && !isNaN(ctrl[m])) r[k] = W.months[m] - ctrl[m]; }
    const pr = [-3, -2, -1].filter(k => r[k] != null); if (!pr.length) continue;
    const base = mean(pr.map(k => r[k])); const rr = {}; for (const k of ks) if (r[k] != null) rr[k] = r[k] - base; units.push(rr);
  }
  const prof = us => ks.map(k => mean(us.filter(u => u[k] != null).map(u => u[k])));
  const p = prof(units); const BB = []; for (let i = 0; i < 200; i++) { const s = []; for (let j = 0; j < units.length; j++) s.push(units[Math.floor(Math.random() * units.length)]); BB.push(prof(s)); }
  out.Crows = ks.map((k, i) => { const v = BB.map(b => b[i]).filter(x => !isNaN(x)).sort((a, b) => a - b); return [k, units.filter(u => u[k] != null).length, f2(p[i]), f2(v[Math.floor(v.length * 0.025)]), f2(v[Math.floor(v.length * 0.975)])]; });
  const avg = u => { const ps = [1, 2, 3].filter(k => u[k] != null); return ps.length ? mean(ps.map(k => u[k])) : null; };
  const cu = units.map(avg).filter(x => x != null);
  out.C = {n: cu.length, est: f2(mean(cu)), ci: boot(cu, mean).map(f2)};
  const pu = units.map(u => { const a = [-6, -5, -4].filter(k => u[k] != null); return a.length ? mean(a.map(k => u[k])) : null; }).filter(x => x != null);
  out.C_pretrend_m6to4 = {n: pu.length, est: f2(mean(pu)), ci: boot(pu, mean).map(f2)};
  return out;
};
// Groups used in the doc:
// tests(()=>true); tests(t=>['nba','nfl','nhl','mlb'].includes(t)); tests(t=>['ncaa-basketball','cfb'].includes(t)); tests(t=>t=='soccer'); tests(()=>true, 0.5)

// ---- Big-win check (does a windfall explain the post-parlay shift?)
// Pull each wallet's payouts: data-api /v2/activity?user=&type=REDEEM, summed by month into RD.res[w].
window.RD = {res: {}};
async function pullRedeems() {
  const ym = ts => new Date(ts * 1000).toISOString().slice(0, 7);
  const get = async u => { for (let k = 0; k < 4; k++) { try { const r = await fetch(u); if (r.ok) return await r.json(); if (r.status == 429) await new Promise(r => setTimeout(r, 5000)); } catch (e) {} await new Promise(r => setTimeout(r, 1500 * (k + 1))); } return null; };
  const list = Object.entries(H.res).filter(([w, R]) => !R.cap && !R.fail).map(([w]) => w); let idx = 0;
  await Promise.all([...Array(10).keys()].map(async () => {
    while (idx < list.length) {
      const w = list[idx++]; const m = {}; let cur = '', p = 0, fail = 0;
      do {
        const j = await get(`https://data-api.polymarket.com/v2/activity?user=${w}&type=REDEEM&limit=1000${cur ? '&cursor=' + cur : ''}`); if (!j || !j.data) { fail = 1; break; } p++;
        for (const t of j.data) { if (t.type !== 'REDEEM') continue; const k = ym(t.timestamp); m[k] = (m[k] || 0) + (+t.usdc_size || 0); }
        cur = j.pagination && j.pagination.has_more ? j.pagination.next_cursor : '';
      } while (cur && p < 20);
      for (const k in m) m[k] = Math.round(m[k]); RD.res[w] = fail ? null : m;
    }
  }));
}
// Big-win month: payouts + single-game sales - all buys >= max(minAmt, mult x the wallet's average monthly spend).
window.wintest = function (mult = 1, minAmt = 100, nb = 400) {
  const ML = []; for (let y = 2024, m = 1; y < 2027;) { ML.push(`${y}-${String(m).padStart(2, '0')}`); m++; if (m == 13) { m = 1; y++; } } const mi = k => ML.indexOf(k);
  const mean = a => a.length ? a.reduce((s, x) => s + x, 0) / a.length : NaN;
  const boot = (u, fn, n = nb) => { const r = []; for (let i = 0; i < n; i++) { const s = []; for (let j = 0; j < u.length; j++) s.push(u[Math.floor(Math.random() * u.length)]); r.push(fn(s)); } r.sort((a, b) => a - b); return [r[Math.floor(n * 0.025)], r[Math.floor(n * 0.975)]]; };
  const f2 = x => (100 * x).toFixed(2);
  const Ws = [];
  for (const [w, R] of Object.entries(H.res)) {
    if (R.cap || R.fail) continue; const rd = RD.res[w]; if (rd === undefined || rd === null) continue;
    let B = 0; for (const x of Object.values(R.m)) B += x.b.reduce((a, b) => a + b, 0); if (B < 50) continue;
    let fc = null; for (const k of Object.keys(R.m).sort()) if (R.m[k].cb > 0) { fc = k; break; }
    const months = {}, win = {}, spends = []; const allk = new Set([...Object.keys(R.m), ...Object.keys(rd)]);
    for (const k of allk) { const x = R.m[k] || {b: [0, 0, 0, 0], s: 0, o: 0}; const sp = x.b.reduce((a, c) => a + c, 0) + x.o; if (sp > 0) spends.push(sp); }
    const avgSp = mean(spends) || 0;
    for (const k of allk) { const x = R.m[k] || {b: [0, 0, 0, 0], s: 0, o: 0}; const sp = x.b.reduce((a, c) => a + c, 0) + x.o; const net = (rd[k] || 0) + x.s - sp; win[k] = net >= Math.max(minAmt, mult * avgSp); const b = x.b.reduce((a, c) => a + c, 0); if (b >= 20) months[k] = (x.b[0] + x.b[1]) / b; }
    Ws.push({fc, months, win});
  }
  const ctrl = {}; for (const k of ML) ctrl[k] = mean(Ws.filter(W => !W.fc && W.months[k] != null).map(W => W.months[k]));
  const effect = (W, E) => { const r = {}; for (const k of [-3, -2, -1, 1, 2, 3]) { const m = ML[E + k]; if (m && W.months[m] != null && !isNaN(ctrl[m])) r[k] = W.months[m] - ctrl[m]; } const pre = [-3, -2, -1].filter(k => r[k] != null), post = [1, 2, 3].filter(k => r[k] != null); if (!pre.length || !post.length) return null; return mean(post.map(k => r[k])) - mean(pre.map(k => r[k])); };
  const out = {nwallets: Ws.length};
  out.base_win_rate = f2(mean(Ws.flatMap(W => Object.keys(W.months).map(k => W.win[k] ? 1 : 0))));
  const ad = []; for (const W of Ws) { if (!W.fc) continue; const E = mi(W.fc); if (E < 0) continue; const pw = [ML[E - 2], ML[E - 1]].some(k => k && W.win[k]); const e = effect(W, E); if (e != null) ad.push({pw, e}); }
  out.adopters = {n: ad.length, share_with_win_before: f2(mean(ad.map(a => a.pw ? 1 : 0)))};
  const A1 = ad.filter(a => a.pw).map(a => a.e), A0 = ad.filter(a => !a.pw).map(a => a.e);
  out.C_with_recent_win = {n: A1.length, est: f2(mean(A1)), ci: boot(A1, mean).map(f2)};
  out.C_without_recent_win = {n: A0.length, est: f2(mean(A0)), ci: boot(A0, mean).map(f2)};
  const nw = []; for (const W of Ws) { if (W.fc) continue; const ks = Object.keys(W.win).filter(k => W.win[k] && mi(k) >= 0).sort(); if (!ks.length) continue; const e = effect(W, mi(ks[0])); if (e != null) nw.push(e); }
  out.win_no_parlay = {n: nw.length, est: f2(mean(nw)), ci: boot(nw, mean).map(f2)};
  const nw2 = []; for (const W of Ws) { if (W.fc) continue; for (const k of Object.keys(W.win)) { if (!W.win[k] || mi(k) < 0) continue; const e = effect(W, mi(k)); if (e != null) nw2.push(e); } }
  out.anywin_no_parlay = {n: nw2.length, est: f2(mean(nw2)), ci: boot(nw2.slice(0, 20000), mean, 200).map(f2)};
  return out;
};
// Doc numbers: wintest(1, 100) and wintest(2, 250)

// ---- Robustness checks (Dec 11 2026) ----
// 1. Novelty placebo: does a first bet in a NEW non-single-game market (politics, crypto, futures...)
//    raise longshot share the way a first parlay does? Same event-study math as the parlay test.
// 2. Dose-response: among parlay adopters, do heavier parlay users (count, dollars, dollars relative
//    to single-game dollars over months E..E+2) shift more?
// Run: window.ROB = robust(1000)
function robust(nb=400){
 const ML=[];for(let y=2024,m=1;y<2027;){ML.push(`${y}-${String(m).padStart(2,'0')}`);m++;if(m==13){m=1;y++;}} const mi=k=>ML.indexOf(k);
 const mean=a=>a.length?a.reduce((s,x)=>s+x,0)/a.length:NaN;
 const boot=(u,fn,n=nb)=>{const r=[];for(let i=0;i<n;i++){const s=[];for(let j=0;j<u.length;j++)s.push(u[Math.floor(Math.random()*u.length)]);r.push(fn(s));}r.sort((a,b)=>a-b);return [r[Math.floor(n*0.025)],r[Math.floor(n*0.975)]];};
 const f2=x=>(100*x).toFixed(2);
 const Ws=[];
 for(const [w,R] of Object.entries(H.res)){ if(R.cap||R.fail)continue; let B=0; for(const x of Object.values(R.m))B+=x.b.reduce((a,b)=>a+b,0); if(B<50)continue;
  const ks=Object.keys(R.m).sort(); let fc=null; for(const k of ks) if(R.m[k].cb>0){fc=k;break;}
  // first month with a non-single-game buy >= $20, only if the wallet's first active month had none
  let fo=null; const firstActive=ks.find(k=>{const x=R.m[k];return x.b.reduce((a,c)=>a+c,0)+x.o>0;}); if(firstActive && R.m[firstActive].o<20){ for(const k of ks) if(R.m[k].o>=20){fo=k;break;} }
  const months={}; for(const [k,x] of Object.entries(R.m)){const b=x.b.reduce((a,c)=>a+c,0); if(b>=20&&mi(k)>=0) months[k]=(x.b[0]+x.b[1])/b;}
  Ws.push({fc,fo,months,m:R.m});
 }
 const ctrl={}; for(const k of ML) ctrl[k]=mean(Ws.filter(W=>!W.fc&&W.months[k]!=null).map(W=>W.months[k]));
 const effect=(W,E)=>{ const r={}; for(const k of [-3,-2,-1,1,2,3]){ const m=ML[E+k]; if(m&&W.months[m]!=null&&!isNaN(ctrl[m])) r[k]=W.months[m]-ctrl[m]; } const pre=[-3,-2,-1].filter(k=>r[k]!=null), post=[1,2,3].filter(k=>r[k]!=null); if(!pre.length||!post.length) return null; return mean(post.map(k=>r[k]))-mean(pre.map(k=>r[k])); };
 const S=a=>({n:a.length,est:f2(mean(a)),ci:boot(a,mean).map(f2)});
 const out={};
 const p1=[]; for(const W of Ws){ if(W.fc||!W.fo)continue; const e=effect(W,mi(W.fo)); if(e!=null)p1.push(e);} out.novelty_noparlay=S(p1);
 const p2=[]; for(const W of Ws){ if(!W.fo)continue; if(W.fc && Math.abs(mi(W.fc)-mi(W.fo))<=3) continue; const e=effect(W,mi(W.fo)); if(e!=null)p2.push(e);} out.novelty_all_away_from_parlay=S(p2);
 const ad=[]; for(const W of Ws){ if(!W.fc)continue; const E=mi(W.fc); const e=effect(W,E); if(e==null)continue; const cnt=[0,1,2].reduce((s,k)=>s+((W.m[ML[E+k]]||{}).cb||0),0); const dol=[0,1,2].reduce((s,k)=>s+((W.m[ML[E+k]]||{}).cc||0),0); const sg=[0,1,2].reduce((s,k)=>{const x=W.m[ML[E+k]]; return s+(x?x.b.reduce((a,c)=>a+c,0):0);},0); ad.push({e,cnt,dol,rel:dol/Math.max(sg,1)}); }
 out.parlay_all=S(ad.map(a=>a.e));
 const terc=(key)=>{ const s=ad.slice().sort((a,b)=>a[key]-b[key]); const n=s.length; const g=[s.slice(0,Math.floor(n/3)),s.slice(Math.floor(n/3),Math.floor(2*n/3)),s.slice(Math.floor(2*n/3))]; return g.map(x=>({range:[x[0][key],x[x.length-1][key]].map(v=>Math.round(v*100)/100),...S(x.map(a=>a.e))})); };
 out.dose_count=terc('cnt'); out.dose_dollars=terc('dol'); out.dose_share=terc('rel');
 const hiLo=(key)=>{ const s=ad.slice().sort((a,b)=>a[key]-b[key]); const n=s.length; const lo=s.slice(0,Math.floor(n/3)).map(a=>a.e), hi=s.slice(Math.floor(2*n/3)).map(a=>a.e);
  return {est:f2(mean(hi)-mean(lo)),ci:boot([...lo.map(x=>[0,x]),...hi.map(x=>[1,x])],u=>mean(u.filter(x=>x[0]).map(x=>x[1]))-mean(u.filter(x=>!x[0]).map(x=>x[1]))).map(f2)}; };
 out.dose_count_hi_minus_lo=hiLo('cnt'); out.dose_share_hi_minus_lo=hiLo('rel');
 return out;
}
