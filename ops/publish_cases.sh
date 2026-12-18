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
files=(zhidao_v4/{cases,cases_api,shop,shop_api,counselor,rollcall,diary_api,diary,availability,api,economy_api}.py
       "$dir"/{odds.js,odds.css,store.js,treasury.css,treasury.js,availability.css,availability.js,architect.js,index.html}
       "$app"/{cases.js,case-play.js,drops.css,drops.json,guide.js,shop.js,cosmetics.js,counselor.html,counselor.js,counselor.css,counselor-shell.css,rollcall.html,rollcall.css,rollcall.js,diaries.html,diaries.js,diaries.css,availability.css,availability.js,diary.js,index.html} "$os/account.js")
stage=$(mktemp -d "$PWD/.case-release-XXXXXXXX")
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
original = raw.replace(imp,b"").replace(hook,b"").replace(register,b"")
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
require(raw in (original,result), "partial installation")
compile(result, "api.py", "exec")
target.write_bytes(result)
PY
    continue
  fi
  src=$f
  if [[ $f == "$os/"* ]]; then src=design/zhidao-os/${f##*/}; fi
  git show "$rev:$src" >"$stage/new/$f"
  test -s "$stage/new/$f"
  if [[ -e $f ]]; then
    [[ -f $f ]]
    # Keep the deployed campaign, finale and game assets. Only change the
    # availability and store references. Pin both sides for retries.
    if [[ $f == "$app/index.html" ]]; then
      actual=$(git hash-object "$f")
      patched=bb30896277ba6235b07efd6d5e5c0371a0d99ffd
      final=724f87a31707caca82ede81e59d6dd8aee2e6147
      updated=8f95e6730018c0ce55d59333b9e979296298b009
      if [[ $actual == "$updated" ]]; then
        cp "$f" "$stage/new/$f"
        continue
      fi
      if [[ $actual == "$final" ]]; then
        cp -p "$f" "$stage/previous/$f"
        cp "$f" "$stage/new/$f"
        sed -i -e 's|cases\.js?v=4344700dac|cases.js?v=2ba85d26fe|g' -e 's|case-play\.js?v=52e707ceae|case-play.js?v=9b8cf71d71|g' "$stage/new/$f"
        [[ $(git hash-object "$stage/new/$f") == "$updated" ]]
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
        continue
      fi
    fi
    if ! cmp -s "$f" "$stage/new/$f"; then
      actual=$(git hash-object "$f")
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
        [[ $actual == "$(git rev-parse --verify "$base:$src" 2>/dev/null || true)" ]] ||
        { echo "Unexpected version: $f ($actual). Nothing installed."; exit 1; }
    fi
    cp -p "$f" "$stage/previous/$f"
  elif [[ $f != */odds.js && $f != */odds.css && $f != */store.js && $f != */drops.css && $f != */drops.json && $f != */counselor.* && $f != */counselor-shell.css && $f != */rollcall.* && $f != */diaries.* && $f != */availability.* && $f != */treasury.* ]]; then
    echo "Missing $f. Nothing installed."; exit 1
  fi
done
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
    if [[ $f == *.py ]]; then restart=1; fi
  fi
done
if ((restart)); then systemctl restart "$service"; ready; fi
for endpoint in admin/case-rules/1 admin/shop/1 admin/availability/1 availability seasons/1/balance seasons/1/economy/journal seasons/1/diary/day seasons/1/rollcalls seasons/1/counselor; do
  [[ $(curl -sS --max-time 10 -o /dev/null -w '%{http_code}' "$api/$endpoint") == 401 ]]
done
for f in "${files[@]}"; do
  if [[ $f == *.py ]]; then continue; fi
  path=${f#zhidao_v4/static/}
  get "$origin/${path%index.html}?v=$rev" | cmp - "$f"
done
get "$origin/api/v4/health" >/dev/null
echo "Cases verified: $origin/architect/"
