"""Seasonal cases. All writes run inside the caller's BEGIN IMMEDIATE.

The public catalogue is also the server's rules source, not a second set of
probabilities. Only this module rolls rewards. No legacy database is touched.
"""
from __future__ import annotations

import hashlib
import json
import secrets
from functools import lru_cache
from pathlib import Path

from .seasons import normalize_idempotency_key

RULES_PATH = Path(__file__).parent / 'static/app/assets/cases/cases.json'
WORKSHOP_PATH = Path(__file__).parent / 'static/app/assets/workshop/workshop.json'
STAFF_ROLES = ('operator', 'architect', 'system_admin')


class CaseError(ValueError):
    def __init__(self, message: str, status: int = 400):
        super().__init__(message)
        self.status = status


def encoded(value):
    return json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(',', ':'))


@lru_cache(maxsize=1)
def rules():
    data = json.loads(RULES_PATH.read_text(encoding='utf-8'))
    codes = set()
    for tier in data['tiers']:
        if type(tier['weight']) is not int or tier['weight'] <= 0:
            raise ValueError('Invalid case tier weight')
        for prize in tier['prizes']:
            if prize['code'] in codes or type(prize['weight']) is not int or prize['weight'] <= 0:
                raise ValueError('Invalid or duplicate case prize')
            codes.add(prize['code'])
            if prize['reward']['kind'] not in ('none', 'stars', 'scan', 'item'):
                raise ValueError('Unknown case reward')
            reward = prize['reward']
            if reward['kind'] in ('stars', 'scan') and (type(reward.get('amount')) is not int or reward['amount'] <= 0):
                raise ValueError('Reward amounts must be positive integers')
            if reward['kind'] == 'item' and reward.get('effect_state') not in ('active', 'pending'):
                raise ValueError('Invalid effect state')
    if data['scan_cap'] != 7 or data['scan_cost'] != 1:
        raise ValueError('Unsupported wallet constraints')
    data['rules_version'] = hashlib.sha256(encoded(data).encode()).hexdigest()[:16]
    return data


@lru_cache(maxsize=1)
def workshop_items():
    # Улучшенные импланты из кейсов не выпадают — их собирают в мастерской
    # (workshop.py). Правила кейсов и их rules_version от этого не меняются.
    data = json.loads(WORKSHOP_PATH.read_text(encoding='utf-8'))
    return {item['code']: item for item in data['items']}


def items_by_code():
    items = {p['code']: p for t in rules()['tiers'] for p in t['prizes']}
    items.update(workshop_items())
    return items


def weighted(values):
    ticket = secrets.randbelow(sum(v['weight'] for v in values))
    for value in values:
        ticket -= value['weight']
        if ticket < 0:
            return value
    raise AssertionError('Unreachable weighted selection')


def can_manage(conn, account_id, season_id):
    # Read grants inside the operation transaction, not from stale client state.
    return conn.execute('''SELECT 1 FROM v4_role_assignments
        WHERE account_id=? AND role_code IN ('operator','architect','system_admin')
        AND revoked_at IS NULL AND (season_id IS NULL OR season_id=?)''',
        (account_id, season_id)).fetchone() is not None


