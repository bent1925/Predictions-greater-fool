"""Rebuild Tables 1-3 of "Time-to-Expiry in Prediction Market Calibration: ex ante vs. ex post"
from the per-game data file (timing_paper_per_game_data.json.gz).

Usage:  python reproduce_tables.py timing_paper_per_game_data.json.gz
Needs only the Python standard library. The random numbers for the confidence intervals use the same
generator and seeds as the original JavaScript (mulberry32), so the intervals match the paper exactly.

Each game in the data file has:
  e            Kalshi event ticker (e.g. KXNBAGAME-26MAR01...)
  lg, set      league (NBA, NHL, MLB, CBB) and sample (MO = Mar 1 - May 15 2026; CB = college Nov 3 - Dec 10 2026)
  espn         ESPN event id used for the game clock
  close        Kalshi market close time; final_play = time of ESPN's final play (Unix seconds)
  bins         [window, price in cents, trades, trades on the side that won, contracts, contracts that won]
               window 4 = last 10 minutes before market close (epTTE)
               window 3 = last 5:00 of regulation on the game clock (MLB: 9th inning), no overtime
               window 0 = last 1:00 of regulation (MLB: bottom of the 9th), no overtime
  sides        one entry per team contract: won (1/0), and over its 3-20c trades in the final stretch:
               fs_price_sum (sum of contracts x price), fs_contracts, fs_in_window (1 if any of those trades
               were also in the last 10 minutes before market close)
"""
import gzip, json, math, sys


def mulberry32(a):
    def rnd():
        nonlocal a
        a = (a + 0x6D2B79F5) & 0xFFFFFFFF
        t = a
        t = ((t ^ (t >> 15)) * (1 | t)) & 0xFFFFFFFF
        t = (t + (((t ^ (t >> 7)) * (61 | t)) & 0xFFFFFFFF) ^ t) & 0xFFFFFFFF
        return ((t ^ (t >> 14)) & 0xFFFFFFFF) / 4294967296
    return rnd


def q(a, f):
    s = sorted(x for x in a if x is not None and math.isfinite(x))
    return s[math.floor(f * (len(s) - 1))] if s else None


def fit(S):
    """Logistic regression of won on log-odds of price (trade-count weights). S[c] = [trades, wins]."""
    a, b = 0.0, 1.0
    for _ in range(30):
        g0 = g1 = h00 = h01 = h11 = 0.0
        for c in range(1, 100):
            N, Y = S[c]
            if not N:
                continue
            x = math.log(c / (100 - c))
            p = 1 / (1 + math.exp(-(a + b * x)))
            s = p * (1 - p) * N
            g0 += Y - N * p; g1 += (Y - N * p) * x
            h00 += s; h01 += s * x; h11 += s * x * x
        det = h00 * h11 - h01 * h01
        if not det:
            break
        a += (h11 * g0 - h01 * g1) / det
        b += (-h01 * g0 + h00 * g1) / det
    return b


def game_bins(g, w):
    S = {}
    for k, c, n, nw, _ct, _cw in g["bins"]:
        if k == w:
            S[c] = (n, nw)
    return S


def slope_with_ci(G, w, nb=200, seed=1):
    per = [game_bins(g, w) for g in G]
    per = [S for S in per if S]
    def total(sel):
        T = [[0.0, 0.0] for _ in range(100)]
        for S in sel:
            for c, (n, nw) in S.items():
                T[c][0] += n; T[c][1] += nw
        return T
    est = fit(total(per))
    rnd = mulberry32(seed)
    boots = []
    for _ in range(nb):
        boots.append(fit(total([per[math.floor(rnd() * len(per))] for _ in per])))
    return est, q(boots, .025), q(boots, .975), len(per)


def retention(G, seed=11):
    rows = []
    for g in G:
        for s in g["sides"]:
            if s["fs_contracts"] > 0:
                rows.append((s["won"], s["fs_price_sum"] / s["fs_contracts"], s["fs_in_window"]))
    gap = lambda R: 100 * sum(w - p for w, p, _ in R) / len(R) if R else None
    W = [r for r in rows if r[0]]; L = [r for r in rows if not r[0]]; K = [r for r in rows if r[2]]
    rnd = mulberry32(seed); d = []
    for _ in range(2000):
        B = [rows[math.floor(rnd() * len(rows))] for _ in rows]
        k = [r for r in B if r[2]]
        if k:
            d.append(gap(k) - gap(B))
    return dict(keepW=100 * sum(r[2] for r in W) / len(W), keepL=100 * sum(r[2] for r in L) / len(L),
                gapAll=gap(rows), gapKept=gap(K), diff=gap(K) - gap(rows), lo=q(d, .025), hi=q(d, .975))


def main(path):
    games = json.load(gzip.open(path, "rt"))
    leagues = ["NBA", "NHL", "MLB", "CBB"]
    by = {lg: [g for g in games if g["lg"] == lg] for lg in leagues}
    print("Games:", {lg: len(by[lg]) for lg in leagues})
    print("\nTables 1 and 2: slope (95% C.I.)")
    for lg in leagues:
        cells = []
        for w in (4, 3, 0):
            est, lo, hi, n = slope_with_ci(by[lg], w)
            cells.append(f"{est:.2f} ({lo:.2f}, {hi:.2f})")
        print(f"{lg:4} epTTE last 10 min: {cells[0]:20} | eaTTE last 5 min: {cells[1]:20} | eaTTE last 1 min: {cells[2]}")
    print("\nTable 3: long shots in the final stretch")
    for lg in leagues:
        r = retention(by[lg])
        print(f"{lg:4} winners kept {r['keepW']:.0f}% | losers kept {r['keepL']:.0f}% | gap all {r['gapAll']:+.1f} | "
              f"gap kept {r['gapKept']:+.1f} | difference {r['diff']:+.1f} ({r['lo']:+.1f}, {r['hi']:+.1f})")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "timing_paper_per_game_data.json.gz")
