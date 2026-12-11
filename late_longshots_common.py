"""Shared helper: are cheap lines overpriced late in games? (cheap side = the side priced under 50c)"""
import numpy as np, pandas as pd

BINS = [0.0, 0.03, 0.06, 0.10, 0.15, 0.20, 0.30, 0.40, 0.50]

def cheap_side(price_yes, won_yes, game):
    p = np.asarray(price_yes, float); w = np.asarray(won_yes, float)
    cheap_yes = p < 0.5
    return pd.DataFrame({'game': np.asarray(game), 'price': np.where(cheap_yes, p, 1 - p),
                         'won': np.where(cheap_yes, w, 1 - w)})

def summarize(c, label, lo=0.03, hi=0.20, reps=1000, seed=0):
    c = c[(c.price > 0.003) & (c.price < 0.5)].copy()
    c['bin'] = pd.cut(c.price, BINS)
    t = c.groupby('bin', observed=True).agg(n=('won', 'size'), price=('price', 'mean'), won=('won', 'mean'))
    t['won_minus_price_c'] = 100 * (t.won - t.price)
    sel = c[(c.price >= lo) & (c.price < hi)]
    g = sel.groupby('game')[['won', 'price']].agg(['sum', 'count'])
    W, P, N = g[('won', 'sum')].values, g[('price', 'sum')].values, g[('won', 'count')].values
    rng = np.random.default_rng(seed); sims = []
    for _ in range(reps):
        i = rng.integers(0, len(W), len(W)); sims.append(100 * (W[i].sum() - P[i].sum()) / N[i].sum())
    out = dict(label=label, n=len(sel), games=sel.game.nunique(),
               gap_c=100 * (sel.won.mean() - sel.price.mean()),
               lo=np.percentile(sims, 2.5), hi=np.percentile(sims, 97.5),
               ret=100 * (sel.won.sum() / sel.price.sum() - 1))
    return t, out
