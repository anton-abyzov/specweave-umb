#!/bin/bash
# release-self-test.sh: offline checks for `release.sh cleanup`, verify's desktop_app
# check, the tag_drift verify check (also right after a ship) and the order of a group ship.
# Builds a throwaway repo with worktrees, a fixture manifest with no verify
# checks, and stub gh/specweave-studio commands on PATH, then runs cleanup
# --apply against it; then runs verify on fixture desktop_app checks against a
# fake app with stub ssh, PlistBuddy, codesign and spctl. Touches nothing outside its temp folder.
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
RELEASE_SH="$HERE/release.sh"
REPO_ROOT="$(cd "$HERE/../.." && pwd)"

T="$(cd "$(mktemp -d "${TMPDIR:-/tmp}/release-self-test.XXXXXX")" && pwd -P)"
trap 'rm -rf "$T"' EXIT

# What release.sh reads from the environment (the cleanup home, the desktop_app check), besides HOME: an inventory
# or tool override exported in the calling shell must not point the fixtures elsewhere.
unset STUDIO_HOME STUDIO_FLEET_HOSTS RELEASE_DESKTOP_APP RELEASE_SSH RELEASE_PLISTBUDDY RELEASE_CODESIGN RELEASE_SPCTL RELEASE_STUDIO_CLI RELEASE_CONNECT_TIMEOUT
export HOME="$T/home" GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_NOSYSTEM=1
export GIT_AUTHOR_NAME=test GIT_AUTHOR_EMAIL=test@example.com GIT_COMMITTER_NAME=test GIT_COMMITTER_EMAIL=test@example.com
export RELEASE_MANIFEST="$T/manifest.json" SW_REPOS_BASE="$T/base" RELEASE_STATE_FILE="$T/state.json"
export RELEASE_TIMINGS_LOG="$T/timings.jsonl"
mkdir -p "$HOME" "$T/bin" "$T/base"

# Stub gh: `gh api repos/<slug>/releases...` prints $STUB_RELEASES (tag names,
# as the real call's --jq filter would), or the file $STUB_RELEASES_FILE when it
# exists (a release script can add to it); everything else prints nothing.
cat >"$T/bin/gh" <<'SH'
#!/bin/bash
case "$1 $2" in
  "api repos/"*"/releases"*)
    if [ -n "${STUB_RELEASES_FILE:-}" ] && [ -f "$STUB_RELEASES_FILE" ]; then cat "$STUB_RELEASES_FILE"
    elif [ -n "${STUB_RELEASES:-}" ]; then printf '%s\n' $STUB_RELEASES; fi ;;
esac
exit 0
SH
# Stub specweave-studio. `db query --base-dir H` prints H/stub-db.jsonl, a plain
# `db query` prints $STUB_DB_FILE; STUB_DB=fail makes every db query fail. After
# the first db query, $STUB_DB_NEXT (a file, or "fail") replaces $STUB_DB_FILE.
# STUB_OWNERS=1 adds `worktree owners [--base-dir H] --json`, which prints
# H/stub-owners.json when it exists, else $STUB_OWNERS_FILE.
cat >"$T/bin/specweave-studio" <<'SH'
#!/bin/bash
printf '%s\n' "$*" >>"$STUB_LOG"
case "$*" in
  "--help") printf 'SUBCOMMANDS\n  db           Read the live database.\n'
    [ "${STUB_OWNERS:-0}" = 1 ] && printf '  worktree     Worktree tools.\n'
    exit 0 ;;
  "worktree --help") [ "${STUB_OWNERS:-0}" = 1 ] && printf 'SUBCOMMANDS\n  owners    List owners.\n'
    exit 0 ;;
  "worktree owners --json") [ "${STUB_OWNERS:-0}" = 1 ] || exit 1; cat "$STUB_OWNERS_FILE" ;;
  "worktree owners --base-dir "*" --json") [ "${STUB_OWNERS:-0}" = 1 ] || exit 1
    if [ -f "$4/stub-owners.json" ]; then cat "$4/stub-owners.json"; else cat "$STUB_OWNERS_FILE"; fi ;;
  "db query --base-dir "*) [ "${STUB_DB:-ok}" = fail ] && exit 1; cat "$4/stub-db.jsonl" ;;
  "db query "*) [ "${STUB_DB:-ok}" = fail ] && exit 1
    calls=$(( $(cat "$STUB_LOG.db" 2>/dev/null || echo 0) + 1 )); echo "$calls" >"$STUB_LOG.db"
    file="$STUB_DB_FILE"; [ "$calls" -gt 1 ] && [ -n "${STUB_DB_NEXT:-}" ] && file="$STUB_DB_NEXT"
    [ "$file" = fail ] && exit 1
    cat "$file" ;;
  *) echo "stub: unexpected call: $*" >&2; exit 9 ;;
esac
SH
chmod +x "$T/bin/gh" "$T/bin/specweave-studio"
export PATH="$T/bin:$PATH" STUB_LOG="$T/stub.log"

cat >"$RELEASE_MANIFEST" <<'JSON'
{"repos": [{"name": "fx", "slug": "example/fx", "path": "repo", "default_branch": "main"}],
 "tracks": {"fx": {"repo": "fx", "release": ["true"]}},
 "groups": {"all": ["fx"]},
 "cleanup": {"protected_globs": ["rel-*"], "min_idle_minutes": 0}}
JSON

FAILS=0
PASSES=0
check() {
  local name="$1" want="$2" got="$3"
  if [ "$got" = "$want" ]; then
    PASSES=$((PASSES + 1)); printf 'ok   %s\n' "$name"
  else
    FAILS=$((FAILS + 1)); printf 'FAIL %s: want [%s], got [%s]\n' "$name" "$want" "$got"
  fi
}

# fresh_repo: origin + main checkout at $T/base/repo, with one commit on main.
fresh_repo() {
  rm -rf "$T/origin.git" "$T/base/repo" "$T/wt" "$HOME/.specwithcode"
  : >"$STUB_LOG"; rm -f "$STUB_LOG.db"
  git init -q --bare -b main "$T/origin.git"
  git clone -q "$T/origin.git" "$T/base/repo" 2>/dev/null
  git -C "$T/base/repo" checkout -q -b main
  git -C "$T/base/repo" commit -q --allow-empty -m init
  git -C "$T/base/repo" push -q origin main
  mkdir -p "$T/wt"
}
add_wt() { git -C "$T/base/repo" worktree add -q -b "$2" "$1" main; }
has_branch() { git -C "$T/base/repo" rev-parse -q --verify "refs/heads/$1" >/dev/null && echo yes || echo no; }
run_cleanup() { bash "$RELEASE_SH" cleanup fx --apply 2>"$T/cleanup.err" >"$T/cleanup.json" || true; }
action_of() { jq -r --arg p "$1" '.worktrees[] | select(.path == $p) | .action' "$T/cleanup.json"; }
reason_of() { jq -r --arg p "$1" '.worktrees[] | select(.path == $p) | .reason' "$T/cleanup.json"; }
exists() { [ -d "$1" ] && echo yes || echo no; }
# row <k> <p> <b> <archived>: one db query row; "null" means JSON null.
row() { jq -cn --arg k "$1" --arg p "$2" --arg b "$3" --argjson a "$4" '{k: $k, p: (if $p == "null" then null else $p end), b: (if $b == "null" then null else $b end), archived: $a}'; }


# ---- 1. db query bindings: bound worktree kept, unbound removed, recorded branch kept
fresh_repo
add_wt "$T/wt/bound" bound
add_wt "$T/wt/group/inner" inner
add_wt "$T/wt/free" free
add_wt "$T/wt/recorded" recorded
add_wt "$T/wt/archived" archived-wt
add_wt "$T/wt/project" project-root
add_wt "$T/wt/session" session-cwd
add_wt "$T/wt/outer/nested" nested
add_wt "$T/wt/back\\slash" backslash
ln -s "$T/wt" "$T/wt-link"
export STUB_DB_FILE="$T/db.jsonl"
# The bound folder is recorded through a symlink; "group" holds a nested worktree;
# "recorded" is a branch whose thread folder lives elsewhere and is archived;
# "archived-wt" is the folder of an archived thread, so it is not bound. A project
# root and a running session sit inside two worktrees; "outer" is a project root
# that only contains a worktree, which does not hold it.
{
  row thread "$T/wt-link/bound" bound 0
  row thread "$T/wt/group" null 0
  row thread "$T/elsewhere" recorded 1
  row thread "$T/wt/archived" null 1
  row project "$T/wt/project" null 0
  row session "$T/wt/session/sub" null 0
  row project "$T/wt/outer" null 0
  row thread "$T/wt/back\\slash" null 0
} >"$STUB_DB_FILE"
run_cleanup
check "db: bound worktree kept" "keep|bound to a SpecWithCode thread" "$(action_of "$T/wt/bound")|$(reason_of "$T/wt/bound")"
check "db: bound worktree folder still there" yes "$(exists "$T/wt/bound")"
check "db: bound worktree branch kept" yes "$(has_branch bound)"
check "db: worktree nested in a thread folder kept" keep "$(action_of "$T/wt/group/inner")"
check "db: unbound merged worktree removed" removed "$(action_of "$T/wt/free")"
check "db: unbound merged worktree folder gone" no "$(exists "$T/wt/free")"
check "db: unbound merged branch deleted with -d" no "$(has_branch free)"
check "db: branch recorded by a thread: worktree removed" removed-worktree "$(action_of "$T/wt/recorded")"
check "db: branch recorded by a thread kept" yes "$(has_branch recorded)"
check "db: archived thread folder is not bound" removed "$(action_of "$T/wt/archived")"
check "db: project root worktree kept" "keep|a SpecWithCode project or running agent session uses it" "$(action_of "$T/wt/project")|$(reason_of "$T/wt/project")"
check "db: running session folder kept" keep "$(action_of "$T/wt/session")"
check "db: worktree inside a project root removed" removed "$(action_of "$T/wt/outer/nested")"
check "db: path with a backslash kept" keep "$(action_of "$T/wt/back\\slash")"
check "db: every query asks only for non-deleted rows" 0 "$(grep '^db query' "$STUB_LOG" | grep -vc 'deleted_at IS NULL' | tr -d ' ')"
check "db: bindings read again before each of 4 removals" 5 "$(grep -c '^db query' "$STUB_LOG" | tr -d ' ')"

