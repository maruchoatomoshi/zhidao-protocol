# ZHIDAO OS 1.9 · Sound Protocol
База adce0fc0d6f06daf35c1a029fdd34d072952f32a. Каталог zhidao_v4/static/app/os-1.9/.
Восстановлены 141 фрагмент из автономного ZHIDAO-1.9-Sound-Lab.html, 12 MP3. Размер указан для общего файла в байтах. Исходные промпты в экспорте отсутствуют. Повторные тестовые варианты открытия и закрытия не включены. Jade Tide, Dawn Halo и Prism Lift сохранены.
Музыка и атмосфера по умолчанию выключены. Включение через Система → Звук. В лаборатории предпрослушивание использует общий уровень. Сюжетные эффекты и темы скрыты из сетевого каталога. Сценарная речь Сяочжи вынесена из общего банка. Восстановлена учебная речь.
Точка подключения обозначает вызов в коде, не подтверждает прохождение сценария. Файлы game-shell.js, cosmetics.js, zero-bridge.js и zero-os.js находятся уровнем выше.
До интеграции речи прошли 23 теста (test_os19_campus_hero, test_os19_games_before_trip, test_zero_ui, test_sound19) и node --check. WebKitGTK 320×568, выбор shore и громкость 48% × 15% = 0,072, тест запуска 141/141 через Sound19.play и блокировки mute, без физического устройства и акустического контроля. Проверка исходных MP3 декодированием, максимум −3,82 dBFS. Фильтр высоких частот и компрессор в общем выходе. Повторить python -m unittest discover -s tests -p 'test_sound19.py'. Проверки на физических телефонах, слуховая приёмка, длинный профиль памяти и полный прогон кампании остаются открытыми.

