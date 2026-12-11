"""Did late-game longshots on Polymarket get more overpriced after combos launched?

Data: data/polymarket_late_moneyline_2025_vs_2026.tsv. NBA and NHL moneyline markets that settled
Oct 20 - Dec 10 in 2025 (no combos on Polymarket yet) and in 2026 (combos live since mid-2026),
volume >= $10k. Built from every trade in each market (data-api /v2/trades?condition=...):
  - price is converted to the first-listed team's price;
  - "end" = time of the last trade priced between 1.5c and 98.5c (the game is effectively over);
  - p30 / p15 = median trade price in the 5 minutes before end - 30 / end - 15 minutes
    (or the last trade before, if none).
The same method is used for both years, so the comparison is like for like. Note this uses
moneylines only and trade prices, so levels differ from the earlier price-history test.
"""
import numpy as np, pandas as pd
from late_longshots_common import cheap_side, summarize

d = pd.read_csv('data/polymarket_late_moneyline_2025_vs_2026.tsv', sep='\t')
d['year'] = d.slug.str[-10:-6].astype(int)
rows = []
for (lg, yr), g in d.groupby(['league', 'year']):
    for col in ['p30', 'p15']:
        x = g.dropna(subset=[col])
        _, o = summarize(cheap_side(x[col], x.win_first, x.slug), f'{lg} {yr} {col}')
        o.update(league=lg, year=yr, when=col)
        rows.append(o)
out = pd.DataFrame(rows)[['league', 'when', 'year', 'n', 'gap_c', 'lo', 'hi', 'ret']]
print(out.round(1).to_string(index=False))

# change 2026 minus 2025, pooled leagues, resampling games within each year
rng = np.random.default_rng(1)
for lg in ['nba', 'nhl', 'both']:
  for col in ['p30', 'p15']:
      c = {}
      for yr in (2025, 2026):
          x = d[(d.year == yr) & ((d.league == lg) | (lg == 'both'))].dropna(subset=[col])
          cs = cheap_side(x[col], x.win_first, x.slug)
          c[yr] = cs[(cs.price >= 0.03) & (cs.price < 0.20)]
      diff = 100 * ((c[2026].won.mean() - c[2026].price.mean()) - (c[2025].won.mean() - c[2025].price.mean()))
      sims = []
      for _ in range(2000):
          a = c[2025].iloc[rng.integers(0, len(c[2025]), len(c[2025]))]
          b = c[2026].iloc[rng.integers(0, len(c[2026]), len(c[2026]))]
          sims.append(100 * ((b.won.mean() - b.price.mean()) - (a.won.mean() - a.price.mean())))
      print(f'{lg} {col}: change in gap 2026 vs 2025 = {diff:+.1f}c (95% range {np.percentile(sims,2.5):+.1f} to {np.percentile(sims,97.5):+.1f}); n {len(c[2025])} vs {len(c[2026])}')
