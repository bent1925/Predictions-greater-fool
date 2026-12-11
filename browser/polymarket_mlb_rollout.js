// Check 4 (Dec 11 2026): natural experiment from Polymarket's staggered combo rollout.
// Most sports got combos when their season started (NFL Aug, NHL late Sep, NBA Oct 2026), but MLB,
// tennis and WNBA got them mid-season, about Jun 22 2026 (dated from the earliest combo legs in our
// 95,829-parlay pull; World Cup combos came first, Jun 10). So MLB bettors had a mid-season switch.
//
// Design: sample buyers ($5+) of MLB games that ended Apr 1 - Jun 9 in 2025 and in 2026.
// For each wallet, longshot share (<20c) of buys in period A (Apr 1 - Jun 9) and period B
// (Jun 22 - Sep 21) of its year, both for MLB bets only and for all single-game bets. Wallets need
// $20+ in both periods. Effect = mean change A->B in 2026 minus mean change A->B in 2025
// (difference-in-differences; 2025 gives the normal seasonal change without combos).
// Everyone in 2026 was exposed, whether or not they bought a parlay, so this does not depend on who
// chose to try parlays. Dividing by the 2026 parlay take-up rate scales it to a per-adopter effect.
// Run on gamma-api.polymarket.com after polymarket_wallet_risk_big.js (for idb):
//   window.ST={games:{},wallets:{},res:{}}; await stSample(2025,400); await stSample(2026,40);
//   await stWallets(2025); await stWallets(2026); await stPull(2025); await stPull(2026); stAnalyze(1000)
// (The 2025 run combined a 40-per-month and a 400-per-month draw of games, 882 games in all, because
// 2025 MLB markets had few buyers each.)

window.ST = window.ST || {games:{}, wallets:{}, res:{}};

window.stSample = async function(yr, perMonthCap){
 const SGx=/^[a-z0-9]+-[a-z0-9]+-[a-z0-9]+-\d{4}-\d{2}-\d{2}$/; const pool=[];
 for(const [a,b] of [[`${yr}-04-01`,`${yr}-05-01`],[`${yr}-05-01`,`${yr}-06-01`],[`${yr}-06-01`,`${yr}-06-10`]]){
  const mp=[]; for(let off=0;off<3000;off+=100){ const e=await fetch(`https://gamma-api.polymarket.com/events?tag_slug=mlb&closed=true&end_date_min=${a}&end_date_max=${b}&limit=100&offset=${off}`).then(r=>r.json()).catch(()=>[]);
   for(const x of e){ if(!SGx.test(x.slug))continue; const mk=(x.markets||[]).find(k=>k.slug==x.slug)||(x.markets||[]).slice().sort((p,q)=>(+q.volume||0)-(+p.volume||0))[0]; if(mk&&+x.volume>3000) mp.push([x.slug,mk.conditionId,+x.volume]); }
   if(e.length<100)break; }
  mp.sort(()=>Math.random()-0.5); pool.push(...mp.slice(0,perMonthCap)); }
 ST.games[yr]=pool; return pool.length;
};

window.stWallets = async function(yr){
 const games=ST.games[yr]; let idx=0; const nw=ST.wallets[yr]=ST.wallets[yr]||{};
 await Promise.all([0,1,2,3].map(async()=>{ while(idx<games.length){ const [slug,cid]=games[idx++]; const per={}; let cur='';
  for(let p=0;p<3;p++){ const j=await fetch(`https://data-api.polymarket.com/v2/trades?condition=${cid}&limit=1000${cur?'&cursor='+cur:''}`).then(r=>r.json()).catch(()=>null); if(!j||!j.data)break; for(const t of j.data) if(t.side=='BUY'&&t.size*t.price>=5) per[t.proxy_wallet]=1; cur=j.pagination&&j.pagination.has_more?j.pagination.next_cursor:''; if(!cur)break; }
  for(const w of Object.keys(per).sort(()=>Math.random()-0.5).slice(0,25)) nw[w]=1; } }));
 return Object.keys(nw).length;
};

