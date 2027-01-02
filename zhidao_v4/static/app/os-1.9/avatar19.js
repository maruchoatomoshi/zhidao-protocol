"use strict";

// Своя аватарка: выбрать фото, телефон обрезает его в квадрат и сжимает, дальше оно
// стоит на главной вместо значка, в пропуске и в примерке рамок.
window.Avatar19 = (() => {
  let url = null, image = null, context = null, busy = false, note = "";
  const dialog = document.createElement("dialog");
  dialog.id = "avatar19";
  dialog.setAttribute("aria-label", "Моя аватарка");
  document.body.append(dialog);
  dialog.addEventListener("click", (event) => event.stopPropagation());

  // Значки, которые заменяет фото. Пропуск перерисовывается, поэтому следим за появлением.
  const SPOTS = "#pilot img, #pass .art .crest img, .frame15 .crest img, .badge15 .crest img, "
    + ".id14 .crest img, .winrow .crest img";
  function dress() {
    for (const img of document.querySelectorAll(SPOTS)) {
      if (img.dataset.badge === undefined) img.dataset.badge = img.getAttribute("src");
      const wanted = url || img.dataset.badge;
      if (img.getAttribute("src") !== wanted) img.setAttribute("src", wanted);
      img.classList.toggle("face19", Boolean(url));
    }
  }
  new MutationObserver(() => { if (url) dress(); }).observe(document.body, { childList: true, subtree: true });

  function apply(got) {
    url = got?.hash ? `/api/v4/avatars/${got.account_id}?v=${got.hash}` : null;
    image = null;
    if (url) {
      image = new Image();
      image.src = url;
    }
    dress();
    if (dialog.open) paint();
  }
  // Картинка для примерки в магазине: пока не загрузилась, там остаётся значок.
  const face = () => (image?.complete && image.naturalWidth ? image : null);

  function node(tag, className, text) {
    const n = document.createElement(tag);
    if (className) n.className = className;
    if (text !== undefined) n.textContent = text;
    return n;
  }
  function button(className, text, action) {
    const b = node("button", className, text);
    b.type = "button";
    b.disabled = busy;
    b.addEventListener("click", action);
    return b;
  }

  async function square(file) {
    const bitmap = await createImageBitmap(file);
    const side = Math.min(bitmap.width, bitmap.height), canvas = document.createElement("canvas");
    canvas.width = canvas.height = 256;
    const g = canvas.getContext("2d");
    g.fillStyle = "#06316b";
    g.fillRect(0, 0, 256, 256);
    g.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, 256, 256);
    return canvas.toDataURL("image/jpeg", 0.85).split(",")[1];
  }

  async function run(work, done) {
    if (busy) return;
    busy = true;
    note = "";
    paint();
    try {
      apply(await work());
      note = done;
    } catch (error) {
      note = typeof error?.detail === "string" ? error.detail : "Не получилось. Проверь связь и выбери фото ещё раз.";
    }
    busy = false;
    paint();
  }

  function paint() {
    const preview = node("div", "av19-preview");
    if (url) {
      const img = node("img");
      img.src = url;
      img.alt = "Твоя аватарка";
      preview.append(img);
    } else preview.append(node("span", "", "Пока без фото"));
    const input = node("input");
    input.type = "file";
    input.accept = "image/*";
    input.disabled = busy;
    input.addEventListener("change", () => {
      const file = input.files[0];
      if (file) run(async () => context.save(await square(file)), "Готово! Аватарка стоит на главной.");
    });
    const pick = node("label", "av19-pick", busy ? "Загружаю…" : "Выбрать фото");
    pick.append(input);
    const status = node("p", "av19-note", note);
    status.setAttribute("role", "status");
    dialog.replaceChildren(node("h2", "", "Моя аватарка"), preview, pick,
      ...(url ? [button("av19-btn", "Убрать фото", () => run(context.remove, "Фото убрано."))] : []),
      node("p", "av19-rule", "Своё фото или рисунок вместо эмблемы. Вожатый может убрать неподходящее."),
      status, button("av19-btn", "Закрыть", () => dialog.close()));
  }

  function open(given) {
    context = given;
    note = "";
    paint();
    if (!dialog.open) dialog.showModal();
  }
  function reset() {
    if (dialog.open) dialog.close();
    apply(null);
  }
  // Тем же фото пользуется паспорт путешественника (travel.js).
  const link = () => url;
  async function put(given, file) { apply(await given.save(await square(file))); }
  async function drop(given) { apply(await given.remove()); }
  return { apply, open, face, dress, reset, link, put, drop };
})();
