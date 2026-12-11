// Kalshi: do big combos push their legs' prices? (hedging check, Test D)
//
// Kalshi's API blocks the sandbox and in-page fetch, so this works by navigating a browser tab
// on https://api.elections.kalshi.com page by page. Setup stores a queue and a step script in
// localStorage; each call to eval(localStorage.c3step) parses the current page, then navigates
// to the next URL. Call it repeatedly (e.g. in a batch) until it returns "DONE".
//
// Phase 1: list combo markets (series KXMVECROSSCATEGORY) created in 24 sample hours
//          (NFL Sunday 15-17 UTC on 8 Sundays, 23 UTC on 8 weekdays, Oct 18 - Dec 9 2026),
//          first 2 pages (2,000 markets) per hour; keep combos with volume x last price >= $100.
// Phase 2: for a random 240 (trimmed to 131 in the run) of those >= $300, pull 1-minute
//          candlesticks for all legs from 2h before to 2h after the combo was created.
// Then the analysis block below computes, for the side of each leg the combo bought, the
// change in mid price between offsets, with a bootstrap over combos.
//
// Known limitation: a yes_bid of 0 is read as missing, so after a leg settles NO its last
// pre-settlement mid is carried forward. That biases long windows (60-120 min) upward; the
// doc only uses windows up to 30 minutes and legs that were steady beforehand.

// ---- setup
const B = 'https://api.elections.kalshi.com/trade-api/v2/markets?series_ticker=KXMVECROSSCATEGORY&limit=1000';
const hrs = [];
for (const d of ['2026-10-18', '2026-10-25', '2026-11-01', '2026-11-08', '2026-11-15', '2026-11-22', '2026-11-29', '2026-12-06'])
  for (const h of [15, 16]) hrs.push(Date.parse(d + 'T' + h + ':00:00Z') / 1000);
for (const d of ['2026-10-21', '2026-10-29', '2026-11-04', '2026-11-12', '2026-11-18', '2026-11-25', '2026-12-02', '2026-12-09'])
  hrs.push(Date.parse(d + 'T23:00:00Z') / 1000);
localStorage.c3q = JSON.stringify(hrs.map(s => `${B}&min_created_ts=${s}&max_created_ts=${s + 3600}`));
localStorage.c3big = '[]'; localStorage.c3res = '{}'; localStorage.c3phase = 'list';

// ---- step script (stored as a string and run with eval(localStorage.c3step))
localStorage.c3step = `(async()=>{
for(let i=0;i<80;i++){ if(location.href===localStorage.c3exp && document.readyState==='complete' && document.body && document.body.innerText.length>1) break; await new Promise(r=>setTimeout(r,250)); }
let msg='';
if(location.href===localStorage.c3exp){
 let d; try{d=JSON.parse(document.body.innerText)}catch(e){d=null; msg='badjson ';}
 const u=new URL(location.href); let Q=JSON.parse(localStorage.c3q);
 if(d && u.pathname.endsWith('/markets')){
   const big=JSON.parse(localStorage.c3big); let n=0;
   for(const m of d.markets||[]){ const v=+m.volume_fp||0, p=+m.last_price_dollars||0; if(v*p>=100 && m.mve_selected_legs){ big.push([Math.round(Date.parse(m.created_time)/1000),Math.round(v),p,m.result,m.mve_selected_legs.map(l=>l.market_ticker+'|'+l.side)]); n++; } }
   localStorage.c3big=JSON.stringify(big);
   if(d.cursor && (d.markets||[]).length && !u.searchParams.get('cursor')){ const nn=new URL(u); nn.searchParams.set('cursor',d.cursor); Q.unshift(nn.toString()); }
   msg+='list '+(d.markets||[]).length+' big+'+n+' tot'+big.length;
 } else if(d && u.pathname.endsWith('/candlesticks')){
   const id=u.searchParams.get('cid'); const t0=+u.searchParams.get('start_ts')+7200; const R=JSON.parse(localStorage.c3res); const o={};
   for(const mk of d.markets||[]){ const s=[]; for(const c of mk.candlesticks||[]){ const off=Math.round((c.end_period_ts-t0)/60); if(off%5) continue; const b=+(c.yes_bid&&(c.yes_bid.close_dollars??c.yes_bid.close))||null, a=+(c.yes_ask&&(c.yes_ask.close_dollars??c.yes_ask.close))||null; s.push([off,b,a]); } o[mk.market_ticker]=s; }
   R[id]=o; localStorage.c3res=JSON.stringify(R); msg+='cand '+id+' '+Object.keys(o).length;
 }
 if(!Q.length && localStorage.c3phase==='list'){ localStorage.c3phase='cand'; const big=JSON.parse(localStorage.c3big); Q=big.map((b,i)=>[b,i]).filter(([b,i])=>b[1]*b[2]>=300).sort(()=>Math.random()-0.5).slice(0,240).map(([b,i])=>'https://api.elections.kalshi.com/trade-api/v2/markets/candlesticks?market_tickers='+[...new Set(b[4].map(x=>x.split('|')[0]))].join(',')+'&start_ts='+(b[0]-7200)+'&end_ts='+(b[0]+7200)+'&period_interval=1&cid='+i); msg+=' -> cand '+Q.length; }
 localStorage.c3q=JSON.stringify(Q);
}
const Q2=JSON.parse(localStorage.c3q); if(!Q2.length) return msg+' DONE';
localStorage.c3exp=Q2[0]; localStorage.c3q=JSON.stringify(Q2.slice(1)); location.href=Q2[0]; return msg+' | q'+(Q2.length-1);
})()`;

