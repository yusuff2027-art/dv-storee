/* D&V STORE — базовые анимации: появление при скролле, липкая шапка,
   параллакс фото, счётчики. Свой код, без библиотек. */
(function () {
  "use strict";
  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  root.classList.add("has-motion");
  var SEL = ".section > .wrap > *, .card, .step, .review, .stat, .gal__i, .banner, .cat-card2, .product, .contact-item, .calc, .form, .doc h2, .doc h3, .doc p, .doc ul";
  var io = null;
  if ("IntersectionObserver" in window && !reduce) {
    io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add("is-in");
        io.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
  }
  function mark(el, delay) {
    if (el.dataset.revealDone) return;
    el.dataset.revealDone = "1";
    if (reduce) { el.classList.add("is-in"); return; }
    el.classList.add("reveal");
    if (delay) el.style.setProperty("--d", delay + "ms");
    if (io) io.observe(el); else el.classList.add("is-in");
  }
  function scan(scope) {
    var nodes = (scope || document).querySelectorAll(SEL), groups = {}, i, el, parent, gid;
    for (i = 0; i < nodes.length; i++) {
      el = nodes[i]; parent = el.parentNode;
      if (!parent) continue;
      gid = parent.__dvGid || (parent.__dvGid = "g" + i);
      groups[gid] = (groups[gid] || 0);
      mark(el, Math.min(groups[gid], 6) * 70);
      groups[gid]++;
    }
  }
  scan();
  /* новые карточки каталога (их рисует catalog.js) */
  if (window.MutationObserver) {
    var mo = new MutationObserver(function (muts) {
      muts.forEach(function (m) {
        Array.prototype.forEach.call(m.addedNodes, function (n) {
          if (n.nodeType === 1) scan(n.parentNode || n);
        });
      });
    });
    mo.observe(document.body, { childList: true, subtree: true });
  }
  /* липкая шапка: уплотнение и уход вверх при скролле вниз */
  var header = document.querySelector(".header"), last = 0, ticking = false;
  function parallax() {
    var items = document.querySelectorAll("[data-parallax]");
    if (!items.length) return;
    var vh = window.innerHeight || 800;
    Array.prototype.forEach.call(items, function (el) {
      var r = el.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      var k = parseFloat(el.getAttribute("data-parallax")) || 0.12;
      var mid = r.top + r.height / 2 - vh / 2;
      el.style.setProperty("--py", (-mid * k).toFixed(1) + "px");
    });
  }
  function onScroll() {
    if (header) {
      var y = window.pageYOffset || document.documentElement.scrollTop;
      header.classList.toggle("is-compact", y > 40);
      if (y > 260 && y > last + 6) header.classList.add("is-hidden");
      else if (y < last - 6 || y < 120) header.classList.remove("is-hidden");
      last = y;
    }
    parallax();
    ticking = false;
  }
  window.addEventListener("scroll", function () {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(onScroll);
  }, { passive: true });
  onScroll();
  /* счётчики: анимируем только уже существующие числа */
  var counters = document.querySelectorAll("[data-count]");
  if (counters.length) {
    if (reduce || !io) {
      Array.prototype.forEach.call(counters, function (el) { el.textContent = el.getAttribute("data-count"); });
    } else {
      var cio = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting) return;
          var el = e.target, target = parseFloat(el.getAttribute("data-count")) || 0;
          var suffix = el.getAttribute("data-suffix") || "", t0 = null, dur = 1100;
          function step(ts) {
            if (t0 === null) t0 = ts;
            var p = Math.min((ts - t0) / dur, 1);
            el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + suffix;
            if (p < 1) window.requestAnimationFrame(step);
          }
          window.requestAnimationFrame(step);
          cio.unobserve(el);
        });
      }, { threshold: 0.5 });
      Array.prototype.forEach.call(counters, function (el) { cio.observe(el); });
    }
  }
})();