| ID | MP3 | Байт | Старт, с | Длина, с | Канал | Подключение |
|---|---|---:|---:|---:|---|---|
| login | audio19/system.mp3 | 159596 | 0.0 | 1.452208 | system | account.js · вход / задание |
| logout | audio19/system.mp3 | 159596 | 1.552208 | 1.484208 | system | account.js · нажатие выхода |
| unlock | audio19/system.mp3 | 159596 | 3.136417 | 0.936813 | system | account.js · переход сезона из draft в active |
| open | audio19/system.mp3 | 159596 | 4.173229 | 0.33 | system | signed.js · окна, покупки, reward19 |
| close | audio19/system.mp3 | 159596 | 4.603229 | 0.339979 | system | signed.js · окна, покупки, reward19 |
| minimize | audio19/system.mp3 | 159596 | 5.043208 | 0.32 | system | signed.js · окна, покупки, reward19 |
| confirm | audio19/system.mp3 | 159596 | 5.463208 | 0.32 | system | signed.js · окна, покупки, reward19 |
| error | audio19/system.mp3 | 159596 | 5.883208 | 1.5 | system | account.js · вход / задание |
| warning | audio19/system.mp3 | 159596 | 7.483208 | 0.580562 | system | street.js · транзакция сохранена, витрина не обновлена |
| denied | audio19/system.mp3 | 159596 | 8.163771 | 1.5 | system | account.js · вход / задание |
| notify | audio19/system.mp3 | 159596 | 9.763771 | 0.520083 | system | signed.js · окна, покупки, reward19 |
| announce | audio19/system.mp3 | 159596 | 10.383854 | 1.477271 | system | signed.js · переписка и уведомление |
| update | audio19/system.mp3 | 159596 | 11.961125 | 1.370958 | system | account.js · ручное обновление |
| restore | audio19/system.mp3 | 159596 | 13.432083 | 1.5 | system | zero-bridge.js · показ события |
| wallpaper | audio19/system.mp3 | 159596 | 15.032083 | 1.5 | system | signed.js · выбор фона |
| module | audio19/system.mp3 | 159596 | 16.632083 | 1.157 | system | signed.js · установка импланта |
| jade | audio19/system.mp3 | 159596 | 17.889083 | 0.804375 | system | sound19.js · выбор сигнала подтверждения |
| halo | audio19/system.mp3 | 159596 | 18.793458 | 1.0 | system | sound19.js · выбор сигнала подтверждения |
| star | audio19/rewards.mp3 | 184940 | 0.0 | 0.7 | game | gift19.js · получение |
| stars | audio19/rewards.mp3 | 184940 | 0.8 | 1.781875 | game | gift19.js · получение |
| spend | audio19/rewards.mp3 | 184940 | 2.681875 | 0.602833 | game | together19.js · ответ сервера |
| buy | audio19/rewards.mp3 | 184940 | 3.384708 | 0.897312 | game | signed.js · окна, покупки, reward19 |
| poor | audio19/rewards.mp3 | 184940 | 4.382021 | 1.997729 | game | street-counter.js · выбор недоступного по цене товара |
| common | audio19/rewards.mp3 | 184940 | 6.47975 | 0.868208 | game | signed.js · окна, покупки, reward19 |
| rare | audio19/rewards.mp3 | 184940 | 7.447958 | 2.0 | game | signed.js · окна, покупки, reward19 |
| epic | audio19/rewards.mp3 | 184940 | 9.547958 | 2.0 | game | signed.js · сохранение обложки соответствующей редкости |
| legend | audio19/rewards.mp3 | 184940 | 11.647958 | 0.812729 | game | signed.js · окна, покупки, reward19 |
| exclusive | audio19/rewards.mp3 | 184940 | 12.560688 | 1.998625 | game | signed.js · сохранение обложки соответствующей редкости |
| level | audio19/rewards.mp3 | 184940 | 14.659313 | 2.0 | game | signed.js · повышение уровня в том же профиле |
| achievement | audio19/rewards.mp3 | 184940 | 16.759313 | 2.0 | game | account.js · вход / задание |
| exchange | audio19/rewards.mp3 | 184940 | 18.859313 | 2.0 | game | together19.js · ответ сервера |
| deal | audio19/rewards.mp3 | 184940 | 20.959312 | 2.0 | game | game-shell.js / cosmetics.js → signed.js · osSoundCue19 |
| shop | audio19/vending.mp3 | 85292 | 0.0 | 0.927292 | game | signed.js · street / game-open |
| select | audio19/vending.mp3 | 85292 | 1.027292 | 0.25 | game | street-counter.js · выдача |
| coin | audio19/vending.mp3 | 85292 | 1.377292 | 0.36 | game | street-model.js · animate |
| accept | audio19/vending.mp3 | 85292 | 1.837292 | 0.241063 | game | street-model.js · animate |
| button | audio19/vending.mp3 | 85292 | 2.178354 | 0.24 | game | street-counter.js · выдача |
| motor | audio19/vending.mp3 | 85292 | 2.518354 | 0.43 | game | street-model.js · animate |
| turn | audio19/vending.mp3 | 85292 | 3.048354 | 0.52 | game | street-model.js · animate |
| drop | audio19/vending.mp3 | 85292 | 3.668354 | 0.38 | game | street-model.js · animate |
| tray | audio19/vending.mp3 | 85292 | 4.148354 | 0.28 | game | street-counter.js · выдача |
| item | audio19/vending.mp3 | 85292 | 4.528354 | 0.35 | game | street-counter.js · выдача |
| jam | audio19/vending.mp3 | 85292 | 4.978354 | 1.5 | game | Только Lab |
| refund | audio19/vending.mp3 | 85292 | 6.578354 | 1.329229 | game | Только Lab |
| capsule | audio19/vending.mp3 | 85292 | 8.007583 | 1.326792 | game | signed.js · reward19 |
| reveal | audio19/vending.mp3 | 85292 | 9.434375 | 1.067854 | game | signed.js · окна, покупки, reward19 |
| spy | audio19/games.mp3 | 174188 | 0.0 | 1.325438 | game | signed.js · game-open |
| cipher | audio19/games.mp3 | 174188 | 1.425437 | 0.847604 | game | signed.js · game-open |
| fault | audio19/games.mp3 | 174188 | 2.373042 | 1.193917 | game | signed.js · game-open |
| smuggle | audio19/games.mp3 | 174188 | 3.666958 | 1.477937 | game | signed.js · game-open |
| royale | audio19/games.mp3 | 174188 | 5.244896 | 1.5 | game | signed.js · game-open |
| mission | audio19/games.mp3 | 174188 | 6.844896 | 1.5 | game | signed.js · game-open |
| lobby | audio19/games.mp3 | 174188 | 8.444896 | 1.5 | game | signed.js · game-open |
| join | audio19/games.mp3 | 174188 | 10.044896 | 0.378125 | game | game-shell.js / cosmetics.js → signed.js · osSoundCue19 |
| start | audio19/games.mp3 | 174188 | 10.523021 | 0.563708 | game | game-shell.js / cosmetics.js → signed.js · osSoundCue19 |
| role | audio19/games.mp3 | 174188 | 11.186729 | 0.736437 | game | signed.js · общий start Саботажа без данных роли |
| round | audio19/games.mp3 | 174188 | 12.023167 | 1.5 | game | game-shell.js / cosmetics.js → signed.js · osSoundCue19 |
| vote | audio19/games.mp3 | 174188 | 13.623167 | 0.378125 | game | game-shell.js / cosmetics.js → signed.js · osSoundCue19 |
| tick | audio19/games.mp3 | 174188 | 14.101292 | 0.19 | game | game-shell.js / cosmetics.js → signed.js · osSoundCue19 |
| urgent | audio19/games.mp3 | 174188 | 14.391292 | 0.289979 | game | game-shell.js / cosmetics.js → signed.js · osSoundCue19 |
| success | audio19/games.mp3 | 174188 | 14.781271 | 1.5 | game | account.js · вход / задание |
| win | audio19/games.mp3 | 174188 | 16.381271 | 1.5 | game | game-shell.js / cosmetics.js → signed.js · osSoundCue19 |
| loss | audio19/games.mp3 | 174188 | 17.981271 | 1.213146 | game | game-shell.js / cosmetics.js → signed.js · osSoundCue19 |
| finish | audio19/games.mp3 | 174188 | 19.294417 | 1.5 | game | game-shell.js / cosmetics.js → signed.js · osSoundCue19 |
| invite | audio19/games.mp3 | 174188 | 20.894417 | 0.712229 | game | signed.js · переписка и уведомление |
| pass | audio19/tools.mp3 | 214124 | 0.0 | 0.251042 | system | signed.js · окна, покупки, reward19 |
| scan | audio19/tools.mp3 | 214124 | 0.351042 | 0.645354 | system | meet19.js · отправка кода на проверку |
| verify | audio19/tools.mp3 | 214124 | 1.096396 | 1.5 | system | account.js · пропуск / вход MAX |
| identity | audio19/tools.mp3 | 214124 | 2.696396 | 1.5 | system | account.js · пропуск / вход MAX |
| access | audio19/tools.mp3 | 214124 | 4.296396 | 1.5 | system | account.js · значок допуска в открытом паспорте |
| ring | audio19/tools.mp3 | 214124 | 5.896396 | 1.5 | system | zero-os.js · hubRingNode |
| spin | audio19/tools.mp3 | 214124 | 7.496396 | 0.52 | system | signed.js · переворот пропуска |
| virus | audio19/tools.mp3 | 214124 | 8.116396 | 1.5 | system | together19.js · уведомление, обмен, диагностика, дневник |
| scanning | audio19/tools.mp3 | 214124 | 9.716396 | 1.5 | system | together19.js · уведомление, обмен, диагностика, дневник |
| threat | audio19/tools.mp3 | 214124 | 11.316396 | 1.5 | system | together19.js · уведомление, обмен, диагностика, дневник |
| critical | audio19/tools.mp3 | 214124 | 12.916396 | 1.5 | system | together19.js · первое отображение заражения в диагностике |
| infection | audio19/tools.mp3 | 214124 | 14.516396 | 1.5 | system | together19.js · уведомление, обмен, диагностика, дневник |
| clean | audio19/tools.mp3 | 214124 | 16.116396 | 1.5 | system | together19.js · ответ сервера |
| craft | audio19/tools.mp3 | 214124 | 17.716396 | 0.899958 | system | together19.js · ответ сервера |
| upgrade | audio19/tools.mp3 | 214124 | 18.716354 | 1.5 | system | signed.js · установка импланта |
| archive | audio19/tools.mp3 | 214124 | 20.316354 | 1.010396 | system | together19.js · ответ сервера |
| document | audio19/tools.mp3 | 214124 | 21.42675 | 1.379375 | system | together19.js · открытие файла архива |
| grade | audio19/tools.mp3 | 214124 | 22.906125 | 1.043937 | system | together19.js · уведомление, обмен, диагностика, дневник |
| meet | audio19/tools.mp3 | 214124 | 24.050062 | 0.95325 | system | meet19.js · отметка |
| message | audio19/tools.mp3 | 214124 | 25.103313 | 1.5 | system | signed.js · переписка и уведомление |
| blackout1 | audio19/dark.mp3 | 370700 | 0.0 | 2.311521 | system | zero-bridge.js · показ события |
| blackout2 | audio19/dark.mp3 | 370700 | 2.411521 | 2.5 | system | zero-bridge.js · показ события |
| blackout3 | audio19/dark.mp3 | 370700 | 5.011521 | 1.8145 | system | zero-bridge.js · показ события |
| blackout4 | audio19/dark.mp3 | 370700 | 6.926021 | 1.489021 | system | zero-bridge.js · показ события |
| ghost | audio19/dark.mp3 | 370700 | 8.515042 | 2.5 | system | zero-bridge.js · показ события |
| glitch | audio19/dark.mp3 | 370700 | 11.115042 | 1.041667 | system | zero-bridge.js · показ события |
| secret | audio19/dark.mp3 | 370700 | 12.256708 | 2.0 | system | zero-os.js · решение, допуск, титры |
| dossier | audio19/dark.mp3 | 370700 | 14.356708 | 1.585813 | system | zero-os.js · сцена / документ / ответ |
| stamp | audio19/dark.mp3 | 370700 | 16.042521 | 0.419542 | system | game-shell.js / cosmetics.js → signed.js · osSoundCue19 |
| agent | audio19/dark.mp3 | 370700 | 16.562062 | 2.319437 | system | zero-os.js · решение, допуск, титры |
| seal | audio19/dark.mp3 | 370700 | 18.9815 | 2.255396 | system | zero-os.js · сцена / документ / ответ |
| decision | audio19/dark.mp3 | 370700 | 21.336896 | 1.5 | system | zero-os.js · сцена / документ / ответ |
| duel | audio19/dark.mp3 | 370700 | 22.936896 | 2.581646 | system | zero-os.js · показ вариантов открытого голосования |
| finale | audio19/dark.mp3 | 370700 | 25.618542 | 2.5 | system | zero-os.js · сцена / документ / ответ |
| credits | audio19/dark.mp3 | 370700 | 28.218542 | 2.5 | system | zero-os.js · решение, допуск, титры |
| architect | audio19/themes.mp3 | 460700 | 0.0 | 7.0 | music | zero-os.js · сцена / документ / ответ |
| mu | audio19/themes.mp3 | 460700 | 7.1 | 6.133563 | music | zero-os.js · сцена / документ / ответ |
| asya | audio19/themes.mp3 | 460700 | 13.333562 | 6.952208 | music | zero-os.js · сцена / документ / ответ |
| tianhao | audio19/themes.mp3 | 460700 | 20.385771 | 6.7785 | music | zero-os.js · сцена / документ / ответ |
| zero | audio19/themes.mp3 | 460700 | 27.264271 | 5.479167 | music | zero-os.js · сцена / документ / ответ |
| say0 | audio19/voice.mp3 | 478892 | 42.839271 | 2.024771 | voice | signed.js · expressions |
| say1 | audio19/voice.mp3 | 478892 | 57.642083 | 2.052542 | voice | signed.js · expressions |
| say2 | audio19/voice.mp3 | 478892 | 0.0 | 1.530938 | voice | signed.js · expressions |
| say3 | audio19/voice.mp3 | 478892 | 51.403771 | 1.95475 | voice | signed.js · expressions |
| say4 | audio19/voice.mp3 | 478892 | 55.570708 | 1.971375 | voice | signed.js · expressions |
| say5 | audio19/voice.mp3 | 478892 | 53.458521 | 2.012188 | voice | signed.js · expressions |
| morning | audio19/air0.mp3 | 533420 | 0.0 | 11.0 | air | signed.js · выбор атмосферы окна |
| shore | audio19/air0.mp3 | 533420 | 11.1 | 11.0 | air | signed.js · выбор атмосферы окна |
| city | audio19/air0.mp3 | 533420 | 22.2 | 11.0 | air | signed.js · выбор атмосферы окна |
| night | audio19/air0.mp3 | 533420 | 33.3 | 11.0 | air | signed.js · выбор атмосферы окна |
| rain | audio19/air1.mp3 | 400364 | 0.0 | 11.0 | air | signed.js · выбор атмосферы окна |
| market | audio19/air1.mp3 | 400364 | 11.1 | 11.0 | air | signed.js · street / game-open |
| campus | audio19/air1.mp3 | 400364 | 22.2 | 11.0 | air | signed.js · street / game-open |
| cafe | audio19/air2.mp3 | 400364 | 0.0 | 11.0 | air | signed.js · выбор атмосферы окна |
| garden | audio19/air2.mp3 | 400364 | 11.1 | 11.0 | air | signed.js · выбор атмосферы окна |
| airport | audio19/air2.mp3 | 400364 | 22.2 | 11.0 | air | signed.js · выбор атмосферы окна |
| boot | audio19/boot.mp3 | 299084 | 0.0 | 7.0 | music | sound19.js · ZhidaoIntroSound.session |
| dawn | audio19/boot.mp3 | 299084 | 7.1 | 7.0 | music | sound19.js · ZhidaoIntroSound.session |
| prism | audio19/boot.mp3 | 299084 | 14.2 | 7.0 | music | sound19.js · ZhidaoIntroSound.session |
| learn0 | audio19/voice.mp3 | 478892 | 1.630937 | 2.871688 | voice | account.js · daily |
| learn1 | audio19/voice.mp3 | 478892 | 4.602625 | 3.016458 | voice | account.js · daily |
| learn2 | audio19/voice.mp3 | 478892 | 7.719083 | 2.863979 | voice | account.js · daily |
| learn3 | audio19/voice.mp3 | 478892 | 10.683063 | 2.934438 | voice | account.js · daily |
| learn5 | audio19/voice.mp3 | 478892 | 13.7175 | 2.927 | voice | account.js · daily |
| learn6 | audio19/voice.mp3 | 478892 | 16.7445 | 2.898521 | voice | account.js · daily |
| learn9 | audio19/voice.mp3 | 478892 | 19.743021 | 2.990354 | voice | account.js · daily |
| learn10 | audio19/voice.mp3 | 478892 | 22.833375 | 2.868229 | voice | account.js · daily |
| learn11 | audio19/voice.mp3 | 478892 | 25.801604 | 2.99975 | voice | account.js · daily |
| learn12 | audio19/voice.mp3 | 478892 | 28.901354 | 2.940458 | voice | account.js · daily |
| learn13 | audio19/voice.mp3 | 478892 | 31.941813 | 2.801875 | voice | account.js · daily |
| learn14 | audio19/voice.mp3 | 478892 | 34.843688 | 2.823104 | voice | account.js · daily |
| learn15 | audio19/voice.mp3 | 478892 | 37.766792 | 2.802146 | voice | account.js · daily |
| learn16 | audio19/voice.mp3 | 478892 | 40.668937 | 2.070333 | voice | account.js · daily |
| learn4 | audio19/voice.mp3 | 478892 | 44.964042 | 1.990771 | voice | account.js · daily |
| learn7 | audio19/voice.mp3 | 478892 | 47.054812 | 2.124188 | voice | account.js · daily |
| learn8 | audio19/voice.mp3 | 478892 | 49.279 | 2.024771 | voice | account.js · daily |

