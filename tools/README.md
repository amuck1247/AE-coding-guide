# tools

Scripts that make the site's generated files. The site doesn't run them; they're here so the files can be rebuilt or changed. Run them from anywhere with Python 3, NumPy, pandas and Matplotlib installed.

| Script | What it makes |
|---|---|
| `generate_tensile_data.py` | `assets/data/tensile_raw.csv` (pandas tutorial) and `tensile_raw_2024.csv` (pandas Try It): synthetic tensile tests with deliberate mess. Fixed seeds, so the output is the same every run. |
| `mpl_figures/render.py` | The Matplotlib tutorial figures, `assets/img/mpl-tut-*.png`, by running the tutorial code kept in `mpl_figures/blocks.py`. |
| `make_favicon.py` | The site icon: `assets/img/favicon.svg`, `favicon-32.png` and `apple-touch-icon.png`. |
| `make_social_preview.py` | The link-preview card image, `assets/img/social-preview.png` (1200 × 630), used by every page's `og:image` tag. |
| `mpl_figures/try_solution.py` | The reference figure for the Matplotlib Try It, `assets/img/mpl-try-true-stress.png`. |

`tensile_clean.csv` and `tensile_properties.csv` aren't made here: they are the output of the pandas tutorial's own code, run on `tensile_raw.csv`.

If you change the tutorial code on a page, change the matching script too, rerun it, and check that the page's "Expected output" boxes still match.
