"""Polymarket NBA, 2026-27 season to Dec 10: are cheap lines overpriced late in games?

Mirrors the Kalshi late-game test (cheap side of moneyline/spread/total lines, minutes before the end).
Data: data/polymarket_nba_late.tsv, pulled Dec 10 2026.
  Markets: gamma-api events tagged nba, closed, slugs nba-xxx-yyy-2026-mm-dd; moneyline, spreads,
  totals with >= $10k volume. Prices: data-api /v2/prices-history, 5-minute buckets (last trade /
  midpoint style series; Polymarket's history has no bid/ask).
  "End" = first 5-minute bucket after which the price stays settled (<=0.3c or >=99.7c).
  p15 = price 15 minutes before that end, etc. p_start = price about 6 hours before close (pregame).
Caveats: 5-minute buckets; the end is found from prices, not the official final buzzer; prices are
not the ask you could actually buy at, so the true cost to a buyer is a bit higher.
"""
import pandas as pd, numpy as np

d = pd.read_csv('data/polymarket_nba_late.tsv', sep='\t')
d['game'] = d.slug

def cheap_side(df, col):
    p = df[col]
    cheap_is_yes = p < 0.5
    price = np.where(cheap_is_yes, p, 1 - p)
    won = np.where(cheap_is_yes, df.win_yes, 1 - df.win_yes)
    return pd.DataFrame({'game': df.game, 'price': price, 'won': won, 'type': df.type})

bins = [0.0, 0.03, 0.06, 0.10, 0.15, 0.20, 0.30, 0.40, 0.50]
rng = np.random.default_rng(0)
for col, label in [('p_start', 'pregame'), ('p60', '60 min before end'), ('p30', '30 min before end'),
                   ('p15', '15 min before end')]:
    c = cheap_side(d.dropna(subset=[col]), col)
    c = c[c.price > 0.003]
    c['bin'] = pd.cut(c.price, bins)
    t = c.groupby('bin', observed=True).agg(n=('won', 'size'), price=('price', 'mean'), won=('won', 'mean'))
    t['gap_c'] = 100 * (t.won - t.price)
    print(f'== {label}')
    print(t.round(3))
    sel = c[(c.price >= 0.03) & (c.price < 0.20)]
    games = sel.game.unique()
    gp = sel.groupby('game')[['won', 'price']].agg(['sum', 'count'])
    W, P, N = gp[('won', 'sum')].values, gp[('price', 'sum')].values, gp[('won', 'count')].values
    sims = []
    for _ in range(1000):
        i = rng.integers(0, len(W), len(W))
        sims.append(100 * (W[i].sum() - P[i].sum()) / N[i].sum())
    print('3-20c lines: n=%d games=%d  won - price = %.1fc (95%% %.1f to %.1f), return %.0f%%\n' % (
        len(sel), len(games), 100 * (sel.won.mean() - sel.price.mean()),
        np.percentile(sims, 2.5), np.percentile(sims, 97.5), 100 * (sel.won.sum() / sel.price.sum() - 1)))
