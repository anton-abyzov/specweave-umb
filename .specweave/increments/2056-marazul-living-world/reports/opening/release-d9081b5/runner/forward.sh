set -euo pipefail
umask 077
root=$1; progs=$2; KIT=$3
. "$root/env.sh"
test -s "$S/HOLD"
test "$(cat "$E/checked-package")" = "$REV"
T=$(mktemp -d "$X/forward-${REV:0:10}.XXXXXXXX")
echo "$T"
echo "$REV" > "$T/revision"
mkdir "$T/home" "$T/registry" "$T/cache" "$T/tmp" "$T/logs" "$T/results"
cp -cR "$W" "$T/site"
cp "$progs/migration.mjs" "$progs/wallet-local.mjs" "$T/"
cp "$E/hosted.sha256" "$E/revision" "$T/results/"
# Both fixtures load the runtime from the staged game in the current directory.
# Isolate all temporary state in a distinct working folder, including wallet keys.
python3 - "$progs" "$T" <<'PY'
from pathlib import Path
import sys
orig,work=map(Path,sys.argv[1:])
for a,b in [('pair.sh','pair'),('wallet-rehearsal.sh','wallet')]:
 s=(orig/a).read_text()
 s='set -euo pipefail\n'+s[s.index('u=http://127.0.0.1:'):]
 s=s.replace('test "$S" = "$(pwd)"','test "$ROOT" = "$(pwd)"')
 assert 'wrangler deploy' not in s and 'wrangler dev --local' in s
 (work/(b+'.sh')).write_text(s)
PY
for script in pair wallet;do
 env -i HOME="$T/home" PATH="$PATH" USER="$USER" TMPDIR="$T/tmp" WRANGLER_REGISTRY_PATH="$T/registry" WRANGLER_CACHE_DIR="$T/cache" WRANGLER_LOG_PATH="$T/logs" WRANGLER_SEND_METRICS=false CI=1 npm_config_offline=true npm_config_yes=false S="$T" W="$T/site" ROOT="$S" Y="$Y" REV="$REV" E="$T/results" /usr/bin/sandbox-exec -D STAGE="$S" -D OLD="$Y" -D PROJECT="/Users/anton/Projects/github/specweave-umb/tidebreak-run" -D CERT="$E" -D CERT_OUT="$L" -D WR_HOME="$HOME/.wrangler" -D WR_PREFS="$HOME/Library/Preferences/.wrangler" -f "$KIT/local.sb" /bin/bash "$T/$script.sh" > "$T/$script.log" 2>&1
done
for name in paired-http stored-room paired-room local-story local-heist wallet-restart;do
 grep -qx PASS "$T/results/$name.log" && echo "$name passed" || exit 1
done
echo "$T" > "$E/forward-path"