## Чекпоинт

139 ID имеют привязку, 2 остаются в Lab. Сначала проверить переходы на iOS и Android, награды и обрыв связи в автомате. jam и refund оставлены для предпрослушивания. Ошибка сети или сбой 3D не подтверждает ни заклинивание механизма, ни возврат звёзд. role одинаков для всех игроков. Для duel выбран показ вариантов d15_stand, без передачи ответа игрока. Не публиковать сюжетные реплики.

## PROJECT ZERO · Сяочжи

37 уникальных реплик и частей писем на путунхуа. Канал voice, по нажатию. Эффекты и учебные записи из старого банка считаются отдельно. В окне ZERO кнопка запускает звук после показа текста. Для BLACKOUT используется zero-bridge.js, для чатов, воспоминаний и финала — zero-os.js. Для ZERO выбран готовый голос из каталога Sound. Другие герои остались без новой озвучки.

Sound · extend_audio · zh. Один сохранённый вымышленный голос. Промпт основного дубля — “Speak each independent line clearly in natural conversational Putonghua with expressive, gentle pauses. Observe the exact cue times. Leave silence between lines. Close dry microphone.” Для части дублей — “Keep exactly the same single speaker, stable pitch and tone throughout. Read every syllable clearly in natural conversational Putonghua with expressive, gentle pauses. Observe the exact cue times. Leave silence between lines. Close dry microphone.” Транскрипты с сюжетными деталями не публикуются в каталоге.

