/* D&V STORE — подстановка выбранной модели в форму заявки */
(function () {
  "use strict";
  document.addEventListener("click", function (ev) {
    var link = ev.target && ev.target.closest ? ev.target.closest("[data-request]") : null;
    if (!link) return;
    var field = document.getElementById("buyout-comment");
    if (field) {
      field.value = "Хочу " + link.getAttribute("data-request");
      field.focus();
    }
  });
})();
