#!/usr/bin/env bash
# Hainan V4 + OS 1.9. Only replace recognized, tracked versions or our own release.
set -Eeuo pipefail
umask 022
rev=${1:?Expected a full revision}
cd /opt/zhidao-v4
[[ $rev =~ ^[0-9a-f]{40}$ && $(git rev-parse --show-toplevel) == "$PWD" ]]
[[ $(git rev-parse --verify "$rev^{commit}") == "$rev" ]]
service=zhidao-v4
systemctl is-active --quiet "$service"
[[ $(systemctl show "$service" -p WorkingDirectory --value) == "$PWD" ]]
origin=https://zhidao.marucho.icu
api=http://127.0.0.1:8770/api/v4
get() { curl -fsS --max-time 15 "$1"; }
get "$api/health" >/dev/null
get "$origin/app/os-1.9/" >/dev/null
dir=zhidao_v4/static/architect
os=zhidao_v4/static/app/os-1.9
[[ -d $os && ! -L $os && -d $dir && ! -L $dir && -x .venv/bin/python ]]
app=zhidao_v4/static/app
base=25e7df0f92cd384bf699bf51561c5eec6c4fdb08
migration=migrations/v4/0031_notices.sql
activity=migrations/v4/0032_game_participation.sql
campaign=migrations/v4/0033_campaigns.sql
daily=migrations/v4/0034_daily_chinese.sql
for other in migrations/v4/003{1,2,3,4}_*.sql; do
  [[ ! -e $other || $other == "$migration" || $other == "$activity" || $other == "$campaign" || $other == "$daily" ]] || { echo "Migration conflict. Nothing installed."; exit 1; }
done
files=("$migration" "$activity" "$campaign" "$daily" zhidao_v4/{daily_chinese,daily_lessons,medals,campaigns,promotions,participant_cards,analytics,readiness,music,awards,rep,notices,games_admin,games_api,smuggle,cases,cases_api,shop,shop_api,counselor,rollcall,diary_api,diary,availability,api,economy_api}.py
       "$dir"/{campaigns.js,campaigns.css,promotions.js,promotions.css,cards.js,cards.css,analytics.js,analytics.css,readiness.js,readiness.css,music.js,music.css,awards.js,awards.css,notices.js,notices.css,games.js,games.css,odds.js,odds.css,store.js,treasury.css,treasury.js,availability.css,availability.js,architect.js,index.html}
       "$app"/{daily-chinese.css,medals.css,inbox.js,inbox.css,games.js,game-smuggle.js,cases.js,case-play.js,drops.css,drops.json,guide.js,shop.js,cosmetics.js,counselor.html,counselor.js,counselor.css,counselor-shell.css,rollcall.html,rollcall.css,rollcall.js,diaries.html,diaries.js,diaries.css,availability.css,availability.js,diary.js,index.html} "$os/account.js" "$os/signed.js")