def authorize(conn, account_id, season_id, *, manage=False, write=False, staff_may_play=False):
    """staff_may_play only widens the self-service branch (manage=False):
    a caller checking their OWN eligibility to play may pass it so staff
    (operator/Architect/system_admin) can join without a roster row —
    and, on first use, actually gets one. Games that pay stars/REP straight
    into v4_case_wallets need a real row: that table's foreign key is
    (season_id, account_id) -> v4_season_memberships, so a bare bypass
    would let staff join a game and then crash the moment it tried to pay
    them. For someone OTHER than the caller it is passed in exactly one
    kind of place: an organiser's grant of case attempts or of ★/REP
    (grant() here, economy.grant) — decision 2026-09-27: staff receive
    cases and points too, a grant to oneself included. Never for a diary
    rating's target, a trade partner and the like: the diary stays closed
    to staff, and the REP/diary leaderboards keep hiding them (V4_GAMES.md
    §5). Leaderboards filter staff out by role, not by membership shape,
    since this makes them ordinary active members everywhere else."""
    season = conn.execute('SELECT * FROM v4_seasons WHERE id=?', (season_id,)).fetchone()
    if not season:
        raise CaseError('Сезон не найден.', 404)
    active = conn.execute("SELECT 1 FROM v4_accounts WHERE id=? AND status='active'", (account_id,)).fetchone()
    if not active:
        raise CaseError('Аккаунт недоступен.', 403)
    if manage:
        if not can_manage(conn, account_id, season_id):
            raise CaseError('Нет прав организатора этого сезона.', 403)
    else:
        member = conn.execute('SELECT status FROM v4_season_memberships WHERE season_id=? AND account_id=?',
                              (season_id, account_id)).fetchone()
        if not member and staff_may_play and can_manage(conn, account_id, season_id):
            conn.execute(
                "INSERT INTO v4_season_memberships(season_id, account_id, status) VALUES (?,?,'active')",
                (season_id, account_id))
            member = {'status': 'active'}
        lacks_membership = (not member or member['status'] not in ('active', 'completed')
                            or (write and member['status'] != 'active'))
        if lacks_membership and not (staff_may_play and can_manage(conn, account_id, season_id)):
            raise CaseError('Вы не активный участник этого сезона. Обратитесь к организатору.', 403)
    if write and season['status'] != 'active':
        raise CaseError('Сезон не активен: изменения недоступны.', 409)
    return season


def contexts(conn, account_id):
    result = []
    for season in conn.execute('SELECT id, name, status FROM v4_seasons ORDER BY id DESC'):
        member = conn.execute('SELECT status FROM v4_season_memberships WHERE season_id=? AND account_id=?',
                              (season['id'], account_id)).fetchone()
        manage = can_manage(conn, account_id, season['id'])
        if manage or (member and member['status'] in ('active', 'completed')):
            result.append({**dict(season), 'can_manage': manage,
                           'can_play': bool(member and member['status'] == 'active' and season['status'] == 'active'),
                           'is_member': bool(member and member['status'] in ('active', 'completed'))})
    return {'seasons': result}


def wallet(conn, account_id, season_id):
    row = conn.execute('SELECT stars, scans FROM v4_case_wallets WHERE season_id=? AND account_id=?',
                       (season_id, account_id)).fetchone()
    return dict(row) if row else {'stars': 0, 'scans': 0}


def inventory(conn, account_id, season_id):
    # В той же таблице лежат покупки витрины (косметика, купоны) — их показывает
    # экран магазина, а коллекции нужны только призы кейсов.
    catalogue = items_by_code()
    return [{**dict(row), 'name_ru': catalogue[row['item_code']]['name_ru']}
            for row in conn.execute('''SELECT item_code, quantity, effect_state FROM v4_case_inventory
                WHERE season_id=? AND account_id=? AND quantity>0 ORDER BY item_code''', (season_id, account_id))
            if row['item_code'] in catalogue]


def history(conn, account_id, season_id, before=None):
    rows = conn.execute('''SELECT * FROM v4_economy_operations WHERE season_id=? AND account_id=?
        AND operation='case.open' AND (? IS NULL OR id<?) ORDER BY id DESC LIMIT 50''',
        (season_id, account_id, before, before)).fetchall()
    return {'items': [operation_view(row) for row in rows],
            'next_before': rows[-1]['id'] if len(rows) == 50 else None}


def operation_view(row):
    value = dict(row)
    value['details'] = json.loads(value.pop('details_json'))
    return value


def weights(data):
    return {entry['code']: entry['weight'] for tier in data['tiers']
            for entry in [tier, *tier['prizes']]}


