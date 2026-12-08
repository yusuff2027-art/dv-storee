/* D&V STORE — «живые» блоки: слайдер фонов в хиро, карусель галереи,
   разбивка заголовков по словам, бегущая строка брендов. Свой код. */
(function () {
  "use strict";
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* --- слайдер фонов в хиро (точки + автопрокрутка) --- */
  var slides = document.querySelectorAll(".hero__slide");
  var dots = document.querySelector(".hero__dots");
  var cur = 0, timer = null;
  var restart = function () {
    if (timer) clearInterval(timer);
    timer = setInterval(function () { show(cur + 1); }, 6000);
  };
  function show(i) {
    cur = (i + slides.length) % slides.length;
    Array.prototype.forEach.call(slides, function (s, k) { s.classList.toggle("is-active", k === cur); });
    Array.prototype.forEach.call(dots ? dots.children : [], function (b, k) {
      b.classList.toggle("is-active", k === cur);
      b.setAttribute("aria-selected", k === cur ? "true" : "false");
    });
  }
  if (slides.length > 1 && dots) {
    Array.prototype.forEach.call(slides, function (s, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.setAttribute("aria-label", "Фон " + (i + 1));
      b.addEventListener("click", function () { show(i); restart(); });
      dots.appendChild(b);
    });
    show(0);
    if (!reduce) restart();
  }

  /* --- заголовки: появление по словам --- */
  var heads = document.querySelectorAll(".hero h1, .section h2, .ph h2");
  if (heads.length && !reduce) {
    function splitNode(node) {
      if (node.nodeType === 3) {
        var parts = node.textContent.split(/(\s+)/), frag = document.createDocumentFragment();
        parts.forEach(function (w) {
          if (!w.trim()) { frag.appendChild(document.createTextNode(w)); return; }
          var s = document.createElement("span");
          s.className = "w";
          s.textContent = w;
          frag.appendChild(s);
        });
        node.parentNode.replaceChild(frag, node);
        return;
      }
      if (node.nodeType !== 1 || node.tagName === "SCRIPT" || node.tagName === "STYLE") return;
      Array.prototype.slice.call(node.childNodes).forEach(splitNode);
    }
    Array.prototype.forEach.call(heads, function (h) {
      if (h.querySelector(".w")) return;
      h.classList.add("w-split");
      Array.prototype.slice.call(h.childNodes).forEach(splitNode);
      var ws = h.querySelectorAll(".w"), i;
      for (i = 0; i < ws.length; i++) ws[i].style.setProperty("--d", Math.min(i, 12) * 45 + "ms");
    });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add("is-in");
        io.unobserve(e.target);
      });
    }, { threshold: 0.2 });
    Array.prototype.forEach.call(heads, function (h) { io.observe(h); });
  }

  /* --- карусель: прокрутка ленты кнопками --- */
  var tracks = document.querySelectorAll("[data-carousel]");
  Array.prototype.forEach.call(tracks, function (track) {
    var nav = track.parentNode.querySelector("[data-carousel-nav]");
    if (!nav) return;
    var prev = nav.querySelector("[data-carousel-prev]"), next = nav.querySelector("[data-carousel-next]");
    function step(dir) {
      var item = track.querySelector(".carousel__item");
      var w = item ? item.getBoundingClientRect().width + 16 : 320;
      track.scrollBy({ left: dir * w * 2, behavior: reduce ? "auto" : "smooth" });
    }
    if (prev) prev.addEventListener("click", function () { step(-1); });
    if (next) next.addEventListener("click", function () { step(1); });
  });

  /* --- бегущая строка: дублируем ряд для бесшовности --- */
  var rows = document.querySelectorAll(".marquee__row");
  Array.prototype.forEach.call(rows, function (row) {
    if (row.dataset.dup) return;
    row.dataset.dup = "1";
    var clone = row.cloneNode(true);
    clone.setAttribute("aria-hidden", "true");
    row.parentNode.appendChild(clone);
  });

  /* --- плавный скролл к якорям с учётом шапки --- */
  document.addEventListener("click", function (e) {
    var a = e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (!a) return;
    var id = a.getAttribute("href");
    if (!id || id === "#") return;
    var t = document.querySelector(id);
    if (!t) return;
    e.preventDefault();
    var top = t.getBoundingClientRect().top + window.pageYOffset - 72;
    window.scrollTo({ top: top, behavior: reduce ? "auto" : "smooth" });
  });
})();
