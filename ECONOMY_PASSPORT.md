# ZHIDAO Protocol Economy Passport

Snapshot: 2026-06-06

> Это паспорт экономики **сезона 1 (Пекин)**. Принципы экономики V4 Hainan
> (без пассивного дохода, витрина дня, траты внутри игр, общие цели группы,
> финал, панель экономики) — `V4_GAMES.md` §5.
>
> **Магазин Hainan V4 живёт в разделе «Магазин Hainan V4» в конце этого файла.**
> Всё про магазин выше (скидки Гуаньси/Чжунли, кэшбэк Панды, перепродажа
> за 50–60%, `extra_case`) — сезон 1 и в V4 не работает.

## Core Model

- `points` are the spendable wallet: `★`.
- `rep_score` is public protocol reputation: `REP`.
- Public leaderboard uses `rep_score`, not wallet balance.
- `★` can be earned, spent, transferred through controlled mechanics, and burned by fees.
- `REP` cannot be spent, transferred, gifted, or bought through P2P.

Short rule:

`REP` shows contribution. `★` show wallet power.

## REP Rules

REP grows automatically only from diary rating:

| Action | REP |
| --- | ---: |
| Diary 1 star | `+15` |
| Diary 2 stars | `+30` |
| Diary 3 stars | `+50` |
| Diary bonus | `+20` |

REP decreases automatically from presence penalties:

| Action | REP |
| --- | ---: |
| Morning/evening/manual presence penalty | same negative delta as wallet penalty |

Admins can adjust REP manually through `/api/admin/rep`.

REP does not change from:

- shop purchases;
- gifts;
- contracts;
- contract fees;
- raids;
- cases/prayers;
- card or implant passive income;
- salary;
- item resale;
- random drops.

## Wallet Sources

| Source | Wallet | REP | Notes |
| --- | ---: | ---: | --- |
| Diary rating | `+15/+30/+50★`, optional `+20★` | same delta | API-side, logged. |
| Presence scan reward | `+1 scan_attempt` | `0` | New morning/evening confirmation, cap `7`. |
| Presence base reward | `+5★` | `0` | New morning/evening confirmation, guaranteed, no item required. Kept below the weakest card bonus (Forest `+8★`) so card/implant ownership stays a real upgrade. |
| Admin wallet action | configurable | `0` | `/api/admin/points`. |
| Bot `/award` | configurable | `0` | Direct DB write; should be moved to API/log. |
| Sunday salary | default `+100★` | `0` | Bot-side; Red Dragon doubles it. |
| Raid win | `+100★` | `0` | Entry is `-50★`, win chance `40%`. |
| Case cash drop | `0/+30/+60/+100★` | `0` | Costs scan attempt, not direct ★. |
| Genshin prayer cash drop | `+30/+60★` | `0` | Costs scan attempt, not direct ★. |
| Card duplicate disassemble | `+50★` | `0` | Duplicate recovery. |
| Implant duplicate disassemble | `+50★` | `0` | Duplicate recovery. |
| Shop resale | `50%` or `60%` with Panda | `0` | Recovery, not profit if bought normally. |
| Contract payout | `reward - fee` | `0` | Transfer from creator's frozen reward. |

## Wallet Sinks

| Sink | Wallet | REP | Notes |
| --- | ---: | ---: | --- |
| Shop purchase | item price | `0` | Guanxi/Zhongli discounts can reduce price. |
| Gift tax | `20★`, or `15★` with Fox once/day | `0` | Non-admin gift limit: `5/day`. |
| Contract fee | `10%`, minimum `2★` | `0` | Burned after successful completion. |
| Raid entry | `-50★` | `0` | Max `2` personal attempts/day, `3` public raids/day. |
| Presence penalty | default `-50★` | same negative delta | Can be reduced/blocked by passives. |
| Admin/bot penalty | configurable | usually `0` REP unless API presence/admin REP is used | Bot penalty currently direct DB write. |
| Legendary attacks | `-10★/-15★/-5★ collateral` | `0` | Red Dragon / NetWatch actions. |

## Contracts

Rules:

- Student reward range: `5-50★`.
- Admin reward range: `5-100★`.
- Active contracts per creator: `3`.
- Completed contracts per worker per day: `5`.
- Daily creator spend limit: `150★`.
- Daily worker earn limit: `150★`.
- Fee: `10%`, minimum `2★`.
- Completion under `5` minutes is marked suspicious.
- Self-accept is blocked.
- Anonymous public posting is allowed, but admin monitor keeps real identities.

