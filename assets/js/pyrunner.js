/* ==========================================================================
   "Try it yourself" — runs Python in the browser with Pyodide.

   Markup (see any library page):
     <div class="py-runner" data-packages="numpy matplotlib" data-files="assets/data/x.csv">
       <script type="text/x-python" class="py-starter">
         # starter code / prompt comments
       </script>
     </div>

   - data-packages (optional): packages to load before running. Imports in the
     student's code are also detected and loaded automatically.
   - data-files (optional): space-separated file paths, copied into Python's
     working folder so e.g. pd.read_csv("x.csv") works.
   Python is downloaded only when a student first clicks Run.
   ========================================================================== */
(function () {
  "use strict";

  var PYODIDE_URL = "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/";

  var pyodidePromise = null;   // shared by every runner on the page
  var activeOutput = null;     // where print() output currently goes
  var flushFigures = null;     // Python function that renders open Matplotlib figures
  var loadedFiles = {};
  var busy = false;

  // Python run once after Matplotlib is loaded: plt.show() draws into the output box.
  var MPL_SETUP = [
    "import io, base64",
    "import matplotlib",
    "matplotlib.use('Agg')",
    "import matplotlib.pyplot as plt",
    "from pyrunner_js import show_png",
    "",
    "def _pyrunner_show(*args, **kwargs):",
    "    for num in plt.get_fignums():",
    "        buf = io.BytesIO()",
    "        plt.figure(num).savefig(buf, format='png', dpi=110, bbox_inches='tight')",
    "        show_png(base64.b64encode(buf.getvalue()).decode('ascii'))",
    "    plt.close('all')",
    "",
    "plt.show = _pyrunner_show"
  ].join("\n");

  // ---------- helpers ----------
  function dedent(text) {
    var lines = text.replace(/\t/g, "    ").split("\n");
    while (lines.length && !lines[0].trim()) lines.shift();
    while (lines.length && !lines[lines.length - 1].trim()) lines.pop();
    var indent = Math.min.apply(null, lines.filter(function (l) { return l.trim(); })
      .map(function (l) { return l.match(/^ */)[0].length; }).concat([Infinity]));
    if (!isFinite(indent)) indent = 0;
    return lines.map(function (l) { return l.slice(indent); }).join("\n") + "\n";
  }

  function appendText(out, text, cls) {
    var span = document.createElement("span");
    span.className = cls;
    span.textContent = text;
    out.appendChild(span);
    out.scrollTop = out.scrollHeight;
  }

  function appendImage(out, b64) {
    var img = document.createElement("img");
    img.src = "data:image/png;base64," + b64;
    img.alt = "Matplotlib figure";
    out.appendChild(img);
  }

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = src;
      s.onload = resolve;
      s.onerror = function () { reject(new Error("Could not download " + src)); };
      document.head.appendChild(s);
    });
  }

  // Hide Pyodide's internal frames so tracebacks look like normal Python.
  function cleanTraceback(msg) {
    var lines = msg.split("\n");
    var i = lines.findIndex(function (l) { return l.indexOf('File "<exec>"') !== -1; });
    if (i > 0) return "Traceback (most recent call last):\n" + lines.slice(i).join("\n");
    return msg;
  }

  function getPyodide(setStatus) {
    if (!pyodidePromise) {
      pyodidePromise = (async function () {
        setStatus("Downloading Python (first run only, may take a few seconds)…");
        await loadScript(PYODIDE_URL + "pyodide.js");
        var py = await window.loadPyodide({ indexURL: PYODIDE_URL });
        py.setStdout({ batched: function (s) { if (activeOutput) appendText(activeOutput, s + "\n", "out-stdout"); } });
        py.setStderr({ batched: function (s) { if (activeOutput) appendText(activeOutput, s + "\n", "out-stderr"); } });
        py.registerJsModule("pyrunner_js", {
          show_png: function (b64) { if (activeOutput) appendImage(activeOutput, b64); }
        });
        py.runPython("import os; os.environ['MPLBACKEND'] = 'AGG'");
        // pandas 2.2 warns on import that Pyarrow isn't installed; it means nothing to students.
        py.runPython("import warnings; warnings.filterwarnings('ignore', message='(?s).*Pyarrow', category=DeprecationWarning)");
        return py;
      })();
      pyodidePromise.catch(function () { pyodidePromise = null; });  // allow retry
    }
    return pyodidePromise;
  }

  async function loadDataFiles(py, el) {
    var files = (el.dataset.files || "").split(/\s+/).filter(Boolean);
    for (var i = 0; i < files.length; i++) {
      var url = files[i];
      if (loadedFiles[url]) continue;
      var res = await fetch(url);
      if (!res.ok) throw new Error("Could not load data file " + url + " (" + res.status + ")");
      var name = url.split("/").pop();
      py.FS.writeFile(name, new Uint8Array(await res.arrayBuffer()));
      loadedFiles[url] = true;
    }
  }

  // ---------- editor (CodeMirror if available, plain textarea otherwise) ----------
  function makeEditor(container, value, onRun) {
    if (window.CodeMirror) {
      var cm = window.CodeMirror(container, {
        value: value,
        mode: "python",
        lineNumbers: true,
        indentUnit: 4,
        tabSize: 4,
        viewportMargin: Infinity,
        extraKeys: {
          "Ctrl-Enter": onRun,
          "Cmd-Enter": onRun,
          "Tab": function (c) {
            if (c.somethingSelected()) c.indentSelection("add");
            else c.replaceSelection("    ", "end");
          },
          "Shift-Tab": function (c) { c.indentSelection("subtract"); }
        }
      });
      return { get: function () { return cm.getValue(); }, set: function (v) { cm.setValue(v); } };
    }
    var ta = document.createElement("textarea");
    ta.className = "py-fallback";
    ta.spellcheck = false;
    ta.value = value;
    ta.setAttribute("aria-label", "Python code editor");
    ta.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); onRun(); }
      else if (e.key === "Tab" && !e.shiftKey) {
        e.preventDefault();
        var s = ta.selectionStart;
        ta.value = ta.value.slice(0, s) + "    " + ta.value.slice(ta.selectionEnd);
        ta.selectionStart = ta.selectionEnd = s + 4;
      }
    });
    container.appendChild(ta);
    return { get: function () { return ta.value; }, set: function (v) { ta.value = v; } };
  }

  // ---------- build one runner ----------
  function setupRunner(el) {
    var starterEl = el.querySelector("script.py-starter");
    var starter = dedent(starterEl ? starterEl.textContent : "");

    el.insertAdjacentHTML("beforeend",
      '<div class="code-label">Python · runs in your browser</div>' +
      '<div class="py-editor"></div>' +
      '<div class="py-toolbar">' +
        '<button type="button" class="btn btn-run">▶ Run</button>' +
        '<button type="button" class="btn btn-reset">↺ Reset</button>' +
        '<span class="py-status" aria-live="polite"></span>' +
        '<span class="py-hint">Ctrl / ⌘ + Enter to run</span>' +
      '</div>' +
      '<div class="py-output-label">Output</div>' +
      '<div class="py-output" role="log" aria-live="polite"></div>');

    var runBtn = el.querySelector(".btn-run");
    var resetBtn = el.querySelector(".btn-reset");
    var status = el.querySelector(".py-status");
    var out = el.querySelector(".py-output");
    var editor = makeEditor(el.querySelector(".py-editor"), starter, run);

    function setStatus(text) { status.textContent = text; }

    async function run() {
      if (busy) return;
      busy = true;
      runBtn.disabled = true;
      out.textContent = "";
      activeOutput = out;
      var code = editor.get();
      var t0 = performance.now();
      try {
        var py = await getPyodide(setStatus);
        setStatus("Loading libraries…");
        var pkgs = (el.dataset.packages || "").split(/\s+/).filter(Boolean);
        if (pkgs.length) await py.loadPackage(pkgs);
        await py.loadPackagesFromImports(code);
        await loadDataFiles(py, el);
        if (!flushFigures && py.loadedPackages.matplotlib) {
          var ns = py.globals.get("dict")();
          py.runPython(MPL_SETUP, { globals: ns });
          flushFigures = ns.get("_pyrunner_show");
        }
        setStatus("Running…");
        await py.runPythonAsync(code);
        if (flushFigures) flushFigures();  // show figures even without plt.show()
        if (!out.childNodes.length) appendText(out, "(no output — use print() to display values)", "out-muted");
        setStatus("Finished in " + ((performance.now() - t0) / 1000).toFixed(1) + " s");
      } catch (err) {
        if (flushFigures) { try { flushFigures(); } catch (e) { /* ignore */ } }
        var msg = String((err && err.message) || err);
        if (!pyodidePromise) msg = "Could not start Python. Check your internet connection and try again.\n\n" + msg;
        appendText(out, cleanTraceback(msg), "out-stderr");
        setStatus("Error");
      } finally {
        busy = false;
        runBtn.disabled = false;
      }
    }

    runBtn.addEventListener("click", run);
    resetBtn.addEventListener("click", function () {
      if (!window.confirm("Reset the editor to the starter code? Your changes will be lost.")) return;
      editor.set(starter);
      out.textContent = "";
      setStatus("");
    });
  }

  document.querySelectorAll(".py-runner").forEach(setupRunner);
})();