window.stPull = async function(yr){
 const sg=/^([a-z0-9]+)-[a-z0-9]+-[a-z0-9]+-\d{4}-\d{2}-\d{2}/;
 const get=async u=>{for(let k=0;k<4;k++){try{const r=await fetch(u);if(r.ok)return await r.json();if(r.status==429)await new Promise(r=>setTimeout(r,5000));}catch(e){}await new Promise(r=>setTimeout(r,1500*(k+1)));}return null;};
 const P=s=>Date.parse(s+'T00:00:00Z')/1000; const A0=P(`${yr}-04-01`),A1=P(`${yr}-06-10`),B0=P(`${yr}-06-22`),B1=P(`${yr}-09-22`);
 const ws=Object.keys(ST.wallets[yr]); const out=ST.res[yr]=ST.res[yr]||{}; let idx=0;
 const one=async w=>{ const R={A:{mb:0,ml:0,sb:0,sl:0,n:0},B:{mb:0,ml:0,sb:0,sl:0,n:0},cap:0,pb:0,pc:0}; let cur='',p=0,oldest=1e12;
  do{ const j=await get(`https://data-api.polymarket.com/v2/trades?user=${w}&limit=1000${cur?'&cursor='+cur:''}`); if(!j||!j.data) return {fail:1}; p++;
   for(const t of j.data){ oldest=Math.min(oldest,t.timestamp); if(t.side!='BUY')continue; const ts=t.timestamp; const per=ts>=A0&&ts<A1?'A':ts>=B0&&ts<B1?'B':null; if(!per)continue; const m=(t.event_slug||'').match(sg); if(!m)continue; const c=t.size*t.price, ls=t.price<0.2; const x=R[per]; x.sb+=c; if(ls)x.sl+=c; x.n++; if(m[1]=='mlb'){x.mb+=c; if(ls)x.ml+=c;} }
   cur=j.pagination&&j.pagination.has_more?j.pagination.next_cursor:''; }while(cur&&oldest>=A0&&p<25);
  if(cur&&oldest>=A0) R.cap=1;
  if(yr==2026){ for(const st of ['','&status=RESOLVED_WIN']){ let cc='',q=0; do{ const j=await get(`https://data-api.polymarket.com/v2/positions/combos?user=${w}&limit=100${st}${cc?'&cursor='+cc:''}`); if(!j||!j.data)break; q++; for(const c of j.data){ if(c.outcome_index!==0)continue; const ts=Date.parse(c.first_entry_at)/1000; if(ts>=B0&&ts<B1){R.pb++; R.pc+=+(c.gross_entry_cost_usdc||0);} } cc=j.pagination&&j.pagination.has_more?j.pagination.next_cursor:''; }while(cc&&q<30); } }
  return R; };
 await Promise.all([...Array(10).keys()].map(async()=>{ while(idx<ws.length){ const w=ws[idx++]; if(out[w])continue; try{out[w]=await one(w);}catch(e){out[w]={fail:1};} } }));
 await idb.put('ST',ST); return Object.keys(out).length;
};