Размеры для JSON в байтах, длительность до кодирования MP3. В Sound Lab вставить точную открытую русскую реплику или китайское прощание. Адрес и ключ зависят от показанного текста. Это защита от случайных спойлеров, не серверный контроль доступа. Зная текст, можно открыть файл. Требуется Web Crypto в защищённом контексте. Сервер не менялся.

25 целевых тестов. В WebKitGTK 320×568 тест с данными сценария запустил 37 из 37 отдельных записей. Проверена остановка вызовов анимации. Это не сквозное прохождение. Пик после декодирования -3.60 dBFS. На физических устройствах не проверено. В отдельных дублях заметны вариации тембра и произношения.

| ID | Файл в os-1.9 | Секунды | Байт |
|---|---|---:|---:|
| xz.de632299a757c776cca1f68f | voice19/de632299a757c776cca1f68f.json | 10.0 | 107107 |
| xz.f74c96fe1da791875e58d101 | voice19/f74c96fe1da791875e58d101.json | 4.92 | 52835 |
| xz.05280d5b18deedc3c754c7cc | voice19/05280d5b18deedc3c754c7cc.json | 5.25 | 56419 |
| xz.e1c8cc3744534db212bba2de | voice19/e1c8cc3744534db212bba2de.json | 7.66 | 82275 |
| xz.dd50d69552d3239bee0f9880 | voice19/dd50d69552d3239bee0f9880.json | 6.8 | 73059 |
| xz.64e1423d10fbe8cb4c47f3d9 | voice19/64e1423d10fbe8cb4c47f3d9.json | 5.78 | 62051 |
| xz.3499d2a8746e0052a8501ca5 | voice19/3499d2a8746e0052a8501ca5.json | 3.71 | 40035 |
| xz.7651db4d21d4fd780b29a1ec | voice19/7651db4d21d4fd780b29a1ec.json | 8.31 | 89187 |
| xz.6a58e205016c7453a5b0ee98 | voice19/6a58e205016c7453a5b0ee98.json | 5.98 | 64355 |
| xz.80a9a8f36434673743e737f8 | voice19/80a9a8f36434673743e737f8.json | 10.59 | 113507 |
| xz.79c22b7898868549dd6605bc | voice19/79c22b7898868549dd6605bc.json | 6.79 | 72803 |
| xz.48fe03a9efd3943e5972385c | voice19/48fe03a9efd3943e5972385c.json | 7.76 | 83299 |
| xz.6045f0fd2ae3650f85e99176 | voice19/6045f0fd2ae3650f85e99176.json | 3.89 | 42083 |
| xz.0e7328f17e9778ba111478aa | voice19/0e7328f17e9778ba111478aa.json | 5.08 | 54627 |
| xz.e1fa0090e77be42c4dc292aa | voice19/e1fa0090e77be42c4dc292aa.json | 4.88 | 52579 |
| xz.8d69d2af9686c738a618da49 | voice19/8d69d2af9686c738a618da49.json | 10.79 | 115555 |
| xz.ecfda96b84569ea88b1cb83a | voice19/ecfda96b84569ea88b1cb83a.json | 5.52 | 59235 |
| xz.38d7efd391b6305396965894 | voice19/38d7efd391b6305396965894.json | 8.24 | 88419 |
| xz.c56301b23f709d5fd546000d | voice19/c56301b23f709d5fd546000d.json | 2.34 | 25443 |
| xz.4ab30d06ecbabe2c6482c235 | voice19/4ab30d06ecbabe2c6482c235.json | 11.56 | 123747 |
| xz.944c06f69a581c9a4c6fdcdd | voice19/944c06f69a581c9a4c6fdcdd.json | 4.81 | 51811 |
| xz.ace709f70563c8703395cd67 | voice19/ace709f70563c8703395cd67.json | 5.05 | 54371 |
| xz.3c5f4e84d920a12e5f206d82 | voice19/3c5f4e84d920a12e5f206d82.json | 5.62 | 60515 |
| xz.6502f1dcc4e2ae71300bc9bd | voice19/6502f1dcc4e2ae71300bc9bd.json | 6.34 | 68195 |
| xz.d27dda13d798c8bc5d5d24c3 | voice19/d27dda13d798c8bc5d5d24c3.json | 6.77 | 72803 |
| xz.6eac813c8b2da900b7aa53a4 | voice19/6eac813c8b2da900b7aa53a4.json | 8.75 | 93795 |
| xz.e9857d87a8c0b79a0ebed13f | voice19/e9857d87a8c0b79a0ebed13f.json | 1.94 | 21091 |
| xz.51a89ce85cee31d4b4fff0ad | voice19/51a89ce85cee31d4b4fff0ad.json | 7.35 | 78947 |
| xz.f4fa966f462da0e6e4cf113d | voice19/f4fa966f462da0e6e4cf113d.json | 0.89 | 10083 |
| xz.d585eb2a1c3379a725d5a3ff | voice19/d585eb2a1c3379a725d5a3ff.json | 2.82 | 30563 |
| xz.1d11f53aa54befce14fffb57 | voice19/1d11f53aa54befce14fffb57.json | 3.73 | 40291 |
| xz.091eee3594b1a0161b624ce5 | voice19/091eee3594b1a0161b624ce5.json | 4.29 | 46179 |
| xz.f3cafbffeb5c18bd6bbb899b | voice19/f3cafbffeb5c18bd6bbb899b.json | 9.0 | 96355 |
| xz.29a0f4396a43964a11055e48 | voice19/29a0f4396a43964a11055e48.json | 4.97 | 53603 |
| xz.ca0f97b6634493bc00657c11 | voice19/ca0f97b6634493bc00657c11.json | 4.95 | 53347 |
| xz.9be7744d1d0ed7e801d4e6c0 | voice19/9be7744d1d0ed7e801d4e6c0.json | 2.76 | 29795 |
| xz.f092da2f522e88780c8d05d3 | voice19/f092da2f522e88780c8d05d3.json | 5.64 | 60515 |

