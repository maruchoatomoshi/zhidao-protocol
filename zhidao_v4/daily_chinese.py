"""Three daily Hainan activities. A stamp is a day with three distinct completions."""
import hashlib
from collections import defaultdict
from contextlib import closing
from datetime import date, datetime, timedelta
from zoneinfo import ZoneInfo

from fastapi import Depends, HTTPException
from pydantic import BaseModel, ConfigDict, Field

from .daily_lessons import LESSONS
from .db import connect_database, immediate_transaction


class Answer(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)
    day: str = Field(pattern=r"^[0-9]{4}-[0-9]{2}-[0-9]{2}$")
    lesson: int = Field(ge=0, lt=len(LESSONS))
    task: int = Field(ge=0, le=2)
    choices: list[int] = Field(min_length=1, max_length=3)


def today(zone):
    return datetime.now(ZoneInfo(zone)).date()


def options(day, aid, task, values):
    def rank(i):
        return hashlib.sha256(f"v1/{day}/{aid}/{task}/{i}".encode()).digest()
    order = sorted(range(3), key=rank)
    if task == 1 and order == [0,1,2]:
        order = [1,2,0]
    return [values[i] for i in order]


def play(db, sid, aid, cmd=None):
    row = db.execute("""SELECT s.name,s.status,s.timezone,s.starts_on,s.ends_on,m.status AS member
        FROM v4_seasons s JOIN v4_season_memberships m ON m.season_id=s.id
        WHERE s.id=? AND m.account_id=? AND m.status IN ('active','completed')
        AND s.status IN ('active','closed','archived')""", (sid, aid)).fetchone()
    if not row:
        raise HTTPException(403,"Нет доступа к заданиям сезона")
    now = today(row["timezone"])
    day = now.isoformat()
    playable = bool(row["status"] == row["member"] == "active" and row["starts_on"] and row["ends_on"]
                    and row["starts_on"] <= day <= row["ends_on"])
    if cmd and not playable:
        raise HTTPException(409,"Приём ответов закрыт")
    completed = defaultdict(set)
    lessons = {}
    for d, task, index in db.execute("""SELECT day,task,lesson FROM v4_daily_chinese
            WHERE season_id=? AND account_id=? AND day<=? ORDER BY day""", (sid,aid,day)):
        completed[d].add(task)
        lessons[d] = index
    tasks = []
    correct = None
    lesson = None
    theme = ""
    if playable:
        lesson = lessons.get(day, (now-date.fromisoformat(row["starts_on"])).days % len(LESSONS))
        if cmd and (cmd.day != day or cmd.lesson != lesson):
            raise HTTPException(409,"День сменился. Обновите задания")
        symbol,theme,word,sound,meanings,translation,chunks,question,replies = LESSONS[lesson]
        for i,(prompt,values) in enumerate(((word+" · "+sound,meanings),(translation,chunks),(question,replies))):
            choices = options(day,aid,i,values)
            if cmd and cmd.task == i:
                ids = cmd.choices
                if any(k not in range(3) for k in ids) or (sorted(ids)!=[0,1,2] if i==1 else len(ids)!=1):
                    raise HTTPException(422,"Проверьте варианты ответа")
                expected = list(values) if i==1 else [values[0]]
                selected = [choices[k] for k in ids]
                correct = selected == expected
                # A time expression can also precede the subject.
                if i == 1 and values[1] in ("明天","早上八点"):
                    correct = correct or selected == [values[1],values[0],values[2]]
                if correct and i not in completed[day]:
                    db.execute("""INSERT INTO v4_daily_chinese(season_id,account_id,day,task,lesson)
                                VALUES(?,?,?,?,?)""",(sid,aid,day,i,lesson))
                    completed[day].add(i)
                    lessons[day] = lesson
            done = i in completed[day]
            tasks.append(dict(prompt=prompt,done=done,options=[] if done else choices,
                              solution=("".join(values)+"。" if i==1 else values[0]) if done else ""))
    stamps = [dict(day=d, symbol=LESSONS[lessons[d]][0], theme=LESSONS[lessons[d]][1])
              for d in sorted(completed,reverse=True) if len(completed[d])==3]
    streak = best = run = 0
    last = None
    for stamp in reversed(stamps):
        d = date.fromisoformat(stamp["day"])
        run = run+1 if last and d-last==timedelta(days=1) else 1
        best = max(best,run)
        last = d
    if last and (now-last).days <= 1:
        streak = run
    return dict(account_id=aid,season_id=sid,name=row["name"],day=day,timezone=row["timezone"],
                theme=theme,lesson=lesson,tasks=tasks,correct=correct,stamps=stamps,streak=streak,best=best)


def register_daily_chinese(app, current, csrf):
    path = "/api/v4/seasons/{sid}/daily-chinese"

    @app.get(path)
    def view(sid: int, user=Depends(current)):
        with closing(connect_database(app.state.db_path)) as db:
            db.execute("BEGIN")
            return play(db,sid,user.account_id)

    @app.post(path)
    def submit(sid: int, cmd: Answer, user=Depends(csrf)):
        with closing(connect_database(app.state.db_path)) as db, immediate_transaction(db):
            return play(db,sid,user.account_id,cmd)
