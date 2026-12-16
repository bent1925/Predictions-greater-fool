"""Figure 1: why counting back from the end of a game drops comebacks.
Illustrative (made-up) timings, not data."""
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch

BLUE, ORANGE = "#257de0", "#f47230"
INK, INK2, GRID = "#191919", "#666666", "#d9d9d9"
REG, FOUL, OT = "#bdbdbd", "#8c8c8c", "#5c5c5c"
C = "¢"

plt.rcParams.update({"font.family": "DejaVu Sans", "font.size": 11})
fig = plt.figure(figsize=(11, 7.8))
ax = fig.add_axes([0.04, 0.37, 0.92, 0.48])
ax2 = fig.add_axes([0.06, 0.03, 0.90, 0.24])

rows = [
    (f"Game A: the 10{C} team loses", 2.6,
     [(0, 6, REG, "last 3 game-min\n~6 real min")], 6),
    (f"Game B: the 10{C} team comes back and wins", 0.0,
     [(0, 12, FOUL, "last 3 game-minutes\nfouls, timeouts: ~12 real min"),
      (12, 25, OT, "overtime\n~13 real min")], 25),
]
H = 0.42
for name, y, segs, end in rows:
    inside = end - 10 <= 0
    ax.text(-4.8, y + 1.35, name, fontsize=12.5, fontweight="bold", color=INK, va="bottom")
    ax.text(-0.3, y + H + 0.22, f"10{C} trade at 3:00 left  →  " +
            ("INSIDE the window: counted" if inside else "OUTSIDE the window: dropped"),
            ha="left", va="bottom", fontsize=10.5, fontweight="bold", color=INK if inside else ORANGE)
    # window: last 10 real minutes counted back from the end
    ax.add_patch(plt.Rectangle((end - 10, y - 0.12), 10, H + 0.24, color=BLUE, alpha=0.15, lw=0))
    ax.annotate("", xy=(end - 10, y - 0.32), xytext=(end, y - 0.32),
                arrowprops=dict(arrowstyle="-|>", color=BLUE, lw=2))
    ax.text(end - 5, y - 0.42, '"last 10 minutes," counted back from the end',
            color=BLUE, ha="center", va="top", fontsize=9.5)
    for s, e, c, lab in segs:
        ax.add_patch(plt.Rectangle((s, y), e - s, H, color=c, lw=0))
        ax.text((s + e) / 2, y + H / 2, lab, ha="center", va="center", fontsize=8.8,
                color="white" if c != REG else INK)
    ax.plot([end, end], [y - 0.15, y + H + 0.15], color=INK, lw=2.2)
    ax.text(end + 0.3, y + H / 2, "game ends", va="center", fontsize=10, color=INK)
    ax.plot(0, y + H / 2, "o", ms=12, color=ORANGE, mec="white", mew=2, zorder=5)

ax.set_xlim(-5, 29)
ax.set_ylim(-1.0, 4.3)
ax.set_yticks([])
ax.set_xticks(range(-5, 30, 5))
ax.set_xlabel(f"Real (wall-clock) minutes after the 10{C} trade", color=INK2)
for sp in ["left", "right", "top"]:
    ax.spines[sp].set_visible(False)
ax.spines["bottom"].set_color(GRID)
ax.tick_params(colors=INK2)

fig.text(0.06, 0.955, "Figure 1. Counting back from the end of the game drops the comebacks",
         fontsize=15, fontweight="bold", color=INK)
fig.text(0.06, 0.895, f"Both trades happen at the same live moment (3:00 left) at the same fair price of 10{C}. "
         "Only the comeback game runs long,\nso only its trade falls out of a window counted back from the end.",
         fontsize=10.5, color=INK2)

ax2.axis("off")
ax2.set_xlim(0, 1); ax2.set_ylim(0, 1)
ax2.text(0, 1.04, f"Now repeat over 100 games where 10{C} is exactly right (10 comebacks, 90 losses):",
         fontsize=11.5, fontweight="bold", color=INK, va="bottom")
boxes = [
    (0.0, 'Counted back from the end ("last 10 minutes")',
     f"keeps all 90 losers, but only ~2 of the 10 comebacks\n2 wins out of 92 trades = 2% win rate at a 10{C} price\n→ long shots LOOK overpriced by about 8{C}", BLUE),
    (0.51, 'Grouped by the game clock ("3:00 left")',
     f"keeps all 100 trades, losers and comebacks alike\n10 wins out of 100 trades = 10% win rate at a 10{C} price\n→ the price is correct", INK2),
]
for x, title, body, c in boxes:
    ax2.add_patch(FancyBboxPatch((x, 0.02), 0.49, 0.88, boxstyle="round,pad=0,rounding_size=0.02",
                                 fc="white", ec=c, lw=1.6))
    ax2.text(x + 0.015, 0.80, title, fontsize=11, fontweight="bold", color=c, va="top")
    ax2.text(x + 0.015, 0.58, body, fontsize=10, color=INK, va="top", linespacing=1.5)
fig.text(0.96, 0.005, "Illustrative timings, not data.", ha="right", fontsize=8.5, color=INK2)
fig.savefig("figures/fig1_timing_selection.png", dpi=200, facecolor="white")
