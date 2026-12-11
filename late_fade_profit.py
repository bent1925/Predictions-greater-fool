"""Is late-game longshot overpricing big enough to profit from after fees?

Strategy ("fade the longshot"): at T minutes before the end, if one team's price is 3-20c,
buy the OTHER team (the favorite). Profit per contract = (favorite won ? 100 : 0) - cost - fee.

Kalshi (bid/ask quotes): cost = favorite's ask = 100 - longshot's yes bid; taker fee
0.07 * P * (1 - P) per contract (Kalshi's general formula, rounding ignored). Upper bound:
pay the mid with no fee.
Polymarket (trade prices only, no quotes): cost = last trade + 0.5c assumed half-spread;
sports taker fee 0.05 * P * (1 - P).
95% ranges from 4000 resamples of games.
"""
import json
import numpy as np, pandas as pd

rng = np.random.default_rng(1)


def ci(x):
    x = np.asarray(x)
    b = [x[rng.integers(0, len(x), len(x))].mean() for _ in range(4000)]
    return np.percentile(b, [2.5, 97.5])


def report(name, fav_won, cost_c, mid_c, fee_rate):
    fee = 100 * fee_rate * (cost_c / 100) * (1 - cost_c / 100)
    pnl = 100 * fav_won - cost_c - fee          # cents per contract
    pnl_mid = 100 * fav_won - mid_c
    roi = pnl.sum() / cost_c.sum() * 100
    lo, hi = ci(pnl)
    print(f'{name:38s} n={len(pnl):5d}  at mid, no fee {pnl_mid.mean():+5.2f}c  '
          f'after spread+fee {pnl.mean():+5.2f}c [{lo:+.2f},{hi:+.2f}]  fee {fee.mean():.2f}c  return {roi:+.2f}%')
    return dict(name=name, n=int(len(pnl)), mid_nofee=float(pnl_mid.mean()), net=float(pnl.mean()),
                ci=[float(lo), float(hi)], fee=float(fee.mean()), roi_pct=float(roi))


out = []
# ---------- Kalshi NHL + college basketball, Oct 4 - Dec 10 2026 ----------
k = pd.read_csv('data/kalshi_nhl_cbb_late.tsv', sep='\t').drop_duplicates('ticker')
k['lg'] = k.series.map({'KXNHLGAME': 'NHL', 'KXNCAAMBGAME': 'College bball'})
for m in (30, 15, 5):
    for lg, d in k.groupby('lg'):
        d = d.dropna(subset=[f'bid{m}', f'ask{m}'])
        d = d[(d[f'ask{m}'] - d[f'bid{m}']) <= 0.05]
        mid = ((d[f'bid{m}'] + d[f'ask{m}']) / 2).to_numpy()
        yes_cheap = mid < 0.5
        lp = np.where(yes_cheap, mid, 1 - mid)
        sel = (lp >= 0.03) & (lp <= 0.20)
        d, mid, yes_cheap = d[sel], mid[sel], yes_cheap[sel]
        cost = np.where(yes_cheap, 1 - d[f'bid{m}'], d[f'ask{m}']) * 100
        fmid = np.where(yes_cheap, 1 - mid, mid) * 100
        won = np.where(yes_cheap, 1 - d.win_yes, d.win_yes)
        out.append(dict(exch='Kalshi', league=lg, T=m, **report(f'Kalshi {lg}, {m} min before end', won, cost, fmid, 0.07)))

# ---------- Polymarket moneylines (>= $10k volume) ----------
p1 = pd.read_csv('data/polymarket_nba_late.tsv', sep='\t')
p1 = p1[p1.type == 'moneyline'].assign(league='nba')
p2 = pd.read_csv('data/polymarket_nhl_cbb_late.tsv', sep='\t')
p2 = p2[p2.type == 'moneyline']
p = pd.concat([p1, p2])
p = p[p.vol >= 10000]
for m in (30, 15, 5):
    for lg, d in p.groupby('league'):
        d = d[d[f'p{m}'].notna()]
        pr = d[f'p{m}'].to_numpy()
        yes_cheap = pr < 0.5
        lp = np.where(yes_cheap, pr, 1 - pr)
        sel = (lp >= 0.03) & (lp <= 0.20)
        d, pr, yes_cheap = d[sel], pr[sel], yes_cheap[sel]
        fmid = np.where(yes_cheap, 1 - pr, pr) * 100
        cost = fmid + 0.5
        won = np.where(yes_cheap, 1 - d.win_yes, d.win_yes)
        out.append(dict(exch='Polymarket', league=lg, T=m, **report(f'Polymarket {lg}, {m} min before end', won, cost, fmid, 0.05)))

json.dump(out, open('data/late_fade_profit_end_timed.json', 'w'), indent=1)
