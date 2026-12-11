"use strict";

/* Сценарий тренировки «Сбой системы»: сначала вы техник (провода и счётчик,
   Лиса — эксперт и читает правило вслух), затем эксперт (инструкция перед
   вами, Лиса — техник, а вы говорите ей, какой провод резать).

   Правила здесь ТРЕНИРОВОЧНЫЕ и короче настоящих: настоящая инструкция живёт
   на сервере (outage.py), чтобы техник не прочитал её в файлах приложения.
   Формы view — как в outage.py. */

(function () {
  const TU = window.ZhidaoTutorial;
  const { YOU, addPoints } = TU.helpers;
  const LISA = 2;
  const SECONDS = 300;
  const COLORS = {
    red: ["红", "hóng", "красный"], blue: ["蓝", "lán", "синий"], yellow: ["黄", "huáng", "жёлтый"],
    white: ["白", "bái", "белый"], black: ["黑", "hēi", "чёрный"], green: ["绿", "lǜ", "зелёный"],
  };
  const MANUAL = {
    wires: {
      intro: "Тренировочные правила — в настоящей игре они длиннее и другие. Посчитайте провода, найдите свою строку и режьте.",
      colors: Object.values(COLORS).map(([zh, pinyin, ru]) => ({ zh, pinyin, ru })),
      rules: { 4: ["Есть хотя бы один 绿 — режьте первый 绿.", "Иначе режьте последний."] },
    },
  };

  const wires = (colors, answer) => ({ type: "wires", solved: false, colors, cut: [], answer });
  const surface = (m, reveal) => {
    if (m.type === "wires") {
      const out = { type: "wires", solved: m.solved, wires: m.colors.map((c, i) => ({ zh: COLORS[c][0], cut: m.cut.includes(i) })) };
      if (reveal) out.answer = m.answer;
      return out;
    }
    const out = { type: "number", solved: m.solved, zh: m.zh };
    if (reveal) out.answer = m.value;
    return out;
  };

  function startRound(s) {
    s.round += 1;
    s.phase = "defuse";
    s.strikes = 0;
    s.result = null;
    s.endsAt = Date.now() + SECONDS * 1000;
    s.modules = s.lesson === "T"
      ? [wires(["red", "blue", "yellow"], 1), { type: "number", solved: false, zh: "四十五", value: 45 }]
      : [wires(["red", "black", "green", "white"], 2)];
    s.youTech = s.lesson === "T";
    s.stage = s.lesson === "T" ? "T-wires" : "E-wires";
  }

  function finish(s, success, reason) {
    s.phase = "over";
    const points = {};
    if (success) [YOU, 2, 3, 4].forEach((id) => { points[id] = 1; });
    s.result = { success, reason, points };
    addPoints(points);
    if (!success) s.stage = "lose";
    else if (s.lesson === "T") { s.stage = "T-win"; s.lesson = "E"; }
    else s.stage = "E-win";
  }

  function afterMove(s, correct) {
    if (!correct) {
      s.strikes += 1;
      if (s.strikes >= 3) { finish(s, false, "strikes"); return; }
      s.stage = s.lesson === "T" ? `T-${s.modules.find((m) => !m.solved).type}-miss` : "E-miss";
      return;
    }
    if (s.modules.every((m) => m.solved)) { finish(s, true, "defused"); return; }
    s.stage = "T-number";
  }

  const scenario = {
    minPlayers: 2,
    settings: { difficulty: "easy" },
    playing: (s) => s.phase === "defuse",

    async init() {
      return { round: 0, phase: "lobby", lesson: "T", stage: "lobby", modules: [], strikes: 0, endsAt: 0, result: null };
    },

    act(s, action, body) {
      if (action === "technician") throw new Error("В тренировке роли уже розданы.");
      if (action === "start") {
        if (s.phase === "defuse") throw new Error("Раунд уже идёт.");
        startRound(s);
        return;
      }
      if (s.phase !== "defuse" || s.lesson !== "T") throw new Error("Сейчас модули трогает Лиса.");
      const module = s.modules[Number(body.module)];
      if (!module || module.solved) throw new Error("Этот модуль уже исправлен.");
      if (action === "cut" && module.type === "wires") {
        const wire = Number(body.wire);
        if (module.cut.includes(wire)) throw new Error("Этот провод уже перерезан.");
        module.cut.push(wire);
        module.solved = wire === module.answer;
        afterMove(s, module.solved);
        return;
      }
      if (action === "number" && module.type === "number") {
        module.solved = Number(body.value) === module.value;
        afterMove(s, module.solved);
        return;
      }
      throw new Error("В тренировке это действие недоступно.");
    },

    // Кнопки подсказки: эксперт «говорит» Лисе, какой провод резать.
    coachAct(s, id) {
      if (s.phase !== "defuse" || s.lesson !== "E") return;
      const module = s.modules[0];
      const wire = Number(id);
      if (module.cut.includes(wire)) return;
      module.cut.push(wire);
      module.solved = wire === module.answer;
      afterMove(s, module.solved);
    },

    view(s) {
      const body = { phase: s.phase === "lobby" ? null : s.phase, round: s.round || null, technician_choice: null,
        technician: null };
      if (!s.round) return body;
      const live = s.phase === "defuse";
      const over = s.phase === "over";
      const youTech = s.youTech;
      body.technician = youTech ? YOU : LISA;
      Object.assign(body, {
        participants: [YOU, 2, 3, 4], strikes: s.strikes, max_strikes: 3, you_technician: youTech,
        summary: s.modules.map((m, i) => ({ index: i, type: m.type, solved: m.solved })),
      });
      if (live) body.seconds_left = Math.max(0, Math.round((s.endsAt - Date.now()) / 1000));
      if ((live && youTech) || over) body.modules = s.modules.map((m) => surface(m, over));
      if ((live && !youTech) || over) body.manual = MANUAL;
      if (over) body.result = { success: s.result.success, reason: s.result.reason, points: s.result.points };
      return body;
    },

    coach(s) {
      const total = 6;
      const T = {
        lobby: [1, "Один игрок — техник: он видит сломанные модули, но не знает, как их чинить. Остальные — эксперты: у них инструкция, но модулей они не видят. Чинить можно только разговором. Сначала вы техник. Нажмите «Начать раунд»."],
        "T-wires": [2, "Вы техник. Опишите Лисе вслух, что видите: три провода — 红, 蓝, 黄 (красный, синий, жёлтый). Лиса найдёт правило в инструкции и скажет, какой провод резать. Режет тот, кто видит модуль, — вы. Коснитесь провода дважды."],
        "T-wires-miss": [2, "Ошибка: неверный провод остаётся перерезанным, и это одна из трёх допустимых ошибок. Спросите Лису ещё раз и режьте другой."],
        "T-number": [3, "Провода починены. Теперь счётчик: на нём число иероглифами. Прочитайте его Лисе («сы-ши-у»), она переведёт в цифры. Введите число и подтвердите."],
        "T-number-miss": [3, "Число не то. Проверьте разбор по знакам: 四 — 4, 十 — десять, 五 — 5. Попробуйте ещё раз."],
        "T-win": [4, "Система восстановлена: каждому за столом по очку вечера. Теперь поменяйтесь: вы — эксперт. Нажмите «Следующий раунд»."],
        "E-wires": [5, "Вы эксперт: модулей не видите, зато есть инструкция. Лиса — техник, она называет провода слева направо. Найдите в разделе «Провода» строку для четырёх проводов и скажите Лисе, какой резать — нажмите кнопку с номером."],
        "E-miss": [5, "Лиса перерезала не тот провод — ошибка. Перечитайте строки правила по порядку: первая подходящая и есть ваша."],
        "E-win": [6, "Лиса починила систему по вашей инструкции — вы сыграли обе роли, это вся игра. В настоящем раунде модулей несколько, а правила длиннее. Зовите друзей: «Создать комнату» на карточке игры."],
        lose: [6, "Три ошибки — сбой. В тренировке это не страшно: закончите её или нажмите «Следующий раунд» и попробуйте снова."],
      };
      const [step, text] = T[s.stage];
      const talk = s.stage === "T-wires" ? [["Лиса", "Есть синий — режем первый синий. Это второй провод"]]
        : s.stage === "T-number" ? [["Лиса", "Четыре, десять, пять — получается сорок пять"]]
        : s.stage === "E-wires" || s.stage === "E-miss" ? [["Лиса", "Провода слева направо: красный, чёрный, зелёный, белый. Какой резать?"]] : [];
      const buttons = (s.stage === "E-wires" || s.stage === "E-miss") && s.phase === "defuse"
        ? ["Первый", "Второй", "Третий", "Четвёртый"].map((label, i) => ({ label, id: String(i), disabled: s.modules[0].cut.includes(i) })) : [];
      const next = { text: "Следующий раунд" };
      const target = {
        lobby: { text: "Начать раунд" },
        "T-wires": { text: "蓝", sel: ".out-wire" },
        "T-wires-miss": { text: "蓝", sel: ".out-wire" },
        "T-number": [{ text: "Ввести" }, "#gameRoomBody input"],
        "T-number-miss": [{ text: "Ввести" }, "#gameRoomBody input"],
        "T-win": next, lose: next,
      }[s.stage] || null;
      return { step, total, text, talk, buttons, target, stage: s.stage, done: s.stage === "E-win" || s.stage === "lose" };
    },
  };

  TU.register("outage", scenario);
})();
