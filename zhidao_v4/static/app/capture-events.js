"use strict";

/* Тексты итога дуэли Захвата — «окно события» в духе стратегий.
   Чистая функция без DOM и сети: по виду дуэли (duel.result, duel.point,
   duel.you/rival.faction) и списку фракций возвращает заголовок, рассказ и
   список последствий. Все исходы: победа, поражение, ничья, отмена, сдача
   любой стороны, и для каждого — что случилось с точкой или с очками. */

(function (root) {
  const gen = (n) => n.replace(/ые$/, "ых");   // Алые → Алых: родительный падеж названия фракции

  function scoreLine(duel) {
    const r = duel.result || {};
    if (!r.score) return "";
    if (duel.kind === "tactics") return `${r.score.you} : ${r.score.rival}`;
    if (duel.kind === "quiz") return `${r.score.you.correct} : ${r.score.rival.correct}`;
    return `${r.score.you.points} : ${r.score.rival.points}`;
  }

  function describe(duel, factions) {
    const r = duel.result || {};
    const name = (code) => {
      const f = (factions || []).find((x) => x.code === code);
      return f ? f.ru : "Фракция";
    };
    const mine = name(duel.you && duel.you.faction);
    const theirs = name(duel.rival && duel.rival.faction);
    const spot = duel.point ? `«${duel.point.name_ru || duel.point.code}»` : "";
    const score = scoreLine(duel);
    const effect = r.effect || {};
    const action = effect.kind === "point" ? effect.action : "";
    const bonus = effect.kind === "bonus" ? effect.points : 0;
    const out = { tone: r.result || "draw", kicker: "Событие · дуэль", title: "", story: "", effects: [] };
    const gain = (text) => out.effects.push({ tone: "good", text });
    const loss = (text) => out.effects.push({ tone: "bad", text });
    const flat = (text) => out.effects.push({ tone: "flat", text });
    const g = gen(theirs);
    const d = r.forfeit ? "дуэли" : `дуэли со счётом ${score}`;

    if (r.result === "cancelled") {
      out.title = "Дуэль не состоялась";
      out.story = "Вызов отозван или соперник так и не вышел на поле. Никто ничего не потерял и не получил.";
      flat("Очки и точки без изменений");
      return out;
    }

    if (r.result === "win") {
      if (action === "capture") { out.title = `${spot} взята!`; out.story = `Победа в ${d}. Точка была ничьей, и над ней поднято знамя фракции «${mine}».`; gain(`${spot}: ${mine}`); }
      else if (action === "flip") { out.title = `${spot} перехвачена!`; out.story = `Победа в ${d}: точка отнята у ${g}. Их знамя спущено, ваше — над крышей.`; gain(`${spot}: теперь ${mine}`); loss(`${theirs} теряют точку`); }
      else if (action === "attack") { out.title = `Оборона ${spot} прорвана`; out.story = `Победа в ${d}. У ${g} просела защита точки — ещё одна победа, и она ваша.`; gain(`${spot}: защита −1 у ${g}`); }
      else if (action === "reinforce") { out.title = `${spot} укреплена`; out.story = `Победа в ${d} добавила защиты вашей точке. Теперь её труднее отнять.`; gain(`${spot}: защита +1`); }
      else { out.title = `Победа за ${mine}`; out.story = `Победа в ${d}. Дуэль шла не за точку, зато очки уходят вашей фракции.`; }
      if (bonus) gain(`${mine} +${bonus} очка`);
      if (r.forfeit === "rival") out.story += " Соперник сложил оружие и ушёл с поля.";
      return out;
    }

    if (r.result === "lose") {
      if (action === "capture") { out.title = `${spot} досталась врагу`; out.story = `Поражение в ${d}. Ничья точка теперь под знаменем фракции «${theirs}».`; loss(`${spot}: ${theirs}`); }
      else if (action === "flip") { out.title = `${spot} потеряна`; out.story = `Поражение в ${d}. Фракция «${theirs}» перехватила точку.`; loss(`${spot}: теперь ${theirs}`); }
      else if (action === "attack") { out.title = `Оборона ${spot} прорвана`; out.story = `Поражение в ${d}. У вашей фракции просела защита точки — её ещё можно удержать.`; loss(`${spot}: защита −1`); }
      else if (action === "reinforce") { out.title = `${spot}: враг укрепился`; out.story = `Поражение в ${d}, и соперник усилил свою точку.`; loss(`${spot}: защита +1 у ${g}`); }
      else { out.title = "Поражение"; out.story = `Поражение в ${d}. Очки за эту дуэль достались фракции «${theirs}». Реванш возможен в тот же день.`; }
      if (bonus) loss(`${theirs} +${bonus} очка`);
      if (r.forfeit === "you") out.story = `Вы сдались и покинули поле боя, поэтому победа засчитана сопернику. ${out.story.replace(/^[^.]*\.\s*/, "")}`;
      return out;
    }

    out.title = "Ничья";
    out.story = `Силы равны${score ? ` (${score})` : ""}. Ни точка, ни очки не сменили хозяина. В следующий раз повезёт больше!`;
    flat("Очки и точки без изменений");
    return out;
  }

  const api = { describe, scoreLine };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.ZhidaoCaptureEvents = api;
})(typeof window !== "undefined" ? window : globalThis);
