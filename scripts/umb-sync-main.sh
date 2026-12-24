#!/bin/bash
# umb-sync-main.sh: bring the umbrella checkout's main level with origin/main
# without stashing, resetting --hard or discarding anyone's uncommitted files.
#
#   bash scripts/umb-sync-main.sh [--push] [--dry-run] [--repo DIR]
#   bash scripts/umb-sync-main.sh --install-hook [--repo DIR]
#   bash scripts/umb-sync-main.sh --self-test
#
# 1. Rebase main's own commits onto origin/main in a scratch worktree and
#    check every file they touched keeps its content. A conflict stops here.
# 2. --push sends the result to origin main (owner login via gh on GitHub).
# 3. Move main in place: back up every dirty and untracked file, mixed reset,
#    restore the clean paths upstream changed, 3-way merge dirty files upstream
#    also changed (metadata.json conflicts take upstream plus local-only keys,
#    *.jsonl takes the union), carry edits across upstream renames, and keep
#    local files that upstream added or deleted. Empty folders left are removed.
# 4. Heal: push pending increment-number claims (`specweave ids sync`), then
#    renumber an increment folder that exists only here and now shares its
#    number with an upstream folder (`specweave renumber --fix-duplicates
#    --local-losers`); the old id stays in metadata.previousIds. A loser a live
#    session still holds is deferred and reported, never forced.
set -euo pipefail

SELF=$(cd "$(dirname "$0")" && pwd)/$(basename "$0")
HOOK_SRC=$(dirname "$SELF")/hooks/umb-pre-commit
PUSH=0; DRY=0; REPO=""; MODE=sync

die() { echo "umb-sync: $*" >&2; exit 1; }
log() { echo "umb-sync: $*"; }

while [ $# -gt 0 ]; do
  case $1 in
    --push) PUSH=1 ;;
    --dry-run) DRY=1 ;;
    --repo) REPO=${2:?--repo needs a folder}; shift ;;
    --self-test) MODE=self-test ;;
    --install-hook) MODE=install-hook ;;
    -h|--help) sed -n '2,17p' "$SELF"; exit 0 ;;
    *) die "unknown argument: $1" ;;
  esac
  shift
done