# ---- 2. worktree owners adds folders; branches still come from db query
fresh_repo
add_wt "$T/wt/owned" owned
add_wt "$T/wt/deleted-owner" deleted-owner
add_wt "$T/wt/recorded" recorded
export STUB_OWNERS=1 STUB_OWNERS_FILE="$T/owners.json"
# The shape the research suggests for `worktree owners`: no branch field.
cat >"$STUB_OWNERS_FILE" <<JSON
[{"path":"$T/wt/owned","realPath":"$T/wt/owned","threadId":"t1","archived":false,"deleted":false,"kind":"thread"},
 {"path":"$T/wt/deleted-owner","realPath":"$T/wt/deleted-owner","threadId":"t2","archived":false,"deleted":true,"kind":"thread"}]
JSON
row thread "$T/wt/recorded-old" recorded 1 >"$STUB_DB_FILE"
run_cleanup
check "owners: folder it lists kept" keep "$(action_of "$T/wt/owned")"
check "owners: deleted thread does not bind" removed "$(action_of "$T/wt/deleted-owner")"
check "owners: branch from db query kept" yes "$(has_branch recorded)"
check "owners: db query still used" yes "$(grep -q '^db query' "$STUB_LOG" && echo yes || echo no)"

# ---- 3. owners output in an unknown shape is ignored; db query still decides
for shape in \
  "{\"worktrees\":[{\"worktreePath\":\"$T/wt/x\",\"branch\":\"x\"}]}" \
  "{\"owners\":[{\"cwd\":\"$T/wt/x\"}]}" \
  "[{\"folder\":\"$T/wt/x\",\"branchName\":\"x\"}]" \
  "[]"; do
  fresh_repo
  add_wt "$T/wt/db-bound" db-bound
  add_wt "$T/wt/x" x
  printf '%s\n' "$shape" >"$STUB_OWNERS_FILE"
  row thread "$T/wt/db-bound" db-bound 0 >"$STUB_DB_FILE"
  run_cleanup
  check "owners unknown shape $shape: db binding kept" keep "$(action_of "$T/wt/db-bound")"
  check "owners unknown shape $shape: warning logged" yes "$(grep -q 'worktree owners gave output cleanup cannot read' "$T/cleanup.err" && echo yes || echo no)"
done
unset STUB_OWNERS

# ---- 4. every SpecWithCode home is read; a home with no database fails closed
fresh_repo
SW="$HOME/.specwithcode"
mkdir -p "$SW/userdata" "$SW/m4/userdata" "$SW/worktrees" "$SW/m4/worktrees" "$SW/m4/scratch" "$SW/other/worktrees"
touch "$SW/userdata/statev2.sqlite" "$SW/m4/userdata/statev2.sqlite"
add_wt "$SW/worktrees/root-bound" root-bound
add_wt "$SW/m4/worktrees/m4-bound" m4-bound
add_wt "$SW/m4/scratch/free" scratch-free
add_wt "$SW/other/worktrees/unread" unread
row thread "$SW/worktrees/root-bound" null 0 >"$SW/stub-db.jsonl"
row thread "$SW/m4/worktrees/m4-bound" null 0 >"$SW/m4/stub-db.jsonl"
run_cleanup
check "homes: thread in the root home keeps its worktree" keep "$(action_of "$SW/worktrees/root-bound")"
check "homes: thread in another home keeps its worktree" keep "$(action_of "$SW/m4/worktrees/m4-bound")"
check "homes: unbound scratch worktree removed" removed "$(action_of "$SW/m4/scratch/free")"
check "homes: home with no database fails closed" "keep|thread bindings unavailable" "$(action_of "$SW/other/worktrees/unread")|$(reason_of "$SW/other/worktrees/unread")"
check "homes: both homes queried" 2 "$(grep '^db query --base-dir' "$STUB_LOG" | awk '{ print $4 }' | sort -u | wc -l | tr -d ' ')"
check "homes: root home queried" yes "$(grep -q "^db query --base-dir $SW " "$STUB_LOG" && echo yes || echo no)"
fresh_repo
mkdir -p "$SW/userdata" "$SW/m4/userdata" "$SW/m4/worktrees"
touch "$SW/userdata/statev2.sqlite" "$SW/m4/userdata/statev2.sqlite"
add_wt "$SW/m4/worktrees/m4-free" m4-free
add_wt "$T/wt/outside" outside
row thread null null 0 >"$SW/m4/stub-db.jsonl"
# The root home has no stub-db.jsonl, so its query fails.
run_cleanup
check "homes: one home unreadable keeps managed worktrees" "keep|thread bindings unavailable" "$(action_of "$SW/m4/worktrees/m4-free")|$(reason_of "$SW/m4/worktrees/m4-free")"
check "homes: one home unreadable keeps every branch" yes "$(has_branch outside)"

# ---- 4b. every Persi account home (<root>/accounts/<id>) is read too
fresh_repo
mkdir -p "$SW/userdata" "$SW/m4/userdata" "$SW/m4/worktrees" "$SW/accounts/abc/userdata" "$SW/m4/accounts/xyz/userdata" \
  "$SW/accounts/live-paths/userdata" "$SW/accounts/main/userdata" "$SW/accounts/def/worktrees" "$SW/m4/accounts/qrs/scratch"
touch "$SW/userdata/statev2.sqlite" "$SW/m4/userdata/statev2.sqlite" "$SW/accounts/abc/userdata/statev2.sqlite" \
  "$SW/m4/accounts/xyz/userdata/statev2.sqlite" "$SW/accounts/live-paths/userdata/statev2.sqlite" "$SW/accounts/main/userdata/statev2.sqlite"
add_wt "$SW/accounts/abc/worktrees/a-bound" a-bound
add_wt "$SW/accounts/abc/worktrees/a-free" a-free
add_wt "$SW/m4/worktrees/shared" shared
add_wt "$SW/m4/worktrees/owned" owned
add_wt "$SW/accounts/def/worktrees/d" d
add_wt "$SW/m4/accounts/qrs/scratch/q" q
: >"$SW/stub-db.jsonl"; : >"$SW/m4/stub-db.jsonl"
row thread "$SW/accounts/abc/worktrees/a-bound" null 0 >"$SW/accounts/abc/stub-db.jsonl"
row thread "$SW/m4/worktrees/shared" null 0 >"$SW/m4/accounts/xyz/stub-db.jsonl"
# The CLI prints one JSON line per owner; only abc's home lists this folder.
export STUB_OWNERS=1 STUB_OWNERS_FILE="$T/owners.json"
printf '%s\n' "{\"kind\":\"thread\",\"path\":\"$T/elsewhere\",\"state\":\"open\"}" >"$STUB_OWNERS_FILE"
printf '%s\n' "{\"kind\":\"thread\",\"path\":\"$SW/m4/worktrees/owned\",\"state\":\"open\"}" \
  "{\"kind\":\"thread\",\"path\":\"$SW/accounts/abc/worktrees/a-free\",\"state\":\"archived\"}" >"$SW/accounts/abc/stub-owners.json"
: >"$SW/m4/accounts/xyz/stub-owners.json" # an account with no threads prints nothing
run_cleanup
unset STUB_OWNERS
check "accounts: thread in an account home keeps its worktree" keep "$(action_of "$SW/accounts/abc/worktrees/a-bound")"
check "accounts: unbound account worktree removed" removed "$(action_of "$SW/accounts/abc/worktrees/a-free")"
check "accounts: thread in another account keeps a shared worktree" "keep|bound to a SpecWithCode thread" "$(action_of "$SW/m4/worktrees/shared")|$(reason_of "$SW/m4/worktrees/shared")"
check "accounts: owners of an account home keep its folder" keep "$(action_of "$SW/m4/worktrees/owned")"
check "accounts: account with no database fails closed" "keep|thread bindings unavailable" "$(action_of "$SW/accounts/def/worktrees/d")|$(reason_of "$SW/accounts/def/worktrees/d")"
check "accounts: unread account scratch under an identity kept" "keep|thread bindings unavailable" "$(action_of "$SW/m4/accounts/qrs/scratch/q")|$(reason_of "$SW/m4/accounts/qrs/scratch/q")"
check "accounts: empty owners output is not a warning" no "$(grep -q 'worktree owners gave output cleanup cannot read' "$T/cleanup.err" && echo yes || echo no)"
check "accounts: four homes queried" 4 "$(grep '^db query --base-dir' "$STUB_LOG" | awk '{ print $4 }' | sort -u | wc -l | tr -d ' ')"
check "accounts: live-paths and main are not homes" 0 "$(grep -Ec -- '--base-dir [^ ]*/accounts/(live-paths|main)( |$)' "$STUB_LOG" | tr -d ' ')"
check "accounts: worktree owners asked per home" 4 "$(grep '^worktree owners --base-dir' "$STUB_LOG" | awk '{ print $4 }' | sort -u | wc -l | tr -d ' ')"

# ---- 5. no bindings: keep SpecWithCode folders and every branch
no_studio_path="$(printf '%s' "$PATH" | tr ':' '\n' | while IFS= read -r d; do [ -x "$d/specweave-studio" ] || printf '%s:' "$d"; done)"
for mode in fail unknown missing; do
  fresh_repo
  mkdir -p "$HOME/.specwithcode/m4/worktrees" "$HOME/.specwithcode/m4/scratch" "$HOME/.specwithcode/worktrees"
  add_wt "$HOME/.specwithcode/m4/worktrees/managed" managed
  add_wt "$HOME/.specwithcode/m4/scratch/note" note
  add_wt "$HOME/.specwithcode/worktrees/root" root
  add_wt "$T/wt/outside" outside
  case "$mode" in
    fail) STUB_DB=fail run_cleanup ;;
    unknown) printf '%s\n' "{\"rows\":[{\"p\":\"$T/wt/outside\"}]}" '{"cwd":"/x/a"}' >"$STUB_DB_FILE"; run_cleanup ;;
    missing) PATH="${no_studio_path%:}" run_cleanup ;;
  esac
  check "unavailable ($mode): managed worktree kept" "keep|thread bindings unavailable" "$(action_of "$HOME/.specwithcode/m4/worktrees/managed")|$(reason_of "$HOME/.specwithcode/m4/worktrees/managed")"
  check "unavailable ($mode): scratch worktree kept" keep "$(action_of "$HOME/.specwithcode/m4/scratch/note")"
  check "unavailable ($mode): root home worktree kept" keep "$(action_of "$HOME/.specwithcode/worktrees/root")"
  check "unavailable ($mode): outside worktree removed" removed-worktree "$(action_of "$T/wt/outside")"
  check "unavailable ($mode): outside branch kept" yes "$(has_branch outside)"
done
check "unavailable (missing): stub never called" 0 "$(grep -c . "$STUB_LOG" | tr -d ' ')"

