# PROJECT ZERO · A–G
В этой папке запустить python3 -m http.server 8741. Открыть localhost на порту 8741.
Первый день ?state=track&glitch=0. Без параметров открывается chat. Помехи 0–3.
Стрелки перебирают макеты, выпадающий список открывает состояние напрямую.
События на #app всплывают. CustomEvent.detail содержит аргументы по порядку.
- zero:answer [eventCode, optionCode]
- zero:solve [puzzleCode, phrase]
- zero:hint [puzzleCode]

Автономная демонстрация. В сборке заменить переходы к фиктивным ответам и проверку примера women zai zheli на ответы движка. Демо использует статические доверенные строки, не подставлять внешние данные в innerHTML. Допуск, числа, результаты и печати демонстрационные, не сохраняются. Трек заменить. Китайский ожидает проверки. Для сверки источников см. ZERO_CODEX_BRIEF.md. Скриншоты пока не проверены.

## Состояния
track, play, heard, staff, later, chat, reply0, reply1, reply2, wait, role0, sender0, role1, sender1, role2, sender2, role3, sender3, role4, sender4, sender5, sender6, sender7, key, error, hint, done, story, sent, vote, voted, closed, files, lock0, lock1, lock2, lock3, half, open, passport0, stamps, passport6, marks
