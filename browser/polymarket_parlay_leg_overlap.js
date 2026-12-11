// Mechanical check for Test C (Dec 11 2026): are the extra single-game longshots after a
// first parlay just the wallet's own parlay legs bought one at a time?
// Needs H.res (from polymarket_wallet_risk_big.js) in the page. Run on gamma-api.polymarket.com.
//   window.AD = Object.entries(H.res).filter(([w,R])=>!R.cap&&!R.fail&&Object.values(R.m).some(x=>x.cb>0)).map(a=>a[0]);
//   await legPull(AD); legAnalyze(1000)
// For each parlay adopter, pulls single-game trades from ~100 days before to ~130 days after the
// first-parlay month, plus every parlay with its legs. Each single-game buy is classed as:
//   market = same market as one of the wallet's parlay legs, within 3 days of that parlay
//   game   = same game (other market) as a leg, within 3 days
//   other  = anything else
// Then reruns the Test C event study with own-leg buys removed. Also counts parlays that have a
// single-game buy in a leg market within 2 minutes (would show if combos get recorded as leg trades).

window.legPull = async function(ws){
 const sg=/^[a-z0-9]+-[a-z0-9]+-[a-z0-9]+-\d{4}-\d{2}-\d{2}/;
 const get=async u=>{for(let k=0;k<4;k++){try{const r=await fetch(u);if(r.ok)return await r.json();if(r.status==429)await new Promise(r=>setTimeout(r,5000));}catch(e){}await new Promise(r=>setTimeout(r,1500*(k+1)));}return null;};
 window.MX=window.MX||{}; let idx=0;
 const one=async w=>{
  const R=H.res[w]; const ks=Object.keys(R.m).sort(); const fc=ks.find(k=>R.m[k].cb>0); const t0=Date.parse(fc+'-01T00:00:00Z')/1000-100*86400, t1=Date.parse(fc+'-01T00:00:00Z')/1000+130*86400;
  const T=[]; let cur='',p=0;
  do{const j=await get(`https://data-api.polymarket.com/v2/trades?user=${w}&limit=1000${cur?'&cursor='+cur:''}`); if(!j||!j.data) return {fail:1}; p++;
   for(const t of j.data){ if(t.timestamp<t0||t.timestamp>t1)continue; const m=(t.event_slug||'').match(sg); if(!m)continue; T.push([t.timestamp,m[0],t.slug,t.outcome_index,+t.price.toFixed(4),+(t.size*t.price).toFixed(2),t.side=='BUY'?1:0]); }
   cur=j.pagination&&j.pagination.has_more?j.pagination.next_cursor:'';}while(cur&&p<10);
  const C=[];
  for(const st of ['','&status=RESOLVED_WIN']){ let cc='',q=0; do{const j=await get(`https://data-api.polymarket.com/v2/positions/combos?user=${w}&limit=100${st}${cc?'&cursor='+cc:''}`); if(!j||!j.data)break; q++;
   for(const c of j.data){ if(c.outcome_index!==0)continue; const ts=Date.parse(c.first_entry_at)/1000; if(ts<t0||ts>t1)continue; C.push([ts,+(c.gross_entry_cost_usdc||0),(c.legs||[]).map(l=>{const s=(l.market&&l.market.slug)||''; const m=s.match(sg); return [m?m[0]:'',s,l.leg_outcome_index];})]); }
   cc=j.pagination&&j.pagination.has_more?j.pagination.next_cursor:'';}while(cc&&q<30);}
  return {fc,T,C};
 };
 await Promise.all([...Array(10).keys()].map(async()=>{while(idx<ws.length){const w=ws[idx++]; if(MX[w])continue; try{MX[w]=await one(w);}catch(e){MX[w]={fail:1};}}}));
 return Object.keys(MX).length;
};