def season_rules(season):
    meta = json.loads(season['metadata_json'] or '{}')
    from copy import deepcopy
    from .promotions import active

    base = apply_weights(meta.get('case_weights', {}))
    if not active(season, 'double'):
        return base
    data = deepcopy(base)
    for tier in data['tiers']:
        for prize in tier['prizes']:
            reward = prize['reward']
            if reward['kind'] == 'stars':
                reward['amount'] *= 2
                prize['name_ru'] = ('Джекпот · ' if prize['code'] == 'jackpot' else '') + f"+{reward['amount']}★ · ×2"
    data['status_note'] = 'Двойные звёзды из капсул'
    data['rules_version'] = hashlib.sha256(encoded(data).encode()).hexdigest()[:16]
    return data


def apply_weights(values):
    base = rules()
    if not values or values == weights(base):
        return base
    if values.keys() != weights(base).keys():
        raise CaseError('Состав каталога изменился. Обновите панель.', 409)
    tiers = []
    for tier in base['tiers']:
        share = values[tier['code']]
        prizes = [dict(p, weight=values[p['code']]) for p in tier['prizes'] if values[p['code']]]
        if not share or not any(p['code'] not in ('empty', 'scan') for p in prizes):
            raise CaseError('Каждой капсуле нужен положительный вес и хотя бы одна награда.', 422)
        tiers.append(dict(tier, weight=share, prizes=prizes))
    data = dict(base, tiers=tiers, status_note='Правила сезона',
                source_note='Шансы рассчитаны для выбранного сезона до применения Гаранта судьбы.')
    data['rules_version'] = hashlib.sha256(encoded(data).encode()).hexdigest()[:16]
    return data


def state(conn, account_id, season_id):
    season = authorize(conn, account_id, season_id)
    active_rules = season_rules(season)
    return {'season_id': season_id, 'season_status': season['status'], 'rules': active_rules,
            **wallet(conn, account_id, season_id), 'inventory': inventory(conn, account_id, season_id),
            'history': history(conn, account_id, season_id), 'rules_version': active_rules['rules_version']}


def replay(conn, account_id, operation, key, payload):
    key = normalize_idempotency_key(key)
    digest = hashlib.sha256(encoded(payload).encode()).hexdigest()
    old = conn.execute('''SELECT request_hash, response_json FROM v4_idempotency_keys
        WHERE account_id=? AND operation=? AND idempotency_key=?''', (account_id, operation, key)).fetchone()
    if old and old['request_hash'] != digest:
        raise CaseError('Этот ключ уже использован для другого запроса.', 409)
    return key, digest, json.loads(old['response_json']) if old else None


def finish(conn, actor, season_id, operation, key, digest, response, request_id):
    serialized = encoded(response)
    conn.execute('''INSERT INTO v4_idempotency_keys(account_id, operation, idempotency_key,
        request_hash, response_status, response_json) VALUES (?,?,?,?,200,?)''',
        (actor, operation, key, digest, serialized))
    conn.execute('''INSERT INTO v4_audit_log(actor_account_id, season_id, action, entity_type,
        entity_id, request_id, after_json, metadata_json) VALUES (?,?,?,'case',?,?,?,?)''',
        (actor, season_id, operation, str(response.get('opening_id', season_id)), request_id,
         serialized, encoded({'idempotency_key': key})))


def ensure_wallet(conn, account_id, season_id):
    conn.execute('INSERT OR IGNORE INTO v4_case_wallets(season_id,account_id) VALUES (?,?)', (season_id, account_id))


def record(conn, actor, account_id, season_id, operation, before, after, details):
    # Кейсы REP не меняют, но журнал хранит REP после операции: иначе строка
    # кейса после первой оценки дневника показывала бы в rep_after ложный ноль.
    rep = conn.execute('SELECT rep FROM v4_case_wallets WHERE season_id=? AND account_id=?',
                       (season_id, account_id)).fetchone()
    cursor = conn.execute('''INSERT INTO v4_economy_operations(season_id,account_id,actor_account_id,
        operation,stars_delta,scans_delta,rep_delta,stars_after,scans_after,rep_after,details_json)
        VALUES (?,?,?,?,?,?,0,?,?,?,?)''',
        (season_id, account_id, actor, operation, after['stars']-before['stars'], after['scans']-before['scans'],
         after['stars'], after['scans'], rep['rep'] if rep else 0, encoded(details)))
    return cursor.lastrowid


