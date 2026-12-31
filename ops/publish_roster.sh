#!/usr/bin/env bash
# Install the roster extension on the Hainan VPS without checking out unrelated changes.
set -Eeuo pipefail
umask 022
rev=${1:?Expected a full revision}
cd /opt/zhidao-v4
[[ $rev =~ ^[0-9a-f]{40}$ && $(git rev-parse --show-toplevel) == "$PWD" ]]
[[ $(git rev-parse --verify "$rev^{commit}") == "$rev" ]]
[[ -x .venv/bin/python && -d zhidao_v4/static/architect ]]
service=zhidao-v4
systemctl is-active --quiet "$service"
[[ $(systemctl show "$service" -p WorkingDirectory --value) == "$PWD" ]]
origin=https://zhidao.marucho.icu
api=http://127.0.0.1:8770/api/v4
get() { curl -fsS --max-time 15 "$1"; }
get "$api/health" >/dev/null
get "$origin/app/os-1.9/" >/dev/null
dir=zhidao_v4/static/architect
files=(zhidao_v4/roster_api.py zhidao_v4/api.py "$dir"/{architect.css,architect.js,enrollment.js,index.html})
stage=$(mktemp -d "$PWD/.roster-release-XXXXXXXX")
echo "Backup: $stage/previous"
changed=()
restart=0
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
    if ((restart)); then systemctl restart "$service"; fi
  fi
  exit "$rc"
}
trap finish EXIT
trap 'exit 1' INT TERM
for f in "${files[@]}"; do
  mkdir -p "$stage/previous/$(dirname "$f")" "$stage/new/$(dirname "$f")"
  [[ ! -L $f ]]
  git show "$rev:$f" >"$stage/new/$f"
  test -s "$stage/new/$f"
  if [[ -e $f ]]; then
    [[ -f $f ]]
    actual=$(git hash-object "$f")
    if ! cmp -s "$f" "$stage/new/$f" &&
       [[ $actual != "$(git rev-parse "HEAD:$f" 2>/dev/null || true)" &&
          $actual != "$(git rev-parse "$rev^:$f" 2>/dev/null || true)" ]]; then
      echo "Unexpected local version of $f. Nothing installed."; exit 1
    fi
    cp -p "$f" "$stage/previous/$f"
  elif [[ $f != zhidao_v4/roster_api.py && $f != "$dir/enrollment.js" ]]; then
    echo "Missing $f"; exit 1
  fi
done
# Keep the deployed API intact except for the two registration lines.
if ! cmp -s zhidao_v4/api.py "$stage/new/zhidao_v4/api.py"; then
  cp zhidao_v4/api.py "$stage/new/zhidao_v4/api.py"
  .venv/bin/python - "$stage/new/zhidao_v4/api.py" <<'PY'
from pathlib import Path
import sys
p = Path(sys.argv[1])
s = p.read_text()
a = 'from .admin import architect_overview\n'
b = '    register_games(app, _current_principal, _csrf_principal, _architect_writer)\n'
if s.count(a) != 1 or s.count(b) != 1 or 'register_roster' in s:
    raise SystemExit("Unexpected API layout. No changes.")
s = s.replace(a, a+'from .roster_api import register_roster\n')
p.write_text(s.replace(b,'    register_roster(app, _architect_reader, _architect_writer)\n'+b))
PY
fi
.venv/bin/python -m py_compile "$stage/new/zhidao_v4/"*.py
for f in "${files[@]}"; do
  if ! cmp -s "$f" "$stage/new/$f"; then
    changed+=("$f")
    mv -fT "$stage/new/$f" "$f"
    if [[ $f == *.py ]]; then restart=1; fi
  fi
done
if ((restart)); then systemctl restart "$service"; fi
curl -fsS --max-time 10 --retry 8 --retry-delay 1 --retry-connrefused "$api/health" >/dev/null
[[ $(curl -sS --max-time 10 -o /dev/null -w '%{http_code}' "$api/admin/roster/1") == 401 ]]
for f in architect.css architect.js enrollment.js index.html; do
  path=$f
  if [[ $f == index.html ]]; then path=''; fi
  get "$origin/architect/$path?v=$rev" | cmp - "$dir/$f"
done
get "$origin/api/v4/health" >/dev/null
echo "Roster verified: $origin/architect/"
