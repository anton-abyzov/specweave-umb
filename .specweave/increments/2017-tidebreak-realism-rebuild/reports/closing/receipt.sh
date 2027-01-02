#!/bin/bash
# Confirms the saved results of the game's checks at one commit. It runs no test.
set -eu
here=$(cd "$(dirname "$0")" && pwd); rev=a2cf98c2d9f4f960f87a28d79f256237dc871211
suites="$HOME/.specwithcode/m4/evidence/tidebreak-car-exit-a2cf98c2d9/results.txt"
grep -q "^$rev started" "$suites"; grep '66 of 66 passed' "$suites"; ! grep -q '^FAIL\|^fail' "$suites"
[ "$(cat "$here/revision")" = "$rev" ]; for n in drive pier full front west; do grep "^$n exit 0" "$here/results.txt"; done
python3 - "$here/gpu.log" <<'P'
import re,sys
t=open(sys.argv[1]).read(); v=[float(x) for x in re.findall(r'"worstCm":([\d.]+)',t)]
assert len(v)==24 and max(v)<5, (len(v),max(v)); print(f'drawn against physical wave height: {len(v)} groups, worst {max(v)} cm, limit 5 cm')
P
# Two players: the same game files as the candidate, only the route test differs.
two=$(cat "$here/two-players/revision"); game=$(cd "$here/../../../../../tidebreak-run/game" && pwd)
[ "$(git -C "$game" diff --name-only "$rev" "$two")" = tests/net.check.ts ]
for r in side east west; do grep "won $r .* CR per player" "$here/two-players/$r.log"; grep -q '^journey ok' "$here/two-players/$r.log"; done
grep -E '^\| Kinds|kinds|ways' "$here/contact-scan.md" | head -3
