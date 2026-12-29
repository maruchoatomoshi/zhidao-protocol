"use strict";
/* Спокойный ролик для родителей: seek(t) — чистая функция времени. Экраны настоящие, участники вымышленные. */
const CAP = "/tools/promo_video/parents/captures/", stage = document.getElementById("stage");
const cl = (x) => Math.min(1, Math.max(0, x)), io = (k) => k * k * (3 - 2 * k);
const el = (tag, cls, html) => { const e = document.createElement(tag); e.className = cls; if (html) e.innerHTML = html; stage.append(e); return e; };
const STEP = 5.4, START = 5.2;
const SCENES = [
  ["day", "Расписание на день<br>всегда под рукой"],
  ["rollcall", "Вожатые проводят<br>переклички в приложении"],
  ["notice", "Объявления вожатых<br>приходят прямо сюда"],
  ["chinese", "Короткие задания<br>по китайскому"],
  ["events", "Игры, в которые<br>играют вместе"],
  ["mart", "За участие дают звёзды.<br>Их тратят на обои и купоны", "Купить звёзды за деньги нельзя"],
  ["diary", "Вожатый ставит оценки<br>за бумажный дневник"],
  ["pass", "Ребёнок видит свою комнату<br>и соседей"],
];
const END = START + SCENES.length * STEP;
window.DUR = +(END + 6).toFixed(1); window.CUES = [];
const logo = el("img", "logo"); logo.src = "/zhidao_v4/static/app/assets/intro/logo.webp";
const title = el("div", "big", "ZHIDAO Protocol"), sub = el("div", "sub", "Приложение нашей поездки<br>на Хайнань, 3–18 января");
const endSub = el("div", "sub", "Хайнань, январь 2027");
const scenes = SCENES.map(([name, text, note]) => {
  const phone = el("div", "phone"), img = document.createElement("img"); img.src = CAP + name + ".png"; phone.append(img);
  return { phone, img, cap: el("div", "cap", text), note: note && el("div", "note", note) };
});
/* появление и уход: мягкое затухание со сдвигом */
function show(e, t, a, b, dy = 30) {
  const i = io(cl((t - a) / .7)), o = io(cl((t - (b - .45)) / .45));
  e.style.opacity = i * (1 - o); e.style.transform = `translateY(${(1 - i) * dy}px)`;
}
window.seek = async (t) => {
  if (t < START) { show(logo, t, .2, START); show(title, t, .7, START); show(sub, t, 1.3, START); }
  else if (t >= END) { show(logo, t, END, 1e9); show(title, t, END + .4, 1e9); show(endSub, t, END + .9, 1e9); sub.style.opacity = 0; }
  else logo.style.opacity = title.style.opacity = sub.style.opacity = 0;
  if (t < END) endSub.style.opacity = 0;
  scenes.forEach((s, i) => {
    const a = START + i * STEP, b = a + STEP, on = t >= a && t < b;
    s.phone.style.opacity = s.cap.style.opacity = 0; if (s.note) s.note.style.opacity = 0; if (!on) return;
    show(s.phone, t, a, b, 80); show(s.cap, t, a + .15, b); if (s.note) show(s.note, t, a + 1.4, b);
    s.img.style.transform = `scale(${1 + .03 * cl((t - a) / STEP)})`;
  });
};
window.ready = (async () => { await Promise.all([document.fonts.load("bold 60px pt", "Дa"), ...[...document.images].map((i) => i.decode())]); await document.fonts.ready; await window.seek(0); })();
