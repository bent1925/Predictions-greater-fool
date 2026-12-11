"""Collect paired public NBA moneyline prices. Python 3.11+, curl, no credentials."""
import argparse
import csv
import json
import re
import statistics
import subprocess
import time
from concurrent.futures import ThreadPoolExecutor
from datetime import date, datetime, timedelta
from pathlib import Path
from urllib.parse import urlencode
from zoneinfo import ZoneInfo

START, END = date(2026,10,20), date(2026,12,8)
ET = ZoneInfo("America/New_York")
ESPN = "https://site.api.espn.com/apis/site/v2/sports/basketball/nba/"
KALSHI = "https://api.elections.kalshi.com/trade-api/v2/"
GAMMA = "https://gamma-api.polymarket.com/"
POLY = "https://data-api.polymarket.com/v2/"
ALIAS = dict(GS="GSW", NO="NOP", NY="NYK", SA="SAS", UTAH="UTA", WSH="WAS")
P_ALIASES = dict(BKN=("bkn","brk"), GSW=("gsw","gs"), NOP=("nop","no"),
                 NYK=("nyk","ny"), SAS=("sas","sa"), UTA=("uta","utah"),
                 WAS=("was","wsh"), PHX=("phx","pho"))
FIELDS = """date game_id away home status anchor_play_id anchor_utc sec_left
    cutoff_utc score_asof_utc home_margin home_win kalshi_event kalshi_market poly_slug poly_condition
    kalshi_ts kalshi_trade kalshi_mid poly_ts poly_trade poly_pages""".split()


class Missing(Exception):
    pass


def api(base, path, params=None):
    url = base + path + ("?" + urlencode(params) if params else "")
    for attempt in range(3):
        p = subprocess.run(["curl", "-sS", "--fail-with-body", "--max-time", "18", url],
                           capture_output=True)
        if not p.returncode:
            return json.loads(p.stdout)
        if b"404" in p.stderr:
            raise Missing("not_found")
        if attempt < 2:
            time.sleep(0.6 * (2 ** attempt))
    raise RuntimeError(path + ": " + p.stderr.decode(errors="replace").strip()[:100])


def cached(cache, filename, fetch):
    if cache is None:
        return fetch()
    p = cache / filename
    if p.exists():
        return json.loads(p.read_text())
    obj = fetch()
    p.write_text(json.dumps(obj, separators=(",", ":")))
    return obj


def ts(s):
    return int(datetime.fromisoformat(s.replace("Z", "+00:00")).timestamp())


def seconds(s):
    m = re.fullmatch(r"(?:(\d+):)?(\d+(?:\.\d+)?)", s)
    return int(m[1] or 0) * 60 + float(m[2]) if m else None


def nba_games(cache, pool):
    def get(day):
        k = day.strftime("%Y%m%d")
        return cached(cache, f"scoreboard-{k}.json", lambda: api(ESPN,"scoreboard",{"dates":k}))["events"]
    days = [START+timedelta(days=i) for i in range((END-START).days+1)]
    by_id = {e["id"]:e for sub in pool.map(get,days) for e in sub}
    return sorted(by_id.values(), key=lambda e:(e["date"],e["id"]))


def kalshi_index(cache):
    def load():
        markets, params = [], dict(series_ticker="KXNBAGAME", status="settled", limit=1000)
        while True:
            j = api(KALSHI, "markets", params)
            markets.extend(j["markets"])
            if not j.get("cursor"):
                return markets
            params["cursor"] = j["cursor"]
    data = cached(cache, "kalshi-markets.json", load)
    out = {}
    for m in data:
        if m.get("result") in ("yes","no"):
            out[(m["event_ticker"],m["ticker"].rsplit("-",1)[1])] = m
    return out


