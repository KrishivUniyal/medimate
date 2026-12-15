
(function () {
  var VIEWS = ["home", "recognition"];
  var HOME_ANCHORS = ["problem", "app", "screens"];
  var header = document.getElementById("top");
  var burger = document.getElementById("burger");
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- pages ---------- */
  function show(name) {
    if (name === "about") name = "recognition";
    var anchor = HOME_ANCHORS.indexOf(name) !== -1 ? name : null;
    if (anchor) name = "home";
    if (VIEWS.indexOf(name) === -1) name = "home";
    document.querySelectorAll(".view").forEach(function (v) { v.classList.toggle("active", v.dataset.view === name); });
    document.querySelectorAll(".menu a").forEach(function (a) {
      if (a.getAttribute("href") === "#" + name) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    header.classList.remove("open"); burger.setAttribute("aria-expanded", "false");
    if (anchor) {
      var t = document.getElementById(anchor);
      var top = t.getBoundingClientRect().top + window.scrollY - header.offsetHeight;
      window.scrollTo({ top: top, behavior: reduce ? "auto" : "smooth" });
    } else window.scrollTo(0, 0);
    requestAnimationFrame(function () { observeAll(); drawWires(); });
  }
  function current() { return (location.hash || "#home").slice(1); }
  window.addEventListener("hashchange", function () { show(current()); });

  burger.addEventListener("click", function () {
    var open = header.classList.toggle("open");
    burger.setAttribute("aria-expanded", open ? "true" : "false");
  });
  window.addEventListener("scroll", function () { header.classList.toggle("scrolled", window.scrollY > 8); }, { passive: true });

  // In-page links scroll without changing the page
  document.addEventListener("click", function (e) {
    var a = e.target.closest("a[data-scroll]");
    if (!a) return;
    var t = document.getElementById(a.getAttribute("href").slice(1));
    if (!t) return;
    e.preventDefault();
    t.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: a.closest(".story-list") ? "center" : "start" });
  });

  /* ---------- count-up numbers ---------- */
  function countUp(el) {
    if (el.dataset.done) return; el.dataset.done = 1;
    var to = parseFloat(el.dataset.count), dec = parseInt(el.dataset.dec || "0", 10);
    if (reduce) { el.textContent = to.toFixed(dec); return; }
    var t0 = null, dur = 1400;
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = (to * e).toFixed(dec);
      if (p < 1) requestAnimationFrame(step);
    }
    el.textContent = (0).toFixed(dec);
    requestAnimationFrame(step);
  }

  /* ---------- 100 dots ---------- */
  var dots = document.getElementById("dots");
  if (dots) for (var i = 0; i < 100; i++) dots.appendChild(document.createElement("b"));
  function lightDots() {
    var bs = dots.querySelectorAll("b");
    for (var j = 0; j < 7; j++) (function (k) { setTimeout(function () { bs[k].classList.add("on"); }, reduce ? 0 : 200 + k * 160); })(j);
  }

  /* ---------- reveal on scroll ---------- */
  var io = "IntersectionObserver" in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      var el = en.target;
      el.classList.add("in");
      el.querySelectorAll && el.querySelectorAll("[data-count]").forEach(countUp);
      if (el.matches("[data-count]")) countUp(el);
      el.querySelectorAll && el.querySelectorAll("[data-w]").forEach(function (b) { b.style.width = b.dataset.w + "%"; });
      if (el.dataset.viz === "dots") lightDots();
      io.unobserve(el);
    });
  }, { threshold: 0.3 }) : null;

  function observeAll() {
    var els = document.querySelectorAll(".view.active .rv, .view.active .pcell, .view.active .fact, .view.active #rxcard");
    els.forEach(function (el) {
      if (el.dataset.seen) return; el.dataset.seen = 1;
      if (io) io.observe(el); else { el.classList.add("in"); }
    });
  }

  /* ---------- story list follows the cards ---------- */
  var cards = document.querySelectorAll(".scard");
  var items = document.querySelectorAll("#storyList li");
  if ("IntersectionObserver" in window) {
    var so = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var idx = Array.prototype.indexOf.call(cards, en.target);
        items.forEach(function (li, k) { li.classList.toggle("on", k === idx); });
      });
    }, { rootMargin: "-45% 0px -45% 0px" });
    cards.forEach(function (c) { so.observe(c); });
  }

  /* ---------- audience tabs ---------- */
  var tabs = document.querySelectorAll(".tab");
  tabs.forEach(function (t, k) {
    t.addEventListener("click", function () { selectTab(k); });
    t.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); selectTab((k + 1) % tabs.length, true); }
      if (e.key === "ArrowLeft") { e.preventDefault(); selectTab((k - 1 + tabs.length) % tabs.length, true); }
    });
  });
  function selectTab(k, focus) {
    tabs.forEach(function (t, j) {
      var on = j === k, p = document.getElementById(t.getAttribute("aria-controls"));
      t.setAttribute("aria-selected", on ? "true" : "false"); t.tabIndex = on ? 0 : -1;
      p.classList.toggle("on", on); p.hidden = !on;
    });
    if (focus) tabs[k].focus();
  }
  selectTab(0);

  /* ---------- hub wires with travelling dots ---------- */
  var NS = "http://www.w3.org/2000/svg";
  function drawWires() {
    var hub = document.getElementById("hub"), svg = document.getElementById("wires"), core = document.getElementById("core");
    if (!hub || !hub.offsetParent || getComputedStyle(svg).display === "none") return;
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    var hb = hub.getBoundingClientRect(), cb = core.getBoundingClientRect();
    svg.setAttribute("viewBox", "0 0 " + hb.width + " " + hb.height);
    var cx = cb.left - hb.left + cb.width / 2, cy = cb.top - hb.top + cb.height / 2;
    hub.querySelectorAll(".node").forEach(function (n, k) {
      var b = n.getBoundingClientRect(), left = n.dataset.n === "l";
      var x = left ? b.right - hb.left : b.left - hb.left, y = b.top - hb.top + b.height / 2;
      var ex = left ? cx - cb.width / 2 : cx + cb.width / 2;
      var mx = (x + ex) / 2;
      var d = left ? "M" + x + " " + y + " C " + mx + " " + y + ", " + mx + " " + cy + ", " + ex + " " + cy
                   : "M" + ex + " " + cy + " C " + mx + " " + cy + ", " + mx + " " + y + ", " + x + " " + y;
      var p = document.createElementNS(NS, "path"); p.setAttribute("d", d); svg.appendChild(p);
      if (reduce) return;
      var c = document.createElementNS(NS, "circle"); c.setAttribute("r", "3.5");
      var m = document.createElementNS(NS, "animateMotion");
      m.setAttribute("dur", (2.4 + k * 0.37) + "s"); m.setAttribute("repeatCount", "indefinite");
      m.setAttribute("begin", "0s"); m.setAttribute("path", d);
      c.appendChild(m); svg.appendChild(c);
    });
  }
  var rt; window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(drawWires, 150); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(drawWires);

  // Clicking a link to the page you're already on still scrolls there
  document.addEventListener("click", function (e) {
    var a = e.target.closest('a[href^="#"]:not([data-scroll])');
    if (a && a.getAttribute("href") === location.hash) { e.preventDefault(); show(current()); }
  });

  show(current());
})();

/* loading screen: show the turning logo, then reveal the page */
(function () {
  var t0 = Date.now(), gone = false;
  function hide() {
    if (gone) return; gone = true;
    var wait = Math.max(0, 1400 - (Date.now() - t0));
    setTimeout(function () {
      var l = document.getElementById("loader");
      if (l) { l.classList.add("done"); setTimeout(function () { l.remove(); }, 600); }
      document.body.classList.remove("loading");
      var sc = document.querySelector(".scene"); if (sc) sc.classList.add("go");
    }, wait);
  }
  if (document.readyState === "complete") hide(); else window.addEventListener("load", hide);
  setTimeout(hide, 4000);
})();
