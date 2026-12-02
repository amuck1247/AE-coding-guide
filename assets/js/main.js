/* ==========================================================================
   AE Python Refresher — page behavior
   - Syntax highlighting (Prism.js)
   - Placeholder highlighting for [YOUR CONTENT: ...]
   - Copy buttons on code blocks
   - Mobile menu toggle
   - Light/dark code block toggle ("Code" button in the header)
   - "On this page" contents, built from the page's h2/h3 headings
   ========================================================================== */
(function () {
  "use strict";

  // 1. Syntax highlighting
  if (window.Prism) window.Prism.highlightAll();

  // 2. Highlight placeholders so they are easy to spot in the browser
  var PLACEHOLDER = /\[YOUR CONTENT:[^\]]*\]/g;
  var SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, NOSCRIPT: 1 };

  function highlightPlaceholders(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (node) {
        var p = node.parentNode;
        if (!p || SKIP[p.nodeName] || p.closest(".py-runner")) return NodeFilter.FILTER_REJECT;
        return node.nodeValue.indexOf("[YOUR CONTENT:") !== -1
          ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);

    nodes.forEach(function (node) {
      var text = node.nodeValue, frag = document.createDocumentFragment(), last = 0, m;
      PLACEHOLDER.lastIndex = 0;
      while ((m = PLACEHOLDER.exec(text))) {
        frag.appendChild(document.createTextNode(text.slice(last, m.index)));
        var mark = document.createElement("mark");
        mark.className = "ph";
        mark.textContent = m[0];
        frag.appendChild(mark);
        last = m.index + m[0].length;
      }
      frag.appendChild(document.createTextNode(text.slice(last)));
      node.parentNode.replaceChild(frag, node);
    });
  }
  highlightPlaceholders(document.body);

  // 3. Copy buttons
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (resolve, reject) {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy") ? resolve() : reject(); } catch (e) { reject(e); }
      document.body.removeChild(ta);
    });
  }

  document.querySelectorAll(".code-block").forEach(function (block) {
    var pre = block.querySelector("pre");
    var label = block.querySelector(".code-label");
    if (!pre || !label) return;
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "copy-btn";
    btn.textContent = "Copy";
    btn.setAttribute("aria-label", "Copy code to clipboard");
    btn.addEventListener("click", function () {
      copyText(pre.textContent).then(function () {
        btn.textContent = "Copied!";
        btn.classList.add("copied");
      }, function () {
        btn.textContent = "Press Ctrl+C";
      });
      setTimeout(function () { btn.textContent = "Copy"; btn.classList.remove("copied"); }, 1800);
    });
    label.appendChild(btn);
  });

  // 4. Mobile menu
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  // 5. Light/dark code blocks. The choice is saved in this browser; a small
  //    script in each page's <head> applies it before the page draws.
  var headerInner = document.querySelector(".header-inner");
  if (headerInner) {
    var root = document.documentElement;
    var ct = document.createElement("button");
    ct.type = "button";
    ct.className = "code-toggle";
    var syncToggle = function () {
      var light = root.getAttribute("data-code") === "light";
      ct.innerHTML = '<span class="ct-icon" aria-hidden="true">' + (light ? "☾" : "☀") + '</span>' +
        '<span class="ct-word">' + (light ? "Dark code" : "Light code") + '</span>';
      ct.setAttribute("aria-label", light ? "Switch code blocks to dark" : "Switch code blocks to light");
      ct.title = ct.getAttribute("aria-label");
    };
    ct.addEventListener("click", function () {
      var next = root.getAttribute("data-code") === "light" ? "dark" : "light";
      root.setAttribute("data-code", next);
      try { localStorage.setItem("codeTheme", next); } catch (e) { /* private mode */ }
      syncToggle();
    });
    syncToggle();
    headerInner.appendChild(ct);
  }

  // 6. "On this page" contents
  var tocList = document.getElementById("toc-list");
  var content = document.querySelector(".content");
  if (!tocList || !content) return;

  function slugify(s) {
    return s.toLowerCase().replace(/\[your content:[^\]]*\]/g, "")
      .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "section";
  }

  var headings = Array.prototype.slice.call(content.querySelectorAll("h2, h3"));
  var used = {};
  var currentSub = null;
  var links = [];

  headings.forEach(function (h) {
    if (!h.id) {
      var base = slugify(h.textContent), id = base, n = 2;
      while (used[id] || document.getElementById(id)) id = base + "-" + n++;
      h.id = id;
    }
    used[h.id] = true;

    var li = document.createElement("li");
    var a = document.createElement("a");
    a.href = "#" + h.id;
    a.textContent = h.textContent;
    li.appendChild(a);
    links.push(a);

    if (h.tagName === "H2") {
      tocList.appendChild(li);
      currentSub = document.createElement("ol");
      li.appendChild(currentSub);
    } else if (currentSub) {
      currentSub.appendChild(li);
    } else {
      tocList.appendChild(li);
    }
  });
  tocList.querySelectorAll("ol").forEach(function (ol) { if (!ol.children.length) ol.remove(); });

  // Open on desktop, collapsed on phones
  var details = document.querySelector(".toc details");
  var wide = window.matchMedia("(min-width: 960px)");
  function syncDetails() { if (details) details.open = wide.matches; }
  syncDetails();
  if (wide.addEventListener) wide.addEventListener("change", syncDetails);
  tocList.addEventListener("click", function (e) {
    if (e.target.tagName === "A" && !wide.matches && details) details.open = false;
  });

  // Highlight the section currently being read
  var ticking = false;
  function updateActive() {
    ticking = false;
    var offset = parseInt(getComputedStyle(document.documentElement).getPropertyValue("--header-h"), 10) + 40;
    var active = 0;
    for (var i = 0; i < headings.length; i++) {
      if (headings[i].getBoundingClientRect().top <= offset) active = i; else break;
    }
    links.forEach(function (a, i) { a.classList.toggle("active", i === active); });
  }
  window.addEventListener("scroll", function () {
    if (!ticking) { ticking = true; requestAnimationFrame(updateActive); }
  }, { passive: true });
  updateActive();
})();
