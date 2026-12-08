/* D&V STORE — виджет «ИИ-ассистент».
   Отвечает по базе знаний (backend dv-store-assistant), принимает фото телефона
   и переадресует сложные вопросы менеджеру в Telegram.
   Без внешних CDN и внешних библиотек. */
(function () {
  "use strict";

  var API = "https://dv-store-assistant.spru.run";
  var TG_ORDER = "https://t.me/DV_STORE_ORDER";
  var BOT = "https://t.me/dvstore_vykup_bot";
  var PHONE = "+7 (993) 361-78-29";

  var QUICK = [
    { t: "Оценить по фото", m: "Хочу оценить устройство по фото" },
    { t: "Какие модели берёте?", m: "Какие модели вы берёте?" },
    { t: "Где вы находитесь?", m: "Где вы находитесь?" },
    { t: "Сколько длится сделка?", m: "Сколько длится сделка?" }
  ];

  var state = { open: false, session: "", name: "", phone: "", pending: 0, pendingFile: null };

  /* ---------- разметка ---------- */
  var root = document.createElement("div");
  root.className = "dv-assistant";
  root.innerHTML =
    '<button class="dv-assistant__fab" type="button" aria-label="Открыть ИИ-ассистент" aria-expanded="false">' +
      '<span class="dv-assistant__fab-icon" aria-hidden="true">✦</span>' +
      '<span class="dv-assistant__fab-text">ИИ-ассистент</span>' +
    '</button>' +
    '<div class="dv-assistant__panel" role="dialog" aria-label="ИИ-ассистент D&amp;V STORE" aria-modal="false" hidden>' +
      '<div class="dv-assistant__head">' +
        '<div class="dv-assistant__avatar" aria-hidden="true">D&amp;V</div>' +
        '<div class="dv-assistant__head-text">' +
          '<strong>ИИ-ассистент D&amp;V STORE</strong>' +
          '<span>Отвечает по выкупу · сложное — в Telegram</span>' +
        '</div>' +
        '<button class="dv-assistant__close" type="button" aria-label="Закрыть чат">✕</button>' +
      '</div>' +
      '<div class="dv-assistant__log" role="log" aria-live="polite"></div>' +
      '<div class="dv-assistant__quick"></div>' +
      '<div class="dv-assistant__form" data-role="form">' +
        '<label class="dv-assistant__file" title="Приложить фото">' +
          '<input type="file" accept="image/*" />' +
          '<span aria-hidden="true">📎</span>' +
        '</label>' +
        '<input class="dv-assistant__input" type="text" placeholder="Напишите вопрос…" maxlength="400" aria-label="Сообщение" />' +
        '<button class="dv-assistant__send" type="button" aria-label="Отправить">➤</button>' +
      '</div>' +
      '<div class="dv-assistant__note">Заявка и фото уходят живому менеджеру в Telegram ' +
        '<a href="' + TG_ORDER + '" target="_blank" rel="noopener">@DV_STORE_ORDER</a>.</div>' +
    '</div>';
  document.body.appendChild(root);

  var fab = root.querySelector(".dv-assistant__fab");
  var panel = root.querySelector(".dv-assistant__panel");
  var log = root.querySelector(".dv-assistant__log");
  var quick = root.querySelector(".dv-assistant__quick");
  var form = root.querySelector(".dv-assistant__form");
  var input = root.querySelector(".dv-assistant__input");
  var file = root.querySelector(".dv-assistant__file input");

  /* ---------- сессия ---------- */
  function sid() {
    try {
      var s = localStorage.getItem("dv_assistant_sid");
      if (!s) {
        s = "s" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
        localStorage.setItem("dv_assistant_sid", s);
      }
      return s;
    } catch (e) { return "s" + Date.now(); }
  }
  state.session = sid();

  /* ---------- сообщения ---------- */
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function scroll() {
    log.scrollTop = log.scrollHeight;
  }

  function addMsg(text, who) {
    var el = document.createElement("div");
    el.className = "dv-assistant__msg dv-assistant__msg--" + who;
    el.innerHTML = "<div class='dv-assistant__bubble'>" + esc(text) + "</div>";
    log.appendChild(el);
    scroll();
    return el;
  }

  function addTyping() {
    var el = document.createElement("div");
    el.className = "dv-assistant__msg dv-assistant__msg--bot";
    el.innerHTML = "<div class='dv-assistant__bubble dv-assistant__typing'><i></i><i></i><i></i></div>";
    log.appendChild(el);
    scroll();
    return el;
  }

  function addActions(items) {
    var row = document.createElement("div");
    row.className = "dv-assistant__actions";
    items.forEach(function (it) {
      var a = document.createElement("a");
      a.className = "dv-assistant__act";
      a.href = it.url;
      a.target = "_blank";
      a.rel = "noopener";
      a.textContent = it.label;
      row.appendChild(a);
    });
    log.appendChild(row);
    scroll();
  }

  /* ---------- быстрые кнопки ---------- */
  function renderQuick() {
    quick.innerHTML = "";
    QUICK.forEach(function (q) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "dv-assistant__chip";
      b.textContent = q.t;
      b.addEventListener("click", function () { send(q.m); });
      quick.appendChild(b);
    });
  }
  renderQuick();

  /* ---------- открытие/закрытие ---------- */
  function openChat() {
    state.open = true;
    panel.hidden = false;
    fab.classList.add("dv-assistant__fab--open");
    fab.setAttribute("aria-expanded", "true");
    setTimeout(function () { input.focus(); }, 60);
  }
  function closeChat() {
    state.open = false;
    panel.hidden = true;
    fab.classList.remove("dv-assistant__fab--open");
    fab.setAttribute("aria-expanded", "false");
  }
  fab.addEventListener("click", function () { state.open ? closeChat() : openChat(); });
  root.querySelector(".dv-assistant__close").addEventListener("click", closeChat);
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && state.open) closeChat();
  });

  /* ссылка «открыть чат» с блока на главной */
  document.querySelectorAll("[data-assistant-open]").forEach(function (el) {
    el.addEventListener("click", function (e) {
      e.preventDefault();
      openChat();
    });
  });

  /* ---------- отправка ---------- */
  function greeting() {
    if (log.querySelector(".dv-assistant__msg--bot")) return;
    addMsg("Здравствуйте! Я ИИ-ассистент D&V STORE. Подскажу по выкупу: какие модели берём, " +
      "как проходит оценка по фото, где мы находимся и как проходит сделка. " +
      "Цены по конкретным моделям не называю — это делает живой менеджер в Telegram.");
    addActions([
      { label: "Написать в Telegram", url: TG_ORDER },
      { label: "Калькулятор выкупа", url: "https://dv-store-calc.spru.run/" }
    ]);
  }

  function send(text) {
    text = (text || "").trim();
    if (!text) return;
    /* если ждём контакт — принимаем его и досылаем фото */
    if (state.pendingFile) {
      var pf = state.pendingFile;
      state.phone = text;
      state.pendingFile = null;
      addMsg(text, "me");
      input.value = "";
      uploadPhoto(pf);
      return;
    }
    addMsg(text, "me");
    input.value = "";
    var t = addTyping();
    fetch(API + "/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message: text,
        name: state.name,
        phone: state.phone,
        session: state.session
      })
    })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        t.remove();
        if (!d || !d.reply) throw new Error("empty");
        addMsg(d.reply, "bot");
        if (d.action === "handoff") {
          addActions([
            { label: "Написать в Telegram", url: d.telegram_url || TG_ORDER },
            { label: "Открыть бота", url: d.bot_url || BOT }
          ]);
        } else if (d.action === "rate_limited") {
          addActions([{ label: "Написать в Telegram", url: TG_ORDER }]);
        }
      })
      .catch(function () {
        t.remove();
        addMsg("Не получилось связаться с сервером. Позвоните: " + PHONE +
          " или напишите в Telegram @DV_STORE_ORDER.", "bot");
        addActions([{ label: "Написать в Telegram", url: TG_ORDER }]);
      });
  }

  function submitMessage(e) {
    if (e) e.preventDefault();
    send(input.value);
  }
  form.querySelector(".dv-assistant__send").addEventListener("click", submitMessage);
  input.addEventListener("keydown", function (e) {
    if (e.key === "Enter") { e.preventDefault(); submitMessage(); }
  });

  /* ---------- фото ---------- */
  function uploadPhoto(f) {
    if (!f) return;
    addMsg("Отправляю фото на оценку…", "me");
    var t = addTyping();
    var fd = new FormData();
    fd.append("file", f);
    fd.append("name", state.name);
    fd.append("phone", state.phone);
    fd.append("session", state.session);
    fetch(API + "/api/photo", { method: "POST", body: fd })
      .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
      .then(function (res) {
        t.remove();
        addMsg((res.j && res.j.reply) || "Фото отправлено, оценка придёт в Telegram.", "bot");
        addActions([
          { label: "Написать в Telegram", url: (res.j && res.j.telegram_url) || TG_ORDER }
        ]);
        file.value = "";
      })
      .catch(function () {
        t.remove();
        addMsg("Фото не удалось отправить. Позвоните " + PHONE +
          " или напишите в Telegram @DV_STORE_ORDER.", "bot");
        addActions([{ label: "Написать в Telegram", url: TG_ORDER }]);
        file.value = "";
      });
  }

  file.addEventListener("change", function () {
    var f = file.files && file.files[0];
    if (!f) return;
    if (f.size > 10 * 1024 * 1024) {
      addMsg("Файл больше 10 МБ — пришлите фото поменьше.", "bot");
      file.value = "";
      return;
    }
    if (!state.phone) {
      /* читаем файл сразу, пока он валиден, и храним копию */
      var fr = new FileReader();
      fr.onload = function () {
        state.pendingFile = new File([fr.result], f.name || "photo.jpg", { type: f.type || "image/jpeg" });
      };
      fr.onerror = function () { state.pendingFile = f; };
      fr.readAsArrayBuffer(f);
      addMsg("Фото готово. Напишите, пожалуйста, телефон или Telegram для связи — " +
        "например +7 999 123-45-67 или @nick. После этого отправлю фото менеджеру.", "bot");
      input.focus();
      return;
    }
    uploadPhoto(f);
  });

  /* ---------- старт ---------- */
  greeting();
  /* ?assistant=open — открыть чат сразу (например, из рекламной ссылки) */
  try {
    if (/[?&]assistant=open/.test(location.search)) openChat();
  } catch (e) { /* ignore */ }
})();
