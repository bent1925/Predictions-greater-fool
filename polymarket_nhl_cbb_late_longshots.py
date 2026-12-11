"""Polymarket NHL (Oct 5-Dec 10 2026) and men's college basketball (Nov 2-Dec 10 2026):
same late-game test as polymarket_nba_late_longshots.py. Data: data/polymarket_nhl_cbb_late.tsv
(moneyline/spread/total markets with >= $10k volume; 5-minute price buckets; end found from prices)."""
import pandas as pd
from late_longshots_common import cheap_side, summarize

d = pd.read_csv('data/polymarket_nhl_cbb_late.tsv', sep='\t')
for lg in ['nhl', 'cbb']:
    x = d[d.league == lg]
    print(f'##### {lg}: {len(x)} markets, {x.slug.nunique()} games')
    for col in ['p60', 'p30', 'p15']:
        y = x.dropna(subset=[col])
        t, o = summarize(cheap_side(y[col], y.win_yes, y.slug), f'{lg} {col}')
        print(t.round(3)); print(o, '\n')
