"""Verify the original 1958 requirements and their task assignments after grouping."""
import json
from pathlib import Path
import re
import subprocess

REPORTS = Path(__file__).resolve().parent
INC = REPORTS.parent
BASE = "1628ee458228ef890355ab07732264733b121dfb"


def original(name):
    relative = (INC / name).relative_to(INC.parents[2])
    return subprocess.check_output(
        ["git", "show", f"{BASE}:{relative.as_posix()}"], cwd=INC, text=True
    )


def require(ok, detail):
    if not ok:
        raise SystemExit(f"Acceptance check failed: {detail}")


def tasks(spec):
    matches = re.findall(
        r"^### (T-\d+) [^\n]+\n- AC: (.*?) \| Files:", spec, re.MULTILINE
    )
    require(len(matches) == len(dict(matches)) == 34, "task count or duplicate")
    return {task: codes.split(", ") for task, codes in matches}


def check(spec):
    old = original("spec.md")
    proof = original("reports/verify-original.json")
    require((REPORTS / "verify-original.json").read_text() == proof, "original report")
    baseline = {ac["id"]: ac["tasks"] for ac in json.loads(proof)["acs"]["items"]}
    details = dict(re.findall(r"^- \[ \] (AC-\d+[a-z]?): (.+)$", old, re.MULTILINE))
    require(len(details) == 31 and details.keys() == baseline.keys(), "original checks")
    rows = re.findall(
        r"^\| (AC-\d+[a-z]?) \| (AC-\d+) \| (T-[^|]+) \| (.+) \|$", spec, re.MULTILINE
    )
    require(len(rows) == 31 and {r[0] for r in rows} == details.keys(), "mapping rows")
    outcomes = re.findall(r"^- \[ \] (AC-\d+): .+$", spec, re.MULTILINE)
    require(len(outcomes) == 8 and set(outcomes) == {f"AC-{i}" for i in range(84, 92)},
            "outcome identifiers")
    require({r[1] for r in rows} == set(outcomes), "outcome coverage")

    old_tasks, new_tasks = tasks(old), tasks(spec)
    mapping = {}
    links = 0
    for code, outcome, task_list, text in rows:
        require(details[code] == text, f"{code} wording")
        expected = [t for t, codes in old_tasks.items() if code in codes]
        recorded = [t["id"] for t in baseline[code] if t["status"] == "done"]
        require(expected and expected == recorded == task_list.split(", "), f"{code} tasks")
        mapping[code] = outcome
        links += len(expected)
    require(links == 94, "link count")
    require(spec.split("## Acceptance Criteria")[0] == old.split("## Acceptance Criteria")[0],
            "scope or review policy")
    expected_tail = old.split("## Approach", 1)[1]
    for task, checks in old_tasks.items():
        groups = sorted({mapping[c] for c in checks})
        require(new_tasks.get(task) == groups, f"{task} outcome assignments")
        expected_tail = expected_tail.replace(
            "- AC: " + ", ".join(checks) + " | Files:",
            "- AC: " + ", ".join(groups) + " | Files:",
        )
        receipt = (REPORTS / f"task-{task}.txt").read_text()
        require(re.search(r"^# exit 0 ", receipt, re.MULTILINE), f"{task} exit status")
    require(spec.split("## Approach", 1)[1] == expected_tail, "approach, decisions or tasks")
    require((INC / "ledger.jsonl").read_text().startswith(original("ledger.jsonl")),
            "history of task evidence")
    print("Verified 31 original requirements, 94 task links, 34 successful receipts and 8 outcomes.")


if __name__ == "__main__":
    check((INC / "spec.md").read_text())