Card interaction:

- Zhongli: once/day reduces contract fee by `1★`.
- Sea: first completed contract as assignee per day gives `+5★`.

## Gifts

Rules:

- Non-admins can send up to `5` gifts/day.
- Sender pays gift tax.
- Recipient receives the item.
- Gifted items can still be sold, so gifts remain an indirect value-transfer channel.

Current protection:

- `20★` tax, or `15★` once/day with Fox.
- Daily cap.
- Admin monitor tracks repeated gift pairs and contract/gift overlap.

If abuse appears later, the next strict option is: gifted items cannot be sold, or gifted resale rate is reduced.

## Raids

Current math:

- Entry: `50★`.
- Win reward: `100★`.
- Win chance: `40%`.
- Expected value: `0.4 * 100 - 50 = -10★`.

This means raid is a mild sink, not a farm.

Card interaction:

- Pyro: first failed raid/day refunds `10★`.
- Star: first failed raid/day refunds `15★`.
- Star: first successful raid/day gives `+10★`.

If a player has both Pyro and Star, first failed raid loss becomes `-25★` instead of `-50★`.

## Cases And Prayers

Current model:

- Cases and Genshin prayers spend `scan_attempts`, not direct `★`.
- `scan_attempts` come from activity and shop item `extra_case`.
- Non-admin scan attempts are capped at `7`.

Scan attempt sources:

- New morning/evening confirmation: `+1`.
- First diary reaching `3★`: `+1`.
- Shop item `extra_case`: `+1`.
- Zhongli first shop purchase/day: `+1`.
- Moon evening confirmation/day: `+1`.

Cases:

- Gold/purple/black roll.
- Possible cash prizes: `+30★`, `+60★`, `+100★`.
- Possible utility/item/implant drops.

Genshin prayers:

- Blue/purple/gold pools.
- Possible cash prizes: `+30★`, `+60★`.
- Possible cards, immunity, free-time item.
- Fox can turn first `+30★` prayer/day into `+60★`.
- Sea grants `+20★` on every 3rd prayer/day.
- Moon duplicate grants `+50★`.

## Implant Passives

Implemented:

- Guanxi: `-10%` shop discount.
- Terracota: blocks one penalty/day; after block, next penalty reduced by `5★`.
- Panda: `min(10★, 40% of price)` cashback on shop purchase (caps arbitrage even on cheap future items); resale `60%` instead of `50%`.
- Shaolin: `+20★` for timely morning/evening confirmation; `+10★` for full morning+evening day.
- Linguasoft: `+30★` for new `3★` diary; `+20★` for three consecutive `3★` diary entries.
- Caishen: `+15★` daily bot-side.
- Qilin: diminishing-returns daily payout, `max(8★, 40★ - (N-1)*6★)` per owner (already capped, see Inflation Risks).
- Red Dragon: salary/award multiplier in bot; active legendary actions.
- NetWatch: `+25★` daily bot-side; active legendary actions.

## Card Passives

Ordinary cards:

- Pyro: first penalty/day refunds up to `25★`; first failed raid/day refunds `10★`.
- Fox: first `+30★` prayer/day becomes `+60★`; first gift/day tax is `15★` instead of `20★`.
- Fairy: `+10★` for first new morning/evening confirmation; `+10★` for full morning+evening day.
- Literature: `+15★` for new `3★` diary; `+10★` for diary bonus line.
- Forest: `+8★` for morning confirmation; `+6★` for first manual presence confirmation/day.
- Sea: every 3rd prayer/day gives `+20★`; first completed contract/day gives `+5★`.
- Moon: duplicate gives `+50★`; evening confirmation gives `+1 scan_attempt`.

Legendary cards:

- Zhongli: `-5%` shop discount; first contract/day reduces fee by `1★`; first shop purchase/day gives `+1 scan_attempt`.
- Star: first penalty/day is reduced by `15★`; new `3★` diary gives `+10★`; first raid win/day gives `+10★`; first raid failure/day refunds `15★`.

## Main Inflation Risks

