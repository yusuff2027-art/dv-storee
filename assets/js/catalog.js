/* D&V STORE — витрина каталога.
   Данные: актуальный прайс (assets/data/prices.json): свои цены D&V STORE
   и цены московской розницы новых устройств.
   Приоритет: если модель есть в своём прайсе — показываем свою цену.
   Бейджей «цена по рынку» на карточках нет: единая честная сноска о источнике
   цен стоит в шапке раздела и рядом с ценой в модалке.
*/
(function () {
  "use strict";

  var API = window.DV_PRICES_API || "https://dvstore-prices.spru.run/api/prices";
  var SYNC_API = window.DV_PRICES_SYNC_API || "https://dvstore-prices.spru.run/api/sync";
  var PLACEHOLDER = "images/placeholder.svg";

  /* префикс к путям от корня сайта (страницы каталога лежат в /catalog/) */
  var ROOT_PREFIX = (function () {
    var dir = window.location.pathname.replace(/[^/]*$/, "");
    var depth = dir.split("/").length - 2;
    var p = "";
    for (var i = 0; i < depth; i++) p += "../";
    return p;
  })();

  function rootPath(path) {
    if (!path) return "";
    if (/^(https?:)?\/\//.test(path) || path.charAt(0) === "/") return path;
    return ROOT_PREFIX + path;
  }

  var CAT_NAMES = {
    smartfony: "Смартфоны",
    planshety: "Планшеты",
    aksessuary: "Аксессуары",
    bu: "Б/у витрина в салоне"
  };

  var PRODUCTS = [];
  var PHOTOS = {};

  var money = function (n) {
    return Number(n || 0).toLocaleString("ru-RU") + " ₽";
  };

  function normalize(s) {
    return String(s || "").toLowerCase();
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* ---------------------------------------------------------- данные */
  var BRAND_PLACEHOLDERS = {
    apple: "images/brands/apple.svg",
    samsung: "images/brands/samsung.svg",
    xiaomi: "images/brands/xiaomi.svg",
    huawei: "images/brands/huawei.svg",
    honor: "images/brands/honor.svg",
    google: "images/brands/google.svg",
    oneplus: "images/brands/oneplus.svg",
    nothing: "images/brands/nothing.svg",
    realme: "images/brands/realme.svg",
    sony: "images/brands/sony.svg"
  };

  function brandPlaceholder(brand) {
    var slug = String(brand || "").toLowerCase().replace(/[^a-z0-9]/g, "");
    return BRAND_PLACEHOLDERS[slug] || "";
  }

  function adoptItems(rawItems, photos) {
    if (photos) PHOTOS = photos;
    return (rawItems || []).map(function (p) {
      /* б/у витрина живёт в салоне: цены по запросу, в каталог не выводим */
      var cat0 = p.category || p.cat || "";
      var cond0 = String(p.condition || "");
      if (cat0 === "bu" || /б\s*\/\s*у|б\/у|used/i.test(cond0)) return null;
      var source = p.price_source || p.source || "own";
      var photo = p.photo || PHOTOS[p.key] || PHOTOS[p.base_key] || "";
      /* рыночные позиции: только своя картинка или заглушка бренда — чужие фото не показываем */
      if (!photo && source !== "own") photo = brandPlaceholder(p.brand);
      /* свои позиции без фото — тёмная фирменная заглушка в стиле сайта */
      if (!photo) photo = PLACEHOLDER;
      photo = rootPath(photo);
      return {
        brand: p.brand || "",
        model: p.model || "",
        memory: p.memory_label || (p.memory ? p.memory + " ГБ" : ""),
        color: p.color || "",
        price: p.price || 0,
        old_price: p.old_price || 0,
        stock: p.stock || "В наличии",
        cat: p.category || p.cat || "smartfony",
        source: source,
        photo: photo,
        hasPhoto: !!(p.photo || PHOTOS[p.key] || PHOTOS[p.base_key]),
        raw: [p.brand, p.model, p.memory_label, p.color].join(" ")
      };
    }).filter(Boolean);
  }

  function loadInitial() {
    var data = window.DV_CATALOG_DATA;
    /* дополнительные фото каталога (свободные лицензии) — поверх снимка прайса */
    var extra = window.DV_CATALOG_PHOTOS || {};
    if (data && data.items && data.items.length) {
      var photos = {};
      var base = data.photos || window.DV_PHOTOS || {};
      for (var k in base) if (Object.prototype.hasOwnProperty.call(base, k)) photos[k] = base[k];
      for (var e in extra) if (Object.prototype.hasOwnProperty.call(extra, e)) photos[e] = extra[e];
      PRODUCTS = adoptItems(data.items, photos);
      window.DV_PHOTOS = PHOTOS;
      return;
    }
    PRODUCTS = adoptItems(window.DV_PRODUCTS || [], extra);
  }

  /* ---------------------------------------------------------- фильтры */
  function currentFilters() {
    var q = normalize((document.getElementById("q") || {}).value);
    var brand = (document.getElementById("brand") || {}).value || "";
    return { q: q, brand: brand };
  }

  function brandOf(p) {
    if (p.brand) return p.brand;
    var m = normalize(p.model);
    if (m.indexOf("apple") === 0 || m.indexOf("iphone") === 0 || m.indexOf("ipad") === 0) return "Apple";
    if (m.indexOf("samsung") === 0) return "Samsung";
    if (m.indexOf("xiaomi") === 0 || m.indexOf("redmi") === 0 || m.indexOf("poco") === 0) return "Xiaomi";
    if (m.indexOf("honor") === 0) return "Honor";
    if (m.indexOf("google") === 0 || m.indexOf("pixel") === 0) return "Google";
    if (m.indexOf("huawei") === 0) return "Huawei";
    if (m.indexOf("oneplus") === 0) return "OnePlus";
    return "Другие";
  }

  function match(p, f) {
    if (f.brand && brandOf(p) !== f.brand) return false;
    if (!f.q) return true;
    var hay = normalize([p.brand, p.model, p.memory, p.color, p.raw].join(" "));
    return f.q.split(/\s+/).every(function (word) {
      return word && hay.indexOf(word) !== -1;
    });
  }

  function plural(n, one, few, many) {
    var n10 = n % 10, n100 = n % 100;
    if (n10 === 1 && n100 !== 11) return one;
    if (n10 >= 2 && n10 <= 4 && (n100 < 10 || n100 >= 20)) return few;
    return many;
  }

  /* ---------------------------------------------------------- карточка */
  function cardHtml(p) {
    var meta = [p.memory, p.color].filter(Boolean).join(" · ");
    var badges = '<span class="badge badge--stock">' + esc(p.stock || "В наличии") + "</span>";
    var old = p.old_price && p.old_price > p.price
      ? '<span class="product__old">' + money(p.old_price) + "</span>" : "";
    return (
      '<article class="product">' +
      '<img src="' + esc(p.photo) + '" alt="' + esc((p.model + " " + p.memory + " " + p.color).trim()) + '" loading="lazy">' +
      '<div class="product__body">' +
      '<span class="product__brand">' + esc(p.brand || brandOf(p)) + "</span>" +
      '<h3 class="product__title">' + esc(p.model) + "</h3>" +
      '<p class="product__meta">' + esc(meta) + "</p>" +
      '<div class="product__badges">' + badges + "</div>" +
      '<div class="product__price">' + money(p.price) + old + "</div>" +
      '<div class="product__actions">' +
      '<a class="btn btn--gold btn--sm" href="#zayavka" data-request="' + esc(p.model + (p.memory ? " " + p.memory : "")) + '">Заявка</a>' +
      '<a class="btn btn--ghost btn--sm" href="https://t.me/DV_STORE_ORDER" target="_blank" rel="noopener">Telegram</a>' +
      "</div>" +
      "</div></article>"
    );
  }

  function render() {
    var f = currentFilters();
    var containers = document.querySelectorAll("[data-catalog]");
    if (!containers.length) return;

    containers.forEach(function (box) {
      var cat = box.getAttribute("data-catalog");
      var limit = parseInt(box.getAttribute("data-limit") || "0", 10);
      var needPhoto = box.getAttribute("data-require-photo") === "1";
      var all = PRODUCTS.filter(function (p) {
        return (!cat || cat === "all" || p.cat === cat) && match(p, f);
      });
      var list = needPhoto ? all.filter(function (p) { return p.hasPhoto; }) : all;
      var shown = limit ? list.slice(0, limit) : list;
      var counter = box.getAttribute("data-counter-target")
        ? document.getElementById(box.getAttribute("data-counter-target")) : null;
      if (counter) {
        counter.textContent = all.length + " " + plural(all.length, "товар", "товара", "товаров");
      }
      if (!shown.length) {
        box.innerHTML = '<p class="lead">По вашему запросу ничего не нашлось. Позвоните нам — подберём нужное: +7 (993) 361-78-29.</p>';
        return;
      }
      box.innerHTML = shown.map(cardHtml).join("");
    });
  }

  function fillBrands() {
    var select = document.getElementById("brand");
    var bar = document.getElementById("brandbar");
    var brands = {};
    PRODUCTS.forEach(function (p) {
      var b = brandOf(p);
      brands[b] = (brands[b] || 0) + 1;
    });
    var list = Object.keys(brands).sort();
    if (select && !select.dataset.filled) {
      select.dataset.filled = "1";
      list.forEach(function (b) {
        var o = document.createElement("option");
        o.value = b;
        o.textContent = b + " (" + brands[b] + ")";
        select.appendChild(o);
      });
    }
    if (bar && !bar.dataset.filled) {
      bar.dataset.filled = "1";
      list.forEach(function (b) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.textContent = b;
        btn.setAttribute("data-brand", b);
        btn.addEventListener("click", function () {
          bar.querySelectorAll("button").forEach(function (x) { x.classList.remove("active"); });
          btn.classList.add("active");
          if (select) select.value = b;
          render();
        });
        bar.appendChild(btn);
      });
    }
  }

  /* ---------------------------------------------------------- обновление цен */
  function setStatus(text, state) {
    var el = document.getElementById("priceStatus");
    if (!el) return;
    el.textContent = text;
    el.className = "price-status" + (state ? " price-status--" + state : "");
  }

  function refreshPrices(btn) {
    if (btn) btn.disabled = true;
    setStatus("Обновляем цены…", "work");
    var done = function () {
      return fetch(API, { cache: "no-store" })
        .then(function (r) { return r.json(); })
        .then(function (data) {
          if (!data || !data.items || !data.items.length) throw new Error("empty");
          PRODUCTS = adoptItems(data.items, window.DV_PHOTOS || {});
          fillBrands();
          render();
          var when = data.generated || "";
          setStatus("Цены обновлены" + (when ? " (" + when + ")" : "") + ".", "ok");
        })
        .catch(function () {
          setStatus("Не удалось обновить цены — показаны последние загруженные данные. Позвоните: +7 (993) 361-78-29.", "err");
        })
        .then(function () { if (btn) btn.disabled = false; });
    };
    var trigger = function () {
      return fetch(SYNC_API, { method: "POST" })
        .catch(function () { return null; });
    };
    if (navigator.onLine === false) { done(); return; }
    trigger().then(done);
  }

  document.addEventListener("DOMContentLoaded", function () {
    loadInitial();
    if (!PRODUCTS.length) return;
    fillBrands();
    var q = document.getElementById("q");
    if (q) q.addEventListener("input", render);
    var brand = document.getElementById("brand");
    if (brand) brand.addEventListener("change", render);
    document.addEventListener("click", function (ev) {
      var link = ev.target.closest ? ev.target.closest("[data-request]") : null;
      if (!link) return;
      var field = document.getElementById("buyout-comment");
      if (field) {
        field.value = "Хочу " + link.getAttribute("data-request");
        field.focus();
      }
    });
    var btn = document.getElementById("priceRefresh");
    if (btn) btn.addEventListener("click", function () { refreshPrices(btn); });
    render();
    loadLivePrices();
  });

  /* ---------------------------------------------------------- живые цены
     Каталог показывает актуальные цены из приложения-источника:
     ежедневная синхронизация обновляет их без участия человека.
     Если сеть недоступна — остаются последние загруженные данные. */
  function loadLivePrices() {
    if (navigator.onLine === false) return;
    fetch(API, { cache: "no-store" })
      .then(function (r) { return r.json(); })
      .then(function (data) {
        if (!data || !data.items || !data.items.length) return;
        PRODUCTS = adoptItems(data.items, window.DV_PHOTOS || {});
        fillBrands();
        render();
        var when = data.generated || "";
        if (when) setStatus("Цены на " + when + ".", "ok");
      })
      .catch(function () { /* тихо остаются последние данные */ });
  }

  window.DV_CATALOG = {
    render: render,
    money: money,
    CAT_NAMES: CAT_NAMES,
    refresh: refreshPrices,
    get count() { return PRODUCTS.length; }
  };
})();
