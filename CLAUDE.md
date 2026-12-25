# CLAUDE.md

Context and working rules for Claude / Claude Code in the `ZHIDAO Protocol` repository.

Last restructured: 2026-09-03. Refreshed 2026-09-22 against `main` at `cb04bd7`
— the sections below on Hainan V4's shape and the campus map were stale by
roughly two weeks of active development; see the dated notes for what changed.

## What this repository is now

ZHIDAO Protocol is a game-like participant system for educational travel seasons:
REP rating, seasonal currency, missions, events/raids, collectible cards and
implants, a shop, diary scoring and administrator tools.

The repository currently holds **three separate bodies of work**. Do not confuse
them, and do not mix edits across them without an explicit request.

| Body of work | Location | Status |
|---|---|---|
| Season 1 — Beijing Telegram Mini App | root `index.html`, `css/`, `js/`, `zhidao_api_ready.py`, `zhidao_bot_ready.py` | **Archive.** Finished, frozen, not deployable — see `SEASON1_BEIJING_ARCHIVE.md` |
| Season 2 — Hainan V4 web app/PWA | `zhidao_v4/`, `migrations/v4/`, `tests/` | **Active development line** |
| PS2-style game experiment | `game_assets/` (untracked here) + separate Unity project | Experimental companion, not a dependency of the web app |

Learning MVP (`zhidao_web.py`, `web/`) is a **frozen experiment**, kept as a
baseline. It is not the foundation of the Hainan V4 interface.

## Current state — read this before planning anything

**Update 2026-09-22:** the two weeks since the test server went live grew V4
from a cases/collection prototype into most of the intended MVP: 18 domain
`*_api.py` modules registered in `api.py` (cases, shop, diary, economy, meet,
trade, virus, workshop, marks, story, capture, royale, agent, ~~zombie~~ (удалён 2026-12-09),
sabotage, market, rep, today), ten of the eleven `V4_GAMES.md` §1 mechanics on
`china.marucho.icu` (Порталы групп is the one exception, still blocked — see
"Campus map" below), staff playing every game on equal terms with real
star/REP economy, a season-creation form and a `tools/rehearsal.py` load-test
tool that provisions and actually plays through a whole test season over
HTTP, the database in WAL, and a generated design system (Aqua + Luna-Aqua +
an XP-styled skin) compiled by `tools/build_design_system.py` from
`design/reference/`. **The active work these two weeks was games, economy,
staff tooling and visual design — not the campus map**, which is unchanged
(see the dated note under "Campus map" below). `AGENT_JOURNAL.md` is the
detailed, dated record of all of this — find its newest entries as described
in the routing table below before assuming something here is still current.

**Update 2026-09-08:** Hainan V4 now has a test server (`china.marucho.icu`)
and MAX integration, confirmed working by the user. The dead-server statements
below refer to **Beijing**, not this new deployment. No deployment permission
follows from this update.

**The Beijing production server is dead.** `hk.marucho.icu` (API on 8443, media
on 8444) is gone, and so is the production database. Confirmed by the user
2026-09-03.

Consequences that override every older instruction in this repository:

- There is **no live Beijing backend to compare against, diff, restart or deploy to**.
  Any instruction of the form `diff /root/zhidao_api.py …`, `systemctl restart
  zhidao_api.service`, or "check current server state first" is historical.
  Do not follow it and do not ask the user to run it.
- Beijing balances, REP, cards, implants and logs are **not recoverable** from
  this repository. A Beijing archive shown to veterans is a memorial season
  archive, not a restoration of personal progress.
- Bringing up a new server and porting the backend is a **known future task and
  explicitly not a current priority**. Do not start it, and do not block other
  work on it.
- Until a test server exists, all work is **local only, on temporary
  databases**. Production deploy is forbidden (`V4_DECISIONS.md` §2).

The old Telegram Mini App is additionally feature-frozen in code:
`js/config.js` has `APP_FEATURE_FREEZE_ENABLED = true` since `2026-07-26`, with
casino, shop, map, laundry and contracts closed and trip-end copy shown.