# ---- 6. a thread that binds a worktree during cleanup keeps it
fresh_repo
add_wt "$T/wt/late" late
add_wt "$T/wt/late-fail" late-fail
: >"$STUB_DB_FILE"
row thread "$T/wt/late" null 0 >"$T/db-next.jsonl"
STUB_DB_NEXT="$T/db-next.jsonl" run_cleanup
check "second read: newly bound worktree kept" "keep|bound to a SpecWithCode thread" "$(action_of "$T/wt/late")|$(reason_of "$T/wt/late")"
check "second read: its branch kept" yes "$(has_branch late)"
fresh_repo
add_wt "$T/wt/late-fail" late-fail
: >"$STUB_DB_FILE"
STUB_DB_NEXT=fail run_cleanup
check "second read failed: worktree kept" "keep|thread bindings unavailable on the second read" "$(action_of "$T/wt/late-fail")|$(reason_of "$T/wt/late-fail")"
check "second read failed: folder still there" yes "$(exists "$T/wt/late-fail")"

# ---- 6b. Finder writes .DS_Store while git removes a worktree
# The git shim runs the real removal, then leaves the folder behind holding
# $STUB_RACE_FILE and fails the way git does when rmdir loses that race.
REAL_GIT="$(command -v git)"
mkdir -p "$T/racebin"
cat >"$T/racebin/git" <<SH
#!/bin/bash
if [ "\$3 \$4" = "worktree remove" ] && [ -n "\${STUB_RACE_FILE:-}" ]; then
  # STUB_REMOVE_NOOP: git refuses and still lists the worktree; its .git file is
  # gone too, so only the "still listed" check can keep the folder.
  if [ -n "\${STUB_REMOVE_NOOP:-}" ]; then rm -f "\$5/.git"; else "$REAL_GIT" "\$@" || exit \$?; fi
  mkdir -p "\$5/sub/deep" && touch "\$5/\$STUB_RACE_FILE" "$T/racebin/removed"
  # STUB_RACE_NESTED: real files left deeper in the tree too, as git leaves them.
  [ -n "\${STUB_RACE_NESTED:-}" ] && touch "\$5/sub/deep/index.ts" "\$5/sub/.hidden"
  # STUB_RACE_LOCK: a file nothing can delete (macOS immutable flag).
  [ -n "\${STUB_RACE_LOCK:-}" ] && touch "\$5/sub/locked" && chflags uchg "\$5/sub/locked"
  # STUB_RACE_ERR: another error than git's own "failed to delete" while deleting.
  if [ -n "\${STUB_RACE_ERR:-}" ]; then echo "\$STUB_RACE_ERR" >&2; exit 128; fi
  # Git translates its messages; only LC_ALL=C gives the English text.
  if [ "\${LC_ALL:-}" != C ]; then echo "erreur : échec de la suppression de '\$5'" >&2; exit 255; fi
  echo "error: failed to delete '\${STUB_RACE_PATH:-\$5}': Directory not empty" >&2; exit 255
fi
# STUB_LIST_FAIL: once a worktree was removed, git cannot list worktrees.
[ "\$3 \$4" = "worktree list" ] && [ -n "\${STUB_LIST_FAIL:-}" ] && [ -e "$T/racebin/removed" ] && exit 128
exec "$REAL_GIT" "\$@"
SH
chmod +x "$T/racebin/git"
fresh_repo
add_wt "$T/wt/raced" raced
: >"$STUB_DB_FILE"
PATH="$T/racebin:$PATH" STUB_RACE_FILE=.DS_Store run_cleanup
check "finder race: only .DS_Store left, removal finished" "removed|no" "$(action_of "$T/wt/raced")|$(exists "$T/wt/raced")"
check "finder race: branch deleted" no "$(has_branch raced)"
fresh_repo
add_wt "$T/wt/raced-partial" raced-partial
: >"$STUB_DB_FILE"
PATH="$T/racebin:$PATH" STUB_RACE_FILE=README.md STUB_RACE_NESTED=1 LC_ALL=fr_FR.UTF-8 run_cleanup
check "git failed while deleting, files left: removal finished" "removed|no|" "$(action_of "$T/wt/raced-partial")|$(exists "$T/wt/raced-partial")|$(ls -A "$T/wt")"
fresh_repo
add_wt "$T/wt/raced-elsewhere" raced-elsewhere
: >"$STUB_DB_FILE"
PATH="$T/racebin:$PATH" STUB_RACE_FILE=README.md STUB_RACE_PATH="$T/wt/other" run_cleanup
check "failed to delete names another folder: kept" "keep|yes" "$(action_of "$T/wt/raced-elsewhere")|$([ -f "$T/wt/raced-elsewhere/README.md" ] && echo yes || echo no)"
if command -v chflags >/dev/null 2>&1; then
  fresh_repo
  add_wt "$T/wt/raced-locked" raced-locked
  : >"$STUB_DB_FILE"
  PATH="$T/racebin:$PATH" STUB_RACE_FILE=README.md STUB_RACE_LOCK=1 run_cleanup
  locked_trash="$(find "$T/wt" -maxdepth 1 -name '.raced-locked.removing-*' | head -1)"
  check "leftover that cannot be deleted: kept, reported with its new path" "keep|yes|yes" \
    "$(action_of "$T/wt/raced-locked")|$([ -n "$locked_trash" ] && echo yes || echo no)|$(reason_of "$T/wt/raced-locked" | grep -qF "is at $locked_trash; remove it by hand" && echo yes || echo no)"
  [ -n "$locked_trash" ] && chflags -R nouchg "$locked_trash" && rm -rf "$locked_trash"
fi
fresh_repo
add_wt "$T/wt/raced-other" raced-other
: >"$STUB_DB_FILE"
PATH="$T/racebin:$PATH" STUB_RACE_FILE=.DS_Store STUB_RACE_ERR="fatal: unexpected" run_cleanup
check "other error, only .DS_Store left: removal finished" "removed|no" "$(action_of "$T/wt/raced-other")|$(exists "$T/wt/raced-other")"
fresh_repo
add_wt "$T/wt/raced-file" raced-file
: >"$STUB_DB_FILE"
PATH="$T/racebin:$PATH" STUB_RACE_FILE=notes.txt STUB_RACE_ERR="fatal: unexpected" run_cleanup
check "other error leaves a real file: kept" "keep|git worktree remove refused: fatal: unexpected|yes" "$(action_of "$T/wt/raced-file")|$(reason_of "$T/wt/raced-file")|$([ -f "$T/wt/raced-file/notes.txt" ] && echo yes || echo no)"
fresh_repo
add_wt "$T/wt/raced-unlisted" raced-unlisted
: >"$STUB_DB_FILE"
rm -f "$T/racebin/removed"
PATH="$T/racebin:$PATH" STUB_RACE_FILE=.DS_Store STUB_LIST_FAIL=1 run_cleanup
check "race, git cannot list worktrees: kept" "keep|yes" "$(action_of "$T/wt/raced-unlisted")|$(exists "$T/wt/raced-unlisted")"
fresh_repo
add_wt "$T/wt/still-listed" still-listed
: >"$STUB_DB_FILE"
PATH="$T/racebin:$PATH" STUB_RACE_FILE=.DS_Store STUB_REMOVE_NOOP=1 run_cleanup
check "remove refused, worktree still listed: kept" "keep|yes|yes" "$(action_of "$T/wt/still-listed")|$(exists "$T/wt/still-listed")|$(has_branch still-listed)"
fresh_repo
add_wt "$T/wt/raced-apple" raced-apple
: >"$STUB_DB_FILE"
PATH="$T/racebin:$PATH" STUB_RACE_FILE=._notes STUB_RACE_ERR="fatal: unexpected" run_cleanup
check "other error leaves a ._ file: kept" "keep|yes" "$(action_of "$T/wt/raced-apple")|$([ -f "$T/wt/raced-apple/._notes" ] && echo yes || echo no)"

# ---- 7. dry run reports and touches nothing
fresh_repo
add_wt "$T/wt/recorded" recorded
row thread null recorded 0 >"$STUB_DB_FILE"
bash "$RELEASE_SH" cleanup fx 2>"$T/cleanup.err" >"$T/cleanup.json" || true
check "dry run: would remove, branch noted" "remove|no commits outside origin/main; branch recorded will be kept: a SpecWithCode thread records it" "$(action_of "$T/wt/recorded")|$(reason_of "$T/wt/recorded")"
check "dry run: folder untouched" yes "$(exists "$T/wt/recorded")"

# ---- 8. verify kind desktop_app: the app's version and signature, on this Mac and over the fleet ssh
# Stub PlistBuddy prints the app's Info.plist (here just the version). Stub codesign fails a bundle
# that has Contents/_bad_signature, prints Contents/_requirement as its designated requirement
# (implicit, "# designated => ...", for an ad hoc cdhash one) and satisfies -R=<requirement> only
# when that is it; stub spctl rejects a bundle that has Contents/_rejected. Stub ssh logs its
# arguments and runs the remote /bin/bash -s here, or fails as an unreachable host does for the
# host named in $STUB_SSH_DOWN.
REQ='identifier "com.specweave.studio" and anchor apple generic and certificate 1[field.1.2.840.113635.100.6.2.6] /* exists */ and certificate leaf[field.1.2.840.113635.100.6.1.13] /* exists */ and certificate leaf[subject.OU] = NMCB2JZ7QG'
cat >"$T/bin/fake-plistbuddy" <<'SH'
#!/bin/bash
for last; do :; done
cat "$last" 2>/dev/null || { echo 'Print: Entry, ":CFBundleShortVersionString", Does Not Exist' >&2; exit 1; }
SH
cat >"$T/bin/fake-codesign" <<'SH'
#!/bin/bash
printf '%s\n' "$*" >>"$STUB_LOG.codesign"
for last; do :; done
[ -d "$last" ] || { echo "$last: No such file or directory" >&2; exit 1; }
req="$(cat "$last/Contents/_requirement")"
if [ "$1" = -d ]; then
  echo "Executable=$last/Contents/MacOS/SpecWithCode" >&2
  case "$req" in cdhash*) echo "# designated => $req" ;; *) echo "designated => $req" ;; esac
  exit 0
fi
[ ! -e "$last/Contents/_bad_signature" ] || { echo "$last: a sealed resource is missing or invalid" >&2; exit 1; }
for arg; do
  case "$arg" in
    -R=*) [ "${arg#-R=}" = "$req" ] || { echo "$last: test-requirement: code failed to satisfy specified code requirement(s)" >&2; exit 3; } ;;
  esac