window.stAnalyze=function(nb=1000,minA=20){
 const mean=a=>a.length?a.reduce((s,x)=>s+x,0)/a.length:NaN;
 const bootDiff=(a,b)=>{const r=[];for(let i=0;i<nb;i++){let sa=0,sb=0;for(let j=0;j<a.length;j++)sa+=a[Math.floor(Math.random()*a.length)];for(let j=0;j<b.length;j++)sb+=b[Math.floor(Math.random()*b.length)];r.push(sb/b.length-sa/a.length);}r.sort((x,y)=>x-y);return [r[Math.floor(nb*.025)],r[Math.floor(nb*.975)]];};
 const f=x=>(100*x).toFixed(2); const out={};
 for(const k of [['mlb','mb','ml'],['all_single_game','sb','sl']]){ const [name,b,l]=k; const ch={}, lev={}; const ad26=[];
  for(const yr of [2025,2026]){ ch[yr]=[]; lev[yr]={A:[],B:[]}; for(const R of Object.values(ST.res[yr]||{})){ if(R.fail||R.cap)continue; if(R.A[b]<minA||R.B[b]<minA)continue; const d=R.B[l]/R.B[b]-R.A[l]/R.A[b]; ch[yr].push(d); lev[yr].A.push(R.A[l]/R.A[b]); lev[yr].B.push(R.B[l]/R.B[b]); if(yr==2026) ad26.push([R.pb>0,d]); } }
  const did=mean(ch[2026])-mean(ch[2025]); const ci=bootDiff(ch[2025],ch[2026]); const adopt=ad26.filter(x=>x[0]).length/ad26.length;
  out[name]={n2025:ch[2025].length,n2026:ch[2026].length, level2025:[f(mean(lev[2025].A)),f(mean(lev[2025].B))], level2026:[f(mean(lev[2026].A)),f(mean(lev[2026].B))], change2025:f(mean(ch[2025])), change2026:f(mean(ch[2026])), did:f(did), did_ci:ci.map(f), parlay_adoption_2026:(100*adopt).toFixed(1)+'%', implied_per_adopter:f(did/adopt), implied_ci:ci.map(x=>f(x/adopt)),
   change2026_adopters:f(mean(ad26.filter(x=>x[0]).map(x=>x[1]))), change2026_nonadopters:f(mean(ad26.filter(x=>!x[0]).map(x=>x[1])))}; }
 return out; };

// ---- Same test for tennis (ATP/WTA, combos ~Jun 22 2026) and WNBA (~Jun 25 2026) ----
// Period A: Apr 1 (tennis) or May 1 (WNBA) to Jun 9; period B: Jun 26 - Sep 21. Same 2025 control.
// 2025 tennis event slugs had no dates (e.g. "madrid-open-draper-vs-musetti"), so a sport's bets are
// matched by gamma event slug (tag tennis / wnba) as well as by the 2026 slug pattern.
// Run: window.S2={}; for(const yr of [2025,2026]){await s2Events('tennis','tennis',yr); await s2Events('wnba','wnba',yr);}
//   await s2Sample('tennis',2025,400,3000); await s2Sample('tennis',2026,150,20000);
//   await s2Sample('wnba',2025,400,1000); await s2Sample('wnba',2026,150,5000);
//   for(const sp of ['tennis','wnba']) for(const yr of [2025,2026]) await s2Pull(sp,yr);
//   didAnalyze(S2.tennis[2025].res, S2.tennis[2026].res); didAnalyze(ST.res[2025], ST.res[2026]) // MLB
window.S2 = window.S2 || {};
window.S2CFG={tennis:{re:/^(atp|wta)-[a-z0-9]+-[a-z0-9]+-\d{4}-\d{2}-\d{2}/, A0:'04-01'}, wnba:{re:/^wnba-[a-z0-9]+-[a-z0-9]+-\d{4}-\d{2}-\d{2}/, A0:'05-01'}};

