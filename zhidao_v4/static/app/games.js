"use strict";

/* Isolated, public teaching examples. Never read room state or call an API. */
(function () {
  const dialog = document.getElementById("gameGuide");
  const body = document.getElementById("gameGuideBody");
  if (!dialog || !body) return;
  const lessons = {
  "royale": {
    "title": "Протокол 60",
    "rules": [
      "В лобби выберите уровень: ★ первый шаг, ★★ средний, ★★★ эксперт. Дождитесь старта ведущего — у каждого уровня своё время и число вариантов.",
      "Верный ответ — 10 очков и до 5 за скорость. «Рискнуть ×2» удваивает очки за верный ответ, а за ошибку отнимает 5. Никто не выбывает: игра идёт все раунды.",
      "В общем рейтинге очки умножаются на коэффициент уровня (×1, ×1,2, ×1,5). Призы и REP получает тройка лучших, итог определяет сервер."
    ],
    "steps": [
      {
        "text": "Вопрос ещё не появился. Что делать?",
        "options": [
          "Дождаться старта ведущего",
          "Многократно нажимать вход"
        ],
        "correct": 0,
        "why": "Игра начинается по команде ведущего."
      },
      {
        "text": "Вы отправили ответ и потеряли связь.",
        "options": [
          "Считать себя победителем",
          "Вернуться и проверить состояние"
        ],
        "correct": 1,
        "why": "Сохранённый ответ и итог нужно получить с сервера."
      },
      {
        "text": "Время ответа истекло.",
        "options": [
          "Дождаться результата раунда",
          "Ответить без ограничения времени"
        ],
        "correct": 0,
        "why": "Пропуск ответа может привести к выбыванию."
      }
    ]
  },
  "agent": {
    "title": "Тайный агент",
    "rules": [
      "Читайте личную цель и миссию. Чужие цели не показываются; не просите соседей раскрыть экран.",
      "Выполняйте только описанное безобидное действие. Для миссии с подтверждением цель должна подтвердить событие; некоторые миссии учитываются автоматически.",
      "Проверяйте результат в приложении. При раскрытии агента или выполнении миссии цель может измениться."
    ],
    "steps": [
      {
        "text": "Можно показать свою цель всей группе?",
        "options": [
          "Нет, это личная информация игры",
          "Да, так проще выиграть"
        ],
        "correct": 0,
        "why": "Секретность — часть игры."
      },
      {
        "text": "Миссия требует подтверждения цели.",
        "options": [
          "Подтвердить за другого",
          "Дождаться честного подтверждения"
        ],
        "correct": 1,
        "why": "Другой участник подтверждает действие сам."
      },
      {
        "text": "После миссии появилась новая цель.",
        "options": [
          "Прочитать новую миссию",
          "Продолжать прежнюю"
        ],
        "correct": 0,
        "why": "Актуальное задание показывает сервер."
      }
    ]
  },
  "market": {
    "title": "Рынок Контрабанды",
    "rules": [
      "Вступите в рынок в доступное время. Начальный набор выдаётся один раз; баланс рынка тестовый и отделён от ★.",
      "Составьте предложение: что отдаёте и что хотите получить. Покажите код партнёру. Перед принятием он проверяет товары и юани.",
      "Патруль проверяет сумки по правилам рынка. Итоги дня и награды подводит сервер; чужие сумки заранее не видны.",
      "Если связь пропала после действия, нажмите «Проверить результат». Просроченное предложение нужно создать заново."
    ],
    "steps": [
      {
        "text": "Код прислал знакомый. Можно сразу принять?",
        "options": [
          "Сначала проверить товары и сумму",
          "Да, содержимое неважно"
        ],
        "correct": 0,
        "why": "Принятие переводит согласованные товары и юани."
      },
      {
        "text": "Ответ после сделки потерялся.",
        "options": [
          "Создать другую сделку наугад",
          "Проверить результат прежнего действия"
        ],
        "correct": 1,
        "why": "Повтор с прежним ключом не списывает товары второй раз."
      },
      {
        "text": "Можно заранее просмотреть чужую сумку?",
        "options": [
          "Нет",
          "Да"
        ],
        "correct": 0,
        "why": "Чужой инвентарь приватен."
      }
    ]
  },
  "sabotage": {
    "title": "Саботаж",
    "rules": [
      "Дождитесь старта и прочитайте свою роль. Экипаж выполняет задания станций, саботажники мешают по доступным игровым действиям.",
      "На собрании обсуждайте наблюдения и голосуйте в приложении. Не показывайте тайные роли соседям.",
      "Используйте только разрешённые места, ходите спокойно. GPS-станции не считаются проверенными, пока организатор не подтвердит их на местности."
    ],
    "steps": [
      {
        "text": "Экран показывает тайную роль.",
        "options": [
          "Прочитать её самому",
          "Показать всей группе"
        ],
        "correct": 0,
        "why": "Иначе исчезает смысл поиска саботажника."
      },
      {
        "text": "Началось собрание.",
        "options": [
          "Узнать чужие роли из приложения",
          "Обсудить наблюдения и проголосовать"
        ],
        "correct": 1,
        "why": "Голосование опирается на обсуждение, не на раскрытые секреты."
      },
      {
        "text": "Станция недоступна или не подтверждена.",
        "options": [
          "Обратиться к организатору",
          "Обойти проверку GPS"
        ],
        "correct": 0,
        "why": "Не нужно обходить ограничения безопасного запуска."
      }
    ]
  },
  "capture": {
    "title": "Захват кампуса",
    "rules": [
      "Откройте карту: ваша фракция и доступные действия показаны в приложении.",
      "Для действий у точек нужны подходящее время, GPS и ответ на вопрос. Дуэль имеет отдельный результат.",
      "Неподтверждённые точки не являются разрешением на игру. Не заходите в закрытые зоны; при неточном GPS подождите на безопасном открытом месте."
    ],
    "steps": [
      {
        "text": "GPS показывает неточное место.",
        "options": [
          "Подождать на безопасном открытом месте",
          "Подменить координаты"
        ],
        "correct": 0,
        "why": "Проверка положения нужна для честной игры."
      },
      {
        "text": "Точка находится за закрытой дверью.",
        "options": [
          "Пройти любой ценой",
          "Не входить, сообщить организатору"
        ],
        "correct": 1,
        "why": "Игровая цель не отменяет правила кампуса."
      },
      {
        "text": "Вы ответили на вопрос.",
        "options": [
          "Дождаться подтверждения захвата",
          "Считать точку своей сразу"
        ],
        "correct": 0,
        "why": "Владельца определяет сервер."
      }
    ]
  },
  "workshop": {
    "title": "Мастерская",
    "rules": [
      "Откройте «Ещё → Мастерская». Каждый рецепт заранее показывает, во что превратится предмет — исход не случаен.",
      "Нужно ровно четыре одинаковых — все четыре уходят в переплавку, звёзды не списываются.",
      "Новый предмет появится после подтверждения сервера. Обучение не переплавляет реальные предметы."
    ],
    "steps": [
      {
        "text": "Перед переплавкой нужно…",
        "options": [
          "Проверить, каких предметов и сколько хватает",
          "Нажать не читая"
        ],
        "correct": 0,
        "why": "Рецепт показывает итог до подтверждения."
      },
      {
        "text": "Сколько одинаковых предметов остаётся у вас после переплавки?",
        "options": [
          "Один",
          "Ни одного"
        ],
        "correct": 1,
        "why": "Все четыре уходят в переплавку; новый предмет — один."
      },
      {
        "text": "Запрос ещё выполняется.",
        "options": [
          "Дождаться результата",
          "Решить, что приз уже выдан"
        ],
        "correct": 0,
        "why": "Декорация не определяет награду."
      }
    ]
  },
  "story": {
    "title": "Скрытые файлы",
    "rules": [
      "Открывайте доступные фрагменты истории, читайте документы и подсказки.",
      "Часть фрагментов зависит от дня или исследования мест. Закрытый фрагмент не означает ошибку приложения.",
      "Ответы проверяются сервером. Обучение не содержит ответов настоящего сценария и ничего не открывает в нём."
    ],
    "steps": [
      {
        "text": "Фрагмент откроется позже.",
        "options": [
          "Вернуться в указанный день",
          "Искать секретный ответ в обучении"
        ],
        "correct": 0,
        "why": "Доступ зависит от условий истории."
      },
      {
        "text": "Найдена подсказка.",
        "options": [
          "Считать историю завершённой",
          "Прочитать и сопоставить с документами"
        ],
        "correct": 1,
        "why": "Находка — часть расследования."
      },
      {
        "text": "Можно взять ответ сценария из этой тренировки?",
        "options": [
          "Нет",
          "Да"
        ],
        "correct": 0,
        "why": "Учебные примеры отделены от настоящей истории."
      }
    ]
  },
  "map": {
    "title": "Туман и метки",
    "rules": [
      "Туман отражает исследование карты, а не запрет физического прохода. Соблюдайте реальные ограничения кампуса.",
      "Для исследования приложение запрашивает местоположение. Плохая точность может помешать засчитать точку.",
      "Метки используют готовые обозначения. Перед платным действием проверьте стоимость; метки не раскрывают историю перемещений автора."
    ],
    "steps": [
      {
        "text": "Участок скрыт туманом.",
        "options": [
          "Ориентироваться на реальные правила прохода",
          "Считать его безопасным автоматически"
        ],
        "correct": 0,
        "why": "Карта не заменяет правила кампуса."
      },
      {
        "text": "GPS неточный.",
        "options": [
          "Засчитать любое место",
          "Дождаться более точного сигнала"
        ],
        "correct": 1,
        "why": "Неточные координаты не должны открывать случайную область."
      },
      {
        "text": "У метки указана цена.",
        "options": [
          "Прочитать подтверждение",
          "Считать все метки бесплатными"
        ],
        "correct": 0,
        "why": "Условия действия показаны перед отправкой."
      }
    ]
  },
    smuggle: {
      title: "Контрабанда",
      rules: ["3–6 игроков. По очереди каждый — таможенник BlueJoy, остальные — купцы. Торгуйтесь голосом: в приложении только выбор карт, товар из списка и число юаней.", "Купец тайно кладёт в сумку до 5 товаров и заявляет один разрешённый: «3 манго». Число товаров всегда честное, тип — как решите. Можно приложить взятку в игровых юанях.", "Таможенник пропускает сумку — взятка его — или вскрывает. Честная сумка, вскрытая зря, стоит таможне штрафов. Иначе отмеченная запрещёнка конфискуется со штрафом, неотмеченная проскальзывает, а ложная отметка стоит таможне.", "В режиме «Иероглифы» во вскрытой сумке видны только знаки — их нужно прочитать. Роли дают трюк раз за партию, события рынка меняют правила раунда.", "Итог: юани + товары на прилавке + король и королева рынка + полные наборы. Юани сгорают с партией; размер приза указан за столом. Приз доступен от 4 игроков: раз в день и не больше трёх за неделю. Эта тренировка ничего не начисляет."],
      steps: [
        { text: "В сумке 2 манго и жемчуг. Что можно заявить?", options: ["«3 манго»", "«2 манго»"], correct: 0, why: "Число товаров всегда честное: в сумке три карты. Тип — ваш блеф." },
        { text: "Вы таможенник, вскрыли сумку «3 манго», а там три 芒果. Что будет?", options: ["Таможня платит штрафы купцу", "Купец платит штраф"], correct: 0, why: "芒果 — манго. Честная сумка, вскрытая зря, стоит таможне." },
        { text: "Во вскрытой сумке «2 риса» лежат 大米 и 珍珠. Какую карту отметить?", options: ["珍珠", "大米"], correct: 0, why: "大米 — рис, а 珍珠 — жемчуг, запрещёнка. Отметка честного товара стоит штрафа." }
      ]
    },
    outage: {
      title: "Сбой системы",
      rules: ["От 2 игроков: один техник видит модули, остальные эксперты видят инструкцию. Общайтесь голосом, не показывайте экраны друг другу.", "Техник описывает надписи и детали. Эксперты находят правило и объясняют действие. Ответы наугад опасны: третья ошибка завершает раунд.", "Лёгкий режим: 2 модуля за 5 минут; обычный: 3 за 5 минут; сложный: 4 за 4 минуты. Нужно исправить все модули до конца времени.", "Тренировка ниже без таймера. Это отдельные вымышленные ситуации, не инструкция к модулям текущей партии. За успешный раунд каждый получает одно очко вечера, без ★ и REP."],
      steps: [
        { text: "Вы техник. Эксперт спрашивает, что вы видите. Как помочь?", options: ["Точно описать надписи и расположение", "Нажимать кнопки по очереди"], correct: 0, why: "Эксперт не видит модуль: точное описание позволяет выбрать правило." },
        { text: "Учебная инструкция: выберите левую кнопку. На учебной панели две кнопки. Какую нажать?", options: ["Левую", "Правую"], correct: 0, why: "Сначала описание и инструкция, затем действие. Это пример общения, не правило настоящего модуля." },
        { text: "В настоящей партии уже две ошибки. Вы не поняли ответ эксперта.", options: ["Угадать", "Уточнить и повторить команду вслух"], correct: 1, why: "Третья ошибка завершит раунд. Короткое уточнение безопаснее догадки." }
      ]
    },
    meet: {
      title: "Пазл встреч",
      rules: ["Встречайтесь с другим участником: один показывает шестизначный код, второй вводит его. Код действует 60 секунд; QR пока нет.", "Оба получают недостающий кусочек пазла 3×3. Ничего отдавать или платить не нужно. Одна пара получает кусочки один раз за сезон-день; новый день начинается в 07:00.", "После девяти кусочков картинка собрана. При встрече может передаться игровой вирус, если один участник заражён и нет защиты."],
      steps: [
        { text: "Друг получил кусочек от вас. Вы свой потеряли?", options: ["Нет, кусочки получают оба", "Да"], correct: 0, why: "Встреча создаёт прогресс обоим, а не отнимает его." },
        { text: "Код просрочился. Что делать?", options: ["Создать новый код", "Продолжать вводить старый"], correct: 0, why: "Код действует только 60 секунд." },
        { text: "Сегодня вы уже встречались с этим участником. Как получить новый кусочек?", options: ["Повторять тот же код", "Познакомиться с другим участником"], correct: 1, why: "Для одной пары действует лимит один раз за сезон-день." }
      ]
    },
    trade: {
      title: "Обмен дубликатами",
      rules: ["Обмениваются только дубликаты из кейсов: один экземпляр остаётся у владельца. Косметика и купоны не участвуют.", "Первый выбирает предмет и показывает код на 3 минуты; второй вводит код и выбирает свой предмет. Оба проверяют предложение и подтверждают.", "Сбор — 5★ с каждого, максимум 3 обмена за сезон-день. Более редкий предмет можно отдать после отдельного предупреждения.", "До двух подтверждений предметы не перемещаются. Если перед завершением не хватает денег или дубликата, обмен целиком отменяется. Возможна передача игрового вируса."],
      steps: [
        { text: "У вас один экземпляр предмета. Можно обменять его?", options: ["Нет, нужен дубликат", "Да"], correct: 0, why: "Последний экземпляр остаётся у владельца." },
        { text: "Кто платит сбор 5★?", options: ["Только создатель", "Каждый участник"], correct: 1, why: "Перед подтверждением убедитесь, что оба согласны со сбором." },
        { text: "Вы отдаёте более редкий предмет. Что требуется?", options: ["Отдельно подтвердить неравный обмен", "Ничего"], correct: 0, why: "Сервер требует явного подтверждения от владельца более редкого предмета." }
      ]
    },
    virus: {
      title: "Вирус Протокола",
      rules: ["Это игровой эффект, не настоящий вирус устройства. При встрече или обмене с заражённым шанс передачи 50%, если нет фаервола.", "Без лечения эффект проходит через 6 часов. Бесплатное лечение: правильно ответить минимум на 4 из 5 вопросов по словам.", "Антивирус без теста стоит 15★, фаервол — 20★ до конца сезон-дня в 07:00. Перед покупкой прочитайте подтверждение. Эта тренировка ничего не списывает."],
      steps: [
        { text: "Игровой вирус повредил телефон?", options: ["Нет, это эффект внутри приложения", "Да"], correct: 0, why: "Он меняет оформление, а не файлы устройства." },
        { text: "Можно вылечиться бесплатно?", options: ["Нет", "Да, пройти тест"], correct: 1, why: "Нужно 4 верных ответа из 5. Также эффект проходит сам через 6 часов." },
        { text: "Фаервол действует навсегда?", options: ["Нет, до 07:00 нового сезон-дня", "Да"], correct: 0, why: "Это временная защита, а не постоянная покупка." }
      ]
    },
    spy: {
      title: "Шпион Протокола",
      rules: [
        "Соберите 4–8 человек. Один создаёт комнату, остальные вводят четырёхзначный код. Ведущий выбирает перевод и длительность 5–12 минут.",
        "Удерживайте свою карточку пальцем или клавишей пробела. Все, кроме шпиона, знают общее место и свою роль. Не показывайте карточку соседям.",
        "Задавайте вопросы голосом. Обычным игрокам нужно вычислить шпиона, не назвав место; шпиону — понять место и не выдать себя.",
        "У каждого одно обвинение за раунд. При обвинении таймер обсуждения останавливается. Голосуют все, кроме обвиняемого; любое «нет» снимает обвинение.",
        "Единогласное «да» осуждает сразу. Через минуту нужны большинство всего стола, минимум два «да» и ни одного «нет». Свёрнутые приложения не уменьшают число необходимых голосов.",
        "Шпион может назвать место во время обсуждения: верный ответ приносит ему победу, неверный — поражение. Если время вышло, шпиона выбирает большинство всего стола.",
        "Очки остаются только на этот вечер: шпиону 4 за угаданное место или осуждение невиновного, 2 за выживание. Обычным игрокам 1 за победу, успешному обвинителю 2 вместо 1. ★ и REP не меняются."
      ],
      steps: [
        { text: "Вы обычный игрок, место — столовая. Какой вопрос лучше задать?", options: ["Что здесь обычно берут?", "Мы ведь в столовой?"], correct: 0, why: "Первый вопрос проверяет знание места, но не выдаёт шпиону его название." },
        { text: "Теперь вы шпион. Карточка не показывает место. Что делать?", options: ["Попросить соседа показать карточку", "Слушать ответы и задавать осторожные вопросы"], correct: 1, why: "Секреты остаются на личных экранах. Шпион собирает подсказки из разговора." },
        { text: "Во время обвинения один участник нажал «нет». Что произойдёт?", options: ["Обвинение снимается", "Этот участник выбывает"], correct: 0, why: "Одно «нет» снимает обвинение. Сам голосующий не выбывает." }
      ]
    },
    cipher: {
      title: "Шифровальщики",
      rules: [
        "Соберите 4–8 человек, разделитесь на синих и красных. В каждой команде минимум двое: капитан и отгадчик. Состав выбирают в лобби.",
        "На поле 25 слов: 9 карточек первой команды, 8 второй, 7 пустых и один вирус. Цвета закрытых карточек видят только капитаны.",
        "Капитан вслух произносит одно русское слово-подсказку и число. На телефоне вводит только число от 1 до 9. Экран капитана нельзя показывать команде.",
        "Команда выбирает слова по подсказке. Попыток на одну больше указанного числа. После первой попытки можно закончить ход.",
        "Своя карточка продолжает ход. Пустая или чужая передаёт ход соперникам. Вирус немедленно приносит победу другой команде.",
        "Откройте все свои карточки раньше соперников. Игра без таймера; победителям по одному очку вечера, без ★ и REP. Перевод или пиньинь можно выбрать в лобби."
      ],
      steps: [
        { text: "Капитан сказал «Транспорт, 2». Сколько максимум попыток у команды?", options: ["Две", "Три"], correct: 1, why: "Две по подсказке плюс одна дополнительная. Необязательно использовать все." },
        { text: "Учебный пример: вы открыли пустую карточку. Что дальше?", options: ["Ход переходит другой команде", "Можно выбирать, пока не кончатся попытки"], correct: 0, why: "Пустая карточка сразу заканчивает ход, даже если попытки ещё были." },
        { text: "Кому можно видеть цвета закрытых карточек?", options: ["Всем членам команды", "Только капитанам"], correct: 1, why: "Отгадчики узнают цвета только после открытия. Вирус нужно обойти." }
      ]
    }
  };
  const make = (tag, text) => { const el = document.createElement(tag); el.textContent = text; return el; };
  function button(text, action) {
    const el = make("button", text); el.type = "button"; el.className = "btn btn-secondary";
    el.addEventListener("click", action); return el;
  }
  /* «Как играть?» — не стена текста, а колода карточек: одно правило за раз, потом мини-проверка.
     Здесь ничего не читается с сервера и ничего не пишется: это учебный пример. */
  const bar = (done, total) => {
    const el = document.createElement("div"); el.className = "lesson-bar"; el.setAttribute("role", "progressbar");
    el.setAttribute("aria-valuemin", "0"); el.setAttribute("aria-valuemax", String(total)); el.setAttribute("aria-valuenow", String(done));
    for (let i = 0; i < total; i += 1) el.append(make("i", ""));
    el.querySelectorAll("i").forEach((seg, i) => seg.classList.toggle("is-done", i < done));
    return el;
  };
  /* Юлия говорит правило: аватар слева, «облачко» справа — тот же материал, что у подсказок тренировки. */
  const julia = (pose) => { const img = document.createElement("img"); img.src = `./assets/guide/julia-${pose}.png`; img.alt = ""; img.className = "lesson-face"; return img; };
  const say = (label, text, pose, extra) => {
    const row = document.createElement("article"); row.className = `lesson-card${extra ? ` ${extra}` : ""}`;
    const bubble = document.createElement("div"); bubble.className = "lesson-say";
    bubble.append(make("small", label), make("p", text));
    row.append(julia(pose), bubble);
    return row;
  };
  const back = (label, action) => { const b = button(label, action); b.classList.add("lesson-ghost"); return b; };
  function rules(lesson, at = 0) {
    body.replaceChildren();
    const total = lesson.rules.length;
    const card = say(`Правило ${at + 1} из ${total}`, lesson.rules[at], at % 2 ? "thinking" : "explaining");
    const nav = document.createElement("div"); nav.className = "lesson-nav";
    const prev = back("Назад", () => rules(lesson, at - 1)); prev.disabled = at === 0;
    const last = at === total - 1;
    const next = button(last ? `Проверим себя · ${lesson.steps.length} вопроса` : "Дальше", () => (last ? step(lesson, 0, 0) : rules(lesson, at + 1)));
    next.classList.replace("btn-secondary", "btn-primary"); next.classList.add("lesson-go");
    nav.append(prev, next);
    const all = document.createElement("details"); all.className = "lesson-all";
    all.append(make("summary", "Все правила списком"));
    const list = document.createElement("ol"); lesson.rules.forEach((text) => list.append(make("li", text))); all.append(list);
    body.append(bar(at + 1, total), card, nav, all);
    next.focus({ preventScroll: true });
  }
  function step(lesson, index, mistakes) {
    body.replaceChildren();
    const total = lesson.steps.length;
    if (index === total) {
      const done = say(mistakes ? `Ошибок по дороге: ${mistakes}` : "Без единой ошибки",
        "Основы пройдены! Теперь соберите компанию. Правила доступны и во время партии; таймер настоящей игры при чтении не останавливается.", "goodbyeing", "is-done");
      body.append(bar(total, total), done, button("Повторить проверку", () => step(lesson, 0, 0)), back("Перечитать правила", () => rules(lesson, 0)));
      return;
    }
    const task = lesson.steps[index];
    let wrong = mistakes;
    const card = say(`Вопрос ${index + 1} из ${total}`, task.text, "based");
    const feedback = make("p", ""); feedback.className = "lesson-feedback"; feedback.setAttribute("role", "status");
    const next = button(index === total - 1 ? "Готово" : "Дальше", () => step(lesson, index + 1, wrong)); next.disabled = true; next.classList.replace("btn-secondary", "btn-primary"); next.classList.add("lesson-go");
    const options = document.createElement("div"); options.className = "lesson-options";
    task.options.forEach((text, choice) => {
      const el = button(text, () => {
        if (!next.disabled) return;
        if (choice === task.correct) {
          el.classList.add("is-right");
          options.querySelectorAll("button").forEach((o) => { o.setAttribute("aria-disabled", "true"); });
          feedback.textContent = `Верно. ${task.why}`; feedback.dataset.state = "right";
          next.disabled = false; next.focus({ preventScroll: true });
        } else {
          wrong += 1; el.classList.add("is-wrong"); el.disabled = true;
          feedback.textContent = "Почти. Подумайте ещё — это безопасная тренировка, штрафов нет."; feedback.dataset.state = "wrong";
        }
      });
      el.classList.add("lesson-option"); options.append(el);
    });
    body.append(bar(index, total), card, options, feedback, next);
  }
  document.querySelectorAll("[data-game-guide]").forEach(el => el.addEventListener("click", () => {
    const lesson = lessons[el.dataset.gameGuide]; if (!lesson) return;
    document.getElementById("gameGuideTitle").textContent = lesson.title;
    rules(lesson); dialog.showModal();
  }));
  dialog.querySelectorAll("[data-guide-close]").forEach(el => el.addEventListener("click", () => dialog.close()));
})();

