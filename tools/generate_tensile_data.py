"""Generate the synthetic, deliberately messy tensile-test files in assets/data/.

Run from anywhere:  python3 tools/generate_tensile_data.py
Each specimen has its own fixed seed, so the files come out the same every time.
"""
from pathlib import Path

import numpy as np

DATA = Path(__file__).resolve().parent.parent / "assets" / "data"


def make(path, seed, test_id, material, E, sy, su, n, eps_f, sig_f, d0, L0=50.0,
         missing="N/A", n_spikes=5, n_missing=4, n_blank=2, n_dups=6):
    rng = np.random.default_rng(seed)
    A0 = np.pi * d0**2 / 4          # mm^2

    # Ramberg-Osgood up to UTS, inverted by interpolation; parabolic drop while necking
    sig_grid = np.linspace(0, su, 20000)
    eps_grid = sig_grid / E + 0.002 * (sig_grid / sy) ** n
    eps_u = eps_grid[-1]

    def sigma(eps):
        s = np.interp(eps, eps_grid, sig_grid)
        neck = eps > eps_u
        t = (eps[neck] - eps_u) / (eps_f - eps_u)
        s[neck] = su - (su - sig_f) * t**2
        return s

    rate = 2.0 / 60          # mm/s crosshead
    fs = 5.0                 # Hz
    t_frac = eps_f * L0 / rate
    t = np.arange(0, t_frac + 4.0, 1 / fs)
    ext = rate * t
    eps = ext / L0
    load = sigma(eps) * A0 / 1000          # kN
    after = t > t_frac
    load[after] = np.abs(rng.normal(0.03, 0.02, after.sum()))
    load += rng.normal(0, 0.015, t.size)
    ext_meas = ext + rng.normal(0, 0.0004, t.size)

    rows = [[f"{a:.1f}", f"{b:.3f}", f"{c:.4f}"] for a, b, c in zip(t, load, ext_meas)]
    # mess: spikes (load-cell over-range), missing extension, blank loads, duplicates
    for i in rng.choice(np.arange(40, len(rows) - 40), n_spikes, replace=False):
        rows[i][1] = "99.999"
    for i in rng.choice(np.arange(20, len(rows) - 40), n_missing, replace=False):
        rows[i][2] = missing
    for i in rng.choice(np.arange(20, len(rows) - 40), n_blank, replace=False):
        rows[i][1] = ""
    dups = sorted(rng.choice(np.arange(10, len(rows) - 40), n_dups, replace=False), reverse=True)
    for i in dups:
        rows.insert(i + 1, list(rows[i]))

    header = f"""Tensile Test Report
Test ID: {test_id}
Material: {material}
Specimen: round, diameter {d0} mm, gauge length {L0:.0f} mm
Crosshead rate: 2.0 mm/min
Load cell capacity: 50 kN
Sample rate: 5 Hz
"""
    with open(path, "w") as f:
        f.write(header)
        f.write("Time (s), Load (kN), Extension (mm)\n")
        for r in rows:
            f.write(",".join(r) + "\n")
    print(Path(path).name, len(rows), "rows; A0 =", round(A0, 2), "eps_u =", round(eps_u, 4),
          "peak load", round(su * A0 / 1000, 2), "kN")


# Tutorial specimen (pandas page tutorial)
make(DATA / "tensile_raw.csv", seed=6061, test_id="AL6061-T6-03",
     material="Aluminum 6061-T6", E=68_900.0, sy=276.0, su=310.0, n=31.8,
     eps_f=0.130, sig_f=262.0, d0=12.5)

# Try It specimen (pandas page Try It): stronger alloy, thinner specimen, "--" for dropouts
make(DATA / "tensile_raw_2024.csv", seed=2024, test_id="AL2024-T3-07",
     material="Aluminum 2024-T3", E=73_100.0, sy=345.0, su=483.0, n=12.2,
     eps_f=0.180, sig_f=440.0, d0=10.0, missing="--")