done
SH
cat >"$T/bin/fake-spctl" <<'SH'
#!/bin/bash
printf '%s\n' "$*" >>"$STUB_LOG.spctl"
for last; do :; done
[ ! -e "$last/Contents/_rejected" ] || { echo "$last: rejected" >&2; exit 3; }
echo "$last: accepted" >&2
SH
cat >"$T/bin/fake-ssh" <<'SH'
#!/bin/bash
printf '%s\n' "$*" >>"$STUB_LOG.ssh"
for arg; do case "$arg" in *@*) dest="$arg" ;; esac; done
if [ -n "${STUB_SSH_DOWN:-}" ] && [ "${dest#*@}" = "$STUB_SSH_DOWN" ]; then
  echo "ssh: connect to host $STUB_SSH_DOWN port 22: Connection refused" >&2
  exit 255
fi
exec /bin/bash -s
SH
chmod +x "$T/bin/fake-plistbuddy" "$T/bin/fake-codesign" "$T/bin/fake-spctl" "$T/bin/fake-ssh"
APP="$T/Applications/SpecWithCode.app"
FLEET="$HOME/.local/share/specweave/fleet"
mkdir -p "$FLEET"
cat >"$FLEET/hosts.json" <<'JSON'
{"m1": {"host": "m1.example", "user": "tester", "home": "/Users/tester"},
 "m3": {"host": "-oProxyCommand=false", "user": "tester", "home": "/Users/tester"}}
JSON
# make_app <version> [bad|adhoc|other-team|rejected]: the fake app on every Mac (one path: the stub
# ssh runs here), signed with the release's requirement unless an ad hoc or another team's signature.
make_app() {
  rm -rf "$APP"
  mkdir -p "$APP/Contents"
  printf '%s\n' "$1" >"$APP/Contents/Info.plist"
  case "${2:-}" in
    adhoc) printf '%s' 'cdhash H"4b875ae6a9aaacdc06ace70c099c02314025eb66"' >"$APP/Contents/_requirement" ;;
    other-team) printf '%s' "${REQ%NMCB2JZ7QG}ABCDE12345" >"$APP/Contents/_requirement" ;;
    *) printf '%s' "$REQ" >"$APP/Contents/_requirement" ;;
  esac
  [ "${2:-}" != bad ] || touch "$APP/Contents/_bad_signature"
  [ "${2:-}" != rejected ] || touch "$APP/Contents/_rejected"
}
# verify_app <host> [version] [requirement]: `release.sh verify` on a track with one desktop_app
# check and desktop_app.requirement (default $REQ; "none" leaves it out); sets APP_RC, APP_STATUS
# and APP_DETAIL.
verify_app() {
  jq -n --arg host "$1" --arg req "${3:-$REQ}" '{repos: [{name: "fx", slug: "example/fx", path: "repo", default_branch: "main"}],
    tracks: {apps: ({repo: "fx", release: ["true"], fleet: {ssh_key: "~/.local/share/specweave/fleet/id_ed25519"},
      verify: [{name: "app", kind: "desktop_app", host: $host}]} + (if $req == "none" then {} else {desktop_app: {requirement: $req}} end))}}' \
    >"$T/manifest-apps.json"
  : >"$STUB_LOG.ssh"
  : >"$STUB_LOG.codesign"
  : >"$STUB_LOG.spctl"
  APP_RC=0
  RELEASE_MANIFEST="$T/manifest-apps.json" RELEASE_DESKTOP_APP="$APP" RELEASE_SSH="$T/bin/fake-ssh" \
    RELEASE_PLISTBUDDY="$T/bin/fake-plistbuddy" RELEASE_CODESIGN="$T/bin/fake-codesign" RELEASE_SPCTL="$T/bin/fake-spctl" \
    bash "$RELEASE_SH" verify apps --version "${2:-1.2.3}" >"$T/verify.json" 2>"$T/verify.err" || APP_RC=$?
  APP_STATUS="$(jq -r '.checks[0].status' "$T/verify.json" 2>/dev/null)" || APP_STATUS=""
  APP_DETAIL="$(jq -r '.checks[0].detail' "$T/verify.json" 2>/dev/null)" || APP_DETAIL=""
}
PASS_DETAIL="SpecWithCode.app 1.2.3, signed with the release's designated requirement, accepted by Gatekeeper"
make_app 1.2.3
verify_app local
check "app: this Mac on the release passes" "0|pass|$PASS_DETAIL" "$APP_RC|$APP_STATUS|$APP_DETAIL"
check "app: codesign checks deep and strict" 1 "$(grep -cxF -- "--verify --deep --strict $APP" "$STUB_LOG.codesign" | tr -d ' ')"
check "app: codesign checks the release's requirement" 1 "$(grep -cxF -- "--verify -R=$REQ $APP" "$STUB_LOG.codesign" | tr -d ' ')"
check "app: Gatekeeper assesses it" "-a -t exec $APP" "$(cat "$STUB_LOG.spctl")"
check "app: this Mac is not read over ssh" 0 "$(grep -c . "$STUB_LOG.ssh" | tr -d ' ')"
make_app 1.2.2
verify_app local
check "app: another version fails" "1|fail|SpecWithCode.app on this Mac is 1.2.2, want 1.2.3" "$APP_RC|$APP_STATUS|$APP_DETAIL"
make_app 1.2.3 bad
verify_app local
check "app: a bad signature fails" "1|fail|SpecWithCode.app 1.2.3 on this Mac fails codesign --verify --deep --strict: $APP: a sealed resource is missing or invalid" "$APP_RC|$APP_STATUS|$APP_DETAIL"
make_app 1.2.3 adhoc
verify_app local
check "app: an ad hoc build of the release fails" "1|fail|SpecWithCode.app 1.2.3 on this Mac is not signed with the release's designated requirement (it has: none)" "$APP_RC|$APP_STATUS|$APP_DETAIL"
make_app 1.2.3 other-team
verify_app local
check "app: another team's build of the release fails" "1|fail|SpecWithCode.app 1.2.3 on this Mac is not signed with the release's designated requirement (it has: ${REQ%NMCB2JZ7QG}ABCDE12345)" "$APP_RC|$APP_STATUS|$APP_DETAIL"
make_app 1.2.3 rejected
verify_app local
check "app: a build Gatekeeper rejects fails" "1|fail|SpecWithCode.app 1.2.3 on this Mac is not accepted by Gatekeeper (spctl -a -t exec): $APP: rejected" "$APP_RC|$APP_STATUS|$APP_DETAIL"
# A Connect-only rollout skips a worker's app step (its own updater installs the release on quit):
# that app check is pending "updates on quit", never pass and never fail; anything else still fails.
rollout_log() {  # rollout_log <version> <m1 desktopApp JSON>: a ship log with fleet_rollout's result line.
  printf 'other output\n{"version": "%s", "result": "installed", "hosts": {"m1": {"identity": "m1", "result": "installed", "route": "connect", "desktopApp": %s}}, "notUpdated": []}\n' \
    "$1" "$2" >"$T/ship-apps.log"
  jq -n --arg log "$T/ship-apps.log" '{tracks: {apps: {phase: "verify", log: $log}}}' >"$T/state-apps.json"
}
verify_app_rollout() { RELEASE_STATE_FILE="$T/state-apps.json" verify_app "$@"; }
SKIP='{"result": "skipped", "reason": "needs SSH"}'
rollout_log 1.2.3 "$SKIP"
make_app 1.2.2
verify_app_rollout m1
check "app: a skipped app step on an older app is pending, updates on quit" "2|pending|pending: updates on quit (SpecWithCode.app on m1 is 1.2.2; the rollout skipped its app: needs SSH)" "$APP_RC|$APP_STATUS|$APP_DETAIL"
make_app 1.9.0
verify_app_rollout m1
check "app: a skipped app step on a newer app still fails" "1|fail" "$APP_RC|$APP_STATUS"
make_app 1.2.3
verify_app_rollout m1
check "app: a skipped app step that is already on the release passes" "0|pass" "$APP_RC|$APP_STATUS"
make_app 1.2.2 bad
verify_app_rollout m1
check "app: a skipped app step with a bad signature still fails" "1|fail" "$APP_RC|$APP_STATUS"
make_app 1.2.2
STUB_SSH_DOWN=m1.example verify_app_rollout m1
check "app: a skipped app step on a worker ssh cannot reach is pending" "2|pending" "$APP_RC|$APP_STATUS"
rollout_log 1.2.0 "$SKIP"
verify_app_rollout m1
check "app: a skip recorded for another version does not count" "1|fail|SpecWithCode.app on m1 is 1.2.2, want 1.2.3" "$APP_RC|$APP_STATUS|$APP_DETAIL"
rollout_log 1.2.3 '{"result": "failed", "error": "swap failed"}'
verify_app_rollout m1
check "app: a failed app step still fails" "1|fail" "$APP_RC|$APP_STATUS"
STUB_SSH_DOWN=m1.example verify_app_rollout m1
check "app: an unreachable worker whose app step was not skipped fails" "1|fail" "$APP_RC|$APP_STATUS"
rollout_log 1.2.3 "$SKIP"
make_app 1.2.2
verify_app_rollout m3
check "app: a skip recorded for m1 does not cover m3" "1|fail" "$APP_RC|$APP_STATUS"
rm -f "$T/ship-apps.log" "$T/state-apps.json"
make_app 1.2.3
verify_app local 1.2.3 none
check "app: a track that names no requirement fails" "1|fail|track apps names no desktop_app.requirement, the designated requirement its app is signed with" "$APP_RC|$APP_STATUS|$APP_DETAIL"
rm -rf "$APP"
verify_app local
check "app: a missing app fails" "1|fail|no $APP on this Mac" "$APP_RC|$APP_STATUS|$APP_DETAIL"
make_app 1.2.3
verify_app m1
check "app: a worker on the release passes over ssh" "0|pass|$PASS_DETAIL" "$APP_RC|$APP_STATUS|$APP_DETAIL"
check "app: the worker is read over the pinned fleet ssh" \
  "-F /dev/null -i $FLEET/id_ed25519 -o IdentitiesOnly=yes -o BatchMode=yes -o StrictHostKeyChecking=yes -o UserKnownHostsFile=$FLEET/known_hosts -o ConnectTimeout=10 tester@m1.example /bin/bash -s" \
  "$(cat "$STUB_LOG.ssh")"
