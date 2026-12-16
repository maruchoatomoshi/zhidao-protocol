#!/usr/bin/env bash
# Static release only. Keep all server-specific shell edits.
set -euo pipefail
cd /opt/zhidao-v4
rev=${1:?Full commit SHA required}
[[ $rev =~ ^[0-9a-f]{40}$ && $(git rev-parse --show-toplevel) == "$PWD" ]]
[[ $(git rev-parse --verify "$rev^{commit}") == "$rev" ]]
python3 - "$rev" <<'PY'
import hashlib, os, subprocess, sys, tempfile
from pathlib import Path

app = Path('zhidao_v4/static/app')
def read(path):
    if path.resolve() != Path.cwd() / path or not path.is_file():
        raise SystemExit(f'Unexpected file path: {path}')
    return path.read_bytes()

def source(path):
    return subprocess.check_output(['git','show',sys.argv[1]+':'+str(path)])

def blob(data):
    return hashlib.sha1(b'blob %d\0' % len(data) + data).hexdigest()

old, new = {}, {}
index = app / 'index.html'
html = old[index] = read(index)
for name, base, version, studio, previous, duel, last in [
    ('royale.css','0164624abfb1c72417573377116101fe715aee91','9df13d9a18','9e78313ec133fcbf1ec77baed2bf7a23f8ad08f3','e9f4763d2b','71ef86ea0ae0d5d60e3dac4416a987605d796d68','c598004478'),
    ('royale.js','c5a6165fdf90b83491fc40d8931090a1d706eb45','15e2ebb1ee','3244c5b55cd307f8014eea2dec72a5ac90a35af8','14775e3056','468705fb6e0f2621140fd34df2e25d61d05b22ec','95d9a8e9d2')]:
    path = app / name
    old[path], new[path] = read(path), source(path)
    if old[path] != new[path] and blob(old[path]) not in (base, studio, duel):
        raise SystemExit(f'Unexpected {path} ({blob(old[path])}). Nothing installed.')
    prefix = ('"./'+name+'?v=').encode()
    tag = prefix + hashlib.sha256(new[path]).hexdigest()[:10].encode() + b'"'
    for known in (version, previous, last):
        html = html.replace(prefix + known.encode() + b'"', tag)
    if html.count(tag) != 1 or html.count(prefix) != 1:
        raise SystemExit(f'Unexpected {name} link. Nothing installed.')
training = app / 'os-1.9/games/Training.html'
if training.is_file() and (blob(read(training)) == '345c16777b3d9ea57f1ffe74b6aa5e8c5f041ecf'
                           or read(training) == source('design/zhidao-os/games/Training.html')):
    old[training], new[training] = read(training), source('design/zhidao-os/games/Training.html')
else:
    print('Training skipped: missing or customized OS file.')
new[index] = html
changes = [p for p in new if old[p] != new[p]]
if not changes:
    print('Already installed')
    sys.exit()
backup = Path(tempfile.mkdtemp(prefix='.royale-', dir='.'))
print('Backup:', backup.resolve())
for p in changes:
    (backup / p).parent.mkdir(parents=True, exist_ok=True)
    (backup / p).write_bytes(old[p])

def put(path, data):
    with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as f:
        temp = Path(f.name)
        try:
            f.write(data)
            f.flush()
            os.fchmod(f.fileno(), path.stat().st_mode & 0o777)
            os.replace(temp, path)
        finally:
            temp.unlink(missing_ok=True)
done = []
try:
    for p in changes:
        if read(p) != old[p]:
            raise RuntimeError(f'Concurrent change to {p}')
        put(p, new[p])
        done.append(p)
        if read(p) != new[p]:
            raise RuntimeError(f'Verification failed for {p}')
except BaseException:
    for p in reversed(done):
        put(p, old[p])
    raise
print('Installed:', *changes)
PY
