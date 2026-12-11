"""Do Polymarket combo (parlay) buyers also buy longshots in ordinary single-game markets?

Data: data/polymarket_wallets_single_game_buys.csv, built Dec 10-11 2026 from Polymarket's public
data API (data-api.polymarket.com):
  1. Games: 224 NBA, NFL and NHL moneyline markets that settled Nov 16 - Dec 9 2026 with at least
     $50k volume (gamma-api events, first 100 per league tag).
  2. Every trade in those markets (/v2/trades?condition=...). We keep BUY trades only (the wallet
     paid for a side), and sum the dollars spent per wallet, league and price bucket, plus the
     payout (shares that won x $1).
  3. Each wallet's combo positions (/v2/positions/combos?user=..., plus status=RESOLVED_WIN).
     combo_buys = positions on the Yes side (bought a parlay); combo_sells = No side.
Wallet addresses are replaced by a short hash.

Group: "combo buyer" = at least one bought parlay. Wallets that only sold parlays (15 of them,
market makers) are left out.
"""
import numpy as np, pandas as pd

d = pd.read_csv('data/polymarket_wallets_single_game_buys.csv')
B = ['lt5', '5_10', '10_20', '20_50', '50up']
w = d.groupby('wallet_hash').agg({**{f'cost_{b}': 'sum' for b in B}, **{f'payout_{b}': 'sum' for b in B},
                                  'combo_buys': 'max', 'combo_sells': 'max'})
w = w[~((w.combo_buys == 0) & (w.combo_sells > 0))]
w['combo'] = w.combo_buys > 0
w['total'] = w[[f'cost_{b}' for b in B]].sum(axis=1)
w['long20'] = w[['cost_lt5', 'cost_5_10', 'cost_10_20']].sum(axis=1)
w['long10'] = w[['cost_lt5', 'cost_5_10']].sum(axis=1)

def stats(x):
    big = x[x.total >= 20]
    return pd.Series({'wallets': len(x), 'dollars_M': x.total.sum() / 1e6,
                      'share_under_10c': x.long10.sum() / x.total.sum(),
                      'share_under_20c': x.long20.sum() / x.total.sum(),
                      'wallet_avg_share_under_20c': (big.long20 / big.total).mean(),
                      'wallets_any_under_20c': (big.long20 > 0).mean()})

t = w.groupby('combo').apply(stats).T
t.columns = ['no combos', 'combo buyers']
print(t.round(4).to_string())

# 95% intervals for the ratio (combo buyers / others), resampling wallets
rng = np.random.default_rng(0)
A, Bw = w[w.combo], w[~w.combo]
r1, r2 = [], []
for _ in range(1000):
    a = A.iloc[rng.integers(0, len(A), len(A))]; b = Bw.iloc[rng.integers(0, len(Bw), len(Bw))]
    r1.append((a.long20.sum() / a.total.sum()) / (b.long20.sum() / b.total.sum()))
    ab, bb = a[a.total >= 20], b[b.total >= 20]
    r2.append((ab.long20 / ab.total).mean() / (bb.long20 / bb.total).mean())
print('\nRatio, money-weighted share under 20c: %.2f (%.2f to %.2f)' % (
    t.loc['share_under_20c', 'combo buyers'] / t.loc['share_under_20c', 'no combos'], *np.percentile(r1, [2.5, 97.5])))
print('Ratio, average wallet share under 20c: %.2f (%.2f to %.2f)' % (
    t.loc['wallet_avg_share_under_20c', 'combo buyers'] / t.loc['wallet_avg_share_under_20c', 'no combos'], *np.percentile(r2, [2.5, 97.5])))
print('\nCombo buyers: %.0f%% of single-game buy dollars, %.0f%% of dollars spent under 20c' % (
    100 * A.total.sum() / w.total.sum(), 100 * A.long20.sum() / w.long20.sum()))
print('All single-game buy dollars under 20c: %.1f%%' % (100 * w.long20.sum() / w.total.sum()))