window.legAnalyze=function(nb=500){
 const ML=[];for(let y=2024,m=1;y<2027;){ML.push(`${y}-${String(m).padStart(2,'0')}`);m++;if(m==13){m=1;y++;}} const mi=k=>ML.indexOf(k);
 const mean=a=>a.length?a.reduce((s,x)=>s+x,0)/a.length:NaN;
 const boot=(u,fn,n=nb)=>{const r=[];for(let i=0;i<n;i++){const s=[];for(let j=0;j<u.length;j++)s.push(u[Math.floor(Math.random()*u.length)]);r.push(fn(s));}r.sort((a,b)=>a-b);return [r[Math.floor(n*0.025)],r[Math.floor(n*0.975)]];};
 const f2=x=>(100*x).toFixed(2); const S=a=>({n:a.length,est:f2(mean(a)),ci:boot(a,mean).map(f2)});
 const ym=ts=>new Date(ts*1000).toISOString().slice(0,7);
 const ctrl={}; const cm={};
 for(const R of Object.values(H.res)){ if(R.cap||R.fail)continue; if(Object.values(R.m).some(x=>x.cb>0))continue; let B=0; for(const x of Object.values(R.m))B+=x.b.reduce((a,b)=>a+b,0); if(B<50)continue;
  for(const [k,x] of Object.entries(R.m)){const b=x.b.reduce((a,c)=>a+c,0); if(b>=20)(cm[k]=cm[k]||[]).push((x.b[0]+x.b[1])/b);} }
 for(const k in cm) ctrl[k]=mean(cm[k]);
 const V=['all','excl_market','excl_game'], eff={all:[],excl_market:[],excl_game:[]};
 let postLS={market:0,game:0,other:0}, postSG={market:0,game:0,other:0}; let combos=0,combosSim=0,simUsd=0,comboUsd=0;
 for(const [w,X] of Object.entries(MX)){ if(!X||X.fail||!X.T)continue; const R=H.res[w]; let B=0; for(const x of Object.values(R.m))B+=x.b.reduce((a,b)=>a+b,0); if(B<50)continue;
  const E=mi(X.fc); const legM=new Map(), legG=new Map();
  for(const [ts,usd,legs] of X.C){ for(const [g,s] of legs){ (legM.get(s)||legM.set(s,[]).get(s)).push(ts); (legG.get(g)||legG.set(g,[]).get(g)).push(ts);} }
  const near=(arr,ts)=>arr&&arr.some(c=>Math.abs(c-ts)<=3*86400);
  const mm={};
  for(const [ts,g,s,o,p,usd,buy] of X.T){ if(!buy)continue; const k=ym(ts); const d=mi(k)-E; if(d<-3||d>3)continue;
   const cls=near(legM.get(s),ts)?'market':near(legG.get(g),ts)?'game':'other'; const M=mm[k]||(mm[k]={market:[0,0],game:[0,0],other:[0,0]}); M[cls][1]+=usd; if(p<0.2)M[cls][0]+=usd;
   if(d>=1){postSG[cls]+=usd; if(p<0.2)postLS[cls]+=usd;} }
  for(const [ts,usd,legs] of X.C){ combos++; comboUsd+=usd; const ls=new Set(legs.map(l=>l[1])); const hit=X.T.filter(t=>t[6]&&ls.has(t[2])&&Math.abs(t[0]-ts)<=120); if(hit.length){combosSim++; simUsd+=hit.reduce((a,t)=>a+t[5],0);} }
  for(const v of V){ const sh={}; for(const [k,M] of Object.entries(mm)){ const cl=v=='all'?['market','game','other']:v=='excl_market'?['game','other']:['other']; const b=cl.reduce((a,c)=>a+M[c][1],0), l=cl.reduce((a,c)=>a+M[c][0],0); if(b>=20) sh[k]=l/b; }
   const r={}; for(const d of [-3,-2,-1,1,2,3]){const k=ML[E+d]; if(k&&sh[k]!=null&&ctrl[k]!=null) r[d]=sh[k]-ctrl[k];} const pre=[-3,-2,-1].filter(d=>r[d]!=null), post=[1,2,3].filter(d=>r[d]!=null); if(pre.length&&post.length) eff[v].push(mean(post.map(d=>r[d]))-mean(pre.map(d=>r[d]))); }
 }
 const tot=o=>o.market+o.game+o.other;
 return {wallets:Object.keys(MX).length, effects:Object.fromEntries(V.map(v=>[v,S(eff[v])])),
  post_longshot_dollar_split:{market:(postLS.market/tot(postLS)).toFixed(3),game:(postLS.game/tot(postLS)).toFixed(3),other:(postLS.other/tot(postLS)).toFixed(3),total:Math.round(tot(postLS))},
  post_all_dollar_split:{market:(postSG.market/tot(postSG)).toFixed(3),game:(postSG.game/tot(postSG)).toFixed(3),other:(postSG.other/tot(postSG)).toFixed(3)},
  mechanical:{combos,combos_with_leg_buy_within_2min:combosSim,share:(combosSim/combos).toFixed(4),leg_buy_usd:Math.round(simUsd),combo_usd:Math.round(comboUsd)}};
};