def find_poly(r, nickname, cache):
    day, away, home = r["date"],r["away"],r["home"]
    tried = set()
    for aa,hh in ((away,home),(home,away)):
        for a in P_ALIASES.get(aa,(aa.lower(),)):
            for h in P_ALIASES.get(hh,(hh.lower(),)):
                slug = f"nba-{a}-{h}-{day}"
                if slug in tried: continue
                tried.add(slug)
                def get():
                    events = api(GAMMA,"events",{"slug":slug})
                    if isinstance(events,dict): events=events.get("data",[])
                    return [{k:m.get(k) for k in ("slug","outcomes","outcomePrices","conditionId","clobTokenIds","closed","sportsMarketType","gameStartTime")}
                            for e in events if e.get("slug")==slug for m in e["markets"]
                            if m.get("slug")==slug and m.get("sportsMarketType")=="moneyline"]
                for m in cached(cache,f"gamma-{slug}.json",get):
                    nick = lambda s: re.sub("[^a-z0-9]","",s.lower())
                    sides = [nick(s) for s in json.loads(m["outcomes"])]
                    want = nick(nickname)
                    if len(sides)==2 and want in sides:
                        return m,sides.index(want)
    raise Missing("no_poly_market_or_side")


def paired_poly_trade(condition, ids, home_idx, cutoff):
    prices, latest, pages = [], None, 0
    params = dict(condition=condition,limit=1000)
    last_cursor = None
    while pages < 35:
        j = api(POLY,"trades",params)
        pages += 1
        for pt in j["data"]:
            t = int(pt["timestamp"])
            if not cutoff-120 <= t < cutoff: continue
            token = str(pt.get("token_id"))
            if token not in ids: continue
            value = float(pt["price"])
            if not 0 < value < 1: continue
            if latest is None or t > latest: latest, prices = t, []
            if t == latest: prices.append(value if token==ids[home_idx] else 1-value)
        cursor = j["pagination"].get("next_cursor")
        if not cursor or not j["data"] or min(int(z["timestamp"]) for z in j["data"]) < cutoff-120:
            break
        if cursor == last_cursor: raise RuntimeError("repeat Poly cursor")
        last_cursor = cursor
        params["cursor"] = cursor
    else:
        raise Missing("poly_page_cap")
    if not prices: raise Missing("no_fresh_poly_trade")
    return {"poly_ts":latest,"poly_trade":statistics.median(prices),"poly_pages":pages}