window.s2Events = async function(sport, tag, yr){
 const S=S2[sport]=S2[sport]||{}; const Y=S[yr]=S[yr]||{ev:{},games:[],wallets:{},res:{}}; let bad=0;
 const bounds=[[`${yr}-04-01`,`${yr}-05-01`],[`${yr}-05-01`,`${yr}-06-01`],[`${yr}-06-01`,`${yr}-07-01`],[`${yr}-07-01`,`${yr}-08-01`],[`${yr}-08-01`,`${yr}-09-01`],[`${yr}-09-01`,`${yr}-09-23`]];
 for(const [a,b] of bounds){ for(let off=0;off<5000;off+=100){ let e=null; for(let k=0;k<3&&!Array.isArray(e);k++){ e=await fetch(`https://gamma-api.polymarket.com/events?tag_slug=${tag}&closed=true&end_date_min=${a}&end_date_max=${b}&limit=100&offset=${off}`).then(r=>r.json()).catch(()=>null); if(!Array.isArray(e)) await new Promise(r=>setTimeout(r,2000)); }
   if(!Array.isArray(e)){bad++; break;}
   for(const x of e){ if(/winner|champion|futures|season|mvp|award|top-|to-win/i.test(x.slug)) continue; const mk=(x.markets||[]).find(k=>k.slug==x.slug)||(x.markets||[]).slice().sort((p,q)=>(+q.volume||0)-(+p.volume||0))[0]; Y.ev[x.slug]=[x.endDate||'', +x.volume||0, mk?mk.conditionId:null]; }
   if(e.length<100)break; } }
 Y.bad=bad; return Object.keys(Y.ev).length; };

window.s2Sample=async function(sport,yr,nGames,minVol){
 const Y=S2[sport][yr]; const cfg=S2CFG[sport]; const a=`${yr}-${cfg.A0}`, b=`${yr}-06-10`;
 let pool=Object.entries(Y.ev).filter(([s,v])=>v[0]>=a&&v[0]<b&&v[1]>minVol&&v[2]); pool.sort(()=>Math.random()-0.5); Y.games=pool.slice(0,nGames).map(([s,v])=>[s,v[2]]);
 let idx=0; await Promise.all([0,1,2,3].map(async()=>{ while(idx<Y.games.length){ const [slug,cid]=Y.games[idx++]; const per={}; let cur='';
  for(let p=0;p<3;p++){ const j=await fetch(`https://data-api.polymarket.com/v2/trades?condition=${cid}&limit=1000${cur?'&cursor='+cur:''}`).then(r=>r.json()).catch(()=>null); if(!j||!j.data)break; for(const t of j.data) if(t.side=='BUY'&&t.size*t.price>=5) per[t.proxy_wallet]=1; cur=j.pagination&&j.pagination.has_more?j.pagination.next_cursor:''; if(!cur)break; }
  for(const w of Object.keys(per).sort(()=>Math.random()-0.5).slice(0,25)) Y.wallets[w]=1; } }));
 return {games:Y.games.length, wallets:Object.keys(Y.wallets).length}; };

