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

from . import cases
from .db import connect_database, immediate_transaction

STARS_PER_ANSWER = 2
OPERATION = "quiz.reward"
ACTION = "quiz.answer"

# (вопрос, варианты, номер верного, что рассказать после)
QUESTIONS = [
    ("Что означает название «Хайнань» (海南)?", ["Остров пальм", "Юг моря", "Красная гора"], 1,
     "海 — море, 南 — юг."),
    ("Какой город — столица Хайнаня?", ["Санья", "Пекин", "Хайкоу"], 2,
     "Санья знаменита пляжами, но столица — Хайкоу."),
    ("Как называется пролив между Хайнанем и материком?", ["Цюнчжоуский", "Тайваньский", "Берингов"], 0,
     "琼 (цюн) — короткое название Хайнаня."),
    ("Какой народ издавна живёт на Хайнане?", ["Монголы", "Ли", "Тибетцы"], 1,
     "Народ ли (黎族). Уезд Линшуй — автономный уезд народа ли."),
    ("Какое дерево стало символом Хайкоу?", ["Сакура", "Бамбук", "Кокосовая пальма"], 2,
     "Хайкоу называют «кокосовым городом» — 椰城."),
    ("Что находится в городе Вэньчан?", ["Космодром", "Великая стена", "Терракотовая армия"], 0,
     "С космодрома Вэньчан запускают ракеты."),
    ("Какое знаменитое блюдо названо в честь Вэньчана?", ["Утка", "Курица", "Пельмени"], 1,
     "Курица по-вэньчански, 文昌鸡."),
    ("В Москве полдень. Сколько времени на Хайнане?", ["07:00", "12:00", "17:00"], 2,
     "Хайнань впереди Москвы на пять часов."),
    ("Кого изображает огромная статуя у моря в Санье?", ["Гуаньинь", "Конфуция", "Панду"], 0,
     "Гуаньинь — богиня милосердия, статуя высотой 108 метров."),
    ("Как по-китайски «спасибо»?", ["你好 nǐ hǎo", "再见 zàijiàn", "谢谢 xièxie"], 2,
     "谢谢 — спасибо, 你好 — привет, 再见 — до свидания."),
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
    if not member and not cases.can_manage(db, account_id, season_id):
        raise cases.CaseError("Вы не участник этой поездки.", 403)
    return bool(member)


def saved(db, account_id: int, season_id: int):
    row = db.execute("""SELECT after_json FROM v4_audit_log
        WHERE season_id=? AND action=? AND entity_type='quiz' AND entity_id=?""",
                     (season_id, ACTION, str(account_id))).fetchone()
    return json.loads(row["after_json"]) if row else None


def view(done):
    result = None
    if done:
        result = dict(done, review=[
            dict(text=text, correct=options[right], yours=options[picked], right=picked == right, note=note)
            for (text, options, right, note), picked in zip(QUESTIONS, done["answers"])])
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
    done = dict(answers=answers, score=score, total=len(QUESTIONS), stars=stars)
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