def open_case(conn, actor, season_id, key, request_id=None, expected_version=None):
    authorize(conn, actor, season_id)
    key, digest, old = replay(conn, actor, 'case.open', key, {'season_id': season_id})
    if old is not None:
        return old, True
    current = season_rules(authorize(conn, actor, season_id, write=True))
    if (expected_version or rules()['rules_version']) != current['rules_version']:
        raise CaseError('Шансы изменились. Обновите капсулы и проверьте шансы. Попытка сохранена.', 409)
    before = wallet(conn, actor, season_id)
    if before['scans'] < current['scan_cost']:
        raise CaseError('Нет попыток. Их выдаёт организатор.', 409)
    ensure_wallet(conn, actor, season_id)
    tier = weighted(current['tiers'])
    prize = weighted(tier['prizes'])
    guard_used = False
    if prize['code'] == 'empty':
        guard = conn.execute('''SELECT quantity FROM v4_case_inventory
            WHERE season_id=? AND account_id=? AND item_code='fate_guard' ''', (season_id, actor)).fetchone()
        if guard and guard['quantity'] > 0:
            conn.execute('''UPDATE v4_case_inventory SET quantity=quantity-1
                WHERE season_id=? AND account_id=? AND item_code='fate_guard' ''', (season_id, actor))
            prize = weighted([p for p in tier['prizes'] if p['code'] != 'empty'])
            guard_used = True
    after = {'stars': before['stars'], 'scans': before['scans'] - current['scan_cost']}
    reward = prize['reward']
    if reward['kind'] == 'stars':
        after['stars'] += reward['amount']
    elif reward['kind'] == 'scan':
        after['scans'] = min(current['scan_cap'], after['scans'] + reward['amount'])
    elif reward['kind'] == 'item':
        conn.execute('''INSERT INTO v4_case_inventory(season_id,account_id,item_code,quantity,effect_state)
            VALUES (?,?,?,1,?) ON CONFLICT(season_id,account_id,item_code)
            DO UPDATE SET quantity=quantity+1''',
            (season_id, actor, prize['code'], reward['effect_state']))
    conn.execute('UPDATE v4_case_wallets SET stars=?,scans=? WHERE season_id=? AND account_id=?',
                 (after['stars'], after['scans'], season_id, actor))
    details = {'prize': prize, 'tier': tier['code'], 'guard_used': guard_used,
               'rules_version': current['rules_version']}
    opening_id = record(conn, actor, actor, season_id, 'case.open', before, after, details)
    response = {'opening_id': opening_id, 'season_id': season_id, **after, **details}
    from . import chips, diary                      # здесь: chips сам пользуется кейсами
    if prize['code'] == 'empty':
        day = diary.season_today(authorize(conn, actor, season_id)).isoformat()
        bonus = chips.on_empty(conn, season_id, actor, day)
        if bonus:
            response.update(stars=after['stars'] + bonus, chip_bonus=bonus)
    elif chips.is_legend(prize['code']) and conn.execute(
            'SELECT quantity FROM v4_case_inventory WHERE season_id=? AND account_id=? AND item_code=?',
            (season_id, actor, prize['code'])).fetchone()[0] == 1:
        perks = chips.legend_drop(conn, season_id, actor, prize['code'])
        if perks:
            response['legend'] = perks
    finish(conn, actor, season_id, 'case.open', key, digest, response, request_id)
    return response, False


STAFF_ROLE_SQL = '''EXISTS (SELECT 1 FROM v4_role_assignments ra WHERE ra.account_id=a.id
        AND ra.role_code IN ('operator','architect','system_admin') AND ra.revoked_at IS NULL
        AND (ra.season_id IS NULL OR ra.season_id=?))'''


