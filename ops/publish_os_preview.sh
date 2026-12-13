#!/usr/bin/env bash
# Install one OS preview from a pinned revision. Keep the V4 checkout intact.
set -Eeuo pipefail
umask 022
revision=${1:?Pass a full Git commit SHA}
[[ $revision =~ ^[0-9a-f]{40}$ ]]
[[ $(git rev-parse --show-toplevel) == "$PWD" ]]
[[ $(git rev-parse --verify "$revision^{commit}") == "$revision" ]]
static="$PWD/zhidao_v4/static"
version=${2:-1.8}
extra=()
case "$version" in
  1.8) builder=build_v4.py ;;
  1.9) builder=build_account.py
       extra=(signed.js account.css account.js max-web-app.js demo.html) ;;
  *) echo "Unsupported OS preview"; exit 1 ;;
esac
dest="$static/app/os-$version"
[[ -f "$static/app/index.html" && ! -L "$static/app" ]]
[[ ! -L "$dest" ]] || { echo "Refusing a symlink at $dest"; exit 1; }
base=https://zhidao.marucho.icu
url="$base/app/os-$version/"
get_public() { curl -fsS --connect-timeout 6 --max-time 20 "$@"; }
get_public "$base/api/v4/health" >/dev/null
get_public "$base/app/" >/dev/null
work=$(mktemp -d "$static/.os-preview-XXXXXXXX")
installed=0
backup=""
finish() {
  rc=$?
  trap - EXIT INT TERM
  if (( rc && installed )); then
    mv -T "$dest" "$work/rejected" || { echo "Check $dest manually"; exit 1; }
    echo "Publication check failed. Only the new preview was withdrawn."
  fi
  if (( rc )) && [[ -n "$backup" && -d "$backup/site" && ! -e "$dest" ]]; then
    mv -T "$backup/site" "$dest" || { echo "Previous version in $backup/site"; exit 1; }
    echo "Previous preview restored."
  fi
  # The directory came from mktemp and contains only this build's files.
  python3 -I -c 'import shutil,sys; shutil.rmtree(sys.argv[1])' "$work"
  exit "$rc"
}
trap finish EXIT
trap 'exit 1' INT TERM
git archive "$revision" design/zhidao-os zhidao_v4/static/app/{vendor/max-web-app.js,intro.css,intro.js,intro-sound.js,intro-schedule.js,motion-kit.js,assets/intro/logo.webp} | tar -x -C "$work"
src="$work/design/zhidao-os"
python3 -B "$src/$builder" "$work/site"
for file in index.html desktop-0.js desktop.css runtime.js island.mp3 "${extra[@]}"; do
  test -s "$work/site/$file"
done
# Upgrade only the exact original OS 1.8 output. Keep any other site intact.
if [[ -e "$dest" ]] && ! diff -qr "$work/site" "$dest" >/dev/null; then
  [[ $version == 1.8 ]] || { echo "Existing preview differs. Left unchanged."; exit 1; }
  expected=d03afb49b4e2c9256a1a11ee4c133bc4a22e921eec7d279da6d4f33d2340eb98
  [[ -d "$dest" && -z $(find "$dest" -mindepth 1 \( ! -type f -o -name '.*' \) -print -quit) ]]
  actual=$(cd "$dest"; export LC_ALL=C; sha256sum -- * | sha256sum | cut -d' ' -f1)
  [[ "$actual" == "$expected" ]] || { echo "Unknown preview. Left unchanged."; exit 1; }
  backup=$(mktemp -d "$static/.os-backup-XXXXXXXX")
  mv -T "$dest" "$backup/site"
  echo "Previous preview: $backup/site"
fi
if [[ ! -e "$dest" ]]; then
  mv -T -n "$work/site" "$dest"
  [[ ! -e "$work/site" ]]
  installed=1
fi
for file in index.html desktop-0.js desktop.css runtime.js intro.js intro.css assets/intro/logo.webp "${extra[@]}"; do
  path=$file
  if [[ $file == index.html ]]; then path=''; fi
  get_public "$url$path" | cmp - "$dest/$file"
done
get_public -r 0-31 "${url}island.mp3" -o "$work/part"
head -c 32 "$dest/island.mp3" | cmp - "$work/part"
get_public "$base/api/v4/health" >/dev/null
get_public "$base/app/" >/dev/null
installed=0
printf 'Preview verified: %s\n' "$url"
