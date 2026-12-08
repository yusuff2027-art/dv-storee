/* D&V STORE — общие скрипты сайта */
(function () {
  "use strict";

  /* ---------- Бургер-меню ---------- */
  var burger = document.querySelector(".burger");
  var mobileNav = document.querySelector(".mobile-nav");
  if (burger && mobileNav) {
    burger.addEventListener("click", function () {
      var open = mobileNav.classList.toggle("open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
      burger.textContent = open ? "✕" : "☰";
    });
  }

  /* ---------- Выпадающее меню «Каталог» ---------- */
  var drop = document.querySelector(".nav__item--drop");
  if (drop) {
    var dropBtn = drop.querySelector(".nav__drop");
    dropBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      var open = drop.classList.toggle("open");
      dropBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.addEventListener("click", function (e) {
      if (!drop.contains(e.target)) {
        drop.classList.remove("open");
        dropBtn.setAttribute("aria-expanded", "false");
      }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        drop.classList.remove("open");
        dropBtn.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* ---------- Подсветка активного пункта меню ---------- */
  var here = location.pathname.replace(/\/+$/, "") || "/index.html";
  document.querySelectorAll(".nav a, .mobile-nav a").forEach(function (a) {
    var href = a.getAttribute("href");
    if (!href) return;
    if (href.indexOf("#") !== -1) return;
    var clean = href.split("#")[0];
    if (clean === here || (here === "/" && clean === "/index.html")) {
      a.style.color = "#d4af37";
    }
  });

  /* ---------- Формы заявки (Spru Forms + Telegram) ---------- */
  var LEAD_API = "https://dvstore-prices.spru.run/api/lead";
  document.querySelectorAll("form[data-spru-form]").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var ok = form.querySelector(".form__ok");
      var err = form.querySelector(".form__err");
      if (err) err.classList.remove("active");
      var body = new URLSearchParams(new FormData(form));
      /* дублируем заявку в Telegram владельца через API приложения с прайсом */
      var lead = {
        name: (form.querySelector('[name="name"]') || {}).value || "",
        phone: (form.querySelector('[name="phone"]') || {}).value || "",
        comment: (form.querySelector('[name="comment"]') || {}).value || "",
        source: (form.querySelector('[name="source"]') || {}).value || "сайт"
      };
      fetch(LEAD_API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(lead)
      }).catch(function () {});
      fetch(form.action, { method: "POST", body: body })
        .then(function (res) {
          if (!res.ok) throw new Error("HTTP " + res.status);
          form.reset();
          if (ok) ok.classList.add("active");
        })
        .catch(function () {
          if (err) {
            err.classList.add("active");
            err.textContent =
              "Не удалось отправить заявку. Позвоните нам: +7 (993) 361-78-29 или напишите в Telegram @DV_STORE_ORDER.";
          }
        });
    });
  });

  /* ---------- Год в подвале ---------- */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });

  /* ---------- Плавная прокрутка для якорей с учётом шапки ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener("click", function (e) {
      var id = a.getAttribute("href");
      if (!id || id === "#") return;
      var el = document.querySelector(id);
      if (!el) return;
      e.preventDefault();
      var top = el.getBoundingClientRect().top + window.pageYOffset - 72;
      window.scrollTo({ top: top, behavior: "smooth" });
    });
  });
})();