push_main() { # push_main SHA
  local url; url=$(git remote get-url origin)
  if [[ $url == https://github.com/* ]] && command -v gh >/dev/null &&
     UMB_TOKEN=$(gh auth token --user "${UMB_PUSH_USER:-anton-abyzov}" 2>/dev/null); then
    export UMB_TOKEN
    git -c credential.helper= \
      -c 'credential.helper=!f() { echo username=x-access-token; echo "password=$UMB_TOKEN"; }; f' \
      push -q origin "$1:refs/heads/main"
  else
    git push -q origin "$1:refs/heads/main"
  fi
}

exists() { git cat-file -e "$1:$2" 2>/dev/null; }
dirty_list() { git status --porcelain -z -uall --no-renames | tr '\0' '\n' | cut -c4- | sort; }

json_union() { # json_union OURS THEIRS OUT
  python3 -I - "$1" "$2" "$3" <<'PY'
import json, sys
ours, theirs, out = sys.argv[1:4]
o = json.load(open(ours)); t = json.load(open(theirs))
for k in o:
    if k not in t:
        t[k] = o[k]
raw = open(theirs).read()
open(out, "w").write(json.dumps(t, indent=2, ensure_ascii=False) + ("\n" if raw.endswith("\n") else ""))
PY
}

merge3() { # merge3 OURS BASE THEIRS OUT LABEL -> 0 merged, 1 conflict
  local ours=$1 base=$2 theirs=$3 out=$4 label=$5
  if [[ $label == *.jsonl ]]; then
    git merge-file -p --union "$ours" "$base" "$theirs" > "$out" || true; return 0
  fi
  git merge-file -p "$ours" "$base" "$theirs" > "$out" && return 0
  if [[ $label == */metadata.json ]] && json_union "$ours" "$theirs" "$out" 2>/dev/null; then
    log "merged $label by JSON keys"; return 0
  fi
  return 1
}

# kept_check BASE OLD NEW ORIG LABEL: exit 0 when every change BASE->OLD (main)
# survives in NEW. JSON objects: each key main set keeps main's value unless
# origin changed that key too (origin's newer value stands); keys main removed
# stay removed unless origin changed them. Text: each line main added is still
# there as often, and each line main removed is not back unless origin added it.
kept_check() {
  python3 -I - "$@" <<'PY'
import json, sys
from collections import Counter
base, old, new, orig = (open(p, encoding="utf-8", errors="surrogateescape").read() for p in sys.argv[1:5])
label = sys.argv[5]
MISSING = object()
def as_obj(s):
    try:
        v = json.loads(s) if s.strip() else {}
        return v if isinstance(v, dict) else None
    except ValueError:
        return None
if label.endswith(".json"):
    b, o, n, g = map(as_obj, (base, old, new, orig))
    if None not in (b, o, n, g):
        bad = []
        for k in set(o) | set(b):
            ov, bv = o.get(k, MISSING), b.get(k, MISSING)
            if ov == bv:
                continue
            nv, gv = n.get(k, MISSING), g.get(k, MISSING)
            if nv == ov or (gv != bv and nv == gv):
                continue
            bad.append(k)
        if bad:
            print("keys lost: " + ", ".join(sorted(bad))); sys.exit(1)
        sys.exit(0)
lines = lambda s: Counter(s.splitlines())
b, o, n, g = map(lines, (base, old, new, orig))
lost = [l for l in (o - b) if n[l] < o[l]]
back = [l for l, c in (b - o).items() if n[l] > o[l] + max(0, g[l] - b[l])]
if lost or back:
    if lost: print("lines lost: " + " | ".join(x[:120] for x in lost[:3]))
    if back: print("removed lines back: " + " | ".join(x[:120] for x in back[:3]))
    sys.exit(1)
PY
}

sync_main() {
  cd "${REPO:-.}"; cd "$(git rev-parse --show-toplevel)"
  [ "$(git symbolic-ref -q HEAD)" = refs/heads/main ] || die "main is not checked out here"
  local STAGED=0
  if ! git diff --cached --quiet; then
    git diff --cached --name-only --no-renames -z | xargs -0 git diff --quiet -- ||
      die "some staged files also have unstaged edits; commit or unstage them first"
    STAGED=1
  fi
  [ -d "$(git rev-parse --git-path rebase-merge)" ] && die "a rebase is in progress here"
  GIT_TERMINAL_PROMPT=0 git fetch -q --no-tags origin main
  # Before anything is planned or pushed: promote pending claims and commit any
  # renumber they cause, so the plan sees the final tree and pre-push passes.
  [ $DRY = 1 ] || claim_sync
  local OLD ORIG NEW MB W
  OLD=$(git rev-parse main); ORIG=$(git rev-parse refs/remotes/origin/main)
  if git merge-base --is-ancestor "$ORIG" "$OLD"; then
    if [ "$OLD" != "$ORIG" ] && [ $PUSH = 1 ] && [ $DRY = 0 ]; then
      push_main "$OLD"; log "pushed $(git rev-list --count "$ORIG..$OLD") commits"
    fi
    log "main is not behind origin/main; nothing to move"; return 0
  fi

  W=${UMB_SYNC_DIR:-$HOME/.specwithcode/scratch}/$(date +%Y-%m-%d)-umb-sync-$$
  mkdir -p "$W/merged"
  log "work folder $W"

  if git merge-base --is-ancestor "$OLD" "$ORIG"; then
    NEW=$ORIG
  else
    MB=$(git merge-base "$OLD" "$ORIG")
    git worktree add -q --detach "$W/wt" "$OLD"
    if ! git -C "$W/wt" -c core.hooksPath=/dev/null rebase -q "$ORIG" >"$W/rebase.log" 2>&1; then
      git -C "$W/wt" rebase --abort 2>/dev/null || true
      git worktree remove --force "$W/wt"
      die "rebasing main's $(git rev-list --count "$ORIG..$OLD") commits onto origin/main conflicts; see $W/rebase.log and resolve by hand"
    fi
    NEW=$(git -C "$W/wt" rev-parse HEAD)
    git update-ref refs/umb-sync/new "$NEW"
    git worktree remove --force "$W/wt"
    # Every file main's commits touched must keep main's content. Where origin
    # changed the file too (records pushed from another copy, later events),
    # every change main made must still be present in the rebased file.
    # Nothing else may differ from origin.
    git diff --name-only --no-renames "$MB" "$OLD" | sort > "$W/local.txt"
    git diff --name-only --no-renames "$MB" "$ORIG" | sort > "$W/upstream.txt"
    while IFS= read -r f; do
      [ "$(git rev-parse -q --verify "$OLD:$f" || true)" = "$(git rev-parse -q --verify "$NEW:$f" || true)" ] && continue
      grep -qxF -- "$f" "$W/upstream.txt" ||
        die "rebased content differs from main for $f; nothing moved (rebased tip $NEW)"
      local r
      for r in base:$MB old:$OLD new:$NEW orig:$ORIG; do
        git show "${r#*:}:$f" > "$W/kept.${r%%:*}" 2>/dev/null || : > "$W/kept.${r%%:*}"
      done
      kept_check "$W/kept.base" "$W/kept.old" "$W/kept.new" "$W/kept.orig" "$f" > "$W/kept.log" 2>&1 ||
        die "rebasing would lose main's change to $f ($(head -c 300 "$W/kept.log")); nothing moved (rebased tip $NEW)"
      log "kept main's changes to $f; origin's newer records added"
    done < "$W/local.txt"
    if git diff --name-only --no-renames "$ORIG" "$NEW" | sort | comm -23 - "$W/local.txt" | grep -q .; then
      die "rebased tip changes files main never touched; nothing moved"
    fi
    log "rebased $(git rev-list --count "$ORIG..$NEW") commits onto origin/main as $(git rev-parse --short "$NEW")"
  fi

  # Plan the move before touching anything.
  dirty_list > "$W/dirty.txt"
  git diff --name-only --no-renames "$OLD" "$NEW" | sort > "$W/changed.txt"
  git diff -M --name-status "$OLD" "$NEW" | awk -F'\t' '$1 ~ /^R/ {print $2 "\t" $3}' > "$W/renames.txt"
  comm -23 "$W/changed.txt" "$W/dirty.txt" > "$W/clean-changed.txt"
  comm -12 "$W/changed.txt" "$W/dirty.txt" > "$W/overlap.txt"
  if [ -s "$W/dirty.txt" ]; then
    rsync -a --files-from="$W/dirty.txt" ./ "$W/backup/" 2>/dev/null || true
    log "backed up $(wc -l < "$W/dirty.txt" | tr -d ' ') uncommitted files to $W/backup"
  fi
  : > "$W/plan.txt"
  local conflicts=0 f out newpath n=0
  while IFS= read -r f; do
    n=$((n + 1)); out="$W/merged/$n"
    if exists "$OLD" "$f" && exists "$NEW" "$f"; then
      git show "$OLD:$f" > "$W/base"; git show "$NEW:$f" > "$W/theirs"
      if merge3 "$f" "$W/base" "$W/theirs" "$out" "$f"; then
        cp "$f" "$out.ours"; printf 'MERGE\t%s\t%s\n' "$f" "$out" >> "$W/plan.txt"
      else echo "CONFLICT $f"; conflicts=$((conflicts + 1)); fi
    elif exists "$OLD" "$f"; then
      newpath=$(awk -F'\t' -v p="$f" '$1 == p {print $2}' "$W/renames.txt")
      if [ -z "$newpath" ] || [ -e "$newpath" ]; then
        printf 'KEEP\t%s\tdeleted upstream\n' "$f" >> "$W/plan.txt"; continue
      fi
      git show "$OLD:$f" > "$W/base"; git show "$NEW:$newpath" > "$W/theirs"
      if merge3 "$f" "$W/base" "$W/theirs" "$out" "$f"; then
        cp "$f" "$out.ours"; printf 'RENAME\t%s\t%s\t%s\n' "$f" "$newpath" "$out" >> "$W/plan.txt"
      else echo "CONFLICT $f -> $newpath"; conflicts=$((conflicts + 1)); fi
    else
      printf 'KEEP\t%s\tadded upstream, local copy kept\n' "$f" >> "$W/plan.txt"
    fi
  done < "$W/overlap.txt"
  log "plan: $(wc -l < "$W/clean-changed.txt" | tr -d ' ') clean paths to refresh, $(wc -l < "$W/overlap.txt" | tr -d ' ') uncommitted paths upstream also changed, $conflicts conflicts"
  grep '^KEEP' "$W/plan.txt" | cut -f2,3 | sed 's/^/umb-sync: kept /' || true
  [ $conflicts = 0 ] || die "uncommitted files conflict with upstream; nothing moved"
  if [ $DRY = 1 ]; then
    git update-ref -d refs/umb-sync/new 2>/dev/null || true
    log "dry run: nothing pushed or moved"; return 0
  fi

  if [ $PUSH = 1 ] && [ "$NEW" != "$ORIG" ]; then
    push_main "$NEW" || die "push rejected (origin moved?); run again"
    log "pushed $(git rev-list --count "$ORIG..$NEW") commits to origin main"
  fi

  # Re-check nothing moved while planning, then move in one go.
  [ "$(git rev-parse main)" = "$OLD" ] || die "main moved during the sync; run again"
  dirty_list | cmp -s - "$W/dirty.txt" || die "uncommitted files changed during the sync; run again"
  while IFS=$'\t' read -r kind a b c; do
    case $kind in
      MERGE) cmp -s "$a" "$b.ours" || die "$a changed during the sync; run again" ;;
      RENAME) cmp -s "$a" "$c.ours" || die "$a changed during the sync; run again" ;;
    esac
  done < "$W/plan.txt"

  git reset -q "$NEW"
  : > "$W/restore.txt"; : > "$W/removed-dirs.txt"
  while IFS= read -r f; do
    if exists "$NEW" "$f"; then printf '%s\n' "$f" >> "$W/restore.txt"
    else rm -f -- "$f"; dirname "$f" >> "$W/removed-dirs.txt"; fi
  done < "$W/clean-changed.txt"
  [ -s "$W/restore.txt" ] && GIT_LITERAL_PATHSPECS=1 git restore --worktree --pathspec-from-file="$W/restore.txt"
  while IFS=$'\t' read -r kind a b c; do
    case $kind in
      MERGE) cp "$b" "$a" ;;
      RENAME) mkdir -p "$(dirname "$b")"; cp "$c" "$b"; rm -f -- "$a"; dirname "$a" >> "$W/removed-dirs.txt" ;;
    esac
  done < "$W/plan.txt"
  # Remove folders left empty, deepest first; rmdir refuses anything non-empty.
  local d
  while IFS= read -r d; do
    while [ "$d" != . ] && [ -n "$d" ] && rmdir "$d" 2>/dev/null; do d=$(dirname "$d"); done
  done < <(awk '{print length "\t" $0}' "$W/removed-dirs.txt" | sort -rn | cut -f2- | uniq)
  git update-ref -d refs/umb-sync/new 2>/dev/null || true
  heal_duplicates
  [ $STAGED = 1 ] && log "staged changes are now unstaged, with their content kept on disk; add them again"
  log "main moved to $(git rev-parse --short HEAD); ahead/behind origin: $(git rev-list --left-right --count main...refs/remotes/origin/main | tr '\t' '/')"
}

