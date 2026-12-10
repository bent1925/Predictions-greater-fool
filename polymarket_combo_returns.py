"""Polymarket combo (parlay) buyer returns, Jun-Dec 2026.

Data: data/polymarket_combo_positions_agg.csv. Built Dec 10 2026 from Polymarket's public data API:
  1. Wallets: every wallet that traded a sports market ("X vs. Y", spreads, O/U) in the latest
     ~1 hour of /v2/trades (40k trades, 2,029 wallets).
  2. Combo positions: /v2/positions/combos?user=<wallet> (default = open + lost) plus
     status=RESOLVED_WIN / REDEEMABLE / RESOLVED_PARTIAL (wins are not in the default list).
  3. Aggregated per (hashed wallet, price bucket, legs, entry month, sold-early flag, side).
Columns: n positions; cost = entry cost before fee; gross = cost + fee; fee; val = payout
(winning shares x $1); var = sum of shares*p*(1-p).
Rows with sold=1 (about 4% of positions, <1% of money) had shares leave before settlement;
their sale proceeds are not in the public data, so they are excluded.
Side Y = bought the parlay (all legs must hit). Side N = the other side.
"""
import pandas as pd, numpy as np

d = pd.read_csv('data/polymarket_combo_positions_agg.csv', dtype={'legs': str})
h = d[(d.sold == 0) & (d.side == 'Y')]

def table(g, by):
    r = g.groupby(by)[['n', 'cost', 'gross', 'fee', 'val']].sum()
    r['return_after_fee'] = r.val / r.gross - 1
    r['return_before_fee'] = r.val / r.cost - 1
    r['fee_per_dollar'] = r.fee / r.cost
    return r

def wallet_bootstrap(g, by, reps=500, seed=0):
    """95% interval, resampling wallets (a few big wallets dominate the money)."""
    pw = g.groupby(['w', by])[['gross', 'val']].sum().unstack(fill_value=0)
    G, V = pw['gross'].values, pw['val'].values
    rng = np.random.default_rng(seed)
    sims = []
    for _ in range(reps):
        i = rng.integers(0, len(G), len(G))
        sims.append(V[i].sum(0) / G[i].sum(0) - 1)
    sims = np.array(sims)
    return pd.DataFrame({'lo': np.percentile(sims, 2.5, 0), 'hi': np.percentile(sims, 97.5, 0)},
                        index=pw['gross'].columns)

pd.set_option('display.width', 200)
for by in ['pb', 'legs', 'month']:
    t = table(h, by).join(wallet_bootstrap(h, by))
    print(t[['n', 'gross', 'return_after_fee', 'return_before_fee', 'fee_per_dollar', 'lo', 'hi']].round(3), '\n')

print('All parlay buys: return after fee %.3f, fee per $ %.3f, money $%.0f' %
      (h.val.sum() / h.gross.sum() - 1, h.fee.sum() / h.cost.sum(), h.gross.sum()))
top = h.groupby('w').gross.sum().sort_values(ascending=False).index[:10]
z = h[~h.w.isin(top)]
print('Without the 10 biggest wallets: %.3f' % (z.val.sum() / z.gross.sum() - 1))
print(table(z, 'legs')['return_after_fee'].round(3).to_dict())
pw = h.groupby('w')[['gross', 'val']].sum()
r = pw.val / pw.gross - 1
print('Wallets: %d, median wallet return %.2f, share of wallets losing %.2f' % (len(r), r.median(), (r < 0).mean()))
