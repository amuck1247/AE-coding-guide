"""Draw the site icon: white "AE" on Illini Blue, with an Illini Orange bar like the header's.

Run:  python3 tools/make_favicon.py
Writes assets/img/favicon.svg, favicon-32.png and apple-touch-icon.png.
Text is drawn as shapes, so the icon looks the same on every computer.
"""
from pathlib import Path

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch, Rectangle

NAVY, ORANGE = "#13294B", "#FF5F05"
IMG = Path(__file__).resolve().parent.parent / "assets" / "img"
plt.rcParams["svg.fonttype"] = "path"


def draw(rounded):
    fig = plt.figure(figsize=(1, 1))
    ax = fig.add_axes([0, 0, 1, 1])
    ax.set_xlim(0, 1)
    ax.set_ylim(0, 1)
    ax.axis("off")
    if rounded:
        ax.add_patch(FancyBboxPatch((0.02, 0.02), 0.96, 0.96, boxstyle="round,pad=0,rounding_size=0.18",
                                    facecolor=NAVY, edgecolor="none"))
        ax.add_patch(Rectangle((0.2, 0.14), 0.6, 0.075, facecolor=ORANGE, edgecolor="none"))
    else:                                   # iOS rounds the corners itself
        ax.add_patch(Rectangle((0, 0), 1, 1, facecolor=NAVY, edgecolor="none"))
        ax.add_patch(Rectangle((0.2, 0.16), 0.6, 0.07, facecolor=ORANGE, edgecolor="none"))
    ax.text(0.5, 0.58, "AE", color="white", ha="center", va="center",
            fontsize=40, fontweight="bold", family="DejaVu Sans")
    return fig


fig = draw(rounded=True)
fig.savefig(IMG / "favicon.svg", transparent=True)
fig.savefig(IMG / "favicon-32.png", dpi=32, transparent=True)
plt.close(fig)
fig = draw(rounded=False)
fig.savefig(IMG / "apple-touch-icon.png", dpi=180)
plt.close(fig)
print("Icons written to", IMG)
