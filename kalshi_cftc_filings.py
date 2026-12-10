"""Kalshi (KEX) CFTC product self-certifications, 2021-2026: what kinds of contracts get filed over time.

Data: data/kalshi_cftc_filings.tsv, scraped Dec 10 2026 from
https://www.cftc.gov/IndustryOversight/IndustryFilings/TradingOrganizationProducts?Organization=KEX&Show_All=1
Columns: date (YYYYMMDD), status (C=certified, A=approved, W=withdrawn), subcategory, product name.

Each filing is a contract *template*. We sort templates by design:
  ladder  - many strike levels ("above/below/between <count>"), which create cheap far-out lines
  field   - pick one winner from many ("Will <player> win <championship>", "Which ...")
  combo   - multi-outcome bundles ("Will outcomes occur in events?", certified Sep 2 2025)
  simple  - everything else (one yes/no question)
Caveat: early filings (2021) were named by product ("US CPI") rather than templates, so ladders
are undercounted then. A filing is permission to list, not a count of markets listed.
"""
import re, collections

rows = [l.split('\t', 3) for l in open('data/kalshi_cftc_filings.tsv').read().split('\n')]
rows = [r for r in rows if r[1] != 'W' and r[2] != 'SSF - Single Stock Future'
        and not re.search(r'PERP|^US\w+$', r[3])]

def design(name):
    if re.search(r'outcomes occur in events|<candidates/parties/options> win <elections>', name, re.I):
        return 'combo'
    if re.search(r'above/below|between|exactly|at least|at most|<count>|<value>|<percent', name, re.I):
        return 'ladder'
    if re.search(r'^\W*which\b', name, re.I) or re.search(
            r'win <(competition|championship|award|tournament|race|season|league|event)|win the <|'
            r'be <ranking>|<rank>|finish <|top <|first <|last <|MVP|award', name, re.I):
        return 'field'
    return 'simple'

def quarter(d):
    return f"{d[:4]}Q{(int(d[4:6]) - 1) // 3 + 1}"

by_q = collections.defaultdict(collections.Counter)
for d, status, sub, name in rows:
    by_q[quarter(d)][design(name)] += 1

print('quarter  filings  ladder%  field%  combo')
for q in sorted(by_q):
    c = by_q[q]; n = sum(c.values())
    print(f"{q}  {n:7d}  {100*c['ladder']/n:6.0f}  {100*c['field']/n:6.0f}  {c['combo']:5d}")