# Remote claims (when on): push pending increment-number claims and renumber
# what lost, so the pre-push gate lets main through.
claim_sync() {
  local sw=${UMB_SPECWEAVE:-specweave} out
  command -v "${sw%% *}" >/dev/null 2>&1 && [ "$($sw ids --probe 2>/dev/null | tail -n 1)" = ids-v1 ] || return 0
  out=$($sw ids sync 2>&1) || log "ids sync exit $?: a pending claim waits for the remote"
  [ -n "$out" ] && printf '%s\n' "$out" | grep -v '^remote claims are off' | sed 's/^/umb-sync: ids: /' || true
}

# The mixed reset never fires post-merge, so the sync heals explicitly.
heal_duplicates() {
  local sw=${UMB_SPECWEAVE:-specweave} rc=0 out
  command -v "${sw%% *}" >/dev/null 2>&1 && [ "$($sw renumber --probe 2>/dev/null | tail -n 1)" = renumber-v1 ] || {
    log "heal skipped: this specweave has no renumber command (update it)"; return 0; }
  claim_sync
  out=$($sw renumber --fix-duplicates --local-losers --quiet 2>&1) || rc=$?
  [ -n "$out" ] && printf '%s\n' "$out" | sed 's/^/umb-sync: heal: /'
  case $rc in
    0) ;;
    2) log "heal deferred: a live session holds a duplicate; run again later" ;;
    3) log "heal: an upstream folder lost its number; renumber it on main with --upstream --commit" ;;
    *) log "heal failed (exit $rc); run: specweave renumber --fix-duplicates --local-losers" ;;
  esac
}