1. ~~Qilin can scale fastest: total daily mint is `10 * N^2`.~~ Fixed: diminishing-returns formula caps per-owner payout, total mint grows ~linearly with N.
2. Bot-side salary and passive payouts bypass `economy_log`.
3. Gifts are still indirect value transfer through resale.
4. Cards now add more daily bonuses, but all new effects are capped by daily keys.
5. Scan attempts can convert activity into random value, so the cap `7` matters.
6. ~~Panda cashback + 60% resale could exceed item price for items priced ≤25★.~~ Fixed: cashback is now `min(10★, 40% of price)`, so buy+resell can never net a profit regardless of future item pricing.

## Required Follow-Up

1. Move bot `/award`, `/penalize`, `/зп`, Caishen, Qilin, NetWatch payouts to API or add `economy_log` writes.
2. ~~Decide a Qilin cap before trip launch.~~ Done — diminishing returns formula in `zhidao_bot_ready.py`.
3. Keep gift/contract monitoring enabled.
4. After server deploy, run `python3 -m py_compile /root/zhidao_api.py`.
5. Do one real Telegram smoke test for: diary rating, presence, shop purchase, gift, contract completion, raid.

---

## Магазин Hainan V4

Обновлено 2026-12-14. Источник истины — код: `zhidao_v4/shop.py`, каталог
`static/app/assets/shop/shop.json` и `drops.json`; цифры ниже сверены с ними.
Цены и запас в каталоге: менять через пользователя (см. «не менять экономику
между делом» в `CLAUDE.md`).

### Что продаётся

- **18 вещей в шести коллекциях по три:** 2 рамки и 1 набор звуков в каждой.
  Цены 20–60★ (границы `cosmetic_price_min/max` проверяются при загрузке каталога).
- **Вне коллекций, в продаже каждый день (`standing`):** восемь живых обоев по 50★,
  три карточки участника по 40★ (покупаются в «Личном пропуске», «Нефритовая» бесплатна)
  и голос Сяочжи за 50★ (с 2026-12-21; двенадцать статичных обоев убраны).
- **Купон «+30 минут свободы» (`walk`), 120★.** Копится в инвентаре, гасит вожатый.
  Единственный товар не из коллекции; он в витрине каждый день. С 2026-12-24 — не больше одного
  в день в одни руки, а покупки вожатых запас не уменьшают.
- **Награды (`kind: award`) не продаются:** кубок фракции, «Тайный агент»,
  «Послание Архитектора» выдают игры.

| Коллекция | Дни поездки | Дни | Сумма цен |
| --- | --- | ---: | ---: |
| 1 · Бухта рассвета | 5–6 янв | 2 | 100★ |
| 2 · Нефритовый лес | 7–8 янв | 2 | 130★ |
| 3 · Пиксельный закат | 9–10 янв | 2 | 110★ |
| 4 · Орбитальная станция | 11–12 янв | 2 | 100★ |
| 5 · Ночной рынок | 13–14 янв | 2 | 140★ |
| 6 · Золотой финал | 15–16 янв | 2 | 160★ |

Все 18 вещей коллекций стоят **740★**, двенадцать постоянных — **570★**; купон не считается. Расписание считается
от даты старта сезона (`DURATIONS = (2,2,2,2,2,2)`, цикл 12 дней, считается от начала сезона 5.01; с 2026-12-31, вылет 16-го), поэтому при
другой длине поездки коллекции сдвигаются, а не растягиваются. Витрина
обновляется ежедневно в **07:00** по поясу сезона; день витрины до 07:00 ещё вчерашний.

### Запас и покупка

- В автомате в день шесть мест: три вещи коллекции, двое живых обоев по очереди
  и купон. Все постоянные вещи всегда доступны в окне «Коллекции сезона».
- **Запас на день: 10 штук каждой вещи и 10 купонов** (с 2026-12-26; константы в
  `shop.offers` и `street.machine`, было 5 и 3). Это общий запас на весь сезон, а не на человека. Последнюю
  штуку получает один покупатель (условный `UPDATE … sold < stock`).
  Архитектор может поменять запас или выключить товар (`store` в `metadata_json` сезона).
- Косметика покупается **один раз** на аккаунт и сезон; купон можно копить.
- Покупка — запись журнала (`shop.buy`) с идемпотентным ключом, проверкой
  дня витрины и `expected_price`: если витрина или цена сменились, покупка
  отклоняется (409), звёзды не списываются.
