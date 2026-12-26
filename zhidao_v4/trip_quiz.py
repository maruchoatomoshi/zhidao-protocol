"""Квиз о Хайнане в ожидании поездки: одна попытка, звёзды за верные ответы.

Правильные ответы знает только сервер и отдаёт их после отправки. Квиз
открыт и в черновике сезона — для этого он и нужен, — поэтому идёт мимо
`cases.authorize(write=True)`, который требует запущенный сезон.
Отдельной таблицы нет: попытка — это запись `quiz.answer` в журнале аудита.
"""
from __future__ import annotations

import json
from contextlib import closing

from fastapi import Depends, HTTPException
from pydantic import BaseModel, ConfigDict, Field

from . import cases, welcome
from .db import connect_database, immediate_transaction

STARS_PER_ANSWER = 2
OPERATION = "quiz.reward"
ACTION = "quiz.answer"

# (вопрос, варианты, номер верного, что рассказать после). Отвечают дети 10–12 лет:
# вопросы должны угадываться без подготовки, а интересное — в пояснении.
QUESTIONS = [
    ("Что такое Хайнань?", ["Остров", "Горы", "Пустыня"], 0,
     "Это большой остров на юге Китая. 海 — море, 南 — юг."),
    ("Какая погода на Хайнане в январе?", ["Мороз и снег", "Тепло", "Всегда холодный дождь"], 1,
     "Там тепло, даже когда дома зима."),
    ("Что растёт там на пальмах?", ["Клюква", "Шишки", "Кокосы"], 2,
     "Хайкоу, столицу Хайнаня, называют «кокосовым городом»."),
    ("На каком языке там говорят?", ["На китайском", "На французском", "На японском"], 0,
     "Несколько слов по-китайски тебе пригодятся."),
    ("Как по-китайски «привет»?", ["再见 zàijiàn", "你好 nǐ hǎo", "谢谢 xièxie"], 1,
     "你好 — привет, а 再见 — до свидания."),
    ("Как по-китайски «спасибо»?", ["你好 nǐ hǎo", "好 hǎo", "谢谢 xièxie"], 2,
     "谢谢 xièxie — спасибо. Скажи это в столовой."),
    ("Какое животное все знают как символ Китая?", ["Панда", "Кенгуру", "Пингвин"], 0,
     "По-китайски панда — 熊猫, «медведь-кошка»."),
    ("Чем в Китае обычно едят?", ["Руками", "Палочками", "Только ложками"], 1,
     "Палочки — 筷子 kuàizi. Можно потренироваться заранее."),
    ("Что точно пригодится на Хайнане?", ["Лыжи", "Валенки", "Крем от солнца"], 2,
     "Солнце там яркое, даже в январе."),
    ("Что находится вокруг Хайнаня?", ["Море", "Лес", "Степь"], 0,
     "Это Южно-Китайское море."),
]


class Answers(BaseModel):
    model_config = ConfigDict(extra="forbid")
    answers: list[int] = Field(min_length=len(QUESTIONS), max_length=len(QUESTIONS))


def access(db, account_id: int, season_id: int) -> bool:
    """Пускает участника и организатора; True — есть строка участия (значит, и кошелёк для ★)."""
    season = db.execute("SELECT status FROM v4_seasons WHERE id=?", (season_id,)).fetchone()
    if not season or season["status"] not in ("draft", "active"):
        raise cases.CaseError("Квиз уже закрыт.", 409)
    member = db.execute("""SELECT 1 FROM v4_season_memberships
        WHERE season_id=? AND account_id=? AND status='active'""", (season_id, account_id)).fetchone()
    staff = cases.can_manage(db, account_id, season_id)
    if not member and not staff:
        raise cases.CaseError("Вы не участник этой поездки.", 403)
    if season["status"] == "draft" and not staff and not welcome.is_open(db, season_id):
        raise cases.CaseError("Квиз откроется чуть позже.", 409)
    return bool(member) and not staff        # штат проходит квиз без звёзд


def saved(db, account_id: int, season_id: int):
    row = db.execute("""SELECT after_json FROM v4_audit_log
        WHERE season_id=? AND action=? AND entity_type='quiz' AND entity_id=?""",
                     (season_id, ACTION, str(account_id))).fetchone()
    return json.loads(row["after_json"]) if row else None


def view(done):
    result = dict(done, review=done.get("review", [])) if done else None
    return dict(reward=STARS_PER_ANSWER, done=result,
                questions=[] if done else [dict(text=q[0], options=q[1]) for q in QUESTIONS])


def submit(db, account_id: int, season_id: int, answers: list[int], request_id=None):
    member = access(db, account_id, season_id)
    old = saved(db, account_id, season_id)
    if old:
        return view(old)
    if any(not 0 <= a < len(q[1]) for a, q in zip(answers, QUESTIONS)):
        raise cases.CaseError("Такого варианта нет.", 400)
    score = sum(a == q[2] for a, q in zip(answers, QUESTIONS))
    stars = score * STARS_PER_ANSWER if member else 0
    if stars:
        cases.ensure_wallet(db, account_id, season_id)
        wallet = db.execute("SELECT stars,scans,rep FROM v4_case_wallets WHERE season_id=? AND account_id=?",
                            (season_id, account_id)).fetchone()
        db.execute("UPDATE v4_case_wallets SET stars=stars+? WHERE season_id=? AND account_id=?",
                   (stars, season_id, account_id))
        db.execute("""INSERT INTO v4_economy_operations(season_id,account_id,actor_account_id,operation,
                stars_delta,scans_delta,rep_delta,stars_after,scans_after,rep_after,details_json)
            VALUES (?,?,?,?,?,0,0,?,?,?,?)""",
                   (season_id, account_id, account_id, OPERATION, stars, wallet["stars"] + stars,
                    wallet["scans"], wallet["rep"], cases.encoded({"score": score})))
    # Разбор пишется вместе с попыткой: поправленные позже вопросы его не перепутают.
    review = [dict(text=text, correct=options[right], yours=options[picked], right=picked == right, note=note)
              for (text, options, right, note), picked in zip(QUESTIONS, answers)]
    done = dict(answers=answers, score=score, total=len(QUESTIONS), stars=stars, review=review)
    db.execute("""INSERT INTO v4_audit_log(actor_account_id,season_id,action,entity_type,entity_id,request_id,after_json)
        VALUES (?,?,?,'quiz',?,?,?)""",
               (account_id, season_id, ACTION, str(account_id), request_id, cases.encoded(done)))
    return view(done)


def register_trip_quiz(app, current, csrf):
    def run(work, write=False):
        with closing(connect_database(app.state.db_path)) as db:
            try:
                if write:
                    with immediate_transaction(db):
                        return work(db)
                db.execute("BEGIN")
                return work(db)
            except cases.CaseError as exc:
                raise HTTPException(exc.status, str(exc)) from exc

    @app.get("/api/v4/seasons/{season_id}/quiz")
    def read(season_id: int, user=Depends(current)):
        def work(db):
            access(db, user.account_id, season_id)
            return view(saved(db, user.account_id, season_id))
        return run(work)

    @app.post("/api/v4/seasons/{season_id}/quiz")
    def answer(season_id: int, payload: Answers, user=Depends(csrf)):
        return run(lambda db: submit(db, user.account_id, season_id, payload.answers), write=True)