## ZERO · Unit Seven

41 запись ZERO, 2319835 байт в JSON, 217.10 с, максимальный декодированный пик -8.61 dBFS.

Оригинальный вымышленный язык. Sound VoiceCaster, две сессии extend_audio с одним голосом. Текст берётся из закрытого листа записи. Промпт для обеих сессий — “One speaker reciting individual lines of a fictional language exactly as written, pure short vowels, distinct consonants. Restrained, low, deliberate and intimate. Begin with precise even syllables, allowing a little tenderness on longer phrases. Dry close microphone. Leave the indicated silences between lines.”

После нарезки скорость 92%, фильтры 75–4900 Гц, лёгкий фленжер и отражение 21 мс. Канал voice. В Sound Lab выбрать ZERO и вставить уже показанный текст с продолжением через пробел. В приложении кнопка появляется у самой реплики. Применён отдельный префикс для ZERO в схеме хранения Сяочжи. Защита от случайных спойлеров не заменяет серверную авторизацию.

Проверено 27 целевыми тестами. В WebKitGTK 320×568 все 41 записи загрузились, расшифровались и стартовали. Индикатор первой записи изменился и остановился при отмене. Проверка вызовов микшера не покрывает прохождение всех веток и физические устройства. Вымышленный язык передан с небольшими фонетическими вариациями.

