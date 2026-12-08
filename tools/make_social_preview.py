"""Draw the link-preview card image shared by every page (assets/img/social-preview.png).

Run:  python3 tools/make_social_preview.py
1200 x 630 px, the size chat apps and social sites expect.
"""
from pathlib import Path

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle

NAVY, ORANGE = "#13294B", "#FF5F05"
ROOT = Path(__file__).resolve().parent.parent

fig = plt.figure(figsize=(12, 6.3), dpi=100)
fig.patch.set_facecolor(NAVY)

# Foreground: text and the orange bar, in figure coordinates
fg = fig.add_axes([0, 0, 1, 1])
fg.set_xlim(0, 1200)
fg.set_ylim(0, 630)
fg.axis("off")
fg.add_patch(Rectangle((0, 0), 1200, 14, facecolor=ORANGE, edgecolor="none"))   # like the header's bottom edge
fg.text(80, 400, "AE Python Guide", color="white", fontsize=64, fontweight="bold",
        family="DejaVu Sans", va="baseline")
fg.add_patch(Rectangle((84, 362), 150, 9, facecolor=ORANGE, edgecolor="none"))
fg.text(80, 290, "NumPy  ·  SymPy  ·  pandas  ·  Matplotlib", color="#e6edf7", fontsize=30,
        family="DejaVu Sans", va="baseline")
fg.text(80, 235, "for Aerospace Engineering coursework", color="#9eabbd", fontsize=26,
        family="DejaVu Sans", va="baseline")
fg.text(80, 90, "Worked AE problems  ·  Code you can run in your browser", color="#9eabbd",
        fontsize=20, family="DejaVu Sans", va="baseline")

out = ROOT / "assets" / "img" / "social-preview.png"
fig.savefig(out, dpi=100, facecolor=NAVY)
print("Wrote", out)
