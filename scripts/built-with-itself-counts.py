#!/usr/bin/env python3
"""Counts for the "Built with itself" copy on spec-weave.com/code and the home page.

Usage (from the umbrella root, gh signed in):
  python3 -I scripts/built-with-itself-counts.py 2026-10-09 <today> [thread-prs.jsonl ...]

The card is cumulative from October 9, 2026. Pull requests up to November 7 were merged in the
old private development repository and cannot be recounted, so they are a fixed baseline taken
from the README (anton-abyzov/specwithcode PR #32): 1,393 merged, 169 release, at least 418 linked
to worker threads (278 Claude Code, 127 Codex, 13 GitHub Copilot). With a start on or before
November 7, PRs in the public repository are counted from November 8 and added to that baseline,
so November 7 counts once. Specs are recounted over the whole window.

Prints:
  - specs: increments in the public umbrella origin/main whose metadata "created" date is in the
    window and that name the app (metadata "repositories", else spec.md/tasks.md/plan.md mention
    anton-abyzov/specwithcode or apps/<server|web|desktop|mobile|ios|android>/); renumbered
    copies with the same slug count once. "completed" is the status today.
  - merged PRs in anton-abyzov/specwithcode merged in the window (UTC dates), and how many came
    from release/ branches.
  - thread-linked PRs: merged PRs in the window that a SpecWithCode thread links in the app's own
    records. Pass one JSONL file per machine, each made on that machine with:
      C=/Applications/SpecWithCode.app/Contents/Resources/cli/specwithcode
      "$C" db query "SELECT t.thread_id t, default_provider p, json_extract(je.value,'$.number') n,
        json_extract(je.value,'$.snapshot.mergedAt') m FROM orchestration_v2_projection_threads t,
        json_each(json_extract(t.payload_json,'$.pullRequests')) je
        WHERE json_extract(je.value,'$.repository') IN ('anton-abyzov/specwithcode','anton-abyzov/persi')" > <machine>.jsonl
    This is a floor: deleted threads, machines you did not pass, and history older than a
    machine's records are missing. Say "at least" in the copy.
Then edit docs-site/src/components/code/BuiltWithItself.tsx, src/pages/code.tsx,
src/pages/index.tsx, the 8 i18n/*/code.json files and src/__tests__/code-landing.test.ts.
"""
import collections, glob, io, json, os, re, subprocess, sys, tarfile

start, end, files = sys.argv[1], sys.argv[2], sys.argv[3:]
umb = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

subprocess.run(["git", "-C", umb, "fetch", "-q", "origin", "main"], check=True)
tar = subprocess.run(["git", "-C", umb, "archive", "origin/main", ".specweave/increments"], check=True, capture_output=True).stdout
app = re.compile(r"anton-abyzov/(?:specwithcode|persi)(?![\w-])|apps/(server|web|desktop|mobile|ios|android)/")
folders = collections.defaultdict(dict)
with tarfile.open(fileobj=io.BytesIO(tar)) as t:
    for m in t.getmembers():
        parts = m.name.split("/")
        if not m.isfile() or parts[-1] not in ("metadata.json", "spec.md", "tasks.md", "plan.md"):
            continue
        folder = parts[-2]
        if not re.match(r"\d+-", folder):
            continue
        folders["/".join(parts[:-1])][parts[-1]] = t.extractfile(m).read().decode("utf-8", "ignore")
rank = {"completed": 3, "abandoned": 2}
by_slug = {}
for path, f in folders.items():
    try:
        meta = json.loads(f.get("metadata.json", ""))
    except ValueError:
        continue
    if not (start <= (meta.get("created") or "")[:10] <= end):
        continue
    text = " ".join(meta.get("repositories") or []) or (f.get("spec.md", "") + f.get("tasks.md", "") + f.get("plan.md", ""))
    if not app.search(text.lower()):
        continue
    slug, status = os.path.basename(path).split("-", 1)[1], meta.get("status")
    if slug not in by_slug or rank.get(status, 0) > rank.get(by_slug[slug], 0):
        by_slug[slug] = status
print(f"specs: {len(by_slug)} ({sum(s == 'completed' for s in by_slug.values())} completed)")

out = subprocess.run(["gh", "pr", "list", "-R", "anton-abyzov/persi", "--state", "merged", "--limit", "10000",
                      "--json", "number,mergedAt,headRefName"], check=True, capture_output=True, text=True).stdout
BASE_END = "2026-11-07"
base = start <= BASE_END
pr_start = "2026-11-08" if base else start
prs = {p["number"]: p for p in json.loads(out) if pr_start <= p["mergedAt"][:10] <= end}
rel = sum(p["headRefName"].startswith("release/") for p in prs.values())
if base:
    print(f"merged PRs: {1393 + len(prs)} ({169 + rel} release) = baseline 1,393 + {len(prs)} public from {pr_start}")
else:
    print(f"merged PRs: {len(prs)} ({rel} release)")

names = {"claudeAgent": "Claude Code", "codex": "Codex", "acpRegistry_devin": "Devin"}
linked, threads = {}, set()
for path in files:
    for line in open(path):
        r = json.loads(line)
        # m (the merge time the thread saw) must match GitHub's, so a number from the old
        # development repository never counts as a public pull request.
        if r.get("n") in prs and r.get("m") == prs[r["n"]]["mergedAt"]:
            threads.add(r.get("t"))
            p = r.get("p") or ""
            linked.setdefault(r["n"], names.get(p, "GitHub Copilot" if "copilot" in p else p))
if files:
    by = collections.Counter(linked.values())
    if base:
        by.update({"Claude Code": 278, "Codex": 127, "GitHub Copilot": 13})
        print(f"thread-linked PRs: at least {418 + len(linked)} = baseline 418 + {len(linked)} public from {len(threads)} threads")
    else:
        print(f"thread-linked PRs: at least {len(linked)} from {len(threads)} threads")
    print("  by agent:", dict(by.most_common()))