- **Скидок, кэшбэка и перепродажи в V4 нет.** Единственное снижение цены —
  акция Архитектора («Центр событий», `promotions.py`, 1–90%), на выбранный
  товар или на весь магазин; в журнале остаются `promo_id` и `regular_price`.
- REP не меняется ни при покупке, ни при чём-либо в магазине.

### Награда за полную коллекцию

Только отметка «Собрана ✓» в окне «Коллекции сезона» и на плашке автомата.
**Звёзд за комплект нет** (решение пользователя 2026-12-14). Отметка считается
из владения вещами, в базе не хранится и ничего не выдаёт.

### Анонс коллекций

Будущие коллекции в расписании скрыты («?»). Название открывается ровно за
**24 часа** до смены (`ANNOUNCE_HOURS`); у финала анонса нет.

### Бюджет ребёнка (для сверки, не правило)

Чтобы купить всё из текущей коллекции, нужно 100–160★ за 2–3 дня плюс купон
120★. Если дневной приток ★ ниже этого, дефицит работает так, как задумано:
выбор, а не «купить всё». Проверять после первых дней поездки по панели
экономики Архитектора, не подгонять заранее.

### Решения владельца (2026-12-26)

- **По 10 в день** и купонов «+30 минут», и каждой вещи во всех автоматах. Заменяет запас из
  решения 2026-12-14. Купон по-прежнему не больше одного в день в одни руки. В консоли
  «Магазин» запас товара можно менять в пределах 3–10.

### Решения владельца (2026-12-14)

- **Запас остаётся 5 штук на вещь в день** (3 на купон). Прежнее «3–5» из
  решения 2026-09-11 снято: цифра в коде и есть решение.
- **Ожидается около 30 детей.** Значит, одну вещь за день может купить примерно
  каждый шестой; остальные берут другую вещь коллекции или ждут. Дефицит
  мягкий: за 2–3 дня работы коллекции комплект из трёх вещей реально собрать.

## Ревизия экономики V4 — 2026-12-24

Цифры взяты из кода. «Обычно» — оценка по весам капсул и правдоподобной явке, а не
замер: настоящих данных до поездки нет.

### Сколько приходит

| Источник | За раз | Предел | Обычно в день |
| --- | --- | --- | ---: |
| Переклички | 1 попытка капсулы (≈ 14★) | утро и вечер | ≈ 29★ |
| Дневник | 8/15/25★, бонус +10; попытка за 3★; 15/30/50 REP, бонус +20 | раз в день | ≈ 18★ |
| Три приказа | 5★; серия 3 дня — попытка | раз в день | ≈ 3★ |
| Протокол 60 | 30/20/10★ и столько же REP, топ-3 | 1 приз в день, от 10 игроков | вместе ≈ 10–15★ |
| Саботаж | 10★ победившей стороне | 1 в день, от 8 игроков, игра от 5 минут | |
| Контрабанда | 10★ лучшему | 1 в день и 3 за неделю, от 4 игроков | |
| Рынок | 10/6/3★, топ-3 | 1 в день, от 4 игроков | |
| Тайный агент | 5★ за миссию | 2 в день | |
| Захват | 8★ и 10 REP лидирующей фракции | 1 в день | |
| Квиз; финал сюжета | до 20★; 20★ и рамка | один раз | — |
| Подарочный код | 1–50★ | **предела нет**, решает вожатый | — |
| Ручная выдача | до 100★ и 50 REP за раз | **предела нет**, решает вожатый | — |

Итого обычно **≈ 60–70★ в день, ≈ 1000–1100★ за поездку**; теоретический максимум без
ручных выдач — около 165★ в день. Прежний ориентир «30–45★» не считал переклички,
приказы и игры.

### Куда уходит

Разовых покупок на **2145★**: коллекции 740, постоянные вещи 570, уличные автоматы 835.
Повторяемые траты: купон 120★, мелочи Happy Mart 5–15★, вирус, обмен, метки, копилки
Захвата, аукцион. Обычному ребёнку на всё не хватит — выбор остаётся до конца поездки.

### Исправлено 2026-12-24

- Аукцион: имена победителей; за попытки сверх семи возвращается доля ставки; закрыть до
  открытия нельзя; выбывший участник лот не занимает.