## Branches and tags

- `main` — the V4 (Hainan) development line. It contains the full season-1
  history plus the V4 packages; `codex/v4-hainan` was merged into it on
  2026-09-03 and is now redundant.
- `season1-beijing` (tag, at `550ff15`) — the frozen season-1 tree, including
  the original season-1 `CLAUDE.md` verbatim.
- Older `codex/*` branches are historical.

## Where to read before touching something

Do not start work from this file alone. Read the document that owns the area:

| Working on | Read first |
|---|---|
| What actually happened recently, dated, in detail | `AGENT_JOURNAL.md` — not append-only at the literal end; `grep -n "^## 2026-"` and read the newest dates, wherever they land |
| Any V4 scope/product decision | `V4_DECISIONS.md` |
| V4 login, roles, sessions, CSRF | `V4_AUTH.md` |
| The MAX bot, its commands and deployment | `V4_BOT.md` |
| V4 schema, migrations | `V4_SCHEMA.md` (model), `V4_SCHEMA_TABLES.md` (generated table reference — rebuild with `tools/schema_doc.py`) |
| Hainan visual language | `V4_DESIGN.md` |
| Hainan app + campus map, in detail | `CLAUDE_HANDOFF_HAINAN_V4_2026-09-03.md` |
| Blender characters, Unity game | `CLAUDE_HANDOFF_GAME_BLENDER_2026-09-03.md` |
| Rewards, prices, limits, currency | `ECONOMY_PASSPORT.md` |
| V4 cases, inventory, scan grants and local preview | `V4_CASES.md` |
| V4 games: fog, rooms, handshake, portals, hidden files | `V4_GAMES.md` |
| Season-1 mechanics, history, МЮ backlog, lore | `SEASON1_BEIJING_ARCHIVE.md` |
| Learning MVP experiment | `WEB_MVP.md`, `COURSE_CONTENT.md` |
| Promo videos about the app | `tools/promo_video/PLAYBOOK.md` (template: `tools/promo_video/v3/`) |
| Running legacy code locally | `TRAVEL_LOCAL.md` |
| Letting a real person try the app before the trip | `V4_TEST_SEASON.md` (`tools/test_season.py`) |

## Hainan V4 — the active line

Independent web app/PWA. Telegram is a possible external identity provider, not
a required container. Expected scale: ~60 participants, 5–6 operators, one
Architect.

Layout:

- `zhidao_v4/api.py` — FastAPI app; mounts the participant app at `/app/` and
  the Architect console at `/architect/`; endpoints under `/api/v4/`.
- `zhidao_v4/auth.py`, `security.py` — local accounts, scrypt password hashing,
  session/CSRF token hashes, lockout, rate limiting.
- `zhidao_v4/seasons.py`, `db.py`, `migrations.py` — seasons, storage,
  versioned additive migrations (`migrations/v4/`, 37 as of 2026-12-17).
- One `<domain>.py` + `<domain>_api.py` pair per feature (`shop`, `cases`,
  `economy`, `capture`, `royale`, `sabotage`, `market`, `rep`, `today`, …),
  registered in `api.py`'s `create_app`. Follow this pattern for a new
  feature rather than growing `api.py` itself.
- `zhidao_v4/static/app/` — participant app. Bottom nav is five tabs: Сегодня
  / REP / Ивенты (`data-target="games"` — the games catalog, not a managed
  events feed; see `V4_GAMES.md`) / Кейсы / Ещё. There is no "Задания" tab and
  no separate "Магазин" tab — the shop moved under "Ещё". Do not invent users,
  balances or events even in sections that now have real data behind them.