check "app: the worker's codesign checks the release's requirement" 1 "$(grep -cxF -- "--verify -R=$REQ $APP" "$STUB_LOG.codesign" | tr -d ' ')"
make_app 1.2.2
verify_app m1
check "app: a worker on another version fails" "1|fail|SpecWithCode.app on m1 is 1.2.2, want 1.2.3" "$APP_RC|$APP_STATUS|$APP_DETAIL"
make_app 1.2.3 bad
verify_app m1
check "app: a worker with a bad signature fails" "1|fail|SpecWithCode.app 1.2.3 on m1 fails codesign --verify --deep --strict: $APP: a sealed resource is missing or invalid" "$APP_RC|$APP_STATUS|$APP_DETAIL"
make_app 1.2.3 adhoc
verify_app m1
check "app: a worker with an ad hoc build of the release fails" "1|fail|SpecWithCode.app 1.2.3 on m1 is not signed with the release's designated requirement (it has: none)" "$APP_RC|$APP_STATUS|$APP_DETAIL"
make_app 1.2.3 rejected
verify_app m1
check "app: a worker with a build Gatekeeper rejects fails" "1|fail|SpecWithCode.app 1.2.3 on m1 is not accepted by Gatekeeper (spctl -a -t exec): $APP: rejected" "$APP_RC|$APP_STATUS|$APP_DETAIL"
rm -rf "$APP"
verify_app m1
check "app: a worker without the app fails" "1|fail|no $APP on m1" "$APP_RC|$APP_STATUS|$APP_DETAIL"
make_app 1.2.3
STUB_SSH_DOWN=m1.example verify_app m1
check "app: an unreachable worker fails" "1|fail|m1 unreachable over ssh: ssh: connect to host m1.example port 22: Connection refused" "$APP_RC|$APP_STATUS|$APP_DETAIL"
verify_app m9
check "app: a host missing from the inventory fails" "1|fail|m9 has no host and user in the fleet inventory $FLEET/hosts.json" "$APP_RC|$APP_STATUS|$APP_DETAIL"
verify_app m3
check "app: an inventory host that is not a plain name is refused" "1|fail|m3's host or user in the fleet inventory is not a plain name" "$APP_RC|$APP_STATUS|$APP_DETAIL"
check "app: ...before any ssh" 0 "$(grep -c . "$STUB_LOG.ssh" | tr -d ' ')"
STUDIO_FLEET_HOSTS="$T/no-such-hosts.json" verify_app m1
check "app: no inventory fails" "1|fail|fleet inventory $T/no-such-hosts.json not found, so m1 cannot be reached" "$APP_RC|$APP_STATUS|$APP_DETAIL"
check "app: the studio track checks the M4, M1 and M3 apps" "M4 app=local M1 app=m1 M3 app=m3" \
  "$(jq -r '[.tracks.studio.verify[] | select(.kind == "desktop_app") | "\(.name)=\(.host)"] | join(" ")' "$HERE/../../.specweave/release/manifest.json")"
check "app: ...against the release's designated requirement" "$REQ" \
  "$(jq -r '.tracks.studio.desktop_app.requirement' "$HERE/../../.specweave/release/manifest.json")"

# ---- 9. tag_drift: commits under the watched paths after the newest tag fail verify
fresh_repo
cat >"$T/manifest-drift.json" <<'JSON'
{"repos": [{"name": "fx", "slug": "example/fx", "path": "repo", "default_branch": "main"}],
 "tracks": {"desk": {"repo": "fx", "release": ["true"], "expect_version": "latest_tag:desk-v",
   "verify": [{"name": "drift", "kind": "tag_drift", "tag_prefix": "desk-v", "paths": ["app/", "src/studio*", "package.json", ":(exclude)app/**/*.test.ts"]}]}},
 "groups": {"all": ["desk"]}}
JSON
R="$T/base/repo"
commit_file() { mkdir -p "$R/$(dirname "$1")"; echo "$2" >"$R/$1"; git -C "$R" add "$1"; git -C "$R" commit -q -m "$2"; }
run_drift() { RELEASE_MANIFEST="$T/manifest-drift.json" bash "$RELEASE_SH" verify desk 2>"$T/drift.err" >"$T/drift.json" && echo 0 || echo $?; }
drift_of() { jq -r ".checks[0].$1" "$T/drift.json"; }
commit_file app/main.rs v1
git -C "$R" tag desk-v1.0.1
commit_file docs/readme.md "docs only"
commit_file app/core/x.test.ts "test only"
git -C "$R" push -q origin main --tags
export STUB_RELEASES="v9.9.9 desk-v1.0.0 desk-v1.0.1"
check "drift: only unwatched paths changed passes" "0|pass" "$(run_drift)|$(drift_of status)"
check "drift: pass names the tag" yes "$(drift_of detail | grep -q '^current: desk-v1.0.1; 2 commits' && echo yes || echo no)"
commit_file app/ui.ts "touch app"
commit_file src/studio-runtime/x.ts "touch studio"
commit_file package.json "bump package"
commit_file docs/more.md "more docs"
git -C "$R" push -q origin main
git -C "$R" update-ref refs/remotes/origin/main "$(git -C "$R" rev-parse HEAD~4)"
check "drift: watched commits after the tag fail verify" "1|fail" "$(run_drift)|$(drift_of status)"
check "drift: detail counts watched commits and names the tag" yes "$(drift_of detail | grep -q '^stale: 3 of 6 commits on origin/main since tag desk-v1.0.1' && echo yes || echo no)"
check "drift: detail names the newest watched commit" yes "$(drift_of detail | grep -q 'newest [0-9a-f]* [0-9-]* bump package' && echo yes || echo no)"
check "drift: counts from origin, not the stale local origin/main" yes "$(drift_of detail | grep -qv 'local refs' && echo yes || echo no)"
check "drift: private fetch refs removed" 0 "$(git -C "$R" for-each-ref refs/release-drift | wc -l | tr -d ' ')"
check "drift: local origin/main left alone" "$(git -C "$R" rev-parse HEAD~4)" "$(git -C "$R" rev-parse refs/remotes/origin/main)"
run_status() { RELEASE_MANIFEST="$T/manifest-drift.json" bash "$RELEASE_SH" status "$@" 2>"$T/status.err" >"$T/status.json" || true; }
status_drift() { jq -r ".tracks[0].checks[] | select(.kind == \"tag_drift\") | .$1" "$T/status.json"; }
run_status
check "drift: status without --fetch reads local refs only" "pass|yes" "$(status_drift status)|$(status_drift detail | grep -q 'local refs; status --fetch' && echo yes || echo no)"
check "drift: status without --fetch leaves the local origin/main alone" "$(git -C "$R" rev-parse HEAD~4)" "$(git -C "$R" rev-parse refs/remotes/origin/main)"
run_status --fetch
check "drift: status --fetch counts from origin" "fail" "$(status_drift status)"
git -C "$R" tag desk-v1.0.2
git -C "$R" push -q origin --tags
STUB_RELEASES="desk-v1.0.1 desk-v1.0.2"
check "drift: a new tag at the tip passes" "0|pass" "$(run_drift)|$(drift_of status)"
git -C "$R" remote set-url origin "$T/missing.git"
git -C "$R" update-ref refs/remotes/origin/main HEAD
check "drift: fetch failure with no local drift is pending, not pass" "2|pending|yes" "$(run_drift)|$(drift_of status)|$(drift_of detail | grep -q 'local refs (fetch failed)' && echo yes || echo no)"
commit_file app/late.ts "late app change"
git -C "$R" update-ref refs/remotes/origin/main HEAD
check "drift: fetch failure with local drift still fails" "1|fail" "$(run_drift)|$(drift_of status)"
STUB_RELEASES=""
check "drift: no release tag fails" "1|fail" "$(run_drift)|$(drift_of status)"
unset STUB_RELEASES

# ---- 10. group ship: a failed track skips the next ones unless they run after a failure
fresh_repo
R="$T/base/repo"
printf '#!/bin/bash\n# accepts --dry-run\nexit 3\n' >"$R/fail.sh"
printf '#!/bin/bash\n# accepts --dry-run\necho "$RELEASE_TRACK" >>"%s/ran"\n' "$T" >"$R/ok.sh"
cat >"$T/manifest-ship.json" <<'JSON'
{"repos": [{"name": "fx", "slug": "example/fx", "path": "repo", "default_branch": "main"}],
 "policy": {"release": true},
 "tracks": {
   "first": {"repo": "fx", "release": ["bash", "fail.sh"], "dry_run_flag": "--dry-run"},
   "dependent": {"repo": "fx", "release": ["bash", "ok.sh"], "dry_run_flag": "--dry-run"},
   "independent": {"repo": "fx", "release": ["bash", "ok.sh"], "dry_run_flag": "--dry-run", "after_failure": "run"}},
 "groups": {"all": ["first", "dependent", "independent"], "grp": ["first", "dependent", "independent"]}}
JSON
rm -f "$T/ran"
ship_rc=0
RELEASE_MANIFEST="$T/manifest-ship.json" bash "$RELEASE_SH" ship grp --dry-run >"$T/ship.out" 2>"$T/ship.err" || ship_rc=$?
check "ship: group still fails when its first track fails" 1 "$ship_rc"
check "ship: independent track runs after the failure" independent "$(cat "$T/ran" 2>/dev/null)"
check "ship: dependent track skipped" yes "$(grep -q '\[dependent\] skipped: first failed' "$T/ship.err" && echo yes || echo no)"
check "ship: failure reported for the repo" yes "$(grep -q 'ship: failed for: fx' "$T/ship.err" && echo yes || echo no)"
# A track that dies inside ship_track (its release script is missing) must not
# stop the after_failure=run track: only the subshell around ship_track keeps it.
jq '.tracks.first.release = ["bash", "missing.sh"]' "$T/manifest-ship.json" >"$T/manifest-die.json"
rm -f "$T/ran"
ship_rc=0
RELEASE_MANIFEST="$T/manifest-die.json" bash "$RELEASE_SH" ship grp --dry-run >"$T/ship.out" 2>"$T/ship.err" || ship_rc=$?
check "ship: first track dies (missing script)" yes "$(grep -q 'missing.sh does not exist' "$T/ship.err" && echo yes || echo no)"
check "ship: a die still fails the group" 1 "$ship_rc"
check "ship: independent track runs after a die" independent "$(cat "$T/ran" 2>/dev/null)"
check "ship: dependent track skipped after a die" yes "$(grep -q '\[dependent\] skipped: first failed' "$T/ship.err" && echo yes || echo no)"

