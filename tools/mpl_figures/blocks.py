SETUP = '''import numpy as np
import pandas as pd
import matplotlib.pyplot as plt

df = pd.read_csv('tensile_clean.csv')                  # strain and stress
p = pd.read_csv('tensile_properties.csv').iloc[0]      # one row -> a Series
E = p['E_GPa'] * 1000                                  # MPa, to match the stress

print(df.shape)
print(p)'''

STEP1 = '''raw = pd.read_csv('tensile_raw.csv', skiprows=7, na_values='N/A')

fig, axs = plt.subplots(1, 2, figsize=(9, 3.6))
axs[0].plot(raw[' Extension (mm)'], raw[' Load (kN)'], linewidth=1)
axs[0].set_xlabel('Extension (mm)')
axs[0].set_ylabel('Load (kN)')
axs[0].set_title('Raw file')
axs[1].plot(df['strain'], df['stress_MPa'], linewidth=1)
axs[1].set_xlabel('Strain')
axs[1].set_ylabel('Stress (MPa)')
axs[1].set_title('Cleaned')
for ax in axs:
    ax.grid(True, alpha=0.3)
fig.tight_layout()
plt.show()'''

STEP2 = '''fig, ax = plt.subplots(figsize=(7, 4.5))
ax.plot(df['strain'], df['stress_MPa'], label='Al 6061-T6')
ax.set_xlabel('Engineering strain')
ax.set_ylabel('Engineering stress (MPa)')
ax.set_title('Tensile test, Al 6061-T6')
ax.set_xlim(0, 0.14)
ax.set_ylim(0, 400)                # headroom for the labels added next
ax.grid(True, alpha=0.3)'''

STEP3 = '''# 0.2% offset line: slope E, starting at a strain of 0.002
x_off = np.linspace(0.002, 0.002 + 1.15 * p['yield_MPa'] / E, 50)
ax.plot(x_off, E * (x_off - 0.002), '--', color='gray', label='0.2% offset line')

ax.plot(p['yield_strain'], p['yield_MPa'], 'o', color='tab:red')
ax.annotate(f"Yield: {p['yield_MPa']:.0f} MPa",
            xy=(p['yield_strain'], p['yield_MPa']), xytext=(0.02, 230),
            arrowprops=dict(arrowstyle='->'))

ax.plot(p['uts_strain'], p['uts_MPa'], 'o', color='tab:red')
ax.annotate(f"UTS: {p['uts_MPa']:.0f} MPa",
            xy=(p['uts_strain'], p['uts_MPa']), xytext=(0.07, 360), ha='center',
            arrowprops=dict(arrowstyle='->'))

last = df.iloc[-1]                 # the last row is the fracture point
ax.plot(last['strain'], last['stress_MPa'], 'x', color='tab:red',
        markersize=9, markeredgewidth=2)
ax.annotate(f"Fracture: {p['elongation_pct']:.1f}% elongation",
            xy=(last['strain'], last['stress_MPa']), xytext=(0.138, 225), ha='right',
            arrowprops=dict(arrowstyle='->'))

ax.legend(loc='upper left')'''

STEP4 = '''ax_in = ax.inset_axes([0.42, 0.08, 0.54, 0.4])    # [left, bottom, width, height] of ax

elastic = df[df['strain'] < 0.009]
ax_in.plot(elastic['strain'], elastic['stress_MPa'])
x_fit = np.array([0, 0.0045])
ax_in.plot(x_fit, E * x_fit, ':', color='black', label=f"E = {p['E_GPa']:.1f} GPa")
ax_in.plot(x_off, E * (x_off - 0.002), '--', color='gray')
ax_in.plot(p['yield_strain'], p['yield_MPa'], 'o', color='tab:red')
ax_in.set_xlim(0, 0.009)
ax_in.set_ylim(0, 320)
ax_in.set_title('Elastic region', fontsize=9)
ax_in.tick_params(labelsize=8)
ax_in.legend(fontsize=8, loc='lower right')
ax_in.grid(True, alpha=0.3)

fig.savefig('tensile_report.png', dpi=300, bbox_inches='tight')
plt.show()'''
