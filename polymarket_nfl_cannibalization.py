"""Did Polymarket combos eat into straight NFL betting? Same-week comparison, 2025 vs 2026 seasons.

Data: data/polymarket_nfl_events.tsv, from gamma-api.polymarket.com/events?tag_slug=nfl&closed=true
(end dates Sep 1-Dec 11 of each year), pulled Dec 10 2026.
Columns: slug, title, total volume, end date, market count, tags, JSON of volume by market type.
Game events have slugs like nfl-den-kc-2026-09-15. In 2026 player props moved to separate
"...-player-props" events, so we compare only the core lines (moneyline + spreads + totals),
which exist in both years. Combos launched on Polymarket in Jun-Aug 2026.
Week 0 = season opener week (Sep 4 2025, Sep 10 2026).
"""
import re, json, collections, datetime as dt
import numpy as np

rows = [l.split('\t') for l in open('data/polymarket_nfl_events.tsv').read().split('\n') if l]
game = re.compile(r'^nfl-([a-z]+)-([a-z]+)-(20\d\d-\d\d-\d\d)$')
opener = {2025: dt.date(2025, 9, 4), 2026: dt.date(2026, 9, 10)}

weeks = collections.defaultdict(lambda: collections.defaultdict(list))
for r in rows:
    m = game.match(r[0])
    if not m:
        continue
    d = dt.date.fromisoformat(m.group(3))
    vols = json.loads(r[6])
    core = sum(v for k, v in vols.items() if k in ('moneyline', 'spreads', 'totals'))
    w = (d - opener[d.year]).days // 7
    if 0 <= w <= 13:
        weeks[d.year][w].append((core, vols.get('moneyline', 0)))

print('week  games25 games26  core $M/game 2025  2026  ratio  moneyline ratio')
ratios = []
for w in range(14):
    a, b = weeks[2025][w], weeks[2026][w]
    if not a or not b:
        continue
    ca, cb = np.mean([x[0] for x in a]), np.mean([x[0] for x in b])
    ma, mb = np.mean([x[1] for x in a]), np.mean([x[1] for x in b])
    ratios.append(cb / ca)
    print(f"{w:4d}  {len(a):7d} {len(b):7d}  {ca/1e6:17.2f} {cb/1e6:5.2f}  {cb/ca:5.2f}  {mb/ma:5.2f}")
print('median weekly ratio %.2f (range %.2f to %.2f)' % (np.median(ratios), min(ratios), max(ratios)))