# ---- 10. drift right after a ship counts up to origin/main as the ship found it
fresh_repo
R="$T/base/repo"
commit_file() { mkdir -p "$R/$(dirname "$1")"; echo "$2" >"$R/$1"; git -C "$R" add "$1"; git -C "$R" commit -q -m "$2"; }
commit_file app/main.rs v1
git -C "$R" tag desk-v1.0.1
commit_file app/fix.rs "fix to ship"
git -C "$R" push -q origin main --tags
git clone -q "$T/origin.git" "$T/other" 2>/dev/null
export STUB_RELEASES_FILE="$T/releases"
echo desk-v1.0.1 >"$STUB_RELEASES_FILE"
# The release script tags origin/main, then a PR touching app/ merges (pushed
# from another clone) while the "signed build" runs.
cat >"$R/tag.sh" <<SH
#!/bin/bash
# accepts --dry-run
set -e
git fetch -q origin main
git tag desk-v1.0.2 origin/main
git push -q origin desk-v1.0.2
echo desk-v1.0.2 >>"$STUB_RELEASES_FILE"
echo late >"$T/other/app/late.rs"
git -C "$T/other" add app/late.rs
git -C "$T/other" commit -q -m "merged during the build"
git -C "$T/other" push -q origin main
SH
printf '#!/bin/bash\n# accepts --dry-run\nexit 0\n' >"$R/notag.sh"
cat >"$T/manifest-post.json" <<'JSON'
{"repos": [{"name": "fx", "slug": "example/fx", "path": "repo", "default_branch": "main"}],
 "policy": {"release": true},
 "tracks": {"desk": {"repo": "fx", "release": ["bash", "tag.sh"], "dry_run_flag": "--dry-run", "expect_version": "latest_tag:desk-v",
   "verify": [{"name": "drift", "kind": "tag_drift", "tag_prefix": "desk-v", "paths": ["app/"]}]}},
 "groups": {"all": ["desk"]},
 "cleanup": {"protected_globs": ["rel-*"], "min_idle_minutes": 0}}
JSON
ship_rc=0
RELEASE_MANIFEST="$T/manifest-post.json" bash "$RELEASE_SH" ship desk >"$T/ship.out" 2>"$T/ship.err" || ship_rc=$?
check "post-ship: a PR merged during the build does not fail the ship" 0 "$ship_rc"
check "post-ship: the detail names the commit merged since" yes "$(grep -q 'PASS  drift: current: desk-v1.0.2.*1 commit(s) under these paths merged since, not in this build' "$T/ship.err" && echo yes || echo no)"
check "post-ship: cleanup ran (its gate also counts to the ship start)" "done|yes" "$(jq -r '.tracks.desk.phase' "$RELEASE_STATE_FILE")|$(jq -e '.tracks.desk.result | test("verified, cleaned up")' "$RELEASE_STATE_FILE" >/dev/null && echo yes || echo no)"
post_rc=0
RELEASE_MANIFEST="$T/manifest-post.json" bash "$RELEASE_SH" verify desk >"$T/post.json" 2>/dev/null || post_rc=$?
check "post-ship: a standalone verify still fails on the late commit" "1|fail" "$post_rc|$(jq -r '.checks[0].status' "$T/post.json")"
# A release script that exits 0 without tagging leaves the old tag: still stale.
jq '.tracks.desk.release = ["bash", "notag.sh"]' "$T/manifest-post.json" >"$T/manifest-notag.json"
ship_rc=0
RELEASE_MANIFEST="$T/manifest-notag.json" bash "$RELEASE_SH" ship desk >"$T/ship.out" 2>"$T/ship.err" || ship_rc=$?
check "post-ship: a ship that tagged nothing new fails verify" "1|yes" "$ship_rc|$(grep -q 'FAIL  drift: stale: 1 of 1 commits on origin/main since tag desk-v1.0.2' "$T/ship.err" && echo yes || echo no)"
post_ship_log="$(jq -r '.tracks.desk.log' "$RELEASE_STATE_FILE")"
check "post-ship: failed verification details survive in the ship log" yes "$(grep -q 'FAIL  drift: stale: 1 of 1 commits on origin/main since tag desk-v1.0.2' "$post_ship_log" && echo yes || echo no)"
unset STUB_RELEASES_FILE

# A version inside an HTTP error response cannot satisfy the fleet gate.
cat >"$T/bin/curl" <<'SH'
#!/bin/bash
while [ "$#" -gt 0 ] && [ "$1" != -o ]; do shift; done
[ "$#" -ge 2 ] || exit 1
printf '{"serverVersion":"1.2.3"}\n' >"$2"
printf '%s' "$STUB_HTTP_STATUS"
SH
chmod +x "$T/bin/curl"
cat >"$T/manifest-fleet.json" <<'JSON'
{"tracks":{"fleet":{"verify":[{"name":"service","kind":"fleet_endpoint","url":"http://fixture.invalid"}]}}}
JSON
run_fleet() {
  STUB_HTTP_STATUS="$1" RELEASE_MANIFEST="$T/manifest-fleet.json" \
    bash "$RELEASE_SH" verify fleet --version 1.2.3 >"$T/fleet.json" 2>"$T/fleet.err" && echo 0 || echo $?
}
check "fleet: HTTP 503 cannot attest the expected version" "1|fail" "$(run_fleet 503)|$(jq -r .result "$T/fleet.json")"
check "fleet: HTTP 200 can attest the expected version" "0|pass" "$(run_fleet 200)|$(jq -r .result "$T/fleet.json")"


# Fleet workers are read over SpecWithCode Connect with M4's CLI, never an SSH tunnel.
cat >"$T/bin/studio-connect" <<'SH'
#!/bin/bash
printf '%s\n' "$*" >"$STUB_CONNECT_ARGS"
if [ -n "${STUB_CONNECT_PRETTY:-}" ]; then jq . <<<"$STUB_CONNECT_OUT"
elif [ -n "$STUB_CONNECT_OUT" ]; then printf 'progress line\n%s\n' "$STUB_CONNECT_OUT"; fi
exit "${STUB_CONNECT_RC:-0}"
SH
chmod +x "$T/bin/studio-connect"
cat >"$T/manifest-connect.json" <<'JSON'
{"tracks":{"fleet":{"verify":[{"name":"M3 service","kind":"fleet_connect","machine":"m3"}]}}}
JSON
run_connect() {
  STUB_CONNECT_OUT="$1" STUB_CONNECT_RC="${2:-0}" STUB_CONNECT_ARGS="$T/connect.args" RELEASE_STUDIO_CLI="$T/bin/studio-connect" \
    RELEASE_MANIFEST="$T/manifest-connect.json" bash "$RELEASE_SH" verify fleet --version 1.2.3 >"$T/connect.json" 2>"$T/connect.err" && echo 0 || echo $?
}
connect_row() { printf '%s|%s|%s' "$1" "$(jq -r .result "$T/connect.json")" "$(jq -r '.checks[0].detail' "$T/connect.json")"; }
r="$(run_connect '{"transport":"connect","installedVersion":"1.2.3","serverVersion":"1.2.3","status":"up-to-date","phase":"idle"}')"
check "connect: a worker on the release over Connect passes" "0|pass|transport connect, installedVersion 1.2.3, up-to-date" "$(connect_row "$r")"
check "connect: the worker is asked read-only over Connect only" "fleet update m3 --status --connect-only --json" "$(cat "$T/connect.args")"
r="$(run_connect '{"transport":"ssh","installedVersion":"1.2.3","serverVersion":"1.2.3","phase":"idle"}')"
check "connect: a status that did not come over Connect fails" "1|fail" "$(connect_row "$r" | cut -d'|' -f1-2)"
r="$(run_connect '{"error":"m3 did not answer","reason":"unreachable"}' 1)"
check "connect: an unreachable worker fails and says why" "1|fail|m3 unreachable over SpecWithCode Connect: m3 did not answer (unreachable)" "$(connect_row "$r")"
r="$(run_connect '{"transport":"connect","installedVersion":"1.2.2","serverVersion":"1.2.2","downloadedVersion":"1.2.3","phase":"installing"}')"
check "connect: a worker installing the release is pending" "2|pending" "$(connect_row "$r" | cut -d'|' -f1-2)"
r="$(run_connect '{"transport":"connect","installedVersion":"1.2.3","serverVersion":"1.2.2","phase":"restarting"}')"
check "connect: installed but not yet served is pending" "2|pending" "$(connect_row "$r" | cut -d'|' -f1-2)"
r="$(run_connect '{"transport":"connect","installedVersion":"1.2.2","serverVersion":"1.2.2","installRequest":{"version":"1.2.3"},"phase":"failed"}')"
check "connect: a failed update of the release fails, not pending" "1|fail" "$(connect_row "$r" | cut -d'|' -f1-2)"
r="$(run_connect '{"transport":"connect","installedVersion":"1.2.2","serverVersion":"1.2.2","downloadedVersion":"1.2.3"}')"
check "connect: a downloaded release with no updater phase fails, not pending" "1|fail" "$(connect_row "$r" | cut -d'|' -f1-2)"
r="$(run_connect '{"transport":"connect","installedVersion":"1.2.2","serverVersion":"1.2.2","installRequest":{"version":"1.2.3"},"phase":"requested","pauseWorkForUpdates":false}')"
check "connect: a busy worker whose owner turned pausing off is pending and says it is left for later" \
  '2|pending|transport connect, installedVersion 1.2.2, served 1.2.2; updater requested with 1.2.3; left for later: "Pause running work for updates" is off on m3' "$(connect_row "$r")"
r="$(run_connect '{"transport":"connect","installedVersion":"1.2.2","serverVersion":"1.2.2","phase":"failed","lastErrorReason":"busy","pauseWorkForUpdates":false}')"
check "connect: a boot service that gave up as busy with pausing off is left for later, not failed" \
  '2|pending|transport connect, installedVersion 1.2.2, served 1.2.2; left for later: "Pause running work for updates" is off on m3' "$(connect_row "$r")"
