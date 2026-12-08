/* D&V STORE — интерактивная витрина каталога: модалка вариантов + фильтры.
   Без внешних CDN. Работает на страницах каталога (catalog/*.html), кроме bu.html. */
(function () {
  'use strict';

  /* Каталог (фильтры) может отсутствовать — тогда работает только модалка. */
  var catalog = document.querySelector('[data-lp-catalog]');
  var grid = catalog ? catalog.querySelector('[data-lp-grid]')
                     : document.querySelector('[data-lp-grid]');
  if (!grid) return;

  var dataEl = document.getElementById('lp-variants');
  var DATA = {};
  try { DATA = dataEl ? JSON.parse(dataEl.textContent) : {}; } catch (e) { DATA = {}; }

  var TG_ORDER = 'https://t.me/DV_STORE_ORDER';

  /* Подпись памяти: "12/256 ГБ" -> "256 ГБ" (накопитель), ОЗУ отдельно. */
  var MEM_LABEL = {};
  Object.keys(DATA).forEach(function (id) {
    (DATA[id].v || []).forEach(function (v) {
      if (v.m && !MEM_LABEL[v.m]) {
        MEM_LABEL[v.m] = (v.d || v.m) + (v.r ? ' · ' + v.r : '');
      }
    });
  });
  function memLabel(m) { return MEM_LABEL[m] || m; }

  /* ---------- утилиты ---------- */
  function q(sel, root) { return (root || document).querySelector(sel); }
  function qa(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function money(n) {
    var s = String(Math.round(n || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    return s + '\u00a0\u20bd';
  }
  function plural(n, one, few, many) {
    var n10 = n % 10, n100 = n % 100;
    if (n10 === 1 && n100 !== 11) return one;
    if (n10 >= 2 && n10 <= 4 && (n100 < 10 || n100 >= 20)) return few;
    return many;
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function tgLink(text) {
    return TG_ORDER + '?text=' + encodeURIComponent(text);
  }

  /* ---------- карточки ---------- */
  var cards = qa('.lp-card[data-lp-id]', grid);
  if (!cards.length) return;

  cards.forEach(function (c) {
    var id = c.getAttribute('data-lp-id');
    var m = DATA[id];
    if (!m) return;
    c.setAttribute('role', 'button');
    c.setAttribute('tabindex', '0');
    c.setAttribute('aria-label', 'Варианты: ' + (m.t || ''));
  });

  /* ---------- состояние фильтров ---------- */
  var state = { brand: null, mem: null, sort: 'default', per: 20, page: 1 };

  function memList(card) {
    return (card.getAttribute('data-lp-mem') || '').split('|').filter(Boolean);
  }
  function cardPrice(card) {
    return parseInt(card.getAttribute('data-lp-price-min') || '0', 10) || 0;
  }
  function cardBrand(card) {
    return card.getAttribute('data-lp-brand') || '';
  }

  function matches(card, skip) {
    if (skip !== 'brand' && state.brand && cardBrand(card) !== state.brand) return false;
    if (skip !== 'mem' && state.mem && memList(card).indexOf(state.mem) === -1) return false;
    return true;
  }

  /* ---------- фильтры: чипы ---------- */
  var brandBox = q('[data-lp-brands]');
  var memBox = q('[data-lp-mems]');
  var sortSel = q('[data-lp-sort]');
  var perSel = q('[data-lp-per]');
  var countEl = q('[data-lp-count]');
  var pagerBox = q('[data-lp-pager]');
  var resetBtn = q('[data-lp-reset]');
  var emptyEl = q('[data-lp-empty]');

  var BRAND_LIMIT = 10;
  var brandsExpanded = false;

  function uniq(list) {
    var seen = {}, out = [];
    list.forEach(function (v) {
      if (v && !seen[v]) { seen[v] = 1; out.push(v); }
    });
    return out;
  }

  function allBrands() {
    return uniq(cards.map(cardBrand)).filter(Boolean).sort(function (a, b) {
      return a.localeCompare(b, 'ru');
    });
  }

  function allMems() {
    var vals = [];
    cards.forEach(function (c) { vals = vals.concat(memList(c)); });
    vals = uniq(vals);
    vals.sort(function (a, b) {
      var na = parseInt(String(a).split('/').pop(), 10) || 0;
      var nb = parseInt(String(b).split('/').pop(), 10) || 0;
      if (na && nb) return na - nb;
      if (na) return -1;
      if (nb) return 1;
      return a.localeCompare(b, 'ru');
    });
    return vals;
  }

  function chipBtn(label, active, extra) {
    return '<button type="button" class="lp-chip' + (active ? ' is-active' : '') + '"' +
      (extra || '') + '>' + label + '</button>';
  }

  function renderBrandChips() {
    if (!brandBox) return;
    var list = allBrands();
    var shown = brandsExpanded ? list : list.slice(0, BRAND_LIMIT);
    var html = shown.map(function (b) {
      var n = cards.filter(function (c) { return cardBrand(c) === b && matches(c, 'brand'); }).length;
      return chipBtn(esc(b) + ' <span class="lp-chip__n">' + n + '</span>',
        state.brand === b, ' data-lp-brand="' + esc(b) + '"');
    }).join('');
    if (state.brand && list.indexOf(state.brand) === -1) {
      html = chipBtn(esc(state.brand) + ' <span class="lp-chip__n">' +
        cards.filter(function (c) { return cardBrand(c) === state.brand; }).length + '</span>',
        true, ' data-lp-brand="' + esc(state.brand) + '"') + html;
    }
    if (list.length > BRAND_LIMIT) {
      html += '<button type="button" class="lp-chip lp-chip--more" data-lp-more>' +
        (brandsExpanded ? 'Свернуть' : 'Ещё ' + (list.length - BRAND_LIMIT)) + '</button>';
    }
    if (state.brand) {
      html += '<button type="button" class="lp-chip lp-chip--reset" data-lp-clearbrand>Сбросить бренд</button>';
    }
    brandBox.innerHTML = html;
  }

  function renderMemChips() {
    if (!memBox) return;
    var list = allMems();
    if (!list.length) { memBox.innerHTML = ''; return; }
    memBox.innerHTML = list.map(function (m) {
      var n = cards.filter(function (c) { return memList(c).indexOf(m) !== -1 && matches(c, 'mem'); }).length;
      return chipBtn(esc(memLabel(m)) + ' <span class="lp-chip__n">' + n + '</span>',
        state.mem === m, ' data-lp-mem="' + esc(m) + '"');
    }).join('');
  }

  /* ---------- сортировка / пагинация ---------- */
  function sortCards() {
    var ordered = cards.slice();
    if (state.sort === 'asc') {
      ordered.sort(function (a, b) {
        var d = cardPrice(a) - cardPrice(b);
        if (d) return d;
        var ta = q('.lp-card__title', a), tb = q('.lp-card__title', b);
        return (ta ? ta.textContent : '').localeCompare(tb ? tb.textContent : '', 'ru');
      });
    } else if (state.sort === 'desc') {
      ordered.sort(function (a, b) {
        var d = cardPrice(b) - cardPrice(a);
        if (d) return d;
        var ta = q('.lp-card__title', a), tb = q('.lp-card__title', b);
        return (ta ? ta.textContent : '').localeCompare(tb ? tb.textContent : '', 'ru');
      });
    }
    ordered.forEach(function (c) { grid.appendChild(c); });
  }

  function renderPager(total, pages) {
    if (!pagerBox) return;
    if (pages <= 1) { pagerBox.innerHTML = ''; return; }
    var html = '<button type="button" class="lp-page" data-lp-page="prev"' +
      (state.page <= 1 ? ' disabled' : '') + '>←</button>';
    for (var i = 1; i <= pages; i++) {
      if (pages > 9 && i !== 1 && i !== pages && Math.abs(i - state.page) > 1) {
        if (i === 2 || i === pages - 1) html += '<span class="lp-page__gap">…</span>';
        continue;
      }
      html += '<button type="button" class="lp-page' + (i === state.page ? ' is-active' : '') +
        '" data-lp-page="' + i + '">' + i + '</button>';
    }
    html += '<button type="button" class="lp-page" data-lp-page="next"' +
      (state.page >= pages ? ' disabled' : '') + '>→</button>';
    pagerBox.innerHTML = html;
  }

  function apply() {
    var visible = cards.filter(function (c) { return matches(c, null); });
    sortCards();
    var total = visible.length;
    var pages = Math.max(1, Math.ceil(total / state.per));
    if (state.page > pages) state.page = pages;
    if (state.page < 1) state.page = 1;
    var from = (state.page - 1) * state.per;
    var slice = visible.slice(from, from + state.per);

    cards.forEach(function (c) {
      c.hidden = slice.indexOf(c) === -1;
    });
    if (emptyEl) emptyEl.hidden = total !== 0;

    if (countEl) {
      if (!total) {
        countEl.textContent = 'По выбранным фильтрам моделей нет';
      } else {
        var a = from + 1, b = Math.min(from + state.per, total);
        countEl.textContent = a + '–' + b + ' из ' + total + ' ' +
          plural(total, 'модели', 'моделей', 'моделей');
      }
    }
    renderPager(total, pages);
    renderBrandChips();
    renderMemChips();
  }

  /* ---------- обработчики фильтров ---------- */
  if (brandBox) {
    brandBox.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-lp-brand]');
      if (btn) {
        var b = btn.getAttribute('data-lp-brand');
        state.brand = (state.brand === b) ? null : b;
        state.page = 1;
        apply();
        return;
      }
      if (e.target.closest('[data-lp-more]')) {
        brandsExpanded = !brandsExpanded;
        renderBrandChips();
        return;
      }
      if (e.target.closest('[data-lp-clearbrand]')) {
        state.brand = null;
        state.page = 1;
        apply();
      }
    });
  }
  if (memBox) {
    memBox.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-lp-mem]');
      if (!btn) return;
      var m = btn.getAttribute('data-lp-mem');
      state.mem = (state.mem === m) ? null : m;
      state.page = 1;
      apply();
    });
  }
  if (sortSel) {
    sortSel.addEventListener('change', function () {
      state.sort = sortSel.value;
      state.page = 1;
      apply();
    });
  }
  if (perSel) {
    perSel.addEventListener('change', function () {
      state.per = parseInt(perSel.value, 10) || 20;
      state.page = 1;
      apply();
    });
  }
  if (resetBtn) {
    resetBtn.addEventListener('click', function () {
      state.brand = null; state.mem = null; state.sort = 'default';
      state.per = 20; state.page = 1;
      if (sortSel) sortSel.value = 'default';
      if (perSel) perSel.value = '20';
      apply();
    });
  }
  if (pagerBox) {
    pagerBox.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-lp-page]');
      if (!btn || btn.disabled) return;
      var v = btn.getAttribute('data-lp-page');
      if (v === 'prev') state.page = Math.max(1, state.page - 1);
      else if (v === 'next') state.page = state.page + 1;
      else state.page = parseInt(v, 10) || 1;
      apply();
      var top = catalog.getBoundingClientRect().top + window.pageYOffset - 80;
      window.scrollTo({ top: top, behavior: 'smooth' });
    });
  }

  /* ================= модалка вариантов ================= */
  var modal = document.getElementById('lp-modal');
  if (!modal) return;
  var mImg = q('[data-lp-img]', modal);
  var mBrand = q('[data-lp-modal-brand]', modal);
  var mTitle = q('[data-lp-title]', modal);
  var mSub = q('[data-lp-sub]', modal);
  var mPrice = q('[data-lp-price]', modal);
  var mBadge = q('[data-lp-badge]', modal);
  var mMems = q('[data-lp-modal-mems]', modal);
  var mColors = q('[data-lp-modal-colors]', modal);
  var mFacts = q('[data-lp-facts]', modal);
  var mOrder = q('[data-lp-order]', modal);
  var mMemGroup = q('[data-lp-memgroup]', modal);
  var mColorGroup = q('[data-lp-colorgroup]', modal);

  var current = null;
  var selMem = null;
  var selColor = null;

  function distinctMems(m) {
    var out = [], seen = {};
    m.v.forEach(function (v) {
      if (v.m && !seen[v.m]) { seen[v.m] = 1; out.push(v.m); }
    });
    return out;
  }
  function distinctColors(m) {
    /* Цвета модели: из всех известных записей этой модели (в т.ч. других
       объёмов памяти). Пусто — цвета уточняются в салоне. */
    var out = [], seen = {};
    (m.cs || []).forEach(function (c) {
      if (c && c.c && !seen[c.c]) { seen[c.c] = 1; out.push(c); }
    });
    m.v.forEach(function (v) {
      if (v.c && !seen[v.c]) { seen[v.c] = 1; out.push({ c: v.c, ch: v.ch }); }
    });
    return out;
  }

  function renderModalChips() {
    var m = current;
    var mems = distinctMems(m);
    if (mMems) {
      mMems.innerHTML = mems.map(function (mm) {
        return chipBtn(esc(memLabel(mm)), selMem === mm, ' data-lp-m="' + esc(mm) + '"');
      }).join('');
      if (mMemGroup) mMemGroup.hidden = mems.length === 0;
      if (m.bu && !mems.length && mMemGroup) mMemGroup.hidden = true;
    }
    var cols = distinctColors(m);
    if (mColors) {
      if (!cols.length) {
        /* Цветов в наших данных нет — честно показываем это, выбор памяти
           и кнопка заказа продолжают работать. */
        mColors.innerHTML = '<span class="lp-color lp-color--unknown">Цвет уточняется в салоне</span>';
      } else {
        mColors.innerHTML = cols.map(function (v) {
          return '<button type="button" class="lp-color' + (selColor === v.c ? ' is-active' : '') +
            '" data-lp-c="' + esc(v.c) + '"><span class="lp-color__dot" style="background:' +
            esc(v.ch || '#8d8d93') + '"></span><span class="lp-color__name">' + esc(v.c) + '</span></button>';
        }).join('');
      }
      if (mColorGroup) mColorGroup.hidden = false;
    }
  }

  /* Выбор пользователя (память, цвет) не меняем молча: он остаётся в чипах.
     Возвращаем вариант для показа и признак точного совпадения. */
  function pickVariant(m) {
    var byBoth = null, byMem = null, byColor = null;
    m.v.forEach(function (v) {
      if (selMem && v.m === selMem) {
        if (!byMem) byMem = v;
        if (selColor && v.c === selColor && !byBoth) byBoth = v;
      }
      if (selColor && v.c === selColor && !byColor) byColor = v;
    });
    if (byBoth) return { v: byBoth, exact: true };
    if (byMem) return { v: byMem, exact: false };
    if (byColor) return { v: byColor, exact: false };
    var first = m.v[0] || { m: '', c: '' };
    selMem = first.m || selMem;
    selColor = first.c || selColor;
    return { v: first, exact: false };
  }

  /* Точная ли пара (память, цвет) есть в наших данных. */
  function exactPair(m) {
    if (!selMem || !selColor) return false;
    return m.v.some(function (v) { return v.m === selMem && v.c === selColor; });
  }

  function renderModal() {
    var m = current;
    if (!m) return;
    var picked = pickVariant(m);
    var v = picked.v;
    if (mImg) {
      mImg.src = v.i || '../images/placeholder.svg';
      mImg.alt = m.t || '';
    }
    if (mBrand) mBrand.textContent = m.b || '';
    if (mTitle) mTitle.textContent = m.t || '';
    var noColor = !distinctColors(m).length;
    if (mSub) {
      var parts = [];
      var memTxt = selMem ? memLabel(selMem) : (v.d || v.m || '');
      if (memTxt) parts.push(memTxt + (selMem ? '' : (v.r ? ' · ' + v.r : '')));
      if (noColor) parts.push('цвет уточняется в салоне');
      else if (selColor) parts.push('цвет: ' + selColor);
      else if (v.c) parts.push('цвет: ' + v.c);
      mSub.textContent = parts.join(', ');
    }
    if (mPrice) {
      if (m.bu) {
        mPrice.textContent = 'Цена по запросу';
      } else if (!picked.exact && selColor && !noColor) {
        mPrice.textContent = 'Цена уточняется в салоне';
      } else {
        mPrice.textContent = v.p ? money(v.p) : 'Цена по запросу';
      }
    }
    var market = m.mkt === true;
    // Короткая пометка о ценах показывается в модалке всегда (кроме б/у):
    // это единственное честное упоминание источника цен, без плашек на карточках.
    if (mBadge) mBadge.hidden = !!m.bu;
    if (mFacts) {
      var facts = [];
      if (noColor) {
        facts.push('Цвет уточняется в салоне, наличие — у менеджера.');
      }
      if (!m.bu && !picked.exact && selColor && !noColor) {
        facts.push('Точную цену этой позиции (память, цвет) подтверждает менеджер в салоне.');
      }
      if (m.bu) {
        facts.push('Б/у техника: цена, комплект и состояние — по запросу, подтверждает менеджер в салоне.');
        facts.push('Гарантия на б/у технику — 6 месяцев, работаем по договору.');
      } else if (market) {
        facts.push('Цена по московской рознице. Итоговую цену и наличие подтверждает менеджер в салоне.');
        facts.push('Гарантия и комплектация уточняются в салоне.');
      } else {
        facts.push('Цена D&amp;V STORE на позицию ' + (v.m ? ((v.d || v.m) + (v.r ? ' ' + v.r : '')) : '') + (v.c ? ', ' + v.c : '') + '.');
        facts.push('Гарантия 12 месяцев на новую технику D&amp;V.');
      }
      facts.push('Доставка по Москве (в пределах МКАД) — 1 000 ₽.');
      facts.push('Самовывоз из салона (Профсоюзная, 109 к.2) — бесплатно.');
      facts.push('Ежедневно 10:00–22:00.');
      mFacts.innerHTML = facts.map(function (f) { return '<li>' + f + '</li>'; }).join('');
    }
    if (mOrder) {
      var txt = 'Здравствуйте! Хочу ' + (m.t || '') +
        (memTxt ? ' ' + memTxt + (selMem ? '' : (v.r ? ' ' + v.r : '')) : '') +
        (selColor ? ' ' + selColor : (v.c ? ' ' + v.c : '')) +
        (picked.exact && v.p ? ' (цена ' + money(v.p) + ')' : '');
      mOrder.href = tgLink(txt);
      mOrder.setAttribute('data-lp-order-text', txt);
    }
    renderModalChips();
  }

  function openModal(id) {
    var m = DATA[id];
    if (!m) return;
    current = m;
    var first = m.v[0] || { m: '', c: '' };
    selMem = first.m || null;
    selColor = first.c || null;
    modal.hidden = false;
    modal.classList.add('is-open');
    document.documentElement.classList.add('lp-modal-open');
    renderModal();
    var close = q('[data-lp-close]', modal);
    if (close) close.focus();
  }

  function closeModal() {
    modal.hidden = true;
    modal.classList.remove('is-open');
    document.documentElement.classList.remove('lp-modal-open');
    current = null;
  }

  grid.addEventListener('click', function (e) {
    if (e.target.closest('a')) return;
    var card = e.target.closest('.lp-card[data-lp-id]');
    if (!card) return;
    openModal(card.getAttribute('data-lp-id'));
  });
  grid.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' && e.key !== ' ' && e.key !== 'Spacebar') return;
    if (e.target.closest('a')) return;
    var card = e.target.closest('.lp-card[data-lp-id]');
    if (!card) return;
    e.preventDefault();
    openModal(card.getAttribute('data-lp-id'));
  });

  if (mMems) {
    mMems.addEventListener('click', function (e) {
      var b = e.target.closest('[data-lp-m]');
      if (!b || !current) return;
      selMem = b.getAttribute('data-lp-m');
      renderModal();
    });
  }
  if (mColors) {
    mColors.addEventListener('click', function (e) {
      var b = e.target.closest('[data-lp-c]');
      if (!b || !current) return;
      selColor = b.getAttribute('data-lp-c');
      renderModal();
    });
  }
  modal.addEventListener('click', function (e) {
    if (e.target.closest('[data-lp-close]')) { closeModal(); return; }
    if (e.target.closest('a')) return;
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !modal.hidden) closeModal();
  });

  /* На страницах без фильтров (главная, б/у) показываем все карточки. */
  if (catalog) {
    apply();
  } else {
    cards.forEach(function (c) { c.hidden = false; });
  }
})();
