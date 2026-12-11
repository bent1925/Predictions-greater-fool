"""Kalshi NHL + college basketball: are cheap moneyline sides overpriced late in games?

Data: data/kalshi_nhl_cbb_late.tsv, one moneyline market per game (Oct 4 - Dec 10, 2026),
pulled from Kalshi's public API (/markets/candlesticks, 1-minute candles). For each market we
keep the yes bid / ask / last trade at 30, 15 and 5 minutes before the market's close time
(close time is roughly when the game ended).

Test: take the cheap side (priced under 50c, using the bid/ask midpoint), and compare how often
it won with its price. Also report the return from buying the cheap side at the ask.
"""
import numpy as np, pandas as pd
from late_longshots_common import cheap_side, summarize

df = pd.read_csv('data/kalshi_nhl_cbb_late.tsv', sep='\t').drop_duplicates('ticker')
df['league'] = df.series.map({'KXNHLGAME': 'NHL', 'KXNCAAMBGAME': 'College basketball'})

rows = []
for league, d in df.groupby('league'):
    for m in (30, 15, 5):
        x = d.dropna(subset=[f'bid{m}', f'ask{m}'])
        x = x[(x[f'ask{m}'] - x[f'bid{m}']) <= 0.05]          # skip very wide quotes
        mid = (x[f'bid{m}'] + x[f'ask{m}']) / 2
        settled = ((mid <= 0.01) | (mid >= 0.99)).mean()
        c = cheap_side(mid, x.win_yes, x.ticker)
        # price paid at the ask for the cheap side
        ask = np.where(mid < 0.5, x[f'ask{m}'], 1 - x[f'bid{m}'])
        c['ask'] = ask
        t, o = summarize(c, f'{league} {m} min before close')
        sel = c[(c.price >= 0.03) & (c.price < 0.20)]
        o['ret_at_ask'] = 100 * (sel.won.sum() / sel.ask.sum() - 1)
        o['share_already_settled'] = 100 * settled
        rows.append(o)
        print(f'\n== {league}, {m} min before close ({len(x)} games with quotes) ==')
        print(t.round(3).to_string())
out = pd.DataFrame(rows)
print('\n3-20c cheap side, won minus price (cents), 95% CI from resampling games:')
print(out.round(1).to_string(index=False))
