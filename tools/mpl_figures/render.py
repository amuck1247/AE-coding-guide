"""Redraw the Matplotlib tutorial figures (assets/img/mpl-tut-*.png).

The figures are made by running the tutorial's own code, kept in blocks.py.
If you change the code on matplotlib.html, change it in blocks.py too, then run:
    python3 tools/mpl_figures/render.py
It works in a temporary folder, so tensile_report.png doesn't end up in the repository.
"""
import contextlib, io, os, shutil, sys, tempfile
from pathlib import Path

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
sys.path.insert(0, str(HERE))
from blocks import SETUP, STEP1, STEP2, STEP3, STEP4

IMG = ROOT / "assets" / "img"
ns = {}


def run(code, img=None):
    buf = io.StringIO()
    with contextlib.redirect_stdout(buf):
        exec(code.replace("plt.show()", ""), ns)
    if img:
        plt.gcf().savefig(IMG / img, dpi=110, bbox_inches="tight", facecolor="white")
    return buf.getvalue()


with tempfile.TemporaryDirectory() as tmp:
    for name in ("tensile_raw.csv", "tensile_clean.csv", "tensile_properties.csv"):
        shutil.copy(ROOT / "assets" / "data" / name, tmp)
    os.chdir(tmp)
    print(run(SETUP))
    run(STEP1, "mpl-tut-raw-clean.png")
    plt.close("all")
    run(STEP2, "mpl-tut-curve.png")
    run(STEP3, "mpl-tut-marked.png")
    run(STEP4, "mpl-tut-report.png")
print("Figures written to", IMG)
