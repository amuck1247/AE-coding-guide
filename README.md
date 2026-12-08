# AE Python Guide

A static website that reviews the Python libraries used in Aerospace Engineering coursework at UIUC: NumPy, SymPy, pandas, and Matplotlib. It's plain HTML, CSS, and JavaScript, with no build step and no framework.

## Folder layout

```
index.html                 Home page
numpy.html                 One page per library, in site order
sympy.html
pandas.html
matplotlib.html
_library-template.html     Blank library page: copy it to add a new library
assets/
  css/style.css            Layout, colors, fonts (colors live in :root at the top)
  css/prism-theme.css      Syntax-highlighting colors
  css/pyrunner.css         "Try It Yourself" editor styles
  js/main.js               Copy buttons, mobile menu, "On this page" list, placeholder highlighting
  js/pyrunner.js           Runs Python in the browser (Pyodide)
  img/                     Figures for your pages
  data/                    Data files for "Try It Yourself" exercises (e.g. CSVs)
tools/                     Scripts that rebuild the generated data and figures (see tools/README.md)
materials/                 Your own working files, kept out of git (not used by the site)
```

## Previewing locally

You can double-click `index.html` to open it. For the **Try It Yourself** box, and especially for data files, use a local server instead:

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000>. Some features need an internet connection: fonts, syntax highlighting, the code editor, and Python itself all load from public CDNs.

## Filling in content

Every spot that needs your writing looks like this:

```
[YOUR CONTENT: description of what goes here]
```

Placeholders show up with a **yellow highlight** in the browser. To find them all, search the project for `[YOUR CONTENT:` (in VS Code: Cmd+Shift+F). Replace the whole bracketed text, brackets included. Also check `<title>`, the footer, and the image `alt` text.

### Library page sections

Each library page has these sections, in order:

1. **Explanation**: what the library is, the core ideas (each an `<h3>` with a code example and its output), common mistakes, and a **Useful functions** table (`<table class="func-table">`, see `numpy.html`).
2. **Tutorial: Worked Class Problem**: the problem box, Setup, Steps, and Result.
3. **Key Takeaways**
4. **Try It Yourself**: the in-browser Python editor.

The **"On this page"** sidebar is built automatically from the `<h2>` and `<h3>` headings, so you never need to edit it.

### Code blocks and expected output

```html
<div class="code-block"><div class="code-label">Python</div><pre><code class="language-python">x = 2 + 2
print(x)</code></pre></div>
<div class="output-block"><div class="code-label">Expected output</div><pre>4</pre></div>
```

- Copy buttons and syntax highlighting are added automatically.
- Inside `<pre>`, write `<` as `&lt;`, `>` as `&gt;`, and `&` as `&amp;`.
- The code starts right after `<code ...>` and ends right before `</code>`. Don't add a line break before the first line of code, or the block will start with an empty line.

### Figures

Save the image in `assets/img/`, then add:

```html
<figure class="output-figure">
  <img src="assets/img/lift-curve.png" alt="Lift coefficient vs. angle of attack">
  <figcaption>Figure 1: Lift curve</figcaption>
</figure>
```

### Adding or removing tutorial steps

Each step is wrapped in `<div class="step"> ... </div>`, with a comment above it marking the start. To add a step, copy a whole step block, paste it after the last one, and change the number and title. To remove a step, delete its block.

## The "Try It Yourself" box

The starter code is the text between the `<script type="text/x-python" class="py-starter">` tags:

```html
<div class="py-runner" data-packages="numpy matplotlib" data-files="">
  <script type="text/x-python" class="py-starter">
# Compute the dynamic pressure q = 0.5 * rho * V**2
import numpy as np

rho = 1.225   # kg/m^3
# TODO: define V and compute q
  </script>
</div>
```

- Write the starter code as normal Python. You don't need to escape anything, and the common indentation is removed automatically. The only text the starter code can't contain is `</script>`.
- **Reset** brings back this starter code.
- **`data-packages`** lists the packages to load. Packages your code imports are also detected and loaded automatically, so this is mostly a preload. Pyodide includes numpy, scipy, pandas, matplotlib, sympy, and [many others](https://pyodide.org/en/stable/usage/packages-in-pyodide.html).
- **`data-files`** lists data files for the exercise. Put the file in `assets/data/` and set `data-files="assets/data/wind_tunnel.csv"`. Students can then use `pd.read_csv("wind_tunnel.csv")`. Separate multiple files with spaces. This needs the site to be served through `http://`, not opened as a file.
- Plots appear below the code, whether or not the code calls `plt.show()`.
- You can put more than one runner on a page. They share one Python session, so variables carry over between runs, like a Jupyter notebook. Reloading the page starts fresh.
- An infinite loop will freeze the browser tab until it's reloaded. It's worth mentioning this to students.

## Adding a new library

1. **Copy** `_library-template.html` to the site root with the library's name, e.g. `sympy.html`.
2. **Fill in** the placeholders, including the `<title>`, the import line, the docs link, `data-packages`, and the "Library N of N" line.
3. **Add it to the top navigation** on every page (`index.html` and each library page). Find this list:
   ```html
   <li><a href="matplotlib.html">Matplotlib</a></li>
   ```
   and add a line below it:
   ```html
   <li><a href="sympy.html">SymPy</a></li>
   ```
   On the new page itself, add `aria-current="page"` to its own link so it's highlighted.
4. **Add a card** to the Libraries grid in `index.html` by copying an existing `<a class="lib-card">` block.
5. **Fix the previous/next links** at the bottom (`<nav class="pager">`) of the new page and of the page that comes before it.
6. Update the "Library N of N" line on the other pages if you want the count to stay accurate.

## Changing the look

Each page loads the CSS and JS files with a version tag, like `style.css?v=2`. After changing a CSS or JS file, raise the number on every page (search for `?v=`) so visitors' browsers fetch the new file instead of an old saved copy.

- Colors and fonts: edit the `:root` block at the top of `assets/css/style.css`. The site is dark; the `--cb-*` and `--tok-*` variables are the code-block colors, with the light set in `:root[data-code="light"]` just below.
- The **Light code / Dark code** button in the header switches code blocks (and the Try It editor) between the two sets. The choice is saved in the visitor's browser.
- Site name: edit the `brand` link in each page's header ("AE Python Guide").

## Publishing on GitHub Pages

1. Create a GitHub repository and push this folder to it.
2. On GitHub, go to **Settings → Pages**, choose **Deploy from a branch**, then select `main` and `/ (root)`.
3. The site will be published at `https://<username>.github.io/<repo>/`.

All links are relative, so the site also works from any other static host or from a subfolder.