# Install the delegate as pre-commit, post-merge, post-rewrite and pre-push in the hooks
# folder Git uses (core.hooksPath or the common dir). A different existing
# hook is kept as <name>.bak-<date> before it is replaced.
install_hook() {
  cd "${REPO:-.}"
  local dir name dest
  dir=$(git rev-parse --git-path hooks)
  case $dir in /*) ;; *) dir=$(pwd)/$dir ;; esac
  mkdir -p "$dir"
  for name in pre-commit post-merge post-rewrite pre-push; do
    dest=$dir/$name
    if [ -e "$dest" ] && ! cmp -s "$dest" "$HOOK_SRC"; then
      cp -p "$dest" "$dest.bak-$(date +%Y%m%d%H%M%S)"; log "kept the old $name as $dest.bak-*"
    fi
    cp "$HOOK_SRC" "$dest"; chmod +x "$dest"
    log "installed $dest"
  done
}

self_test() {
  local T fails=0
  T=$(mktemp -d)
  trap 'rm -rf "$T"' RETURN
  export GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_NOSYSTEM=1 UMB_SYNC_DIR=$T/sync
  export GIT_AUTHOR_NAME=t GIT_AUTHOR_EMAIL=t@t GIT_COMMITTER_NAME=t GIT_COMMITTER_EMAIL=t@t
  export UMB_MALWARE_SCAN=skip
  check() { if eval "$2"; then echo "ok   $1"; else echo "FAIL $1"; fails=$((fails + 1)); fi; }
  local I=.specweave/increments
  git init -q --bare -b main "$T/origin.git"
  git clone -q "$T/origin.git" "$T/a" 2>/dev/null
  (
    cd "$T/a"; git symbolic-ref HEAD refs/heads/main
    mkdir -p $I/0001-x $I/0002-old .specweave/metrics
    printf '{\n  "id": "0001-x",\n  "status": "active",\n  "project": "p"\n}' > $I/0001-x/metadata.json
    printf '# spec\n\nline\n' > $I/0001-x/spec.md
    printf '{\n  "id": "0002-old",\n  "title": "old",\n  "project": "p"\n}' > $I/0002-old/metadata.json
    printf 'a\nb\nc\n' > $I/0002-old/spec.md
    printf '{"r":1}\n' > .specweave/metrics/t.jsonl
    printf 'notes v1\n' > notes.md
    git add -A; git commit -qm seed; git push -q origin main
  )
  git clone -q "$T/origin.git" "$T/b"
  (
    cd "$T/b"
    printf '{\n  "id": "0001-x",\n  "status": "completed",\n  "project": "p",\n  "approvedAt": "now"\n}\n' > $I/0001-x/metadata.json
    git mv $I/0002-old $I/0003-old
    printf '{\n  "id": "0003-old",\n  "title": "old",\n  "project": "p"\n}' > $I/0003-old/metadata.json
    mkdir -p $I/0004-new; printf 'upstream 0004\n' > $I/0004-new/spec.md
    printf '{"r":2}\n' >> .specweave/metrics/t.jsonl
    printf 'notes v2\n' > notes.md
    git add -A; git commit -qm upstream; git push -q origin main
  )
  (
    cd "$T/a"
    printf '# spec\n\nline\nlocal decision\n' > $I/0001-x/spec.md
    git commit -qam "local: decision"
    printf '{\n  "id": "0001-x",\n  "status": "active",\n  "project": "p",\n  "externalLinks": {}\n}' > $I/0001-x/metadata.json
    printf '{\n  "id": "0002-old",\n  "title": "old",\n  "project": "p",\n  "externalLinks": {}\n}' > $I/0002-old/metadata.json
    mkdir -p $I/0004-new; printf 'local 0004, newer\n' > $I/0004-new/spec.md
    printf '{"r":1}\n{"r":3}\n' > .specweave/metrics/t.jsonl
    printf 'scratch\n' > scratch.txt
  )
  bash "$SELF" --repo "$T/a" --dry-run > "$T/dry.log" 2>&1 || true
  check "dry run moves nothing" '[ "$(git -C "$T/a" rev-list --count origin/main..main)" = 1 ] && grep -q "dry run" "$T/dry.log"'
  bash "$SELF" --repo "$T/a" --push > "$T/sync.log" 2>&1 || { cat "$T/sync.log"; }
  local A=$T/a
  check "main level with origin" '[ "$(git -C "$A" rev-list --left-right --count main...origin/main)" = "0	0" ]'
  check "local commit reached origin" 'git -C "$T/origin.git" log --format=%s main | grep -x "local: decision" >/dev/null'
  check "committed content kept" 'grep -q "local decision" "$A/$I/0001-x/spec.md"'
  check "metadata keeps upstream and local keys" 'python3 -I -c "import json,sys;d=json.load(open(sys.argv[1]));sys.exit(0 if d[\"status\"]==\"completed\" and \"externalLinks\" in d and \"approvedAt\" in d else 1)" "$A/$I/0001-x/metadata.json"'
  check "edit carried across rename" 'grep -q externalLinks "$A/$I/0003-old/metadata.json" && grep -q 0003-old "$A/$I/0003-old/metadata.json"'
  check "renamed-away folder removed" '[ ! -e "$A/$I/0002-old" ]'
  check "local copy of upstream add kept" 'grep -q "local 0004" "$A/$I/0004-new/spec.md"'
  check "jsonl keeps both sides" 'grep -q "\"r\":2" "$A/.specweave/metrics/t.jsonl" && grep -q "\"r\":3" "$A/.specweave/metrics/t.jsonl"'
  check "clean file refreshed" 'grep -q "notes v2" "$A/notes.md" && git -C "$A" diff --quiet -- notes.md'
  check "untracked file kept" '[ -f "$A/scratch.txt" ]'
  check "no conflict markers" '! grep -rqE "^(<<<<<<<|>>>>>>>)" "$A/.specweave"'
  check "backup written" '[ -f "$(ls -d "$UMB_SYNC_DIR"/*/backup | head -1)/scratch.txt" ]'

  # Hook: blocks a stale main, lets other branches and failed fetches through.
  bash "$SELF" --repo "$A" --install-hook > /dev/null
  (cd "$T/b"; git pull -q --rebase; echo more >> notes.md; git commit -qam upstream2; git push -q origin main)
  (cd "$A"; echo x > h1.txt; git add h1.txt)
  check "hook blocks commit on stale main" '! git -C "$A" commit -qm stale 2>"$T/hook.log" && grep -q "behind origin/main" "$T/hook.log"'
  check "hook passes after sync" 'bash "$SELF" --repo "$A" >/dev/null 2>&1 && git -C "$A" add h1.txt && git -C "$A" commit -qm fresh 2>/dev/null'
  (cd "$T/b"; echo more2 >> notes.md; git commit -qam upstream3; git push -q origin main)
  check "hook skips other branches" 'git -C "$A" checkout -q -b side && echo y > "$A/h2.txt" && git -C "$A" add h2.txt && git -C "$A" commit -qm side 2>/dev/null && git -C "$A" checkout -q main'
  git -C "$A" remote set-url origin "$T/missing.git"
  check "hook lets a failed fetch through" 'echo z > "$A/h3.txt" && git -C "$A" add h3.txt && git -C "$A" commit -qm offline 2>"$T/hook2.log" && grep -q "commit allowed unchecked" "$T/hook2.log"'

  # Increment collisions (1716): an untracked duplicate never blocks an
  # unrelated commit; a staged new folder colliding with HEAD does.
  git -C "$A" checkout -q main; git -C "$A" remote set-url origin "$T/origin.git"
  bash "$SELF" --repo "$A" > /dev/null 2>&1 || true
  mkdir -p "$A/$I/0001-y"; printf '{"id":"0001-y","uuid":"u-y"}\n' > "$A/$I/0001-y/metadata.json"
  check "untracked duplicate does not block" 'echo w > "$A/h4.txt" && git -C "$A" add h4.txt && git -C "$A" commit -qm unrelated 2>"$T/hook3.log"'
  check "staged duplicate blocks" '! git -C "$A" add "$I/0001-y" 2>/dev/null || ! git -C "$A" commit -qm dup 2>"$T/hook4.log" && grep -q "0001-y" "$T/hook4.log"'
  git -C "$A" reset -q -- "$I/0001-y"; rm -rf "$A/$I/0001-y"

  # Heal (1716 AC-06): local-only 0005 and 0006 meet upstream 0005 and 0006.
  local SW=${UMB_SPECWEAVE:-specweave}
  if command -v "${SW%% *}" >/dev/null 2>&1 && [ "$($SW renumber --probe 2>/dev/null | tail -n 1)" = renumber-v1 ]; then
    (cd "$A"; for n in 0005-a 0006-c; do mkdir -p $I/$n; printf '{"id":"%s","uuid":"u-%s","created":"2026-11-29T00:00:00Z"}\n' $n $n > $I/$n/metadata.json; done)
    (cd "$T/b"; git pull -q --rebase; for n in 0005-b 0006-d; do mkdir -p $I/$n; printf '{"id":"%s","uuid":"u-%s"}\n' $n $n > $I/$n/metadata.json; done
     git add -A; git commit -qm "upstream 0005 0006"; git push -q origin main)
    bash "$SELF" --repo "$A" > "$T/heal.log" 2>&1 || true
    check "heal keeps upstream folders" '[ -d "$A/$I/0005-b" ] && [ -d "$A/$I/0006-d" ]'
    check "heal renumbers local folders" '[ ! -e "$A/$I/0005-a" ] && [ ! -e "$A/$I/0006-c" ] && ls "$A/$I" | grep -qE "^0[0-9]{3}-a$" && ls "$A/$I" | grep -qE "^0[0-9]{3}-c$"'
    check "heal records previousIds" 'grep -rq "\"0005-a\"" "$A/$I"/*-a/metadata.json'
    check "no duplicate left" '[ -z "$(ls "$A/$I" | grep -E "^[0-9]" | cut -d- -f1 | sort | uniq -d)" ]'
  else
    echo "skip heal checks: $SW has no renumber command (set UMB_SPECWEAVE)"
  fi

  # Records already on origin (December 24, 1954): main's ledger and metadata
  # commits were pushed again from another copy, then origin added more.
  # Rebase drops main's copies; the sync must accept, not refuse.
  local C=$T/c
  git init -q --bare -b main "$T/o2.git"
  git clone -q "$T/o2.git" "$C" 2>/dev/null
  (
    cd "$C"; git symbolic-ref HEAD refs/heads/main
    mkdir -p $I/0009-z
    printf '{"t":"T-01","e":"done"}\n' > $I/0009-z/ledger.jsonl
    printf '{\n  "id": "0009-z",\n  "status": "active",\n  "updated": "t0"\n}\n' > $I/0009-z/metadata.json
    git add -A; git commit -qm seed; git push -q origin main
  )
  git clone -q "$T/o2.git" "$T/d"
  (
    cd "$C"
    printf '{"t":"T-02","e":"skip"}\n' >> $I/0009-z/ledger.jsonl
    printf '{\n  "id": "0009-z",\n  "status": "active",\n  "updated": "t1"\n}\n' > $I/0009-z/metadata.json
    git commit -qam "0009: skip T-02"
    mkdir -p $I/0010-n; printf '# 0010\n' > $I/0010-n/spec.md; git add -A; git commit -qm "0010: create"
  )
  (
    cd "$T/d"
    printf '{"t":"T-02","e":"skip"}\n' >> $I/0009-z/ledger.jsonl
    printf '{\n  "id": "0009-z",\n  "status": "active",\n  "updated": "t1"\n}\n' > $I/0009-z/metadata.json
    GIT_COMMITTER_DATE="2026-12-24T12:00:00" git commit -qam "0009: skip T-02"
    printf '{"t":"*","e":"status","status":"completed"}\n' >> $I/0009-z/ledger.jsonl
    printf '{\n  "id": "0009-z",\n  "status": "completed",\n  "updated": "t2",\n  "approvedAt": "t2"\n}\n' > $I/0009-z/metadata.json
    git commit -qam "0009: complete"; git push -q origin main
  )
  bash "$SELF" --repo "$C" --push > "$T/dup.log" 2>&1 || true
  check "records already on origin: sync accepts" '[ "$(git -C "$C" rev-list --left-right --count main...origin/main)" = "0	0" ]'
  check "records already on origin: local-only commit pushed" 'git -C "$T/o2.git" log --format=%s main | grep -x "0010: create" >/dev/null'
  check "records already on origin: origin events kept" 'grep -q completed "$C/$I/0009-z/ledger.jsonl" && grep -c "T-02" "$C/$I/0009-z/ledger.jsonl" | grep -qx 1'
  # kept_check refuses a real loss.
  printf 'a\n' > "$T/k.base"; printf 'a\nlocal\n' > "$T/k.old"; printf 'a\nup\n' > "$T/k.new"; cp "$T/k.new" "$T/k.orig"
  check "kept_check refuses a lost line" '! kept_check "$T/k.base" "$T/k.old" "$T/k.new" "$T/k.orig" x.jsonl >/dev/null'
  printf '{"s":"a","k":1}' > "$T/j.base"; printf '{"s":"a","k":2}' > "$T/j.old"; printf '{"s":"b","k":1}' > "$T/j.new"; cp "$T/j.new" "$T/j.orig"
  check "kept_check refuses a lost key" '! kept_check "$T/j.base" "$T/j.old" "$T/j.new" "$T/j.orig" m/metadata.json >/dev/null'
  printf '{"s":"b","k":2}' > "$T/j.new"
  check "kept_check accepts upstream keys plus main's" 'kept_check "$T/j.base" "$T/j.old" "$T/j.new" "$T/j.orig" m/metadata.json >/dev/null'

  [ $fails = 0 ] && { echo "self-test passed"; return 0; }
  echo "self-test: $fails failed"; sed "s/^/  sync.log: /" "$T/sync.log"; [ -f "$T/heal.log" ] && sed "s/^/  heal.log: /" "$T/heal.log"; ls "$T/a/.specweave/increments" | sed "s/^/  increments: /"; return 1
}

case $MODE in
  self-test) self_test ;;
  install-hook) install_hook ;;
  sync) sync_main ;;
esac