r="$(run_connect '{"transport":"connect","installedVersion":"1.2.2","serverVersion":"1.2.2","phase":"failed","lastErrorReason":"busy","pauseWorkForUpdates":true}')"
check "connect: the same give-up with pausing on is a failure" "1|fail" "$(connect_row "$r" | cut -d'|' -f1-2)"
r="$(run_connect '{"transport":"connect","installedVersion":"1.2.2","serverVersion":"1.2.2","phase":"failed","lastErrorReason":"failed","pauseWorkForUpdates":false}')"
check "connect: a real failure with pausing off still fails" "1|fail" "$(connect_row "$r" | cut -d'|' -f1-2)"
cat >"$T/bin/studio-connect-slow" <<'SH'
#!/bin/bash
sleep 30
SH
chmod +x "$T/bin/studio-connect-slow"
printf '%s\n' '{"repos":[],"groups":{"all":["fleet"]},"tracks":{"fleet":{"verify":[{"name":"M3 service","kind":"fleet_connect","machine":"m3"}]}}}' >"$T/manifest-connect-status.json"
quick_status() {  # quick_status <quick budget>: seconds `release.sh status` takes on a worker that never answers.
  local started=$SECONDS
  RELEASE_CONNECT_QUICK_TIMEOUT="$1" RELEASE_STUDIO_CLI="$T/bin/studio-connect-slow" RELEASE_MANIFEST="$T/manifest-connect-status.json" \
    bash "$RELEASE_SH" status >"$T/connect-status.json" 2>/dev/null || true
  echo $((SECONDS - started))
}
q="$(quick_status 2)"
check "connect: status (quick mode) gives a slow worker the short budget" "yes|fail" \
  "$([ "$q" -ge 2 ] && [ "$q" -lt 20 ] && echo yes || echo "no (${q}s)")|$(jq -r '.tracks[0].checks[0].status' "$T/connect-status.json")"
r="$(run_connect '{"transport":"connect","installedVersion":"1.2.2","serverVersion":"1.2.2","status":"up-to-date","phase":"idle"}')"
check "connect: an idle worker on an older version fails" "1|fail" "$(connect_row "$r" | cut -d'|' -f1-2)"
r="$(STUB_CONNECT_PRETTY=1 run_connect '{"transport":"connect","installedVersion":"1.2.3","serverVersion":"1.2.3","status":"up-to-date","phase":"idle"}')"
check "connect: a pretty-printed reply is read whole" "0|pass" "$(connect_row "$r" | cut -d'|' -f1-2)"
r="$(run_connect '' 0)"
check "connect: no status at all fails" "1|fail|m3 gave no SpecWithCode Connect status (exit 0)" "$(connect_row "$r")"
r="$(run_connect '{"transport":"connect","installedVersion":"1.2.3","serverVersion":"1.2.3","phase":"idle"}' 3)"
check "connect: a non-zero CLI exit fails even with a good-looking reply" "1|fail" "$(connect_row "$r" | cut -d'|' -f1-2)"
r="$(RELEASE_STUDIO_CLI="$T/bin/does-not-exist" RELEASE_MANIFEST="$T/manifest-connect.json" bash "$RELEASE_SH" verify fleet --version 1.2.3 >"$T/connect.json" 2>/dev/null && echo 0 || echo $?)"
check "connect: a missing CLI fails" "1|fail" "$(connect_row "$r" | cut -d'|' -f1-2)"
printf '%s\n' '{"tracks":{"fleet":{"verify":[{"name":"x","kind":"fleet_connect","machine":"m3; rm -rf /"}]}}}' >"$T/manifest-connect-bad.json"
r="$(STUB_CONNECT_ARGS="$T/connect-bad.args" RELEASE_STUDIO_CLI="$T/bin/studio-connect" RELEASE_MANIFEST="$T/manifest-connect-bad.json" \
  bash "$RELEASE_SH" verify fleet --version 1.2.3 >"$T/connect.json" 2>/dev/null && echo 0 || echo $?)"
check "connect: a machine name that is not a plain fleet name is refused before any call" "1|fail|no" \
  "$(connect_row "$r" | cut -d'|' -f1-2)|$([ -e "$T/connect-bad.args" ] && echo yes || echo no)"
check "connect: the studio track reads M1 and M3 over Connect, not the SSH tunnels" "fleet_connect m1|fleet_connect m3|0" \
  "$(jq -r '.tracks.studio.verify[] | select(.name == "M1 service" or .name == "M3 service") | "\(.kind) \(.machine)"' "$REPO_ROOT/.specweave/release/manifest.json" | paste -sd'|' -)|$(grep -c '127.0.0.1:[12]8319' "$REPO_ROOT/.specweave/release/manifest.json")"

# ---- download links: the latest installer link and what the website offers ----
# curl serves fixtures by URL (the cache-busting ?ts= is dropped): <key>.code, <key>.hdr and
# <key>.body under $STUB_CURL_DIR, where <key> is the URL with every other character as "_".
cat >"$T/bin/curl" <<'SH'
#!/bin/bash
out="" hdr="" url=""
while [ "$#" -gt 0 ]; do
  case "$1" in
    -o) out="$2"; shift 2 ;;
    -D) hdr="$2"; shift 2 ;;
    -m|-w) shift 2 ;;
    -*) shift ;;
    *) url="$1"; shift ;;
  esac
done
key="$(printf '%s' "${url%%\?ts=*}" | tr -c 'A-Za-z0-9' '_')"
[ -f "$STUB_CURL_DIR/$key.code" ] || { printf '000'; exit 7; }
if [ -n "$hdr" ]; then cat "$STUB_CURL_DIR/$key.hdr" 2>/dev/null >"$hdr" || : >"$hdr"; fi
if [ -n "$out" ] && [ "$out" != /dev/null ]; then cat "$STUB_CURL_DIR/$key.body" 2>/dev/null >"$out" || : >"$out"; fi
cat "$STUB_CURL_DIR/$key.code"
SH
# gh: `release view` prints $STUB_RELEASE_VIEW (a file), or fails when it is unset.
cat >"$T/bin/gh" <<'SH'
#!/bin/bash
case "$1 $2" in
  "release view") [ -n "${STUB_RELEASE_VIEW:-}" ] && [ -f "$STUB_RELEASE_VIEW" ] || exit 1; cat "$STUB_RELEASE_VIEW" ;;
esac
exit 0
SH
chmod +x "$T/bin/curl" "$T/bin/gh"
export STUB_CURL_DIR="$T/curl"
mkdir -p "$STUB_CURL_DIR"
DL_REPO="example/app"
DL_LATEST="https://github.com/$DL_REPO/releases/latest/download/App-arm64.dmg"
DL_PAGE="https://site.invalid/download/"
DL_HOME="https://site.invalid/"
cat >"$T/manifest-dl.json" <<JSON
{"tracks":{"dl":{"verify":[
  {"name":"latest","kind":"download_latest","url":"$DL_LATEST","repo":"$DL_REPO","asset":"App-arm64.dmg"},
  {"name":"button","kind":"site_latest_link","urls":["$DL_PAGE","$DL_HOME"],"repo":"$DL_REPO","asset":"App-arm64.dmg"},
  {"name":"baked","kind":"site_release","blocking":false,"urls":["$DL_PAGE"],"repo":"$DL_REPO","grace_minutes":30,"desktop_grace_minutes":90}
]}}}
JSON
curl_key() { printf '%s' "$1" | tr -c 'A-Za-z0-9' '_'; }
# serve <url> <code> [<body>] [<location>]
serve() {
  local key; key="$(curl_key "$1")"
  printf '%s' "$2" >"$STUB_CURL_DIR/$key.code"
  printf '%s\n' "${3:-}" >"$STUB_CURL_DIR/$key.body"
  if [ -n "${4:-}" ]; then printf 'HTTP/2 302 \r\nLocation: %s\r\n\r\n' "$4" >"$STUB_CURL_DIR/$key.hdr"; else printf 'HTTP/2 %s \r\n\r\n' "$2" >"$STUB_CURL_DIR/$key.hdr"; fi
}
# page <mac shown> <desktop linked> [pinned]: a download page; "pinned" names the release in the Mac link.
page() {
  local mac_link="https://github.com/$DL_REPO/releases/latest/download/App-arm64.dmg"
  [ "${3:-}" = pinned ] && mac_link="https://github.com/$DL_REPO/releases/download/v$1/App-arm64.dmg"
  printf '<script type="application/ld+json">{"softwareVersion":"%s"}</script><a href="%s">Mac</a><a href="https://github.com/%s/releases/download/v%s/SpecWithCode-%s-x64.exe">Windows</a>' \
    "$1" "$mac_link" "$DL_REPO" "$2" "$2"
}
iso_ago() { python3 -c 'import sys,datetime;print((datetime.datetime.now(datetime.timezone.utc)-datetime.timedelta(minutes=int(sys.argv[1]))).strftime("%Y-%m-%dT%H:%M:%SZ"))' "$1"; }
# release_view <published minutes ago> [<installers attached minutes ago>]
release_view() {
  local assets='[{"name":"App-arm64.dmg","updatedAt":"'"$(iso_ago "$1")"'"}]'
  [ -z "${2:-}" ] || assets='[{"name":"App-arm64.dmg","updatedAt":"'"$(iso_ago "$1")"'"},{"name":"SpecWithCode-2.0.0-x64.exe","updatedAt":"'"$(iso_ago "$2")"'"}]'
  printf '{"publishedAt":"%s","assets":%s}\n' "$(iso_ago "$1")" "$assets" >"$T/release-view.json"
}
run_dl() {
  STUB_RELEASE_VIEW="${STUB_RELEASE_VIEW-$T/release-view.json}" RELEASE_MANIFEST="$T/manifest-dl.json" \
    bash "$RELEASE_SH" verify dl --version 2.0.0 >"$T/dl.json" 2>"$T/dl.err" && echo 0 || echo $?
}
dl_row() { jq -r --arg n "$1" '.checks[] | select(.name == $n) | .status' "$T/dl.json"; }
dl_detail() { jq -r --arg n "$1" '.checks[] | select(.name == $n) | .detail' "$T/dl.json"; }

serve "$DL_LATEST" 302 "" "https://github.com/$DL_REPO/releases/download/v2.0.0/App-arm64.dmg"
serve "https://github.com/$DL_REPO/releases/download/v2.0.0/App-arm64.dmg" 302 "" "https://objects.example/App-arm64.dmg"
serve "https://github.com/$DL_REPO/releases/download/v2.0.1/App-arm64.dmg" 302 "" "https://objects.example/App-arm64.dmg"
serve "$DL_PAGE" 200 "$(page 2.0.0 2.0.0)"
serve "$DL_HOME" 200 "$(page 2.0.0 2.0.0)"
release_view 120 100
r="$(run_dl)"
check "downloads: latest link, buttons and baked pages all on the release pass" "0|pass|pass|pass" "$r|$(dl_row latest)|$(dl_row button)|$(dl_row baked)"
check "downloads: the pass says what the pages show" "pages show Mac v2.0.0 and link Windows and Linux v2.0.0" "$(dl_detail baked)"

