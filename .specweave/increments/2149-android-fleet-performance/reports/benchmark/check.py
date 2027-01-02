"""Validate the range index, CPU benchmark, and (only on request) physical measurements."""
import argparse
import csv
import json
from math import ceil
from pathlib import Path
import re
from statistics import median
from lab_apk import checked_pair, verify_signed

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
        require(x["mechanism"].strip() and x["persi_assessment"].strip(), "Missing assessment")
        require(x["link"] == "https://github.com/pingdotgg/t3code/pull/" + x["pr"], "Unexpected link")
    page = (changes / "phone.html").read_text()
    match = re.search(r"^const trials=(.*?), changes=(.+);$", page, re.M)
    require(match, "Missing interactive comparison data")
    rows = json.loads(match[2])
    expected = [[x[k] for k in ("pr", "comparison", "mechanism", "persi_assessment")] for x in selected]
    require(len({x[0] for x in rows}) == 288 and sorted(rows) == sorted(expected), "Stale interactive comparisons")
    charts = []
    for name in ("jvm-review.csv", "jvm.csv"):
        samples = read(base / "measurements" / name)
        charts.append([list(stats([x for x in samples if x["side"] == side], field, 1000000))
                       for field in ("cpu_ns", "wall_ns") for side in ("before", "after")])
    require(json.loads(match[1]) == charts, "Stale chart values")
    print(f"{len(inventory)} commits. {len(selected)} selected changes across {len(groups)} comparisons.")


def stats(rows, metric, unit=1):
    values = sorted(int(x[metric]) / unit for x in rows)
    require(len(values) >= 10 and values[0] >= 0, "Missing samples for " + metric)
    return median(values), values[ceil(0.9 * len(values)) - 1]


def cpu(filename):
    print(filename)
    data = read(base / "measurements" / filename)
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
    repeated = read(base / "measurements/protocol-review.csv")
    require(all(x["default_landing"] == "list" for x in repeated) and
            [{k:v for k,v in x.items() if k != "default_landing"} for x in repeated] == observed,
            "Repeat protocol or list selection differs")
    review = read(base / "measurements/review-tests.csv")
    after = [x for x in review if x["phase"] == "after"]
    require(sum(int(x["tests"]) for x in after) == 174 and len(after) == 6 and
            all(int(x[k]) == 0 for x in after for k in ("failures", "errors", "skipped")), "Review run")
    require(any(x["phase"] == "before" and x["failures"] == "1" and "expected:<Paused> but was:<Planned>" in x["detail"]
                for x in review), "Missing clock reproduction")
    print("167 initial tests, marker regression, 2 protocol scenarios and 174 follow-up tests verified.")


def physical():
    path = base / "measurements/device.csv"
    require(path.is_file(), "No physical device results are recorded")
    rows = read(path)
    _, signed = checked_pair()
    require(all(r["side"] in signed and r["signed_sha256"] == signed[r["side"]]["signed_sha256"]
                for r in rows), "Samples must identify the signed build for their side")
    require(len({r["model"] for r in rows}) == 1 and all(r["abi"] == "armeabi-v7a" and r["sdk"] == "29" for r in rows), "Device mismatch")
    for side in ("before", "after"):
        samples = [r for r in rows if r["side"] == side and r["mode"] == "cold"]
        require(len({r["run"] for r in samples}) == len(samples) >= 10, "Need ten distinct cold runs")
        for metric in ("first_draw_ms", "row_ms", "all_ms", "cpu_ms", "open_ms", "chat_ms"):
            p50, p90 = stats(samples, metric)
            print(f"{side} {metric} median {p50:.1f} ms, p90 {p90:.1f} ms")
        delays = [int(row["open_ms"]) - 20000 for row in samples]
        print(f"{side} chat request offset from target, range {min(delays)} to {max(delays)} ms")
        for mode, metric in (("resume", "resume_ms"), ("silent", "eighteen_ms"), ("silent", "chat_ms")):
            values = [int(r[metric]) for r in rows if r["side"] == side and r["mode"] == mode]
            require(values and min(values) >= 0, "Missing " + mode + " " + metric)
            print(f"{side} {mode} n={len(values)} {metric} median {median(values):.1f} ms")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--device-results", action="store_true")
    parser.add_argument("--signed-dir", type=Path, help="Verify the local APK pair offline")
    args = parser.parse_args()
    audit()
    cpu("jvm.csv")
    cpu("jvm-review.csv")
    correctness()
    checked_pair()
    print("Two matching input records and an isolated test signer verified in the offline records.")
    if args.signed_dir:
        for side in ("before", "after"):
            verify_signed(args.signed_dir / ("fleetlab-" + side + ".apk"), side)
        print("Both signed files match the lab manifests, build hashes and API 29 test signer.")
    if args.device_results:
        physical()
