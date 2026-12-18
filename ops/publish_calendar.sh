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
files=(zhidao_v4/{roster_api,calendar_api,seasons,api}.py
       "$dir"/{architect.css,architect.js,enrollment.js,calendar.js,index.html} "$os"/account.{css,js})
stage=$(mktemp -d "$PWD/.calendar-release-XXXXXXXX")
echo "Backup: $stage/previous"
changed=()
restart=0
ready() {
  curl -fsS --max-time 10 --retry 10 --retry-delay 1 --retry-connrefused "$api/health" >/dev/null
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
        mv -fT "$f" "$stage/rejected-${f##*/}"
      fi
    done
    if ((restart)); then systemctl restart "$service"; ready; fi
  fi
  exit "$rc"
}
trap finish EXIT
trap 'exit 1' INT TERM
# V4 before/after the #12 and #13 previews, plus OS 1.9 from #11.
declare -A known
known[seasons.py]=65f8a7331a70697a70cee585a01dd55893b7a05a
known[architect.css]="345977c7267522a7ac2339e0918f93e6bc1f4b84 87d400c31ee9473c800771828ffe968ef2a29e92 8b257023aef889c71717058580d210ba3b6675ce"
known[architect.js]="21332a104ed67735a11b4cfd0b60d1dc741edf36 f506a8801b199e8661f301b88fc53c4624de7d70"
known[index.html]="2e2aa52addfd47efe22d3ab58046eca3af7830ab f5490976321d61283b48f8b984b3ad6a3ba825e7 1099b255a9fcc0528d29a7c64d582a6554a47b61"
known[account.css]=744e63cb8fad246d5bf0aa6c86fb58cb2f0abbd5
known[account.js]=d228551e53137c3582bf87896ff5cfb52c3dbcdf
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

tree = ast.parse(raw)
defs = {node.name:node for node in tree.body if isinstance(node, ast.FunctionDef)}
require({"create_app", "_architect_reader", "_architect_writer", "_current_principal"} <= defs.keys(),
        "missing app or permission dependency")
factory = defs["create_app"]
imports = b"from .admin import architect_overview" + nl
calls = b"    register_games(app, _current_principal, _csrf_principal, _architect_writer)" + nl
require(raw.count(imports) == raw.count(calls) == 1, "anchors")
require(any(isinstance(n, ast.Expr) and isinstance(n.value, ast.Call) and
            ast.unparse(n.value) == calls.decode().strip() for n in factory.body), "registration scope")
parts = [
    (b"from .roster_api import register_roster", b"    register_roster(app, _architect_reader, _architect_writer)"),
    (b"from .calendar_api import register_calendar", b"    register_calendar(app, _architect_reader, _architect_writer, _current_principal)"),
]
base = raw
extra_imports = extra_calls = b""
for imp, call in parts:
    symbol = call.strip().split(b"(")[0]
    if symbol in raw:
        require(raw.count(symbol) == 2 and raw.count(imp+nl) == raw.count(call+nl) == 1,
                "partial or duplicate " + symbol.decode())
        require(any(isinstance(n, ast.Expr) and isinstance(n.value, ast.Call)
                    and ast.unparse(n.value) == call.decode().strip() for n in factory.body),
                "existing registration scope")
        base = base.replace(imp+nl, b"").replace(call+nl, b"")
    else:
        extra_imports += imp+nl
        extra_calls += call+nl
# Recognize both the original file and a repeat run after adding the hooks.
known = {"358e4c6ac5da975bdb88d15b39814352823b4b19", "aa02deccc7ade01394f5be05b9bd6285d78f6590",
         "426faa165d1fb839c3eeb4a7ab404c3803e79b8c"}
without_calendar = raw.replace(parts[1][0]+nl,b"").replace(parts[1][1]+nl,b"")
require(any(sha(b) in known for b in (raw, base, without_calendar)), "unrecognized source")
result = raw.replace(imports, imports+extra_imports).replace(calls, extra_calls+calls)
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
    if ! cmp -s "$f" "$stage/new/$f"; then
      actual=$(git hash-object "$f")
      [[ " ${known[${f##*/}]:-} " == *" $actual "* ]] ||
        { echo "Unexpected version: $f ($actual). Nothing installed."; exit 1; }
    fi
    cp -p "$f" "$stage/previous/$f"
  elif [[ -n ${known[${f##*/}]:-} ]]; then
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
for endpoint in admin/calendar/1 itinerary/1 admin/roster/1; do
  [[ $(curl -sS --max-time 10 -o /dev/null -w '%{http_code}' "$api/$endpoint") == 401 ]]
done
for f in "${files[@]}"; do
  if [[ $f == *.py ]]; then continue; fi
  path=${f#zhidao_v4/static/}
  get "$origin/${path%index.html}?v=$rev" | cmp - "$f"
done
get "$origin/api/v4/health" >/dev/null
echo "Calendar verified: $origin/architect/"
