"""Score locked calibration transfers on later, distinct games. Stdlib only."""
import argparse
from collections import Counter, defaultdict
import csv
import math
from pathlib import Path
import random
import statistics

SPLIT = "2026-11-16"
EPS = 0.001
VENUES = {"Kalshi": "kalshi_trade", "Polymarket": "poly_trade"}


def logit(p):
    p=max(EPS,min(1-EPS,p))
    return math.log(p/(1-p))


def sigmoid(z):
    if z>=0:
        return 1/(1+math.exp(-z))
    x=math.exp(z)
    return x/(1+x)


def logloss(z,y):
    return math.log1p(math.exp(-abs(z))) + (max(z,0) if not y else max(-z,0))


def loss(z,y,metric):
    return logloss(z,y) if metric=="Log loss" else (sigmoid(z)-y)**2


def mean(a):
    return statistics.fmean(a)


def slope(x,y,upper):
    """Nonnegative symmetric logistic calibration, an intercept of zero."""
    def grad(b):
        return sum(t*(sigmoid(t*b)-z) for t,z in zip(x,y))
    lo,hi = 0.0,upper
    if grad(lo)>=0: return lo
    if grad(hi)<=0: return hi
    for _ in range(60):
        b=(lo+hi)/2
        if grad(b)<0: lo=b
        else: hi=b
    return (lo+hi)/2


def load(path):
    with path.open(newline="") as f:
        audit=list(csv.DictReader(f))
    assert len(audit)==len({r["game_id"] for r in audit}), "duplicate ESPN game"
    ok=[]
    for r in audit:
        if r["status"]!="matched": continue
        for c in ["sec_left","home_margin",*VENUES.values()]: r[c]=float(r[c])
        for c in ["home_win","anchor_utc","cutoff_utc","score_asof_utc","kalshi_ts","poly_ts"]: r[c]=int(r[c])
        assert r["home_win"] in (0,1) and 270<=r["sec_left"]<=300
        assert r["cutoff_utc"]==r["anchor_utc"]//60*60
        assert r["score_asof_utc"]<r["cutoff_utc"]
        assert r["cutoff_utc"]-120<r["kalshi_ts"]<=r["cutoff_utc"]
        assert r["cutoff_utc"]-120<=r["poly_ts"]<r["cutoff_utc"]
        assert all(0<r[v]<1 for v in VENUES.values())
        ok.append(r)
    return audit, ok


def ci_gain(rows, baseline, alternative, metric, reps=4000):
    # Resample ET game dates jointly across comparisons. Fits are held fixed.
    blocks=defaultdict(list)
    for r in rows:
        y=r["home_win"]
        blocks[r["date"]].append(loss(baseline(r),y,metric)-loss(alternative(r),y,metric))
    grouped=[(sum(v),len(v)) for v in blocks.values()]
    if len(grouped)<2: return "n/a"
    rand=random.Random(71567)
    sims=[]
    for _ in range(reps):
        s,n=0,0
        for v,k in rand.choices(grouped,k=len(grouped)):
            s+=v
            n+=k
        sims.append(s/n)
    sims.sort()
    return f"[{sims[int(.025*reps)]:+.4f}, {sims[int(.975*reps)-1]:+.4f}]"


def cheap_side(p):
    # Remove floating-point noise at exact complementary bin boundaries.
    return round(min(p,1-p),10)


def report(audit, rows):
    train=[r for r in rows if r["date"]<SPLIT]
    test=[r for r in rows if r["date"]>=SPLIT]
    if not train or not test: raise ValueError("Both chronological blocks must contain matched games")
    assert {r["game_id"] for r in train}.isdisjoint(r["game_id"] for r in test)
    coeff={v:slope([logit(r[col]) for r in train],[r["home_win"] for r in train],5)
           for v,col in VENUES.items()}
    margin=lambda r:r["home_margin"]/10
    score_beta=slope([margin(r) for r in train],[r["home_win"] for r in train],20)
    print(f"- Matched: {len(rows)} of {len(audit)} candidate games; "
          f"{len(train)} training games, {len(test)} later tests on {len({q['date'] for q in test})} dates.")
    print("- Frozen price slopes (1 = no recalibration): "+", ".join(f"{v} {b:.3f}" for v,b in coeff.items())+".")
    print(f"- Historical score-only slope per ten points: {score_beta:.3f}.")
    print("- Audit: "+ "; ".join(f"`{k}`: {v}" for k,v in Counter(r["status"] for r in audit).most_common())+".\n")
    print("| Test prices | Sample | Metric | Games | Raw | Local correction | Imported correction | Score only | Raw − imported [95% CI] | Imported − local [95% CI] |")
    print("|---|---|---|---:|---:|---:|---:|---:|---:|---:|")
    for v,col in VENUES.items():
        other=next(name for name in VENUES if name!=v)
        raw=lambda r:logit(r[col])
        local=lambda r: coeff[v]*raw(r)
        imported=lambda r: coeff[other]*raw(r)
        bench=lambda r:score_beta*margin(r)
        def cheap(r): return cheap_side(r[col])
        labels=[("All",test),("3–20¢ tail",[r for r in test if .03<=cheap(r)<.20])]
        for name,rr in labels:
            if not rr: continue
            for metric in ("Log loss","Brier"):
                s=[mean(loss(fn(r),r["home_win"],metric) for r in rr) for fn in (raw,local,imported,bench)]
                gains=(f"{s[0]-s[2]:+.4f} {ci_gain(rr,raw,imported,metric)}",
                       f"{s[2]-s[1]:+.4f} {ci_gain(rr,imported,local,metric)}")
                print(f"| {v} | {name} | {metric} | {len(rr)} | " +
                      " | ".join([*(f"{n:.4f}" for n in s),*gains])+" |")
    k,p = VENUES.values()
    overlap = [r for r in test if .03<=cheap_side(r[k])<.20 and .03<=cheap_side(r[p])<.20]
    agreement = sum((r[k]<.5)==(r[p]<.5) for r in overlap)
    median_gap = statistics.median(abs(r[k]-r[p]) for r in test)
    print(f"\nHoldout overlap: {len(overlap)} games in both tails; "
          f"{agreement} on the same cheap side. Median absolute raw-price gap: {100*median_gap:.1f}¢.")
    print("\nTail calibration (target-venue price defines the cheap side; interval includes 3¢, excludes 20¢):\n")
    print("| Test prices | Games | Mean raw cheap probability | Mean locally corrected | Mean imported correction | Realized cheap-side win rate |")
    print("|---|---:|---:|---:|---:|---:|")
    for v,col in VENUES.items():
        other=next(name for name in VENUES if name!=v)
        tail=[(cheap_side(r[col]),r["home_win"] if r[col]<.5 else 1-r["home_win"])
              for r in test if .03<=cheap_side(r[col])<.20]
        if not tail: continue
        ps,ys=zip(*tail)
        numbers=(mean(ps),mean(sigmoid(coeff[v]*logit(p)) for p in ps),
                 mean(sigmoid(coeff[other]*logit(p)) for p in ps),mean(ys))
        print(f"| {v} | {len(ps)} | "+" | ".join(f"{100*n:.1f}%" for n in numbers)+" |")


if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("data",nargs="?",type=Path,default=Path(__file__).with_name("paired_games.csv"))
    args=parser.parse_args()
    report(*load(args.data))
