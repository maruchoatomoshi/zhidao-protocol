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
studio_path = app / 'royale-studio.js'
new[studio_path] = source(studio_path)
if studio_path.is_symlink() or studio_path.resolve() != Path.cwd() / studio_path:
    raise SystemExit('Unexpected studio path')
old[studio_path] = read(studio_path) if studio_path.exists() else None
if old[studio_path] not in (None, new[studio_path]) and blob(old[studio_path]) != 'ef2e14aecc65a9d7c9d9832e6f7e484514bdc55a':
    raise SystemExit('Unexpected studio version. Nothing installed.')
# Score-enabled installations use a different client and a persistent stage iframe.
# Select only verified CSS + JS pairs and never replace the score client with the battle client.
score_sources = ('afd77b3fa30271c33ac70888941b7b1d18bb5120', 'a8eb42f58da1ab4b88ca86f5718cadd907838b47')
score_targets = ('027b5e1177b6b6dc9f29b8449bcd0d7052827d2b', 'a1ae7ae05b39bc90906f9b09ffe45e65ced4eb9f')
assets = [app / 'royale.css', app / 'royale.js']
for path in assets:
    old[path], new[path] = read(path), source(path)
pair = tuple(blob(old[path]) for path in assets)
scored = pair in (score_sources, score_targets)
if not scored and any(value in score_sources + score_targets for value in pair):
    raise SystemExit(f'Unknown score CSS/JS pair {pair}. Nothing installed.')
if scored:
    with tempfile.TemporaryDirectory() as tmp:
        for path in assets:
            (Path(tmp) / path.name).write_bytes(new[path])
        subprocess.run(['git','apply','--no-index','--whitespace=nowarn','-'],
                       input=source('ops/royale-score.patch'), cwd=tmp, check=True)
        for path, expected in zip(assets, score_targets):
            new[path] = (Path(tmp) / path.name).read_bytes()
            if blob(new[path]) != expected:
                raise SystemExit(f'Score build mismatch for {path}. Nothing installed.')
for name, base, version, studio, previous, duel, last, awards, recent in [
    ('royale.css','0164624abfb1c72417573377116101fe715aee91','9df13d9a18','9e78313ec133fcbf1ec77baed2bf7a23f8ad08f3','e9f4763d2b','71ef86ea0ae0d5d60e3dac4416a987605d796d68','c598004478','1ff233dd5a96d5a27b23ce41e2536d032a50f525','b93c27d277'),
    ('royale.js','c5a6165fdf90b83491fc40d8931090a1d706eb45','15e2ebb1ee','3244c5b55cd307f8014eea2dec72a5ac90a35af8','14775e3056','468705fb6e0f2621140fd34df2e25d61d05b22ec','95d9a8e9d2','b9dd0faff111315887b73068fe71a77c7a367315','3c7e0ed6c7')]:
    path = app / name
    if not scored and old[path] != new[path] and blob(old[path]) not in (base, studio, duel, awards):
        raise SystemExit(f'Unexpected {path} ({blob(old[path])}). Nothing installed.')
    prefix = ('"./'+name+'?v=').encode()
    tag = prefix + hashlib.sha256(new[path]).hexdigest()[:10].encode() + b'"'
    versions = (version, previous, last, recent)
    if scored:
        versions = ('6f79461874',) if name == 'royale.css' else ('217389e3a5',)
    for known in versions:
        html = html.replace(prefix + known.encode() + b'"', tag)
    if html.count(tag) != 1 or html.count(prefix) != 1:
        raise SystemExit(f'Unexpected {name} link. Nothing installed.')
studio_hash = hashlib.sha256(new[studio_path]).hexdigest()[:10].encode()
tag = b'<script src="./royale-studio.js?v=' + studio_hash + b'" defer></script>'
anchor = b'<script src="./royale.js?v='
html = html.replace(b'<script src="./royale-studio.js?v=2ca91195b6" defer></script>', tag)
if b'royale-studio.js' not in html:
    html = html.replace(anchor, tag + b'\n  ' + anchor)
if html.count(tag) != 1 or html.count(anchor) != 1 or html.index(tag) > html.index(anchor):
    raise SystemExit('Unexpected script order. Nothing installed.')
training = app / 'os-1.9/games/Training.html'
if training.is_file() and (blob(read(training)) in ('345c16777b3d9ea57f1ffe74b6aa5e8c5f041ecf','d7cdbebd5918be7d6286ef18d77585868d495917','fb321d103ac25562c49a4f45fc6f9422502d8a81')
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
    if old[p] is not None:
        (backup / p).write_bytes(old[p])

def put(path, data):
    with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as f:
        temp = Path(f.name)
        try:
            f.write(data)
            f.flush()
            os.fchmod(f.fileno(), path.stat().st_mode & 0o777 if path.exists() else 0o644)
            os.replace(temp, path)
        finally:
            temp.unlink(missing_ok=True)
done = []
try:
    for p in changes:
        if p.is_symlink() or (read(p) if p.exists() else None) != old[p]:
            raise RuntimeError(f'Concurrent change to {p}')
        put(p, new[p])
        done.append(p)
        if read(p) != new[p]:
            raise RuntimeError(f'Verification failed for {p}')
except BaseException:
    for p in reversed(done):
        if old[p] is None:
            p.unlink(missing_ok=True)
        else:
            put(p, old[p])
    raise
print('Installed:', *changes)
PY