serve "$DL_LATEST" 302 "" "https://github.com/$DL_REPO/releases/download/v1.9.9/App-arm64.dmg"
r="$(run_dl)"
check "downloads: a latest link that still serves the previous release fails" "1|fail" "$r|$(dl_row latest)"
serve "$DL_LATEST" 302 "" "https://github.com/$DL_REPO/releases/download/v2.0.1/App-arm64.dmg"
r="$(run_dl)"
check "downloads: a later release behind the latest link passes" "0|pass|serves v2.0.1, a later release than v2.0.0" "$r|$(dl_row latest)|$(dl_detail latest)"
serve "$DL_LATEST" 302 "" "https://github.com/other/app/releases/download/v2.0.0/App-arm64.dmg"
r="$(run_dl)"
check "downloads: a latest link that leaves the repository fails" "1|fail" "$r|$(dl_row latest)"
serve "$DL_LATEST" 302 "" "https://github.com/$DL_REPO/releases/download/v2.0.0/Other.dmg"
r="$(run_dl)"
check "downloads: a latest link to another file fails" "1|fail" "$r|$(dl_row latest)"
serve "$DL_LATEST" 404
r="$(run_dl)"
check "downloads: a latest link that answers 404 fails" "1|fail" "$r|$(dl_row latest)"
serve "$DL_LATEST" 302 "" "https://github.com/$DL_REPO/releases/download/v2.0.0/App-arm64.dmg"
serve "https://github.com/$DL_REPO/releases/download/v2.0.0/App-arm64.dmg" 404
r="$(run_dl)"
check "downloads: a Latest release without the installer fails" "1|fail|the Latest release v2.0.0 has no App-arm64.dmg to download (HTTP 404)" "$r|$(dl_row latest)|$(dl_detail latest)"
serve "https://github.com/$DL_REPO/releases/download/v2.0.0/App-arm64.dmg" 302 "" "https://objects.example/App-arm64.dmg"
serve "$DL_LATEST" 302 "" "https://github.com/$DL_REPO/releases/download/v2.0.0/App-arm64.dmg"

serve "$DL_HOME" 200 "$(page 2.0.0 2.0.0 pinned)"
r="$(run_dl)"
check "downloads: a page that pins the installer to a release fails, even to this one" "1|fail|$DL_HOME pins the installer to a release (github.com/$DL_REPO/releases/download/v2.0.0/App-arm64.dmg)" "$r|$(dl_row button)|$(dl_detail button)"
serve "$DL_HOME" 200 "<p>no download here</p>"
r="$(run_dl)"
check "downloads: a page without the latest link fails" "1|fail" "$r|$(dl_row button)"
serve "$DL_HOME" 503
r="$(run_dl)"
check "downloads: a page that cannot be read fails" "1|fail|$DL_HOME answered HTTP 503" "$r|$(dl_row button)|$(dl_detail button)"
serve "$DL_HOME" 200 "$(page 2.0.0 2.0.0)"

# The baked check is informational: it never changes the track's result.
serve "$DL_PAGE" 200 "$(page 1.9.9 1.9.9)"
release_view 10
r="$(run_dl)"
check "downloads: pages one release behind are pending while the rebuild has time" "0|pending" "$r|$(dl_row baked)"
release_view 45
r="$(run_dl)"
check "downloads: pages still behind after the rebuild time fail, as information" "0|fail|pass" "$r|$(dl_row baked)|$(jq -r .result "$T/dl.json")"
serve "$DL_PAGE" 200 "$(page 2.0.0 1.9.9)"
release_view 45
r="$(run_dl)"
check "downloads: a release without Windows and Linux installers yet is pending" "pending|v2.0.0 has no Windows and Linux installers 45 min after publishing (allowed 90 min); pages link v1.9.9" "$(dl_row baked)|$(dl_detail baked)"
release_view 120
r="$(run_dl)"
check "downloads: a release that never got Windows and Linux installers fails" "fail" "$(dl_row baked)"
release_view 120 10
r="$(run_dl)"
check "downloads: installers attached a moment ago leave the pages time to rebuild" "pending" "$(dl_row baked)"
release_view 120 60
r="$(run_dl)"
check "downloads: pages that still link the old installers after that fail" "fail|pages link Windows and Linux v1.9.9, v2.0.0 installers were attached 60 min ago (rebuild allowed 30 min)" "$(dl_row baked)|$(dl_detail baked)"
serve "$DL_PAGE" 200 "$(page 2.0.1 2.0.1)"
r="$(run_dl)"
check "downloads: pages already on a later release pass" "pass" "$(dl_row baked)"
serve "$DL_PAGE" 200 "<a href=\"https://github.com/$DL_REPO/releases/latest/download/App-arm64.dmg\">Mac</a>"
r="$(run_dl)"
check "downloads: a page that states no version fails" "fail|$DL_PAGE states no softwareVersion" "$(dl_row baked)|$(dl_detail baked)"
serve "$DL_PAGE" 200 "$(page 2.0.0 2.0.0)"
r="$(STUB_RELEASE_VIEW="" run_dl)"
check "downloads: a release that cannot be read fails" "fail|cannot read release v2.0.0 of $DL_REPO" "$(dl_row baked)|$(dl_detail baked)"
check "downloads: the studio track checks the latest link and both websites" "download_latest true|site_latest_link true|site_latest_link true|site_release false" \
  "$(jq -r '.tracks.studio.verify[] | select(.kind == "download_latest" or .kind == "site_latest_link" or .kind == "site_release") | "\(.kind) \(.blocking != false)"' "$REPO_ROOT/.specweave/release/manifest.json" | paste -sd'|' -)"

# ---- ship from origin: a track with run_script_from=origin reads its version
# from origin/main, not from a shared checkout that is behind it.
fresh_repo
R="$T/base/repo"
export RELEASE_SCRIPT_TREES="$T/script-trees"
printf 'old\n' >"$R/VERSION.txt"
git -C "$R" add VERSION.txt; git -C "$R" commit -q -m old; git -C "$R" push -q origin main
git clone -q "$T/origin.git" "$T/other2" 2>/dev/null
printf 'new\n' >"$T/other2/VERSION.txt"
printf '#!/bin/bash\n# accepts --dry-run\ncat VERSION.txt >>"%s/ran-version"\n' "$T" >"$T/other2/ver.sh"
git -C "$T/other2" add VERSION.txt ver.sh; git -C "$T/other2" commit -q -m new; git -C "$T/other2" push -q origin main
cat >"$T/manifest-origin.json" <<'JSON'
{"repos": [{"name": "fx", "slug": "example/fx", "path": "repo", "default_branch": "main"}],
 "policy": {"release": true},
 "tracks": {"fromorigin": {"repo": "fx", "run_script_from": "origin", "release": ["bash", "ver.sh"], "dry_run_flag": "--dry-run"}},
 "groups": {"all": ["fromorigin"]},
 "cleanup": {"protected_globs": ["rel-*"], "min_idle_minutes": 0}}
JSON
rm -f "$T/ran-version"
RELEASE_MANIFEST="$T/manifest-origin.json" bash "$RELEASE_SH" ship fromorigin --dry-run >"$T/ship.out" 2>"$T/ship.err" || true
check "ship: run_script_from=origin reads the version from origin/main, not the behind checkout" new "$(cat "$T/ran-version" 2>/dev/null)"
check "ship: the real vskill tracks run their scripts from origin" "origin|origin" \
  "$(jq -r '.tracks["vskill-npm"].run_script_from + "|" + .tracks["vskill-desktop"].run_script_from' "$REPO_ROOT/.specweave/release/manifest.json")"

# ---- npm verify: published but latest not moved yet waits for the publish run.
cat >"$T/bin/npm" <<'SH'
#!/bin/bash
# npm view <pkg> dist-tags.latest -> $STUB_NPM_LATEST_FILE; <pkg>@<v> version -> exact when it matches.
if [ "$1" = view ]; then
  case "$2" in
    *@*) v="${2##*@}"; [ "$v" = "$(cat "$STUB_NPM_EXACT_FILE" 2>/dev/null)" ] && printf '%s\n' "$v"; exit 0 ;;
    *) cat "$STUB_NPM_LATEST_FILE" 2>/dev/null; exit 0 ;;
  esac
fi
exit 0
SH
cat >"$T/bin/ci-wait-stub" <<'SH'
#!/bin/bash
[ "${STUB_CI_WAIT_SET_LATEST:-0}" = 1 ] && printf '%s' "$STUB_NPM_VERSION" >"$STUB_NPM_LATEST_FILE"
exit "${STUB_CI_WAIT_RC:-0}"
SH
chmod +x "$T/bin/npm" "$T/bin/ci-wait-stub"
export STUB_NPM_LATEST_FILE="$T/npm-latest.txt" STUB_NPM_EXACT_FILE="$T/npm-exact.txt"
export STUB_NPM_VERSION="2.0.0" RELEASE_CI_WAIT="$T/bin/ci-wait-stub" RELEASE_NPM_WAIT_SECONDS=1
printf '1.9.9' >"$STUB_NPM_LATEST_FILE"; printf '2.0.0' >"$STUB_NPM_EXACT_FILE"
cat >"$T/manifest-npm.json" <<'JSON'
{"repos": [{"name": "fx", "slug": "example/fx", "path": "repo", "default_branch": "main"}],
 "tracks": {"npmt": {"repo": "fx", "expect_version": "default_branch_version",
   "verify": [{"name": "npm latest", "kind": "npm_version", "package": "vskill", "repo": "example/fx", "workflow": "npm-release.yml"}]}},
 "groups": {"all": ["npmt"]}}
JSON
run_npm() { RELEASE_MANIFEST="$T/manifest-npm.json" bash "$RELEASE_SH" verify npmt --version 2.0.0 >"$T/npm.json" 2>/dev/null && echo 0 || echo $?; }
npm_row() { jq -r '.checks[0].status' "$T/npm.json"; }
export STUB_CI_WAIT_RC=2; r="$(run_npm)"
check "npm: publish run still running is pending, not a failure" "2|pending" "$r|$(npm_row)"
export STUB_CI_WAIT_RC=1; r="$(run_npm)"
check "npm: a failed publish run fails verify" "1|fail" "$r|$(npm_row)"
export STUB_CI_WAIT_RC=0 STUB_CI_WAIT_SET_LATEST=1; r="$(run_npm)"
check "npm: publish run done and latest moved passes" "0|pass" "$r|$(npm_row)"
printf '1.9.9' >"$STUB_NPM_LATEST_FILE"; export STUB_CI_WAIT_SET_LATEST=0; r="$(run_npm)"
check "npm: publish run done but latest still stale fails" "1|fail" "$r|$(npm_row)"
unset RELEASE_CI_WAIT

printf '\n%d passed, %d failed\n' "$PASSES" "$FAILS"
[ "$FAILS" -eq 0 ]
