#!/usr/bin/env bash
# Publish only the Architect UI. Run at the root of the V4 checkout.
set -Eeuo pipefail
rev=${1:?Supply a full commit SHA}
[[ $rev =~ ^[a-f0-9]{40}$ && $(git rev-parse --show-toplevel) == "$PWD" ]]
[[ $(git rev-parse --verify "$rev^{commit}") == "$rev" ]]
dir=zhidao_v4/static/architect
base=https://zhidao.marucho.icu
files=(architect.css architect.js index.html)
[[ -d $dir && ! -L $dir ]]
check() { curl --max-time 20 -fsS "$1"; }
check "$base/api/v4/health" >/dev/null
check "$base/app/os-1.9/" >/dev/null
stage=$(mktemp -d "$PWD/.architect-release-XXXXXXXX")
mkdir "$stage/previous"
echo "Backup: $stage/previous"
changed=()
finish() {
  rc=$?
  trap - EXIT INT TERM
  if ((rc)); then
    for f in "${changed[@]}"; do
      cp -p "$stage/previous/$f" "$stage/restore"
      mv -fT "$stage/restore" "$dir/$f"
    done
    echo "Publication stopped. Previous files retained."
  fi
  exit "$rc"
}
trap finish EXIT
trap 'exit 1' INT TERM
for f in "${files[@]}"; do
  [[ -f $dir/$f && ! -L $dir/$f ]]
  git show "$rev:$dir/$f" >"$stage/$f"
  test -s "$stage/$f"
  chmod 644 "$stage/$f"
  if ! cmp -s "$stage/$f" "$dir/$f"; then
    [[ $(git hash-object "$dir/$f") == "$(git rev-parse "HEAD:$dir/$f")" ]] ||
      { echo "Local edits detected in $f"; exit 1; }
  fi
  cp -p "$dir/$f" "$stage/previous/$f"
done
for f in "${files[@]}"; do
  if ! cmp -s "$stage/$f" "$dir/$f"; then
    changed+=("$f")
    mv -fT "$stage/$f" "$dir/$f"
  fi
done
for f in "${files[@]}"; do
  path=$f
  if [[ $f == index.html ]]; then path=''; fi
  check "$base/architect/$path?v=$rev" | cmp - "$dir/$f"
done
check "$base/api/v4/health" >/dev/null
echo "Architect verified: $base/architect/"