def roster(conn, actor, season_id):
    season = authorize(conn, actor, season_id, manage=True)
    members = conn.execute(f'''SELECT a.id, a.display_name, COALESCE(w.scans,0) AS scans
        FROM v4_season_memberships m JOIN v4_accounts a ON a.id=m.account_id
        LEFT JOIN v4_case_wallets w ON w.season_id=m.season_id AND w.account_id=m.account_id
        WHERE m.season_id=? AND m.status='active' AND a.status='active' AND NOT {STAFF_ROLE_SQL}
        ORDER BY a.display_name,a.id''', (season_id, season_id)).fetchall()
    # Штат получает попытки наравне с участниками (решение 2026-09-27), в том
    # числе без строки состава — её создаст первая выдача. Отдельным списком:
    # «Состав сезона» в боте и выбор нулевого пациента вируса — это участники.
    staff = conn.execute(f'''SELECT a.id, a.display_name, COALESCE(w.scans,0) AS scans
        FROM v4_accounts a
        LEFT JOIN v4_season_memberships m ON m.season_id=? AND m.account_id=a.id
        LEFT JOIN v4_case_wallets w ON w.season_id=? AND w.account_id=a.id
        WHERE a.status='active' AND {STAFF_ROLE_SQL}
          AND (m.id IS NULL OR m.status='active')
        ORDER BY a.display_name,a.id''', (season_id, season_id, season_id)).fetchall()
    groups = conn.execute("SELECT id,name FROM v4_groups WHERE season_id=? AND status='active' ORDER BY name", (season_id,)).fetchall()
    return {'rules': season_rules(season), 'members': [dict(r) for r in members], 'staff': [dict(r) for r in staff],
            'groups': [dict(r) for r in groups]}


def grant(conn, actor, season_id, key, account_ids, group_id, amount, reason, request_id=None):
    authorize(conn, actor, season_id, manage=True)
    account_ids = sorted(set(account_ids))
    reason = reason.strip()
    if bool(account_ids) == bool(group_id) or not 1 <= amount <= 7 or not 1 <= len(reason) <= 300:
        raise CaseError('Выберите участников или одну группу, 1–7 попыток и укажите причину.')
    payload = {'season_id': season_id, 'account_ids': account_ids, 'group_id': group_id, 'amount': amount, 'reason': reason}
    key, digest, old = replay(conn, actor, 'case.grant', key, payload)
    if old is not None:
        return old, True
    authorize(conn, actor, season_id, manage=True, write=True)
    if group_id:
        group = conn.execute("SELECT id FROM v4_groups WHERE id=? AND season_id=? AND status='active'", (group_id, season_id)).fetchone()
        if not group:
            raise CaseError('Группа недоступна в этом сезоне.', 404)
        account_ids = [r['account_id'] for r in conn.execute('''SELECT m.account_id FROM v4_group_memberships gm
            JOIN v4_season_memberships m ON m.id=gm.season_membership_id
            JOIN v4_accounts a ON a.id=m.account_id
            WHERE gm.group_id=? AND gm.season_id=? AND gm.left_at IS NULL
            AND gm.membership_role IN ('member','leader') AND m.status='active' AND a.status='active'
            ORDER BY m.account_id''', (group_id, season_id))]
    if not account_ids:
        raise CaseError('Нет активных участников для выдачи.')
    for target in account_ids:
        # Штат — тоже получатель (решение 2026-09-27); без строки состава она
        # создаётся здесь, иначе кошелёк не ляжет по внешнему ключу.
        authorize(conn, target, season_id, write=True, staff_may_play=True)
    results = []
    for target in account_ids:
        before = wallet(conn, target, season_id)
        ensure_wallet(conn, target, season_id)
        after = {**before, 'scans': min(7, before['scans'] + amount)}
        conn.execute('UPDATE v4_case_wallets SET scans=? WHERE season_id=? AND account_id=?', (after['scans'], season_id, target))
        delta = after['scans']-before['scans']
        record(conn, actor, target, season_id, 'case.grant', before, after,
               {'requested': amount, 'granted': delta, 'reason': reason, 'group_id': group_id})
        results.append({'account_id': target, 'requested': amount, 'granted': delta, 'scans': after['scans']})
    response = {'season_id': season_id, 'results': results, 'reason': reason}
    finish(conn, actor, season_id, 'case.grant', key, digest, response, request_id)
    return response, False
