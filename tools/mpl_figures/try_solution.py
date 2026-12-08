"""Redraw the reference figure for the Matplotlib Try It (assets/img/mpl-try-true-stress.png).

Run:  python3 tools/mpl_figures/try_solution.py
"""
from pathlib import Path

import numpy as np
import pandas as pd
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt

ROOT = Path(__file__).resolve().parent.parent.parent
df = pd.read_csv(ROOT / 'assets' / 'data' / 'tensile_clean.csv')

uts = df['stress_MPa'].idxmax()
up = df.loc[:uts].copy()                       # true stress-strain only holds up to the UTS
up['true_strain'] = np.log(1 + up['strain'])
up['true_stress'] = up['stress_MPa'] * (1 + up['strain'])
print(up[['strain', 'stress_MPa', 'true_strain', 'true_stress']].iloc[-1].round(4))
print(len(up))

fig, ax = plt.subplots(figsize=(7, 4.5))
ax.plot(df['strain'], df['stress_MPa'], label='Engineering')
ax.plot(up['true_strain'], up['true_stress'], '--', label='True (up to UTS)')
ax.plot(up['strain'].iloc[-1], up['stress_MPa'].iloc[-1], 'o', color='tab:blue')
ax.plot(up['true_strain'].iloc[-1], up['true_stress'].iloc[-1], 'o', color='tab:orange')
ax.annotate(f"UTS, true: {up['true_stress'].iloc[-1]:.0f} MPa",
            xy=(up['true_strain'].iloc[-1], up['true_stress'].iloc[-1]),
            xytext=(0.03, 360), arrowprops=dict(arrowstyle='->'))
ax.annotate(f"UTS, engineering: {up['stress_MPa'].iloc[-1]:.0f} MPa",
            xy=(up['strain'].iloc[-1], up['stress_MPa'].iloc[-1]),
            xytext=(0.09, 230), arrowprops=dict(arrowstyle='->'))
ax.set_xlabel('Strain')
ax.set_ylabel('Stress (MPa)')
ax.set_title('Engineering and true stress-strain, Al 6061-T6')
ax.set_xlim(0, 0.14)
ax.set_ylim(0, 400)
ax.grid(True, alpha=0.3)
ax.legend(loc='lower right')
fig.savefig(ROOT / "assets" / "img" / "mpl-try-true-stress.png",
            dpi=110, bbox_inches='tight', facecolor='white')