- `zhidao_v4/static/architect/` — Architect console.
- `design/reference/` — source CSS/asset tree for the generated design system;
  `zhidao_v4/static/app/design-system.css` is compiled from it by
  `tools/build_design_system.py` and must never be hand-edited (see Generated
  files below — this exact mistake broke `main`'s CI on 2026-09-21).
- `tests/` — 424 passing as of `main` `cb04bd7`. Keep them passing.

Identity model: an internal `account_id` independent of any messenger, with
`ExternalIdentity` rows (`local` | `telegram` | `max`). A Beijing Telegram ID
identifies a veteran and unlocks their archive; it is not the internal V4 ID.

Season economy: REP is the seasonal rating and stays in the season archive; ★ is
the spendable seasonal currency; at season rollover 30% of the closing ★ balance
carries over (rounded down) and 70% burns, written as two journalled operations
sharing one `rollover_id` and protected by an idempotency key. Rollover is the
**last** thing to implement, after economy, rewards, shop and archive stabilize.

Stack decisions, already made — do not relitigate them without the user:

- Python, FastAPI and SQLite stay until measurements prove otherwise.
- **React is deliberately not introduced.** V4 is plain HTML, CSS and browser
  JavaScript. Do not add a framework, DI container, or async/networking package.
- The new schema is additive and versioned; it does not destroy season-1 data
  structures.
- Permissions are enforced server-side. Hiding a button is not access control.
- Critical POST requests take an idempotency key; economy, purchases, review and
  admin corrections go to a shared operation journal and AuditLog.

### Campus map — digitizing the real campus, currently stalled

Digitize the real Lingshui Li'an campus inside the participant app. This is
**not** presently the active task — despite the heading this section used to
carry, no commit has touched `campus.geojson` since it was written, while two
weeks of work went into games, economy, staff tooling and design (see
"Current state" above). **Update 2026-09-22:** every one of its 89 features is
still `verified: false`; this is the blocker on Portals (`V4_GAMES.md` §4.3)
and on point confirmation for Захват кампуса (§4.12). Advancing it needs
someone on the physical campus with the satellite reference, not more code —
do not treat it as a task you can pick up and finish from here. **Update
2026-09-28:** game *points* now have an on-site route — QR tags (`beacons.py`,
`V4_GAMES.md` §3.7): staff installing a printed tag at a point confirms that
point with their phone's GPS, and play there then needs a scan of that tag
nearby. This verifies points, not outlines or roads; `campus.geojson` stays
`verified: false`. The governing
rule, from the user, still holds whenever this does become active work again:

> First make the geography true; then make it look like ZHIDAO.

An earlier pass drew an attractive invented schematic and was rejected. **Do not
invent campus geometry.** Every outline, road, path and marker must come from a
georeferenced source or be traced against the supplied satellite reference.
AMap/GCJ-02 is the primary provider; never place Baidu BD-09 coordinates onto an
AMap layer. Never fill an unknown coordinate with a guess — leave
`verified: false`. Provider keys must not be committed. Details, POI ids and the
step order live in `CLAUDE_HANDOFF_HAINAN_V4_2026-09-03.md` §5–§11.

## PS2-style game — summary only

A visual novel with light RPG/exploration elements, deliberately PS1/PS2-era
stylized, not photorealism and not AAA. It shares design, story and assets with
the web app but **no runtime state**: there is no WebGL build in `/app/`, no API
auth from Unity, no REP synchronization, no shared save.

What exists: Blender sources under `game_assets/` (Architect character through
`architect-reference-v16.blend`, Hainan campus `hainan-campus-ps2-v02.blend`),
and a real Unity project at `C:\projects\ZHIDAO-Campus` (Unity 6000.3.23f1,
Built-in RP) with an imported campus, first-person controller, the static
Architect v16 NPC, a first-meeting dialogue episode and Windows builds. Do not
say Unity has not been started or the campus has not been imported.

Architect v16 is a finished **static appearance model**: no armature, no skin
weights, no facial rig, no animation clips, no LODs, no tested deformation or
retargeting. Numerical validation of a static mesh proves consistency, not
rigging quality or artistic likeness. The campus level is artistically
condensed and is **not** survey-accurate — never use it as authoritative
geography, and never claim it matches the real campus map.

Everything else about the game — module lists, texture atlas contract, rigging
strategy, per-character workflow, QA reports — is in
`CLAUDE_HANDOFF_GAME_BLENDER_2026-09-03.md`. **Read that file before changing
anything under `game_assets/` or in the Unity project.**

The game sources live in their own repository:
**`maruchoatomoshi/zhidao-game`** (private, Git LFS). The Blender sources were
pushed there on 2026-09-03; the Unity project has not been moved into it yet
and still sits at `C:\projects\ZHIDAO-Campus`.

`game_assets/` is still present in this working tree as the pre-split copy, and
it is still untracked here — this repository never versioned it. Do not commit
it here; make changes in `zhidao-game` instead.

Cloning `zhidao-game` requires `git lfs install` first, or you get pointer
files instead of models and textures.

## Hard rules

### Generated files

Several assets are produced by generator scripts, and rerunning a generator
silently destroys manual edits. Before editing by hand, find out whether the
file is generated:

- Blender scripts under `game_assets/architect/blender/`
  (`architect_finish_v16.py`, `architect_hair_v16.py`, `export_*`, …).
  Diagnostic and render scripts must read and render only — they must not save
  over a source model.
- Unity Editor builders under `Assets/Campus/Editor`
  (`CampusFirstMeetingBuilder.AssembleAndBuild`, `CampusSceneBuilder`)
  regenerate scenes and prefabs from a preserved baseline.
- `zhidao_v4/static/app/design-system.css` — compiled by
  `tools/build_design_system.py` from `design/reference/`. **A real incident,
  2026-09-21:** a contrast fix (`--ink-muted-aqua` for the dark theme) was
  added to this compiled file directly instead of to its source
  (`design/reference/tokens/night.css`), which left `main`'s own CI red on
  `test_design_system.py::test_generated_stylesheet_is_current` for at least
  two commits before anyone noticed. Blindly rerunning the generator to "fix"
  the red check would have silently deleted the contrast fix instead of
  restoring it — the failing test was correct, the checked-in file was
  correct, only the *source* was missing the change. If this test is red,
  diff the compiled file against a fresh `tools/build_design_system.py` run
  first to see what the checked-in file has that the source doesn't, then
  port that into the right file under `design/reference/`.
- `V4_SCHEMA_TABLES.md` — generated by `tools/schema_doc.py` from
  `migrations/v4/`. Regenerate it after adding a migration, or
  `tests/test_v4_schema_doc.py` fails.
- `zhidao_v4/static/app/outage-station.{js,css,html}` — 3D-станция техника
  в «Сбое системы», собранная `tools/build_outage_station.py` из демо OS 1.9
  (`os-1.9/fault-0.js`, `fault.css`). Руками не править: менять генератор и
  перезапускать; `--check` стоит в `tests/test_outage_station.py`.
- `zhidao_v4/static/app/agent-station.{js,css,html}` — экран «Тайного агента»
  (3D-кейс и терминал досье) из демо OS 1.9 (`os-1.9/agent-0.js`), собранный
  `tools/build_agent_station.py`. Руками не править: менять генератор;
  `--check` стоит в `tests/test_agent_station.py`.
- `zhidao_v4/static/app/customs-scene.{html,js,css,sc.otf,barlow.woff2}` —
  3D-сцена таможни «Контрабанды» из `design/zhidao-os/games/BlueJoy-Customs-2.1.html`
  (Codex), собранная `tools/build_customs_scene.py`. Руками не править;
  `--check` стоит в `tests/test_customs_scene.py`.
- `zhidao_v4/static/app/royale-training.{html,js,css}` — «Тренировка» Протокола 60
  из демо OS 1.9 (`os-1.9/royale-0.js`), собранная `tools/build_royale_training.py`.
  Руками не править; `--check` стоит в `tests/test_royale_training.py`.
- `zhidao_v4/static/app/assets/campus/capture-zones.json` — the Захват
  кампуса blocks, generated by `tools/capture_zones.py` (needs `shapely`,
  which the app and CI do not) from the roads and boundary in
  `campus.geojson` and the points in `capture.json`: the campus is cut
  along real roads and each block goes to the point whose object is
  nearest. Rerun it after changing any of those, then
  `python tools/capture_zones.py --check`. Never draw zones by hand.

- `zhidao_v4/static/app/assets/intro/*.webp` and
  `zhidao_v4/static/app/intro-layers.css` — the launch intro's layers
  (globe, dragon, wordmark, pixels, glass squares, the whole logo) and
  their placement, cut from `assets/zhidao-dragon-logo.png` by
  `tools/intro_layers.py` (needs OpenCV and scipy, which the app and CI do
  not). The choreography itself is hand-written in `intro.css`/`intro.js`.
  If the logo changes, rerun the generator; never retouch a layer by hand.
  Since 2026-12-07 the intro plays two scenes by date (`intro-schedule.js`:
  "stamp" 3–9 Jan 2027, "boot" from 10 Jan; see `V4_DESIGN.md`) and needs only
  `assets/intro/logo.webp` — the other layers and `intro-layers.css` are kept
  but unused. Scene markup is built in `intro.js`, because inline `style=` is
  blocked by CSP.

If manual work matters, save it to a new path or update the builder as the
source of truth. Never rerun a builder that will erase it.

### Asset and version safety

- Never overwrite an approved `.blend`, `.unity`, prefab or build. Make a new
  numbered version instead; v01–v16 exist as history for a reason.
- Never use `git clean`, destructive resets or bulk deletion around untracked
  `game_assets/` and uncommitted map work.
- Keep a character FBX and its baked atlas from the same export together.
  Never mix a new FBX with an old atlas.
- Preserve axis, metre scale and ground plane across Blender and Unity.
- Fix geometry in normal 3D coordinates; never deform a model to flatter a
  camera angle.

### SQLite and backend

These were learned from a real outage on 2026-06-09 that caused 27–1463 second
stalls on every write endpoint. V4 is still FastAPI + SQLite, so they still
apply.

- **Never run `wal_checkpoint(RESTART)` or `wal_checkpoint(TRUNCATE)` in a live
  background loop.** Use `PASSIVE` only, accept that the WAL will not shrink,
  and control size with `wal_autocheckpoint`.
- **Never `await` a startup checkpoint inside a startup event handler.** It
  blocked uvicorn from finishing startup and made the port unreachable. Run it
  fire-and-forget after the server is up.
- **A second writer process starves the first.** In season 1 the bot was a
  second writer: any change that lengthened its write-lock hold time (e.g.
  Telegram sends before commit) stalled the API. A writer must commit and close
  before any `await`. If V4 ever grows a bot or worker, this is the failure mode
  to design against — prefer routing its writes through the API.
- **Do not add an extra writer executor or thread-pool layer** on top of a write
  lock without benchmarking; it only adds latency.
- **The V4 database runs in WAL** since 2026-09-15 (it was the default rollback
  journal before). `apply_migrations` switches it once; the mode is stored in
  the file, and `/api/v4/health` reports `journal_mode`. Checkpoints stay
  automatic (`wal_autocheckpoint`, PASSIVE) — add no checkpoint loop. Keep read
  endpoints in plain `BEGIN` snapshots and writes in `BEGIN IMMEDIATE`: in WAL
  a deferred transaction that reads and then writes fails at once if another
  writer committed in between.
  Every write goes through `db.immediate_transaction`: it queues the server's own
  threads on one lock (benchmarked 2026-12-25: 30 simultaneous children, 500s → 0).
  Never nest it and never call out to the network inside it.
- On the server, open the database as **www-data**, not root, unless the
  script hands `-wal`/`-shm` back afterwards (`own_wal_files` in
  `ops/deploy_v4_games.sh`): WAL side files owned by root stop the service
  from writing.

### Code

- **Season-1 code only:** many functions are called from inline `onclick=`
  handlers. Do not rename a public function without updating every caller. Do
  not introduce ES modules. Scripts load classically with cache-busting `?v=`
  query tags — bump the tag when you change a file.
- Do not change economy values — rewards, prices, limits, drop probabilities —
  casually. Read `ECONOMY_PASSPORT.md` first and discuss with the user. Backend
  is the source of truth; the frontend visualizes outcomes, it does not decide
  rewards.
- Be careful with encoding. Some files show mojibake in PowerShell output. Do
  not "fix" encoding globally; use UTF-8-safe edits and check visually.
- Keep changes targeted and mechanical unless the user asks for a redesign.
- Do not add secrets or provider keys to git.

## Validation

CI (`.github/workflows/ci.yml`) runs the full `pytest tests` suite on Python
3.12 (the test server's version), `node --check` for every frontend module
including `zhidao_v4/static/app/*.js` and `tools/*.cjs`, and `bash -n` for
`ops/*.sh`. It triggers on every push to `main`, not only on pull requests —
a direct push that breaks something shows up as CI red on `main` itself, as
happened 2026-09-21 (see "Generated files" above). It does not look at
screens. Run the checks that match what you touched before pushing.

Season-1 code:

```powershell
python -m py_compile zhidao_api_ready.py zhidao_bot_ready.py
node --check js\<changed>.js
git diff --check
```

V4 frontend:

```powershell
node --check zhidao_v4\static\app\app.js
.\.venv-web\Scripts\python.exe tools\stamp_assets.py
```

`stamp_assets.py` пересчитывает `?v=` в `index.html` из содержимого самих
файлов. Это не косметика: версионные адреса отдаются с `immutable` на год,
и файл, изменённый без смены тега, застревает в браузере — один раз так уже
уехал каталог имплантов без единого стиля. Запускать после любой правки CSS,
JS или данных приложения; `--check` проверяет то же самое и стоит в
`tests/test_app_asset_versions.py`.

V4 backend, locally, on a temporary database:

```powershell
$env:ZHIDAO_V4_DB_PATH = "C:\path\to\temporary-preview.sqlite3"
$env:ZHIDAO_V4_COOKIE_SECURE = "false"
.\.venv-web\Scripts\python.exe -m uvicorn zhidao_v4.api:create_app --factory --host 127.0.0.1 --port 8770
```

Then check `/app/` visually: bottom navigation works; `Ещё → Карта кампуса`
opens and Back returns; markers are click- and keyboard-accessible; Chinese
names stay valid UTF-8; nothing is clipped at narrow mobile widths; the app does
not imply GPS accuracy while the map is a prototype.

Validate saved and reopened files, not only an in-memory scene. Compare renders
at equal scale and lighting — never judge likeness from differently framed
images.

## Git workflow

The user often asks to push directly. Before committing, run the checks above,
plus `git status --short` to confirm you are not sweeping up unrelated
untracked work.

```powershell
git add <changed files>
git commit -m "Short clear message"
git push origin main
```

Do not amend commits unless explicitly requested. Do not use destructive git
commands — the user frequently has active uncommitted work, and `game_assets/`
plus in-progress map changes are untracked.

## Things to avoid

- Do not treat the dead Beijing server as if it were alive.
- Do not plan work around restoring Beijing production data.
- Do not introduce React or another framework into V4.
- Do not introduce ES modules into the season-1 app.
- Do not rename inline-handler functions.
- Do not change economy values casually.
- Do not globally "fix" mojibake from terminal output.
- Do not remove old systems unless the user explicitly says to delete them.
- Do not claim static mesh validation proves rigging quality.
- Do not claim the artistic campus level is geographically accurate.
- Do not expand the game into an open world; keep it small, finishable episodes.
- Do not connect the game to the V4 API before authentication, anti-replay and
  the reward question are decided.

## Core principle

> Build a small, honest, finishable thing with reusable parts. Do not turn a
> deliberate stylistic experiment into an unfinished modern AAA project, and do
> not describe prototypes as finished systems.