| ID | Файл | Байт | Секунды | Вызов |
|---|---|---:|---:|---|
| zero.b53eb9e1c4455ca5b794520b | zero19/b53eb9e1c4455ca5b794520b.json | 61027 | 5.712 | zero-os.js · чат |
| zero.d944762fb171947e52892604 | zero19/d944762fb171947e52892604.json | 46179 | 4.320 | zero-os.js · чат |
| zero.3d1c943fc39816312a418d37 | zero19/3d1c943fc39816312a418d37.json | 41059 | 3.840 | zero-os.js · чат |
| zero.8901d55d00d5d669a2a8bf84 | zero19/8901d55d00d5d669a2a8bf84.json | 105315 | 9.864 | zero-os.js · чат |
| zero.d447da977a34c4521e5060df | zero19/d447da977a34c4521e5060df.json | 67427 | 6.312 | zero-os.js · чат |
| zero.5868f5a11b833220effdc54a | zero19/5868f5a11b833220effdc54a.json | 100451 | 9.408 | zero-os.js · голоса |
| zero.61dc18f779dcda93a8cb791d | zero19/61dc18f779dcda93a8cb791d.json | 56931 | 5.328 | zero-os.js · чат |
| zero.c0c9a0c182b0f03139db2472 | zero19/c0c9a0c182b0f03139db2472.json | 41315 | 3.864 | zero-os.js · финал |
| zero.2b6d33b7965684486dfa1f05 | zero19/2b6d33b7965684486dfa1f05.json | 66147 | 6.192 | zero-os.js · финал |
| zero.08dad5c092edfc1bfae33209 | zero19/08dad5c092edfc1bfae33209.json | 56163 | 5.256 | zero-os.js · финал |
| zero.a06323ed29da8825988d4131 | zero19/a06323ed29da8825988d4131.json | 38755 | 3.624 | zero-os.js · финал |
| zero.95b02837db8bb81c00343adb | zero19/95b02837db8bb81c00343adb.json | 61283 | 5.736 | zero-os.js · финал |
| zero.a58b9c50a30ecd596b3579b8 | zero19/a58b9c50a30ecd596b3579b8.json | 50019 | 4.680 | zero-os.js · финал |
| zero.28b887f1585282b487b27c96 | zero19/28b887f1585282b487b27c96.json | 46435 | 4.344 | zero-bridge.js · BLACKOUT |
| zero.7a53d15278d80274c82c66c2 | zero19/7a53d15278d80274c82c66c2.json | 57955 | 5.424 | zero-os.js · чат |
| zero.537391e200b154a916034cca | zero19/537391e200b154a916034cca.json | 65379 | 6.120 | zero-os.js · воспоминания |
| zero.617def5c7b53bc726f0622e3 | zero19/617def5c7b53bc726f0622e3.json | 75875 | 7.104 | zero-os.js · воспоминания |
| zero.43aa2f64fd4cbfc31643ba60 | zero19/43aa2f64fd4cbfc31643ba60.json | 56419 | 5.280 | zero-os.js · воспоминания |
| zero.183c36122533f47754e8acf0 | zero19/183c36122533f47754e8acf0.json | 51043 | 4.776 | zero-os.js · воспоминания |
| zero.44341925c010263d29e2df5e | zero19/44341925c010263d29e2df5e.json | 45411 | 4.248 | zero-os.js · воспоминания |
| zero.1f42e4fddfc24334a9934932 | zero19/1f42e4fddfc24334a9934932.json | 21347 | 1.992 | zero-os.js · воспоминания |
| zero.dc239e9b2cffd3cde9e7f1ec | zero19/dc239e9b2cffd3cde9e7f1ec.json | 50531 | 4.728 | zero-os.js · воспоминания |
| zero.72dad3bac847643616e74b91 | zero19/72dad3bac847643616e74b91.json | 57187 | 5.352 | zero-os.js · чат |
| zero.5596ef9698fea68bb9add34c | zero19/5596ef9698fea68bb9add34c.json | 36195 | 3.384 | zero-os.js · чат |
| zero.423831f76678f55b41edaa6d | zero19/423831f76678f55b41edaa6d.json | 46179 | 4.320 | zero-os.js · чат |
| zero.d815d940d671a4cef954e87d | zero19/d815d940d671a4cef954e87d.json | 41059 | 3.840 | zero-os.js · чат |
| zero.83977fb2dba27a6e3be6f361 | zero19/83977fb2dba27a6e3be6f361.json | 22115 | 2.064 | zero-os.js · воспоминания |
| zero.9e1f2be4e552b090aca797aa | zero19/9e1f2be4e552b090aca797aa.json | 65635 | 6.144 | zero-os.js · чат |
| zero.7e4118e07a5509fac9176926 | zero19/7e4118e07a5509fac9176926.json | 32099 | 3.000 | zero-os.js · воспоминания |
| zero.bb55bff233bfb1eb7c383132 | zero19/bb55bff233bfb1eb7c383132.json | 84835 | 7.944 | zero-os.js · чат |
| zero.dab8314f367ccc78a31f9b86 | zero19/dab8314f367ccc78a31f9b86.json | 26467 | 2.472 | zero-os.js · воспоминания |
| zero.3da8f063efc704f86fd7e06e | zero19/3da8f063efc704f86fd7e06e.json | 57443 | 5.376 | zero-os.js · чат |
| zero.9702be67798700388cc58475 | zero19/9702be67798700388cc58475.json | 25443 | 2.376 | zero-os.js · воспоминания |
| zero.238e65a53a6c29e5ee8c2eb7 | zero19/238e65a53a6c29e5ee8c2eb7.json | 62051 | 5.808 | zero-os.js · чат |
| zero.17dbd4b0e621928a136eae5c | zero19/17dbd4b0e621928a136eae5c.json | 76387 | 7.152 | zero-os.js · финал |
| zero.f5dcf2132d9d2b4a1daba375 | zero19/f5dcf2132d9d2b4a1daba375.json | 61795 | 5.784 | zero-os.js · финал |
| zero.e22d1fc2b8c054396f94477b | zero19/e22d1fc2b8c054396f94477b.json | 61283 | 5.736 | zero-os.js · финал |
| zero.6d1040bf544450d7d3299620 | zero19/6d1040bf544450d7d3299620.json | 41315 | 3.864 | zero-os.js · финал |
| zero.fd2a877ab4dcf4775efeca93 | zero19/fd2a877ab4dcf4775efeca93.json | 85603 | 8.016 | zero-os.js · финал |
| zero.1dd71cf37270d07b7e7b7f2d | zero19/1dd71cf37270d07b7e7b7f2d.json | 144227 | 13.512 | zero-os.js · финал |
| zero.699d77fbeeaf9521a88e72e7 | zero19/699d77fbeeaf9521a88e72e7.json | 30051 | 2.808 | zero-os.js · финал |