/* Игры за столом: общий каркас комнаты (V4_GAMES.md §3.1).

   Здесь то, что одинаково у всех игр: создать комнату или войти по коду,
   опрашивать сервер, пока экран открыт, считать таймеры, рисовать стол с
   очками и подтверждать необратимое вторым касанием. Сами правила и экраны
   партии — в game-spy.js и game-cipher.js; каждая игра регистрирует свой
   рисовальщик через window.ZhidaoGames.register.

   Телефон здесь не судья. Кто шпион, чьи слова на поле, чем кончилось
   голосование — решает сервер; экран показывает только то, что сервер
   прислал именно этому игроку. Кнопку можно подделать; исход нельзя.

   Свернули MAX, заблокировали телефон — опрос встаёт; вернулись — первым
   делом спрашиваем, что изменилось. Партия от этого не ломается: она живёт
   на сервере. */

(function () {
  const $ = (id) => document.getElementById(id);
  const POLL_MS = 2000;
  const TITLES = { spy: "Шпион Протокола", cipher: "Шифровальщики", outage: "Сбой системы", smuggle: "Контрабанда" };
  const renderers = {};

  let session = window.ZhidaoSession || null;
  let view = null;
  let switches = {};
  let signature = "";
  let pollTimer = null;
  let clockTimer = null;
  let refreshing = false;
  let quietRefresh = true;
  let retryTimer = null;
  let inFlight = false;
  let phaseKey = null;
  let phaseEntrance = false;
  let phaseAnimation = null;
  const motionQuery = matchMedia("(prefers-reduced-motion: reduce)");
  function stopRestrictedMotion() {
    if (document.hidden || motionQuery.matches || document.documentElement.dataset.motion !== "full") {
      phaseAnimation?.cancel();
      $("gameRoomBody")?.getAnimations({ subtree: true }).forEach(animation => animation.cancel());
    }
  }
  motionQuery.addEventListener("change", stopRestrictedMotion);
  new MutationObserver(stopRestrictedMotion).observe(document.documentElement, { attributes: true, attributeFilter: ["data-motion"] });
  let local = {};           // состояние экрана игры; обнуляется при смене фазы
  let armed = null;         // выбор, ждущий второго касания
  let armedLabel = "";
  let leaveArmed = false;
  let holding = false;      // палец на скрытой карточке: перерисовку откладываем
  let pendingDraw = false;
  let timers = {};          // ключ → момент конца по performance.now()
  let ticked = {};          // ключ таймера → последняя секунда, на которой тикнули
  const zeroRefreshed = new Set();
  let chatLog = [];         // системные строки комнаты: кто зашёл, вышел, пропал

  function node(tag, className, text) {
    const n = document.createElement(tag);
    if (className) n.className = className;
    if (text != null) n.textContent = text;
    return n;
  }

  function button(className, text, onClick) {
    const b = node("button", className, text);
    b.type = "button";
    b.addEventListener("click", onClick);
    return b;
  }

  function signedIn() { return Boolean(session && session.mode === "authenticated"); }
  function onScreen() { return document.documentElement.dataset.currentScreen === "games"; }

  async function api(path, options = {}) {
    if (window.ZhidaoTutorial && window.ZhidaoTutorial.active() && path.startsWith("/api/v4/games/rooms")) {
      return window.ZhidaoTutorial.handle(path, options.method || "GET", options.body);
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    const init = {
      method: options.method || "GET",
      headers: { Accept: "application/json" },
      credentials: "same-origin",
      cache: "no-store",
      signal: controller.signal,
    };
    if (init.method === "POST") {
      const cookie = document.cookie.split("; ").find((v) => v.startsWith("zhidao_v4_csrf="));
      init.headers["X-CSRF-Token"] = cookie ? decodeURIComponent(cookie.slice(cookie.indexOf("=") + 1)) : "";
      init.headers["Content-Type"] = "application/json";
      init.body = JSON.stringify(options.body || {});
    }
    try {
      const response = await fetch(path, init);
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        if (response.status === 401) window.dispatchEvent(new Event("zhidao:session-expired"));
        const error = new Error(typeof data.detail === "string" ? data.detail : "Запрос отклонён.");
        error.status = response.status;
        throw error;
      }
      return data;
    } catch (error) {
      if (error.name === "AbortError") throw new Error("Сервер не ответил. Проверьте связь.");
      if (error instanceof TypeError) throw new Error("Нет связи с сервером.");
      throw error;
    } finally {
      clearTimeout(timer);
    }
  }

  function nameOf(id) {
    const player = view && view.players.find((p) => p.account_id === Number(id));
    return player ? player.display_name : "игрок вышел";
  }

  function setNote(text) {
    const target = view ? $("gameNote") : $("gameIntroStatus");
    if (target) target.textContent = text || "";
  }

  // --- время -------------------------------------------------------------------

  function format(seconds) {
    const s = Math.max(0, Math.ceil(seconds));
    return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  }

  /* Сервер присылает «осталось N секунд», а не момент на своих часах: часы
     телефона бывают сбиты на минуты. Локально отсчитываем от получения и
     подправляем, только если разошлись заметно — иначе цифры прыгают. */
  function setTimer(key, seconds) {
    if (seconds == null) return;
    const end = performance.now() + seconds * 1000;
    if (timers[key] == null || Math.abs(timers[key] - end) > 1500) timers[key] = end;
  }

  function tickClocks() {
    const now = performance.now();
    document.querySelectorAll("#gameRoom [data-timer]").forEach((el) => {
      const key = el.dataset.timer;
      if (timers[key] == null) return;
      const left = (timers[key] - now) / 1000;
      el.firstChild.textContent = format(left);
      el.classList.toggle("is-low", left <= 30);
      el.classList.toggle("is-critical", left > 0 && left <= 10);
      // Кольцо таймера на столе «Шпиона»: заполнение и тревожный цвет.
      const ring = el.closest(".sp-ring");
      if (ring) {
        if (el.dataset.total) ring.style.setProperty("--p", String(Math.round(Math.max(0, Math.min(1, left / Number(el.dataset.total))) * 100)));
        ring.classList.toggle("sp-urgent", left <= 30);
      }
      // Табло «Сбоя системы»: шкала времени и красная подсветка по краям.
      if (el.classList.contains("out-clock") && window.ZhidaoOutageStage) window.ZhidaoOutageStage.pressure(el, left);
      // Последние пять секунд тикают — раз в секунду, тихо.
      const whole = Math.ceil(left);
      if (whole > 0 && whole <= 5 && ticked[key] !== whole) {
        ticked[key] = whole;
        window.ZhidaoGameShell?.cue("tick", "table");
      }
      // Время вышло на экране — спрашиваем сервер сразу, не дожидаясь опроса.
      if (left <= 0 && !zeroRefreshed.has(key)) {
        zeroRefreshed.add(key);
        refresh();
      }
    });
  }

  function timerEl(key, seconds, caption) {
    const el = node("div", "spy-timer");
    el.dataset.timer = key;
    el.append(document.createTextNode(format(seconds || 0)));
    if (caption) el.append(node("small", null, caption));
    return el;
  }

  // --- опрос -------------------------------------------------------------------

  function startPolling() {
    if (!view || !onScreen() || document.hidden) return;
    if (!pollTimer) pollTimer = setInterval(() => { if (!inFlight) refresh(); }, POLL_MS);
    if (!clockTimer) clockTimer = setInterval(tickClocks, 250);
  }

  function stopPolling() {
    clearTimeout(retryTimer);
    clearInterval(pollTimer);
    clearInterval(clockTimer);
    pollTimer = null;
    clockTimer = null;
  }

  async function refresh() {
    if (!signedIn()) { drawIntro(); return; }
    if (refreshing) return;
    refreshing = true;
    const account = session?.account?.id;
    try {
      const response = await api("/api/v4/games/rooms/current");
      if (account !== session?.account?.id) return;
      clearTimeout(retryTimer);
      apply(response);
    } catch (error) {
      if (account !== session?.account?.id) return;
      quietRefresh = true;
      setNote(error.message);
      clearTimeout(retryTimer);
      if (!document.hidden && onScreen()) retryTimer = setTimeout(refresh, POLL_MS);
    } finally {
      refreshing = false;
    }
  }

  function reset() {
    quietRefresh = true;
    view = null;
    signature = "";
    phaseKey = null;
    local = {};
    armed = null;
    timers = {};
    ticked = {};
    zeroRefreshed.clear();
    chatLog = [];
    window.ZhidaoGameShell?.setLive(false, "table");
  }

  function apply(data) {
    const quiet = quietRefresh || document.hidden || !onScreen();
    quietRefresh = false;
    if (quiet) phaseEntrance = false;
    if (data && data.switches) switches = data.switches;
    if (!data || !data.room) {
      reset();
      stopPolling();
      drawIntro();
      return;
    }
    const renderer = renderers[data.room.game];
    if (!renderer) {
      setNote("Эту игру приложение пока не знает. Обновите страницу.");
      return;
    }
    const key = `${data.room.code}|${data.room.game}|${renderer.phaseKey(data.game)}`;
    if (key !== phaseKey) {
      phaseEntrance = !quiet && phaseKey !== null;
      // Подсказка прошлой фазы («нажмите ещё раз…») к новой не относится.
      if (phaseKey !== null) $("gameNote").textContent = "";
      // Партия только что закончилась у меня на глазах — звук и финал (retro.js).
      if (!quiet && phaseKey !== null && renderer.finished && renderer.finished(data.game)) {
        const finale = finaleFor(data);
        if (window.ZhidaoSounds) window.ZhidaoSounds.play("win");
        if (window.ZhidaoRetro && !renderer.ownFinale) window.ZhidaoRetro.finale(finale);
        window.ZhidaoGameShell?.cue(finale.kind === "win" ? "win" : "lose", "table");
      }
      phaseKey = key;
      local = {};
      armed = null;
      timers = {};
      ticked = {};
      zeroRefreshed.clear();
    }
    // Системные строки комнаты — из разницы списков игроков между опросами.
    if (window.ZhidaoRetro) {
      const sameRoom = Boolean(view && view.room.code === data.room.code);
      if (!sameRoom) chatLog = [];
      const events = sameRoom ? window.ZhidaoRetro.roomEvents(view.players, data.players, data.you)
        : [{ kind: "join", you: true }];
      if (events.length) {
        const time = new Date().toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" });
        for (const event of events) {
          chatLog.push({ kind: event.kind, text: window.ZhidaoRetro.eventText(event), time, at: Date.now() });
        }
        chatLog = chatLog.slice(-6);
        if (!quiet && sameRoom && events.some((event) => event.kind === "join") && window.ZhidaoSounds) window.ZhidaoSounds.play("join");
      }
    }
    const prevGame = view && view.room.code === data.room.code && view.room.game === data.room.game ? view.game : null;
    view = data;
    // Звук и вибрация на событиях игры (game-shell.js): модуль сравнивает
    // прошлое состояние с новым и называет событие — «твой ход», «тебя
    // обвинили». Итог партии отмечен выше вместе с финалом.
    if (!quiet && prevGame && renderer.cue) {
      const name = renderer.cue(prevGame, data.game, data.you);
      if (name) window.ZhidaoGameShell?.cue(name, "table");
    }
    // Пока идёт раунд, MAX переспрашивает перед закрытием приложения.
    window.ZhidaoGameShell?.setLive(data.room.status === "playing" && !(renderer.finished && renderer.finished(data.game)), "table");
    if (renderer.sync) renderer.sync(context());
    const next = [
      data.room.revision,
      data.players.map((p) => `${p.account_id}:${p.present ? 1 : 0}`).join(","),
    ].join("|");
    if (quiet || next !== signature) {
      if (quiet) $("gameNote").textContent = "";
      signature = next;
      draw();
    }
    startPolling();
  }

  /* Какой финал показать этому игроку (retro.js). Исход и очки уже посчитал
     сервер — здесь только выбор картинки. */
  function finaleFor(data) {
    const game = data.game || {};
    const result = (game.round && game.round.result) || game.result || {};
    if (data.room.game === "outage" && ["strikes", "time"].includes(result.reason)) {
      return { kind: "bsod", reason: result.reason === "time" ? "TIME_IS_UP" : "TOO_MANY_STRIKES" };
    }
    const points = Number((result.points || {})[data.you] || 0);
    return points > 0 ? { kind: "win", points } : { kind: "over" };
  }

  // --- действия -------------------------------------------------------------------

  async function run(task) {
    if (inFlight) return;
    inFlight = true;
    setNote("");
    try {
      apply(await task());
    } catch (error) {
      setNote(error.message);
      if (error.status === 404) refresh();
    } finally {
      inFlight = false;
    }
  }

  const post = (suffix, body) =>
    api(`/api/v4/games/rooms/${view.room.code}${suffix}`, { method: "POST", body });

  function redraw() {
    if (!view) return;
    signature = "";
    apply(view);
  }

  /* Обвинение, голос, открытая карточка — необратимы. Первое касание только
     выбирает, второе подтверждает: промах пальцем в толпе за столом не
     должен решать партию. Подсказка встаёт прямо над списком, где выбирают. */
  function confirmTwice(key, label, commit) {
    if (armed !== key) {
      armed = key;
      armedLabel = label;
      redraw();
      return;
    }
    armed = null;
    commit();
  }

  function armedBanner(prefix) {
    if (!armed || !armed.startsWith(prefix)) return null;
    return node("p", "spy-banner", `Нажмите ещё раз, чтобы подтвердить: ${armedLabel}.`);
  }

  function leave() {
    if (!leaveArmed) {
      leaveArmed = true;
      setNote("Нажмите × ещё раз, чтобы выйти из комнаты. Если идёт партия, ваше место за столом опустеет.");
      setTimeout(() => { leaveArmed = false; }, 4000);
      return;
    }
    leaveArmed = false;
    run(() => post("/leave"));
  }

  // --- общие детали экрана ----------------------------------------------------------

  function codePlate() {
    const plate = node("div", "spy-code-plate");
    plate.append(node("span", "spy-label", "Код комнаты"), node("b", "spy-code", view.room.code),
      node("span", "spy-hint", "Продиктуйте его остальным"));
    return plate;
  }

  function segmented(options, current, onPick) {
    const row = node("div", "spy-segmented");
    row.style.gridTemplateColumns = `repeat(${options.length}, minmax(0, 1fr))`;
    for (const [value, label] of options) {
      const b = button("btn btn-secondary", label, () => onPick(value));
      b.setAttribute("aria-pressed", String(current === value));
      row.append(b);
    }
    return row;
  }

  function playersList(opts = {}) {
    const wrap = node("div", "spy-actions");
    wrap.append(node("span", "spy-label", opts.label || "За столом · очки вечера"));
    if (opts.armedPrefix) {
      const banner = armedBanner(opts.armedPrefix);
      if (banner) wrap.append(banner);
    }
    const list = node("div", "spy-players");
    for (const player of view.players) {
      const eligible = Boolean(opts.selectable && opts.selectable(player));
      const row = node(eligible ? "button" : "div", "spy-player");
      if (eligible) {
        row.type = "button";
        if (opts.keyFor && armed === opts.keyFor(player)) row.classList.add("is-armed");
        row.addEventListener("click", () => opts.onPick(player));
      }
      if (!player.present) row.classList.add("is-away");
      // Аватар с рамкой, купленной на витрине; точка присутствия — в углу.
      const avatar = node("span", "spy-avatar cosmetic-avatar");
      if (player.frame) avatar.dataset.frame = player.frame;
      avatar.setAttribute("aria-hidden", "true");
      window.ZhidaoAvatar?.paint(avatar, player.display_name);
      const dot = node("span", `spy-dot${player.present ? " is-on" : ""}`);
      avatar.append(dot);
      const name = node("span", "spy-player-name", player.display_name);
      const tags = [];
      if (player.account_id === view.room.host_account_id) tags.push("ведущий");
      if (player.account_id === view.you) tags.push("вы");
      if (opts.tags) tags.push(...opts.tags(player));
      if (!player.present) tags.push("нет на связи");
      if (tags.length) name.append(node("small", null, tags.join(" · ")));
      row.append(avatar, name, node("span", "spy-score", String(player.score)));
      list.append(row);
    }
    wrap.append(list);
    if (chatLog.length) {
      const log = node("div", "zd-chatlog");
      log.setAttribute("aria-label", "События комнаты");
      for (const entry of chatLog) {
        const line = node("p", `zd-chatline is-${entry.kind}${Date.now() - entry.at < 2500 ? " is-fresh" : ""}`);
        line.append(node("time", null, entry.time), document.createTextNode(`*** ${entry.text}`));
        log.append(line);
      }
      wrap.append(log);
    }
    return wrap;
  }

  function context() {
    return {
      view,
      room: view.room,
      game: view.game,
      you: view.you,
      local,
      node,
      button,
      format,
      nameOf,
      timerEl,
      setTimer,
      codePlate,
      segmented,
      playersList,
      armedBanner,
      confirmTwice,
      redraw,
      armed: () => armed,
      disarm: () => { armed = null; },
      banner: (text) => node("p", "spy-banner", text),
      // Главное действие фазы. На весь экран оно прилипает к низу, под
      // большой палец (game-shell.css); draw() уносит его в конец окна.
      bar: (...children) => {
        const el = node("div", "game-actionbar");
        el.append(...children.filter(Boolean));
        return el;
      },
      act: (action, body) => run(() => post(`/${view.room.game}/${action}`, body)),
      settings: (body) => run(() => post("/settings", body)),
      setHolding: (value) => {
        holding = value;
        if (!value && pendingDraw) draw();
      },
    };
  }

  // --- отрисовка ------------------------------------------------------------------

  function drawIntro() {
    $("gameIntro").hidden = false;
    $("gameRoom").hidden = true;
    document.querySelectorAll("[data-create-game]").forEach((b) => {
      b.disabled = !signedIn() || switches[b.dataset.createGame] === false;
    });
    $("gameJoinSubmit").disabled = !signedIn();
    const off = Object.entries(switches).filter(([, on]) => on === false).map(([game]) => TITLES[game] || game);
    if (!signedIn()) $("gameIntroStatus").textContent = "Войдите, чтобы играть.";
    else if (off.length) $("gameIntroStatus").textContent = `Сейчас выключено организаторами: ${off.join(", ")}.`;
  }

  function reconcile(body, nodes) {
    const keep = new Set(nodes);
    Array.from(body.childNodes).forEach((child) => { if (!keep.has(child)) child.remove(); });
    nodes.forEach((n, i) => {
      const at = body.childNodes[i];
      if (at !== n) body.insertBefore(n, at || null);
    });
  }

  /* Боты: что они «говорят» (вслух они не умеют) и кнопки для ведущего из
     персонала. Правила и права — на сервере (bots.py). */
  function botSay(lines) {
    const box = node("div", "spy-banner bot-say");
    for (const line of lines) box.append(node("p", null, line));
    return box;
  }

  function botBar({ count, can_change: canChange, full }) {
    const box = node("div", "bot-bar");
    box.append(node("p", "spy-hint", count
      ? "За столом боты: партия тренировочная, без наград."
      : "Чтобы проверить игру одному, посадите ботов."));
    if (!canChange) return box;
    const add = button("btn btn-secondary", "+ Бот", () => run(() => post("/bots", { add: true })));
    add.disabled = full;
    box.append(add);
    if (count) box.append(button("btn btn-secondary", "− Бот", () => run(() => post("/bots", { add: false }))));
    return box;
  }

  function draw() {
    if (holding) { pendingDraw = true; return; }
    pendingDraw = false;
    const renderer = renderers[view.room.game];
    const c = context();
    $("gameIntro").hidden = true;
    $("gameRoom").hidden = false;
    $("gameRoomTitle").textContent = `${TITLES[view.room.game] || "Игра"} · ${view.room.code}`;
    $("gameRoomPhase").textContent = renderer.phaseName(c.game, c.room);
    const oldCards = Array.from($("gameRoomBody").querySelectorAll(".cipher-card"), el => el.classList.contains("is-revealed"));
    const oldScores = Array.from($("gameRoomBody").querySelectorAll(".cipher-chip b"), el => el.textContent);
    const oldBags = Array.from($("gameRoomBody").querySelectorAll(".smuggle-bag"), el => el.classList.contains("is-decided"));
    const oldSeats = Array.from($("gameRoomBody").querySelectorAll(".smuggle-seat"), el => el.classList.contains("is-decided"));
    // Те же узлы остаются на месте: у уцелевшей карточки не обрывается
    // переворот, у счёта — вспышка. Полосы действий уходят в конец окна.
    const drawn = renderer.draw(c).filter(Boolean);
    if (view.game?.bot_say) drawn.unshift(botSay(view.game.bot_say));
    if (view.bots && (view.bots.can_change || view.bots.count)) drawn.push(botBar(view.bots));
    reconcile($("gameRoomBody"), [...drawn.filter((n) => !n.classList?.contains("game-actionbar")),
      ...drawn.filter((n) => n.classList?.contains("game-actionbar"))]);
    if (!phaseEntrance && document.documentElement.dataset.motion === "full" && !motionQuery.matches) {
      // Пружины — из motion-kit.js; перелёт даёт сама пружина, поэтому
      // ключевых кадров два, а не три с нарисованным отскоком.
      const kit = window.ZhidaoKit;
      const springOf = (name, fallback) => (kit ? kit.spring(name) : fallback);
      const stampKeyframes = [
        { transform: "scale(2.8) rotate(-24deg)" },
        { transform: "scale(1) rotate(-12deg)" },
      ];
      const stampOptions = springOf({ stiffness: 420, damping: 18 }, { duration: 420, easing: "cubic-bezier(.2,.9,.3,1.25)" });
      [
        [".cipher-card", oldCards, "is-revealed", null,
          // Открытая карточка переворачивается лицом, а не просто вспыхивает.
          [{ transform: "perspective(500px) rotateY(90deg)" }, { transform: "perspective(500px) rotateY(0deg)" }],
          springOf("pop", { duration: 480, easing: "cubic-bezier(.2,.8,.3,1.2)" })],
        // Таможенный штамп: бьёт по .smuggle-stamp, а не по всей сумке/прилавку,
        // чтобы не дёргалось содержимое рядом.
        [".smuggle-bag", oldBags, "is-decided", ".smuggle-stamp", stampKeyframes, stampOptions],
        [".smuggle-seat", oldSeats, "is-decided", ".smuggle-stamp", stampKeyframes, stampOptions],
      ].forEach(([selector, previous, state, childSelector, keyframes, options]) => {
        $("gameRoomBody").querySelectorAll(selector).forEach((el, index) => {
          if (previous[index] === false && el.classList.contains(state)) {
            const target = (childSelector && el.querySelector(childSelector)) || el;
            target.animate(keyframes, options);
            if (childSelector) {
              // Штамп -- удар по бумаге: лист вздрагивает, от штампа расходится
              // кольцо чернил (smuggle.css). translate, а не transform: у
              // декларации уже есть свой лёгкий наклон.
              target.classList.add("is-slam");
              el.animate([{ translate: "0 0" }, { translate: "0 3px", offset: 0.4 }, { translate: "0 0" }],
                { duration: 220, delay: 110, easing: "ease-out" });
              el.animate([{ filter: "brightness(1.9) saturate(1.5)" }, { filter: "none" }], { duration: 300, delay: 110, easing: "ease-out" });
            }
            // Свет и прозрачность — отдельно и без перелёта: у пружины он есть.
            target.animate([{ opacity: 0.4, filter: "brightness(1.5)" }, { opacity: 1, filter: "none" }],
              { duration: 240, easing: "ease-out" });
          }
        });
      });
      // Счёт слов у команды меняется в конце хода -- лёгкий поп, чтобы это
      // было видно и без сравнения чисел до/после.
      $("gameRoomBody").querySelectorAll(".cipher-chip b").forEach((el, index) => {
        if (oldScores[index] !== undefined && oldScores[index] !== el.textContent) {
          el.animate([{ transform: "scale(1.5)" }, { transform: "scale(1)" }], springOf("wobbly", { duration: 280, easing: "ease-out" }));
        }
      });
    }
    $("gameRoom").dataset.game = view.room.game;
    if (phaseEntrance && document.documentElement.dataset.motion === "full" && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      phaseAnimation?.cancel();
      const glide = window.ZhidaoKit ? window.ZhidaoKit.spring("glide") : { duration: 220, easing: "ease-out" };
      phaseAnimation = $("gameRoomBody").animate([{ opacity: .55, transform: "translateY(8px)" }, { opacity: 1, transform: "translateY(0)" }], glide);
      if (view.room.game === "smuggle") {
        // Документы въезжают по очереди, с мерцанием голограммы; по декларации
        // один раз проходит луч сканера (класс is-scan, smuggle.css).
        $("gameRoomBody").querySelectorAll(".smuggle-bag").forEach((el, index) => {
          el.animate([
            { opacity: 0, translate: "0 16px" },
            { opacity: .9, translate: "0 6px", offset: .35 },
            { opacity: .3, translate: "0 3px", offset: .5 },
            { opacity: 1, translate: "0 0" },
          ], { duration: 420, delay: 60 + Math.min(index, 8) * 80, easing: "ease-out", fill: "backwards" });
          if (el.classList.contains("smuggle-bag")) el.classList.add("is-scan");
        });
      }
    }
    phaseEntrance = false;
    tickClocks();
  }

  // --- подключение ---------------------------------------------------------------

  window.ZhidaoGames = {
    // Тренировка с ботами (tutorial.js): экран показывает ответ «тренера», а не сервера.
    enterTutorial(data) { quietRefresh = true; apply(data); },
    leaveTutorial() { apply({ room: null, switches }); },
    poke() { if (!inFlight) refresh(); },
    register(game, renderer) {
      renderers[game] = renderer;
      if (view && view.room.game === game) redraw();
    },
  };

  window.addEventListener("zhidao:auth", (event) => {
    session = event.detail;
    reset();
    stopPolling();
    $("gameIntroStatus").textContent = "";
    drawIntro();
    if (onScreen() && signedIn()) refresh();
  });

  window.addEventListener("zhidao:screen", (event) => {
    quietRefresh = true;
    if (event.detail === "games") refresh();
    else stopPolling();
  });

  document.addEventListener("visibilitychange", () => {
    quietRefresh = true;
    stopRestrictedMotion();
    if (document.hidden) stopPolling();
    else if (onScreen()) refresh();
  });
  window.addEventListener("online", () => {
    quietRefresh = true;
    if (!document.hidden && onScreen()) refresh();
  });

  document.querySelectorAll("[data-create-game]").forEach((b) => {
    b.addEventListener("click", () =>
      run(() => api("/api/v4/games/rooms", { method: "POST", body: { game: b.dataset.createGame } })));
  });

  $("gameJoinCode").addEventListener("input", (event) => {
    event.target.value = event.target.value.replace(/\D/g, "").slice(0, 4);
  });

  $("gameJoinForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const code = $("gameJoinCode").value.replace(/\D/g, "");
    if (code.length !== 4) {
      $("gameIntroStatus").textContent = "Код комнаты — четыре цифры.";
      return;
    }
    run(() => api("/api/v4/games/rooms/join", { method: "POST", body: { code } }));
  });

  $("gameLeave").addEventListener("click", leave);

  drawIntro();
}());