// ---- analysis (run after the step script returns DONE)
function analyzeKalshiLegs() {
  const offs = [-120, -60, -30, -15, -5, 0, 5, 15, 30, 60, 120]; const ix = o => offs.indexOf(o);
  const big = JSON.parse(localStorage.c3big), R = JSON.parse(localStorage.c3res);
  const legs = [];
  for (const [cid, o] of Object.entries(R)) {
    const b = big[+cid]; const sides = {}; for (const x of b[4]) { const [t, s] = x.split('|'); sides[t] = s; }
    for (const [tk, ser] of Object.entries(o)) {
      const mids = offs.map(off => { let best = null; for (const [k, bb, aa] of ser) { if (k <= off && bb != null && aa != null && aa > bb) best = (bb + aa) / 2; } return best; });
      const side = sides[tk] || 'yes';
      legs.push({cid, cost: b[1] * b[2], p: mids.map(x => x == null ? null : (side === 'yes' ? x : 1 - x))});
    }
  }
  const mean = a => a.reduce((s, x) => s + x, 0) / a.length;
  function stat(filter, a, b) {
    const by = {}; for (const L of legs) { if (!filter(L)) continue; const pa = L.p[ix(a)], pb = L.p[ix(b)]; if (pa == null || pb == null) continue; (by[L.cid] = by[L.cid] || []).push(pb - pa); }
    const ks = Object.keys(by); const all = ks.flatMap(k => by[k]); const m = mean(all); const bs = [];
    for (let i = 0; i < 1000; i++) { const s = []; for (let j = 0; j < ks.length; j++) s.push(...by[ks[Math.floor(Math.random() * ks.length)]]); bs.push(mean(s)); }
    bs.sort((x, y) => x - y); return [(100 * m).toFixed(2), (100 * bs[25]).toFixed(2), (100 * bs[975]).toFixed(2), all.length, ks.length];
  }
  const ok = L => { const p = L.p[ix(-5)]; return p != null && p > 0.03 && p < 0.97; };
  const quiet = L => ok(L) && L.p[ix(-60)] != null && Math.abs(L.p[ix(-5)] - L.p[ix(-60)]) < 0.03;   // steady in the hour before: mostly pregame
  const out = {};
  for (const [name, f] of [['all', ok], ['quiet', quiet], ['big1000', L => ok(L) && L.cost >= 1000], ['quietbig', L => quiet(L) && L.cost >= 1000]])
    out[name] = {pre: stat(f, -30, -5), p5: stat(f, -5, 5), p15: stat(f, -5, 15), p30: stat(f, -5, 30), p60: stat(f, -5, 60), rev: stat(f, 30, 120)};
  return out;
}