stage=$(mktemp -d "$PWD/.notices-release-XXXXXXXX")
echo "Backup: $stage/previous"
changed=()
restart=0
ready() {
  for attempt in {1..20}; do
    if get "$api/health" >/dev/null 2>&1; then return 0; fi
    sleep 1
  done
  get "$api/health" >/dev/null
}
finish() {
  rc=$?
  trap - EXIT INT TERM
  if ((rc && ${#changed[@]})); then
    echo "Verification failed. Restoring previous files."
    for f in "${changed[@]}"; do
      if [[ -f $stage/previous/$f ]]; then
        cp -p "$stage/previous/$f" "$stage/restore"
        mv -fT "$stage/restore" "$f"
      elif [[ -f $f ]]; then
        mv -fT "$f" "$stage/rejected-${f//\//-}"
      fi
    done
    if ((restart)); then systemctl restart "$service"; ready; fi
  fi
  exit "$rc"
}
trap finish EXIT
trap 'exit 1' INT TERM
for f in "${files[@]}"; do
  mkdir -p "$stage/previous/$(dirname "$f")" "$stage/new/$(dirname "$f")"
  [[ ! -L $f ]]
  # The VPS may have local API changes. Preserve every byte except for
  # inserting missing registrations. Never substitute the upstream api.py.
  if [[ $f == zhidao_v4/api.py ]]; then
    [[ -f $f ]]
    cp -p "$f" "$stage/previous/$f"
    .venv/bin/python - "$stage/previous/$f" "$stage/new/$f" <<'PY'
import ast
import hashlib
import sys
from pathlib import Path

source, target = map(Path, sys.argv[1:])
raw = source.read_bytes()
nl = b"\r\n" if b"\r\n" in raw else b"\n"
def sha(data):
    return hashlib.sha1(b"blob %d\0" % len(data) + data).hexdigest()

def require(ok, detail):
    if not ok:
        raise SystemExit(f"Unexpected API layout ({detail}, {sha(raw)}). Nothing installed.")

calendar = b"from .calendar_api import register_calendar" + nl
call = b"    register_calendar(app, _architect_reader, _architect_writer, _current_principal)" + nl
imp = b"from .availability import enforce, register_availability" + nl
hook = b"    enforce(request, principal)" + nl
register = b"    register_availability(app, _architect_reader, _architect_writer, _current_principal)" + nl
notice_import = b"from .notices import register_notices" + nl
notice_call = b"    register_notices(app, _architect_reader, _architect_writer, _current_principal, _csrf_principal)" + nl
award_import = b"from .awards import register_awards" + nl
award_call = b"    register_awards(app, _architect_reader, _architect_writer)" + nl
music_import = b"from .music import register_music" + nl
music_call = b"    register_music(app, _architect_reader, _architect_writer, _current_principal)" + nl
ready_import = b"from .readiness import register_readiness" + nl
ready_call = b"    register_readiness(app, _architect_reader)" + nl
stats_import = b"from .analytics import register_analytics" + nl
stats_call = b"    register_analytics(app, _architect_reader)" + nl
cards_import = b"from .participant_cards import register_cards" + nl
cards_call = b"    register_cards(app, _architect_reader)" + nl
promo_import = b"from .promotions import register_promotions" + nl
promo_call = b"    register_promotions(app, _architect_reader, _architect_writer, _current_principal)" + nl
medal_call = b"    register_cards(app, _architect_reader, _current_principal)" + nl
daily_import = b"from .daily_chinese import register_daily_chinese" + nl
daily_call = b"    register_daily_chinese(app, _current_principal, _csrf_principal)" + nl
original = raw.replace(daily_import,b"").replace(daily_call,b"").replace(medal_call,b"").replace(promo_import,b"").replace(promo_call,b"").replace(cards_import,b"").replace(cards_call,b"").replace(stats_import,b"").replace(stats_call,b"").replace(ready_import,b"").replace(ready_call,b"").replace(music_import,b"").replace(music_call,b"").replace(award_import,b"").replace(award_call,b"").replace(notice_import,b"").replace(notice_call,b"").replace(imp,b"").replace(hook,b"").replace(register,b"")
require(original.count(calendar) == original.count(call) == 1, "calendar")
prior = original.replace(calendar,b"").replace(call,b"")
bare = prior.replace(b"from .roster_api import register_roster"+nl,b"").replace(
    b"    register_roster(app, _architect_reader, _architect_writer)"+nl,b"")
known = {"d9c0c7e21209e13ce865071714eb6272fe1a1c3a", "358e4c6ac5da975bdb88d15b39814352823b4b19",
         "aa02deccc7ade01394f5be05b9bd6285d78f6590", "426faa165d1fb839c3eeb4a7ab404c3803e79b8c"}
require(any(sha(b) in known for b in (original,prior,bare)), "source")
lines = original.splitlines(keepends=True)
fn = next(n for n in ast.parse(original).body if getattr(n, "name", "") == "_current_principal")
i = fn.body[-1].lineno - 1
require(lines[i] == b"    return principal"+nl, "authentication")
lines.insert(i,hook)
result = b"".join(lines).replace(calendar,calendar+imp).replace(call,register+call)
previous = result
result = result.replace(imp,imp+notice_import).replace(register,register+notice_call)
prior_notice = result
result = result.replace(notice_import,notice_import+award_import).replace(notice_call,notice_call+award_call)
prior_award = result
result = result.replace(award_import,award_import+music_import).replace(award_call,award_call+music_call)
prior_music = result
result = result.replace(music_import,music_import+ready_import).replace(music_call,music_call+ready_call)
prior_ready = result
result = result.replace(ready_import,ready_import+stats_import).replace(ready_call,ready_call+stats_call)
prior_stats = result
result = result.replace(stats_import,stats_import+cards_import).replace(stats_call,stats_call+cards_call)
prior_cards = result
result = result.replace(cards_import,cards_import+promo_import).replace(cards_call,cards_call+promo_call)
prior_promo = result
result = result.replace(cards_call,medal_call)
prior_medals = result
result = result.replace(promo_import,promo_import+daily_import).replace(promo_call,promo_call+daily_call)
require(raw in (original,prior_medals,prior_promo,previous,prior_notice,prior_award,prior_music,prior_ready,prior_stats,prior_cards,result), "partial installation")
compile(result, "api.py", "exec")
target.write_bytes(result)
PY
    continue
  fi
  if [[ $f == "$os/signed.js" ]]; then
    [[ -f $f ]]
    actual=$(git hash-object "$f")
    [[ $actual == 7971d8e25922d59f226e7cfee05a061b5ec92ec2 || $actual == eb3ee7a3396521b3d1e5dd8a8f85ef4450f28bae ]] ||
      { echo "Unexpected player version ($actual). Nothing installed."; exit 1; }
    cp -p "$f" "$stage/previous/$f"
    git show "$rev:design/zhidao-os/season_player.py" | .venv/bin/python - "$f" "$stage/new/$f"
    [[ $(git hash-object "$stage/new/$f") == eb3ee7a3396521b3d1e5dd8a8f85ef4450f28bae ]]
    continue
  fi
  src=$f
  if [[ $f == "$os/"* ]]; then src=design/zhidao-os/${f##*/}; fi
  git show "$rev:$src" >"$stage/new/$f"
  test -s "$stage/new/$f"
  if [[ -e $f ]]; then
    [[ -f $f ]]
    if [[ $f == "$app/games.js" ]]; then
      actual=$(git hash-object "$f")
      target=522deda22f18118464be1e7279afcfb6168b4f65
      if [[ $actual == "$target" ]]; then
        cp "$f" "$stage/new/$f"
        continue
      fi
      if [[ $actual == c766ef0cabb28fb9628f70d15c97c64ddb64f303 ]]; then
        cp -p "$f" "$stage/previous/$f"
        .venv/bin/python - "$f" "$stage/new/$f" <<'PYTHON'
import sys
from pathlib import Path
source = Path(sys.argv[1]).read_bytes()
source = source.replace('      rules: ["3–6 игроков. По очереди каждый — таможенник BlueJoy, остальные — купцы. Торгуйтесь голосом: в приложении только выбор карт, товар из списка и число юаней.", "Купец тайно кладёт в сумку до 5 товаров и заявляет один разрешённый: «3 манго». Число товаров всегда честное, тип — как решите. Можно приложить взятку в игровых юанях.", "Таможенник пропускает сумку — взятка его — или вскрывает. Честная сумка, вскрытая зря, стоит таможне штрафов. Иначе отмеченная запрещёнка конфискуется со штрафом, неотмеченная проскальзывает, а ложная отметка стоит таможне.", "В режиме «Иероглифы» во вскрытой сумке видны только знаки — их нужно прочитать. Роли дают трюк раз за партию, события рынка меняют правила раунда.", "Итог: юани + товары на прилавке + король и королева рынка + полные наборы. Юани сгорают с партией; победитель партии от 4 игроков получает 10★ раз в день. Эта тренировка ничего не начисляет."],'.encode(), '      rules: ["3–6 игроков. По очереди каждый — таможенник BlueJoy, остальные — купцы. Торгуйтесь голосом: в приложении только выбор карт, товар из списка и число юаней.", "Купец тайно кладёт в сумку до 5 товаров и заявляет один разрешённый: «3 манго». Число товаров всегда честное, тип — как решите. Можно приложить взятку в игровых юанях.", "Таможенник пропускает сумку — взятка его — или вскрывает. Честная сумка, вскрытая зря, стоит таможне штрафов. Иначе отмеченная запрещёнка конфискуется со штрафом, неотмеченная проскальзывает, а ложная отметка стоит таможне.", "В режиме «Иероглифы» во вскрытой сумке видны только знаки — их нужно прочитать. Роли дают трюк раз за партию, события рынка меняют правила раунда.", "Итог: юани + товары на прилавке + король и королева рынка + полные наборы. Юани сгорают с партией; размер приза указан за столом. Приз доступен от 4 игроков раз в день. Эта тренировка ничего не начисляет."],'.encode())
Path(sys.argv[2]).write_bytes(source)
PYTHON
        [[ $(git hash-object "$stage/new/$f") == "$target" ]]
        continue
      fi
    fi
    if [[ $f == "$app/game-smuggle.js" ]]; then
      actual=$(git hash-object "$f")
      target=492f9d5aad37a3b69768d24eff28aad44b3a832d
      if [[ $actual == "$target" ]]; then
        cp "$f" "$stage/new/$f"
        continue
      fi
      if [[ $actual == 4c8e64c41c348847d365c283a6a71166843990b0 ]]; then
        cp -p "$f" "$stage/previous/$f"
        .venv/bin/python - "$f" "$stage/new/$f" <<'PYTHON'
import sys
from pathlib import Path
source = Path(sys.argv[1]).read_bytes()
source = source.replace('      "Купцы тайно собирают сумки и заявляют разрешённый товар. Таможенник пропускает за взятку или вскрывает. Юани — только на эту партию; победитель партии от 4 игроков получает 10★ раз в день"));'.encode(), '      "Купцы тайно собирают сумки и заявляют разрешённый товар. Таможенник пропускает за взятку или вскрывает. Юани — только на эту партию; " + ((room.prize_stars ?? 10) ? "победитель партии от 4 игроков получает " + (room.prize_stars ?? 10) + "★ раз в день" : "партия без награды ★")));'.encode())
source = source.replace('      if (result.prizes[pid] === "granted") item.append(node("span", "smuggle-prize", "+10★"));'.encode(), '      if (result.prizes[pid] === "granted") item.append(node("span", "smuggle-prize", "+" + (result.stars ?? 10) + "★"));'.encode())
Path(sys.argv[2]).write_bytes(source)
PYTHON
        [[ $(git hash-object "$stage/new/$f") == "$target" ]]
        continue
      fi
    fi
    # Keep the deployed campaign, finale and game assets. Only change the
    # availability and store references. Pin both sides for retries.
    if [[ $f == "$app/index.html" ]]; then
      actual=$(git hash-object "$f")
      patched=bb30896277ba6235b07efd6d5e5c0371a0d99ffd
      final=724f87a31707caca82ede81e59d6dd8aee2e6147
      updated=8f95e6730018c0ce55d59333b9e979296298b009
      newindex=ef523e5433981e289a7a6839b8bd8a645980370f
      newsindex=4bd2089886d0c6121c2fe39b2c4b4759fb45473f
      if [[ $actual == "$newsindex" || $(sed -e 's/inbox.js?v=003d2bb0ab/inbox.js?v=2abeb15fd7/' -e 's/inbox.js?v=c7d35a9ab1/inbox.js?v=2abeb15fd7/' "$f" | git hash-object --stdin) == "$newsindex" ]]; then
        cp -p "$f" "$stage/previous/$f"
        cp "$f" "$stage/new/$f"
        continue
      fi
      if [[ $actual == "$newindex" ]]; then
        cp -p "$f" "$stage/previous/$f"
        cp "$f" "$stage/new/$f"
        sed -i '/^<\/body>$/i\  <script src="./inbox.js?v=2abeb15fd7" defer></script>' "$stage/new/$f"
        [[ $(git hash-object "$stage/new/$f") == "$newsindex" ]]
        continue
      fi
      if [[ $actual == "$updated" ]]; then
        cp -p "$f" "$stage/previous/$f"
        cp "$f" "$stage/new/$f"
        sed -i -e 's|a2ef896b1c|9ec05ad487|g' -e 's|287de4c47f|e587107083|g' "$stage/new/$f"
        [[ $(git hash-object "$stage/new/$f") == "$newindex" ]]
        sed -i '/^<\/body>$/i\  <script src="./inbox.js?v=2abeb15fd7" defer></script>' "$stage/new/$f"
        [[ $(git hash-object "$stage/new/$f") == "$newsindex" ]]
        continue
      fi
      if [[ $actual == "$final" ]]; then
        cp -p "$f" "$stage/previous/$f"
        cp "$f" "$stage/new/$f"
        sed -i -e 's|cases\.js?v=4344700dac|cases.js?v=2ba85d26fe|g' -e 's|case-play\.js?v=52e707ceae|case-play.js?v=9b8cf71d71|g' "$stage/new/$f"
        [[ $(git hash-object "$stage/new/$f") == "$updated" ]]
        sed -i -e 's|a2ef896b1c|9ec05ad487|g' -e 's|287de4c47f|e587107083|g' "$stage/new/$f"
        [[ $(git hash-object "$stage/new/$f") == "$newindex" ]]
        sed -i '/^<\/body>$/i\  <script src="./inbox.js?v=2abeb15fd7" defer></script>' "$stage/new/$f"
        [[ $(git hash-object "$stage/new/$f") == "$newsindex" ]]
        continue
      fi
      if [[ $actual == "$patched" || $actual == f017fb4e33ccb6164367203740683aab18899bc8 ]]; then
        cp -p "$f" "$stage/previous/$f"
        if [[ $actual == "$patched" ]]; then
          cp "$stage/previous/$f" "$stage/new/$f"
        else
          sed -e '/motion-kit\.css?v=/i\  <link rel="stylesheet" href="./availability.css?v=b7953f24ea">' \
              -e 's/diary\.js?v=eb60833406/diary.js?v=69fa36d52e/' \
              -e '/^<\/body>$/i\  <script src="./availability.js?v=a1c8e4ff03" defer></script>' \
              "$stage/previous/$f" >"$stage/new/$f"
        fi
        [[ $(git hash-object "$stage/new/$f") == "$patched" ]] ||
          { echo "Unexpected patched index. Nothing installed."; exit 1; }
        sed -i -e '/shop\.css?v=526e058a62/i\  <link rel="stylesheet" href="./drops.css?v=470ecab8d0">' \
          -e 's|витрина дня · смена в 07:00|новая коллекция каждые 3 дня|g' \
          -e 's|витрина дня|коллекции|g' \
          -e 's|витрину дня|витрину|g' \
          -e 's|shop\.js?v=2a634192a9|shop.js?v=6cf59270ca|g' \
          -e 's|cosmetics\.js?v=67da2917b9|cosmetics.js?v=7afd6ed756|g' \
          -e 's|guide\.js?v=2320488fbb|guide.js?v=6ad0c06aed|g' "$stage/new/$f"
        [[ $(git hash-object "$stage/new/$f") == "$final" ]] ||
          { echo "Unexpected store index. Nothing installed."; exit 1; }
        sed -i -e 's|cases\.js?v=4344700dac|cases.js?v=2ba85d26fe|g' -e 's|case-play\.js?v=52e707ceae|case-play.js?v=9b8cf71d71|g' "$stage/new/$f"
        [[ $(git hash-object "$stage/new/$f") == "$updated" ]]
        sed -i -e 's|a2ef896b1c|9ec05ad487|g' -e 's|287de4c47f|e587107083|g' "$stage/new/$f"
        [[ $(git hash-object "$stage/new/$f") == "$newindex" ]]
        sed -i '/^<\/body>$/i\  <script src="./inbox.js?v=2abeb15fd7" defer></script>' "$stage/new/$f"
        [[ $(git hash-object "$stage/new/$f") == "$newsindex" ]]
        continue
      fi
    fi
    if ! cmp -s "$f" "$stage/new/$f"; then
      actual=$(git hash-object "$f")
      [[ $f == "$os/account.js" && $actual == 26203899f48a1c23e65ba4d3d6cbd316764d9177 ]] ||
      [[ $f == "$os/account.js" && $actual == 48e94f8f2ac3a7b3889cbc6151a8b1e367e985c0 ]] ||
      [[ $f == "$dir/cards.js" && $actual == 937199207674a35144d8a27efce8d2988ac2bada ]] ||
      [[ $f == "$dir/index.html" && $actual == ba81b4eda75284e1e8e55faac75d0d42b3949b4a ]] ||
      [[ $f == "zhidao_v4/participant_cards.py" && $actual == 353cdb5ce8402413168d88e06c5511b6214c0a3a ]] ||
      [[ $f == "$dir/index.html" && $actual == a90a9b359f3a290d1a1f7646d8845ab104e715f6 ]] ||
      [[ $f == "$dir/architect.js" && $actual == b6403325b3a448c72835b6a9ca692a9ffe5c8084 ]] ||
      [[ $f == "$app/inbox.js" && $actual == 003d2bb0abc59a0cead8cd4deee78ded9612a89e ]] ||
      [[ $f == zhidao_v4/campaigns.py && $actual == ab9e8c3b58d7688734b25ddf96e032530a4628cd ]] ||
      [[ $f == "$dir/index.html" && $actual == e29e1f8b8d906c845dffe94e0b2f42beca2f0fe1 ]] ||
        [[ $f == "$dir/architect.js" && $actual == bdbb71c86826f72c54e53efa2824bba2dbf40251 ]] ||
        [[ $f == "$dir/index.html" && $actual == 5b5456474f0da6db4ce60cac0fe7f3602c1da87c ]] ||
        [[ $f == "$dir/architect.js" && $actual == 94ba43da3734fabe87536745679814dd6e4c5f20 ]] ||
        [[ $f == "zhidao_v4/shop.py" && $actual == a0c63500f5c72c92e2b9c9db4a5a69d7fd445298 ]] ||
        [[ $f == "zhidao_v4/cases.py" && $actual == 9a489b027fedfcf3074168158b28649cc5d51035 ]] ||
        [[ $f == "$os/account.js" && $actual == 308ab8e5132df756a8753d565544769205435977 ]] ||
        [[ $f == "$app/inbox.js" && $actual == dcab10a9dfe80934ee89acca8243ebe704591ed9 ]] ||
        [[ $f == zhidao_v4/notices.py && $actual == b0bfcf514861f387a0a9b28288f868c6f460b258 ]] ||
        [[ $f == "$os/account.js" && $actual == 7b8c3bdf4beaa995dc2c1dcb31ac2e3986ab70cd ]] ||
        [[ $f == zhidao_v4/diary_api.py && $actual == 62e7c22ebb24f98f90b938e79160105fa594bee1 ]] ||
        [[ $f == "$app/rollcall.js" && $actual == 925ee46431762a6327490efe5bef914c78481f60 ]] ||
        [[ $f == "$os/account.js" && $actual == f4d4886ecd600338da18506c7760bfc4fcd762b6 ]] ||
        [[ $f == "$dir/index.html" && $actual == f0a8f3e072fd1e4912db9162abbae937e9b0732b ]] ||
        [[ $f == "$dir/architect.js" && $actual == 77a0b02c6db6aa6afe0685689297dbcc2f65cc5d ]] ||
        [[ $f == "$app/index.html" && $actual == de2a406e7a4eb83a6ae49d2feae131eab343d25f ]] ||
        [[ $f == "$app/diaries.css" && $actual == 94aefdac7f5281f9c60d5a95d674c331eb6e48b7 ]] ||
        [[ $f == "$os/account.js" && $actual == 26b8fe0ac6df658a1cdad359190f371230cd4894 ]] ||
        [[ $f == "$dir/index.html" && $actual == 0fafb854459c570e3791e47858011c695f466286 ]] ||
        [[ $f == "$dir/architect.js" && $actual == 4d82cfd24e9375ac845b984571ae7a32cd0a518f ]] ||
        [[ $f == "$app/index.html" && $actual == 669bc58d9f022e0ef24909d582e24a3ab116fc55 ]] ||
        [[ $f == "$dir/index.html" && $actual == ed2c8fc9c8d3758246bb8181f533038e8d95f07a ]] ||
        [[ $f == "$dir/architect.js" && $actual == d94676a8e9d39e9ce4f37a79d5e120fda5dbadee ]] ||
        [[ $f == "$os/account.js" && $actual == de0609b04aad4d2e551d9d2eeba5dfbf53640259 ]] ||
        [[ $f == "$app/index.html" && $actual == 81e3c0d9ed7872a495623649e8c43f813c201243 ]] ||
        [[ $f == "$dir/index.html" && $actual == 369dcf6b213487b6f5533d99ffe707dff9918334 ]] ||
        [[ $f == "$dir/architect.js" && $actual == ff701e533a5133ddae98f714a89c242ad62e5026 ]] ||
        [[ $f == "$app/index.html" && $actual == 9a9a4fb3b6064f3f0b837af28060afc42fd4074a ]] ||
        [[ $f == "$dir/index.html" && $actual == b93fe20c1ef68bf33ca06c13aa57f4dddfd1fdb1 ]] ||
        [[ $f == "$dir/architect.js" && $actual == 6c237bef19732b0604e7a24dbc256d4cef5b688b ]] ||
        [[ $f == "zhidao_v4/availability.py" && $actual == b7e997c6331e34a269f04d2ed29e20207cc81440 ]] ||
        [[ $f == "$app/index.html" && $actual == 2fd6b33048338dbca00cdddb290dc987824a2c9e ]] ||
        [[ $f == "$dir/index.html" && $actual == 33ad14ee4725949aa683f8d05b852ae0b5a16415 ]] ||
        [[ $f == "$dir/architect.js" && $actual == 7a35662adbe0e15ce07e1a5f295ec046d2b2e4f4 ]] ||
        [[ $f == "$os/account.js" && $actual == 526ae9cd0366fa242ce70fe6ac50ff86222d93d1 ]] ||
        [[ $f == "$dir/index.html" && $actual == 427ab66f2fe9a6de402da4aa920ef1843019fad2 ]] ||
        [[ $f == "$dir/architect.js" && $actual == 0fad58a6e2eb56adbf6fa037cdd5e5dc0d044cd9 ]] ||
        [[ $f == "zhidao_v4/notices.py" && $actual == fe656c45817aeef10c11f162d3ec4fe9b73f3274 ]] ||
        [[ $f == "zhidao_v4/rep.py" && $actual == e21aa5111f79c472abd8c1157362e6fe02bac51b ]] ||
        [[ $f == "$dir/index.html" && $actual == b360cad7d05281bee53f407954e5b9af4ddcd640 ]] ||
        [[ $f == "$dir/architect.js" && $actual == c14793e16ef1618073e6581e0ceb1075f6ccfcc7 ]] ||
        [[ $f == "$os/account.js" && $actual == b9ce878beefa208ff5f97405296585942a4adf16 ]] ||
        [[ $f == "$dir/index.html" && $actual == 940c8777d7b265c3997bf44e2092b7a7a93fcc5a ]] ||
        [[ $f == "$dir/architect.js" && $actual == 18dce2d48ead91dd6a9b8965cbe6f24877fae34d ]] ||
        [[ $f == "$dir/index.html" && $actual == 0631d078e8000d81bead3ae51e6aeebc9976e27d ]] ||
        [[ $f == "$dir/architect.js" && $actual == c6a4bbea0f62ecc11a1a16c14a726b8ba1f13644 ]] ||
        [[ $f == "$dir/index.html" && $actual == 9d5be701ebdd49d33bc3ca1038f58aa274550d45 ]] ||
        [[ $f == "$dir/architect.js" && $actual == 2b98b353639d432005d85a6b0e75439e49fd8f8e ]] ||
        [[ $actual == "$(git rev-parse --verify "$base:$src" 2>/dev/null || true)" ]] ||
        { echo "Unexpected version: $f ($actual). Nothing installed."; exit 1; }
    fi
    cp -p "$f" "$stage/previous/$f"
  elif [[ $f != "$daily" && $f != zhidao_v4/daily_chinese.py && $f != zhidao_v4/daily_lessons.py && $f != "$app/daily-chinese.css" && $f != zhidao_v4/medals.py && $f != "$app/medals.css" && $f != "$campaign" && $f != zhidao_v4/campaigns.py && $f != "$dir/campaigns.js" && $f != "$dir/campaigns.css" && $f != "$migration" && $f != "$activity" && $f != zhidao_v4/promotions.py && $f != "$dir/promotions.js" && $f != "$dir/promotions.css" && $f != zhidao_v4/participant_cards.py && $f != "$dir/cards.js" && $f != "$dir/cards.css" && $f != zhidao_v4/analytics.py && $f != "$dir/analytics.js" && $f != "$dir/analytics.css" && $f != zhidao_v4/readiness.py && $f != "$dir/readiness.js" && $f != "$dir/readiness.css" && $f != zhidao_v4/music.py && $f != "$dir/music.js" && $f != "$dir/music.css" && $f != zhidao_v4/awards.py && $f != "$dir/awards.js" && $f != "$dir/awards.css" && $f != zhidao_v4/notices.py && $f != "$dir/notices.js" && $f != "$dir/notices.css" && $f != "$app/inbox.js" && $f != "$app/inbox.css" && $f != zhidao_v4/games_admin.py && $f != "$dir/games.js" && $f != "$dir/games.css" && $f != */odds.js && $f != */odds.css && $f != */store.js && $f != */drops.css && $f != */drops.json && $f != */counselor.* && $f != */counselor-shell.css && $f != */rollcall.* && $f != */diaries.* && $f != */availability.* && $f != */treasury.* ]]; then
    echo "Missing $f. Nothing installed."; exit 1
  fi
done
sed -i -e 's/inbox.js?v=003d2bb0ab/inbox.js?v=c7d35a9ab1/' -e 's/inbox.js?v=2abeb15fd7/inbox.js?v=c7d35a9ab1/' "$stage/new/$app/index.html"
.venv/bin/python -m py_compile "$stage/new/zhidao_v4/"*.py
for f in "${files[@]}"; do
  if ! cmp -s "$f" "$stage/new/$f"; then
    if [[ -f $stage/previous/$f ]]; then
      cmp -s "$f" "$stage/previous/$f" || { echo "Changed during installation: $f"; exit 1; }
    else
      [[ ! -e $f && ! -L $f ]]
    fi
    changed+=("$f")
    mv -fT "$stage/new/$f" "$f"
    if [[ $f == *.py || $f == "$migration" || $f == "$activity" || $f == "$campaign" || $f == "$daily" ]]; then restart=1; fi
  fi
done
if ((restart)); then systemctl restart "$service"; ready; fi
get "$api/health" | .venv/bin/python -c 'import json,sys; assert json.load(sys.stdin)["schema_version"] >= 34'
for endpoint in seasons/1/daily-chinese seasons/1/medals admin/campaigns/1 admin/promotions/1 seasons/1/promotions admin/cards/1 admin/cards/1/1 admin/analytics/1 admin/readiness/1 admin/music/1 seasons/1/music admin/awards/1 notices admin/notices/1 admin/games/1 admin/case-rules/1 admin/shop/1 admin/availability/1 availability seasons/1/balance seasons/1/economy/journal seasons/1/diary/day seasons/1/rollcalls seasons/1/counselor; do
  [[ $(curl -sS --max-time 10 -o /dev/null -w '%{http_code}' "$api/$endpoint") == 401 ]]
done
for f in "${files[@]}"; do
  if [[ $f == *.py || $f == "$migration" || $f == "$activity" || $f == "$campaign" || $f == "$daily" ]]; then continue; fi
  path=${f#zhidao_v4/static/}
  get "$origin/${path%index.html}?v=$rev" | cmp - "$f"
done
get "$origin/api/v4/health" >/dev/null
echo "Daily Chinese verified: $origin/architect/"