def collect_one(e, idx, cache):
    gid = e["id"]
    day = datetime.fromtimestamp(ts(e["date"]),ET).date()
    teams = {s["homeAway"]:s for s in e["competitions"][0]["competitors"]}
    norm = lambda side: ALIAS.get(teams[side]["team"]["abbreviation"],teams[side]["team"]["abbreviation"])
    away, home = norm("away"),norm("home")
    r = dict(game_id=gid,date=str(day),away=away,home=home)
    try:
        if not START<=day<=END or not e["status"]["type"]["completed"] or e.get("season",{}).get("type")!=2:
            raise Missing("not_completed_regular_season")
        won = int(teams["home"]["winner"])
        if int(teams["away"]["winner"])==won: raise Missing("no_unambiguous_winner")
        r["home_win"]=won
        klist = [idx[(k,home)] for k in
                 (f"KXNBAGAME-{day.strftime('%y%b%d').upper()}{away}{home}", f"KXNBAGAME-{day.strftime('%y%b%d').upper()}{home}{away}")
                 if (k,home) in idx]
        if len(klist)!=1: raise Missing("no_unique_kalshi_market")
        km=klist[0]
        r.update(kalshi_event=km["event_ticker"],kalshi_market=km["ticker"])
        if int(km["result"]=="yes")!=won: raise Missing("kalshi_outcome_disagrees")
        def play():
            return [{k:p.get(k) for k in ("id","wallclock","period","clock","homeScore","awayScore")}
                    for p in api(ESPN,"summary",dict(event=gid))["plays"]]
        plays = cached(cache, f"plays-{gid}.json", play)
        timed = [(ts(p["wallclock"]),p) for p in plays if p.get("wallclock") and p.get("clock")]
        anchors = [(t,p,s) for t,p in timed if p["period"]["number"]==4
                   and (s:=seconds(p["clock"]["displayValue"])) is not None and s<=300]
        if not anchors: raise Missing("no_clock_anchor")
        t,p,s = anchors[0]
        if s < 270 or not ts(e["date"])+3600 < t < ts(e["date"])+14400:
            raise Missing("clock_anchor_outside_band")
        cutoff = t//60*60
        past = [(tp,pp) for tp,pp in timed if tp < cutoff and pp.get("homeScore") is not None and pp.get("awayScore") is not None]
        if not past: raise Missing("no_prior_score")
        score_t, score = max(enumerate(past),key=lambda j:(j[1][0],j[0]))[1]
        r.update(anchor_play_id=p["id"],anchor_utc=t,sec_left=s,cutoff_utc=cutoff,score_asof_utc=score_t,
                 home_margin=int(score["homeScore"])-int(score["awayScore"]))
        pm, hi = find_poly(r,teams["home"]["team"]["name"],cache)
        r.update(poly_slug=pm["slug"],poly_condition=pm["conditionId"])
        if not pm.get("closed") or not pm.get("gameStartTime") or abs(ts(pm["gameStartTime"])-ts(e["date"]))>3600:
            raise Missing("poly_start_or_status_mismatch")
        pp=json.loads(pm["outcomePrices"])
        if len(pp)!=2 or float(pp[hi])!=won or float(pp[1-hi])!=1-won:
            raise Missing("poly_outcome_disagrees")
        def candles():
            j=api(KALSHI,f"series/KXNBAGAME/events/{km['event_ticker']}/candlesticks",
                  dict(start_ts=cutoff-120,end_ts=cutoff,period_interval=1))
            return dict(zip(j["market_tickers"],j["market_candlesticks"])).get(km["ticker"],[])
        data=cached(cache,f"kal-candles-{gid}-{cutoff}.json",candles)
        eligible=[c for c in data if cutoff-120 < c["end_period_ts"]<=cutoff and
                  float(c.get("volume_fp") or 0)>0 and c.get("price",{}).get("close_dollars")]
        if not eligible: raise Missing("no_fresh_kalshi_trade")
        c=max(eligible,key=lambda x:x["end_period_ts"])
        p=float(c["price"]["close_dollars"])
        if not 0<p<1: raise Missing("kalshi_price_boundary")
        ask,bid=[c.get(k,{}).get("close_dollars") for k in ("yes_ask","yes_bid")]
        mid=(float(ask)+float(bid))/2 if ask is not None and bid is not None and 0<float(bid)<=float(ask)<1 else ""
        r.update(kalshi_ts=c["end_period_ts"],kalshi_trade=p,kalshi_mid=mid)
        poli=cached(cache,f"poly-price-{gid}-{cutoff}.json",
                    lambda: paired_poly_trade(pm["conditionId"],json.loads(pm["clobTokenIds"]),hi,cutoff))
        r.update(poli,status="matched")
    except Missing as exc:
        r["status"]=str(exc)
    except (RuntimeError,KeyError,ValueError,TypeError,IndexError) as exc:
        r["status"]="error:"+str(exc).replace("\n"," ")[:110]
    return r


def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--output",type=Path,default=Path("paired_games.csv"))
    p.add_argument("--cache",type=Path,default=Path(".cache"))
    p.add_argument("--workers",type=int,default=8)
    p.add_argument("--skip", type=int, default=0, help="skip earlier sorted candidates for a segmented collection")
    p.add_argument("--limit",type=int,help="collect at most N games for validation")
    a=p.parse_args()
    a.cache.mkdir(exist_ok=True,parents=True)
    idx=kalshi_index(a.cache)
    with ThreadPoolExecutor(max_workers=a.workers) as pool:
        games=nba_games(a.cache,pool)[a.skip:][:a.limit]
        with a.output.open("w",newline="") as f:
            w=csv.DictWriter(f,fieldnames=FIELDS)
            w.writeheader()
            for i,r in enumerate(pool.map(lambda e:collect_one(e,idx,a.cache),games),1):
                w.writerow(r); f.flush()
                if i<=8 or i%20==0: print(i,len(games),r["game_id"],r["status"],flush=True)


if __name__=="__main__":
    main()
