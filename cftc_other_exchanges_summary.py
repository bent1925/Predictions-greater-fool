"""Summarize CFTC event-contract self-certification filings for exchanges other than Kalshi.

Data: data/cftc_other_exchanges_event_filings.tsv (org, date, status, subcategory, name), copied
from cftc.gov "Trading Organization Products" (Category=Event, per organization). Kalshi's own
filings are in data/kalshi_cftc_filings.tsv.

Prints filing counts per exchange and the first filing date of longshot-heavy product types:
combos/parlays, exact-score contracts, and count "ladders" (above/below/between N).
Note: a filing is permission to list, not proof the product was listed or traded.
"""
import re, pandas as pd

df = pd.read_csv('data/cftc_other_exchanges_event_filings.tsv', sep='\t', header=None,
                 names=['org', 'date', 'status', 'sub', 'name'], dtype=str).drop_duplicates()
df['date'] = pd.to_datetime(df.date, format='%Y%m%d', errors='coerce')
kinds = {'combo/parlay': r'combo|parlay|multi-event|multi event|combination',
         'exact score': r'exact ?score|exactly <score>|be exactly \d',
         'ladder': r'above|below|between|at least|over/under|exactly'}
for k, pat in kinds.items():
    df[k] = df.name.str.contains(pat, flags=re.I, na=False)
s = df.groupby('org').agg(filings=('name', 'size'), first=('date', 'min'), last=('date', 'max'),
                          )
for k in kinds:
    s[f'first {k}'] = df[df[k]].groupby('org').date.min()
    s[f'n {k}'] = df[df[k]].groupby('org').size()
print(s.sort_values('filings', ascending=False).to_string())