- Закрытие сезона подводит аукцион, Рынок и день Захвата, возвращает ставки и копилки.
- Приказы: «обмен» только при дубликате и 5★; Рынок и Захват не после их закрытия; встреча,
  дуэль и ход засчитываются, даже если игра стёрла свою строку; только в дни поездки;
  оборвавшаяся партия не считается сыгранной.
- Контрабанда: приз не теряется, если партию закончил чей-то выход.
- Протокол 60 «по очкам»: за ноль очков приза нет. Захват: новая война в тот же день второй
  раз не платит. Дневник: снизить и вернуть оценку — не способ получить ★ дважды.
- Награды только детям: квиз, финал сюжета, рамки агента и Кубка фракции.
- Панель экономики не считает штат и возвраты ставок.
- Наградные рамки (аукцион, кубки, серия, агент) надеваются в OS 1.9 и видны в рейтинге; попытка
  купить награду — отказ, а не ошибка сервера.

### Решения владельца 2026-12-24

1. **Купон «+30 минут»**: из магазина — один в день в одни руки; вес в капсулах вдвое меньше
   (8 → 4 в золотом уровне, ≈ 1,2 купона на ребёнка за поездку вместо 2,3). Всего за поездку
   теперь до ≈ 85 штук вместо ≈ 120: запас магазина (3 в день) не менялся.
2. **Контрабанда** — не больше трёх призов за любые семь дней подряд. **Саботаж** — приз только
   если сама игра длилась от пяти минут (собрания не в счёт).
3. **Покупки вожатых** общий запас дня не уменьшают.
4. **Предел семи попыток** остаётся; когда запас полон, ребёнок раз в день видит предупреждение.

Не закрыто: Рынок с одной символической сделкой. Один ребёнок может выиграть несколько лотов
аукциона.

## Импланты V4 — 2026-12-25

Решение владельца: таблица ниже, а легендарные — «более желанные». Числа и тексты —
`assets/chips/chips.json`, код — `chips.py`, начисления в журнале — `chip.bonus`.
REP импланты не меняют. Действует только за дела: пассивного дохода по-прежнему нет.

Одновременно работают один обычный (или улучшенный) и один легендарный; менять
каждый можно раз в день.

| Имплант | Эффект | Улучшенный (вдвое) |
|---|---|---|
| Шаолинь | +5★ за утреннюю и вечернюю перекличку | Тайцзи +10★ |
| Linguasoft | +10★ за дневник на 3★ | Бяньцай +20★ |
| Цайшэнь | +10★ за все три приказа | Цзинь Чань +20★ |
| Цилинь | +1★ за каждого другого носителя на перекличке, до 5★ | Чжуцюэ +2★, до 10★ |
| Панда | 10★ за «пустую миску», раз в день | Кои 20★ |
| Гуаньси | скидка 10% на витрине автомата | Мяньцзы 20% |

**Легендарные** (вес в капсулах не менялся, ожидается 1–2 на всю группу):

- **Красный Дракон** — призы в играх и за приказы вдвое, +10★ за каждую перекличку.
- **Терракота** — вместо «пустой миски» всегда 30★, утром две капсулы вместо одной.
- Обоим: при первом выпадении купон «+30 минут» и объявление всем (только детям);
  пока вставлен — особая рамка в рейтингах и за столом.

Оценка, не замер: редкий даёт до ≈ 10★ в день, улучшенный ≈ 20★, легендарный ≈ 40★
(≈ +600★ за поездку у одного-двух человек). Уличные автоматы скидки не дают.

## Штрафы V4 — 2026-12-25

Решение владельца. Суммы и причины — `assets/penalties/penalties.json`, код —
`penalties.py`, журнал — `penalty.apply` и `penalty.refund` (отмена; не считается
заработком). Ставит любой сотрудник из панели вожатого, только участникам.

| Кнопка | Штраф |
|---|---|
| Предупреждение | ничего, только уведомление |
| Мелкое | −10★ |
| Режим | −20★ и −5 REP |
| Серьёзное | −50★ и −20 REP |

С одного ребёнка за день — не больше 50★ и 20 REP, баланс не уходит ниже нуля.
Отменить можно в тот же день, возвращается ровно снятое. Уведомление со штрафом
видит только сам ребёнок. «Нет на месте» на перекличке само ничего не списывает.