window.s2Pull=async function(sport,yr){
 const Y=S2[sport][yr]; const cfg=S2CFG[sport]; const sg=/^[a-z0-9]+-[a-z0-9]+-[a-z0-9]+-\d{4}-\d{2}-\d{2}/;
 const get=async u=>{for(let k=0;k<4;k++){try{const r=await fetch(u);if(r.ok)return await r.json();if(r.status==429)await new Promise(r=>setTimeout(r,5000));}catch(e){}await new Promise(r=>setTimeout(r,1500*(k+1)));}return null;};
 const P=s=>Date.parse(s+'T00:00:00Z')/1000; const A0=P(`${yr}-${cfg.A0}`),A1=P(`${yr}-06-10`),B0=P(`${yr}-06-26`),B1=P(`${yr}-09-22`);
 const ws=Object.keys(Y.wallets); let idx=0;
 const one=async w=>{ const R={A:{mb:0,ml:0,sb:0,sl:0},B:{mb:0,ml:0,sb:0,sl:0},cap:0,pb:0}; let cur='',p=0,oldest=1e12;
  do{ const j=await get(`https://data-api.polymarket.com/v2/trades?user=${w}&limit=1000${cur?'&cursor='+cur:''}`); if(!j||!j.data) return {fail:1}; p++;
   for(const t of j.data){ oldest=Math.min(oldest,t.timestamp); if(t.side!='BUY')continue; const ts=t.timestamp; const per=ts>=A0&&ts<A1?'A':ts>=B0&&ts<B1?'B':null; if(!per)continue; const es=t.event_slug||''; const isS=cfg.re.test(es)||!!Y.ev[es]; const isSG=isS||sg.test(es)||!!(S2.tennis&&S2.tennis[yr]&&S2.tennis[yr].ev[es]); if(!isSG)continue; const c=t.size*t.price, ls=t.price<0.2; const x=R[per]; x.sb+=c; if(ls)x.sl+=c; if(isS){x.mb+=c; if(ls)x.ml+=c;} }
   cur=j.pagination&&j.pagination.has_more?j.pagination.next_cursor:''; }while(cur&&oldest>=A0&&p<25);
  if(cur&&oldest>=A0) R.cap=1;
  if(yr==2026){ for(const st of ['','&status=RESOLVED_WIN']){ let cc='',q=0; do{ const j=await get(`https://data-api.polymarket.com/v2/positions/combos?user=${w}&limit=100${st}${cc?'&cursor='+cc:''}`); if(!j||!j.data)break; q++; for(const c of j.data){ if(c.outcome_index!==0)continue; const ts=Date.parse(c.first_entry_at)/1000; if(ts>=B0&&ts<B1) R.pb++; } cc=j.pagination&&j.pagination.has_more?j.pagination.next_cursor:''; }while(cc&&q<30); } }
  return R; };
 await Promise.all([...Array(10).keys()].map(async()=>{ while(idx<ws.length){ const w=ws[idx++]; if(Y.res[w])continue; try{Y.res[w]=await one(w);}catch(e){Y.res[w]={fail:1};} } }));
 await idb.put('S2',S2); return Object.keys(Y.res).length; };

// Generic difference-in-differences for any sport (res objects with A/B mb,ml,sb,sl and pb).
// Pooled estimate across sports: inverse-variance weights, SE = bootstrap CI width / 3.92.
window.didAnalyze=function(r25,r26,nb=1000,minA=20){
 const mean=a=>a.length?a.reduce((s,x)=>s+x,0)/a.length:NaN;
 const bootDiff=(a,b)=>{const r=[];for(let i=0;i<nb;i++){let sa=0,sb=0;for(let j=0;j<a.length;j++)sa+=a[Math.floor(Math.random()*a.length)];for(let j=0;j<b.length;j++)sb+=b[Math.floor(Math.random()*b.length)];r.push(sb/b.length-sa/a.length);}r.sort((x,y)=>x-y);return [r[Math.floor(nb*.025)],r[Math.floor(nb*.975)]];};
 const f=x=>(100*x).toFixed(2); const out={};
 for(const [name,b,l] of [['sport','mb','ml'],['all_single_game','sb','sl']]){ const ch={2025:[],2026:[]}; const ad=[];
  for(const [yr,res] of [[2025,r25],[2026,r26]]) for(const R of Object.values(res)){ if(R.fail||R.cap)continue; if(R.A[b]<minA||R.B[b]<minA)continue; const d=R.B[l]/R.B[b]-R.A[l]/R.A[b]; ch[yr].push(d); if(yr==2026) ad.push([R.pb>0,d]); }
  const did=mean(ch[2026])-mean(ch[2025]); const ci=bootDiff(ch[2025],ch[2026]); const adopt=ad.filter(x=>x[0]).length/ad.length;
  out[name]={n2025:ch[2025].length,n2026:ch[2026].length,change2025:f(mean(ch[2025])),change2026:f(mean(ch[2026])),did:f(did),did_ci:ci.map(f),takeup:(100*adopt).toFixed(1)+'%',per_buyer:f(did/adopt),per_buyer_ci:ci.map(x=>f(x/adopt)),buyers:f(mean(ad.filter(x=>x[0]).map(x=>x[1]))),nonbuyers:f(mean(ad.filter(x=>!x[0]).map(x=>x[1])))}; }
 return out; };
