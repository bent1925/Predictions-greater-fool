"""Simulation: can a window counted back from the game's end make exactly-right prices look wrong?

Games are simulated with prices equal to the true win probability at every moment, so prices
are calibrated by construction. We then measure the 3-20c "won minus price" gap in:
  (a) the last 10 wall-clock minutes before the game ends (Moshrefi-style, counted back from the end)
  (b) live game-clock windows (last 5 game-minutes of regulation; 3:00 left)
Ingredients we can switch off: overtime when tied, and slower finishes in close late games
(fouls/timeouts in basketball, empty-net/stoppages in hockey).
"""
import numpy as np
from scipy.stats import norm, skellam
rng = np.random.default_rng(42)

def basketball(n=20000, ot=True, slow=True):
    VAR = 3.5            # points^2 per game-minute (final margin sd ~13)
    obs = []             # (wall_minutes_to_end, game_min_left_in_reg, in_ot, price, won)
    for _ in range(n):
        mu = rng.normal(0, 4.5)              # expected final margin (team strength), known to the market
        d, t, wall, recs = 0.0, 0.0, 0.0, []
        length = 48.0
        while True:
            step = 1 / 6                     # 10 game-seconds
            rem = length - t
            # true win prob for team A given margin d and remaining time (incl. drift)
            if rem > 1e-9:
                p = norm.cdf((d + mu * rem / 48) / np.sqrt(VAR * rem))
            else:
                p = 1.0 if d > 0 else 0.0 if d < 0 else 0.5
            recs.append((wall, t, p))
            if rem <= 1e-9:
                if d == 0 or abs(d) < 0.5:
                    if ot:
                        length += 5; continue
                    d = rng.choice([-1, 1]); break
                break
            d += rng.normal(mu * step / 48, np.sqrt(VAR * step))
            d = np.round(d * 2) / 2 if rem - step <= 1e-9 else d
            # wall-clock time for this step
            w = 2.6 * step
            if slow and length - t <= 2 and abs(d) <= 6:
                w *= 3.0                    # fouling / timeouts in close finishes
            if abs(t - 24) < 1e-9:
                w += 15                      # halftime
            wall += w; t += step
        won = 1 if d > 0 else 0
        end = wall
        # one observation per wall-minute
        last_min = -1
        for (wl, gt, p) in recs:
            if int(wl) == last_min: continue
            last_min = int(wl)
            obs.append((end - wl, 48 - gt, gt > 48, p, won))
    return np.array(obs)

def hockey(n=20000, ot=True, slow=True):
    RATE = 3.0 / 60      # goals per team per game-minute
    obs = []
    for _ in range(n):
        s = rng.normal(0, 0.25)              # log strength gap
        la, lb = RATE * np.exp(s / 2), RATE * np.exp(-s / 2)
        d, t, wall, recs = 0, 0.0, 0.0, []
        while t < 60:
            rem = 60 - t
            pa = 1 - skellam.cdf(-d, la * rem, lb * rem)            # A ahead at end
            pt = skellam.pmf(-d, la * rem, lb * rem)                 # tied -> OT
            p = pa + pt * (la / (la + lb))
            recs.append((wall, t, p))
            step = 0.5
            d += rng.poisson(la * step) - rng.poisson(lb * step)
            w = 2.3 * step
            if slow and rem <= 3 and abs(d) == 1:
                w *= 2.0                    # empty net, icing, timeouts
            if t in (20.0, 40.0): w += 18   # intermissions
            wall += w; t += step
        if d == 0:
            if ot:
                pA = la / (la + lb)
                # sudden-death 5 min then shootout
                tt = 0.0
                while tt < 5:
                    recs.append((wall, 60 + tt, pA)); 
                    ga, gb = rng.poisson(la * 1.6 * 0.5), rng.poisson(lb * 1.6 * 0.5)
                    wall += 1.3; tt += 0.5
                    if ga or gb:
                        d = 1 if ga >= gb else -1; break
                if d == 0:
                    wall += 8; recs.append((wall, 65, 0.5)); d = rng.choice([-1, 1])
            else:
                d = rng.choice([-1, 1])
        won = 1 if d > 0 else 0
        end = wall; last_min = -1
        for (wl, gt, p) in recs:
            if int(wl) == last_min: continue
            last_min = int(wl)
            obs.append((end - wl, 60 - gt, gt >= 60, p, won))
    return np.array(obs)

def gap(o):
    m = (o[:, 3] >= 0.03) & (o[:, 3] <= 0.20)
    x = o[m]
    return 100 * (x[:, 4].mean() - x[:, 3].mean()), int(m.sum())

def report(name, o):
    # both sides of each moment: add the complement so "cheap side" covers both teams
    o2 = np.vstack([o, np.column_stack([o[:, 0], o[:, 1], o[:, 2], 1 - o[:, 3], 1 - o[:, 4]])])
    a = gap(o2[o2[:, 0] < 10])
    b = gap(o2[(o2[:, 1] <= 5) & (o2[:, 1] > 0) & (o2[:, 2] == 0)])
    c = gap(o2[(o2[:, 1] <= 3) & (o2[:, 1] > 0) & (o2[:, 2] == 0)])
    allp = gap(o2)
    print(f'{name:42s} last 10 wall-min before end: {a[0]:+5.1f} (n={a[1]:6d})   last 5 game-min: {b[0]:+5.1f}   last 3 game-min: {c[0]:+5.1f}   all: {allp[0]:+5.1f}')
    return dict(name=name, end10=a[0], live5=b[0], live3=c[0], all=allp[0])

if __name__ == '__main__':
    import json
    out = []
    for ot in (True, False):
        for slow in (True, False):
            out.append(report(f'Basketball, overtime={ot}, slow finish={slow}', basketball(6000, ot, slow)))
    for ot in (True, False):
        for slow in (True, False):
            out.append(report(f'Hockey, overtime={ot}, slow finish={slow}', hockey(6000, ot, slow)))
    json.dump(out, open('data/timing_selection_sim.json', 'w'), indent=1)
