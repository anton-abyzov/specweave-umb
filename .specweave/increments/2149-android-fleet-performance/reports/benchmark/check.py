"""Validate the range index, CPU benchmark, and (only on request) physical measurements."""
import argparse
import csv
from math import ceil
from pathlib import Path
import re
from statistics import median

base = Path(__file__).resolve().parent.parent


def read(path, separator=","):
    with path.open() as f:
        return list(csv.DictReader(f, delimiter=separator))


def require(condition, error):
    if not condition:
        raise SystemExit(error)


def audit():
    doc = (base / "upstream.md").read_text()
    changes = base / "changes"
    inventory = [x for p in sorted(changes.glob("range-*.tsv")) for x in read(p, "\t")]
    selected = read(changes / "comparisons.tsv", "\t")
    require(len(set(r["commit"] for r in inventory)) == len(inventory) == 12143, "Incomplete range")
    require(inventory[0]["commit"] == "c981e9cdfbea52a9abe9647219b6dcc5d1d59a18", "Wrong upstream tip")
    require(all(re.fullmatch("[a-f0-9]{40}", x["commit"]) for x in inventory), "Invalid hash")
    require(sum(bool(re.search("mobile|nitro|runtime|phone", x["signals"])) for x in inventory) == 2670, "Mobile count")
    require(sum(x["area"] == "other" for x in inventory) == 7738, "Screen count")
    def key(r):
        return (r["commit"], r["pr"], r["comparison"])
    indexed = {key(x) for x in inventory if x["comparison"]}
    groups = {x["comparison"] for x in selected}
    require(len(indexed) == 288 == len(selected) and {key(x) for x in selected} == indexed, "Index mismatch")
    require(len(groups) == 12 and all(re.search(r"^### \d+\. " + re.escape(g) + "$", doc, re.M) for g in groups), "Missing comparison")
    for x in selected:
        require(x["link"] == "https://github.com/pingdotgg/t3code/pull/" + x["pr"], "Unexpected link")
    print(f"{len(inventory)} commits. {len(selected)} selected changes across {len(groups)} comparisons.")


def stats(rows, metric, unit=1):
    values = sorted(int(x[metric]) / unit for x in rows)
    require(len(values) >= 10 and values[0] >= 0, "Missing samples for " + metric)
    return median(values), values[ceil(0.9 * len(values)) - 1]


def cpu():
    data = read(base / "measurements/jvm.csv")
    require(len(data) == 20, "Unexpected JVM run count")
    medians = []
    for side in ("before", "after"):
        sample = [x for x in data if x["side"] == side]
        require([int(r["round"]) for r in sample] == list(range(5,15)), "Wrong warmup or duplicate")
        for metric in ("cpu_ns", "wall_ns"):
            p50, p90 = stats(sample, metric, 1000000)
            print(f"{side} {metric[:-3]} median {p50:.3f} ms, p90 {p90:.3f} ms")
            if metric == "cpu_ns":
                medians.append(p50)
    require(0 < medians[1] <= .8 * medians[0], "CPU target missed")
    print(f"Median JVM preparation CPU down {100*(1-medians[1]/medians[0]):.2f}%")


def correctness():
    tests = read(base / "measurements/tests.csv")
    main = [r for r in tests if r["name"].startswith("com.specwithcode.sync.")]
    require(sum(int(r["tests"]) for r in main) == 167 and
            all(int(row[k]) == 0 for row in main for k in ("failures", "skipped", "errors")), "Focused suite")
    for side, failures in (("before", "1"), ("after", "0")):
        require(any(r["name"] == "secondSocketNeedsItsOwnMarker-" + side and r["failures"] == failures and
                    r["errors"] == r["skipped"] == "0" and r["tests"] == "1" for r in tests), "Marker regression")
    observed = read(base / "measurements/protocol.csv")
    for scenario, count in (("allPeers", 19), ("oneSilent", 18)):
        require(any(r["scenario"] == scenario and int(r["current"]) == count and int(r["threads"]) == 100 * count
                    and int(r["chat_rows"]) == 300 and int(r["shell_subscriptions"]) == count
                    and int(r["shell_requests"]) == count for r in observed), "Protocol " + scenario)
    print("167 focused tests, marker regression and 2 protocol scenarios verified.")


def physical():
    path = base / "measurements/device.csv"
    require(path.is_file(), "No physical device results are recorded")
    rows = read(path)
    require(len({r["model"] for r in rows}) == 1 and all(r["abi"] == "armeabi-v7a" and r["sdk"] == "29" for r in rows), "Device mismatch")
    for side in ("before", "after"):
        samples = [r for r in rows if r["side"] == side and r["mode"] == "cold"]
        require(len({r["run"] for r in samples}) == len(samples) >= 10, "Need ten distinct cold runs")
        for metric in ("first_draw_ms", "row_ms", "all_ms", "cpu_ms", "chat_ms"):
            p50, p90 = stats(samples, metric)
            print(f"{side} {metric} median {p50:.1f} ms, p90 {p90:.1f} ms")
        for mode, metric in (("resume", "resume_ms"), ("silent", "eighteen_ms"), ("silent", "chat_ms")):
            values = [int(r[metric]) for r in rows if r["side"] == side and r["mode"] == mode]
            require(values and min(values) >= 0, "Missing " + mode + " " + metric)
            print(f"{side} {mode} n={len(values)} {metric} median {median(values):.1f} ms")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--device-results", action="store_true")
    args = parser.parse_args()
    audit()
    cpu()
    correctness()
    if args.device_results:
        physical()
