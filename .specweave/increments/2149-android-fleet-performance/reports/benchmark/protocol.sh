#!/bin/bash
# Run in a scratch export of the app repository with an isolated Gradle home.
set -euo pipefail
export WORKLOAD="$(cd "$(dirname "$0")" && pwd)"
out="${1:?supply a private directory for output}"
mkdir -p "$out"
out="$(cd "$out" && pwd)"
umask 077
for mode in allPeers oneSilent; do
    : > "$out/$mode.http"
    args=()
    if [ "$mode" = oneSilent ]; then args=(--hang 18); fi
    "${PYTHON:-python3}" -B "$WORKLOAD/fleet.py" "$PWD" ${args[@]+"${args[@]}"} > "$out/$mode.http" 2>&1 &
    pid=$!
    trap 'kill "$pid" 2>/dev/null || true' EXIT
    until grep -q '^19 listeners ready' "$out/$mode.http"; do
        kill -0 "$pid" || { cat "$out/$mode.http"; exit 1; }
        sleep 0.1
    done
    (cd apps/android && ./gradlew --offline --max-workers=2 --init-script "$WORKLOAD/workload.gradle" :sync:test --tests "*FleetProtocol.$mode" > "$out/$mode.log" 2>&1) || { tail -24 "$out/$mode.log"; exit 1; }
    grep 'PEERS,' "$out/$mode.log"
    kill "$pid"
    wait "$pid" 2>/dev/null || true
    trap - EXIT
done
