"""Run a signed isolated lab package only after the owner and QA both release the phone."""
import argparse
import csv
import hashlib
import os
from pathlib import Path
import re
import subprocess as sp
import sys
import time
from contextlib import contextmanager
from statistics import median
from math import ceil
from lab_apk import LAB, inspect_apk

COMPONENT = LAB + "/com.specwithcode.android.MainActivity"
RELEASE = "com.specwithcode.android"
FIELDS = "side mode run model sdk abi temp_tenths first_draw_ms row_ms half_ms eighteen_ms all_ms cpu_ms open_ms chat_ms resume_ms pss_kb".split()
HERE = Path(__file__).resolve().parent


def require(condition, message):
    if not condition:
        raise RuntimeError(message)


def output(*args, **kw):
    return sp.check_output(args, timeout=kw.pop("timeout", 30), text=True, **kw).strip()


def adb(*args, **kw):
    return output("adb", "-s", opt.serial, *args, **kw)


def shell(*args):
    return adb("shell", *args)


def number(pattern, text):
    match = re.search(pattern, text)
    require(match, "Missing field " + pattern)
    return int(match.group(1))


def inspect():
    # Reject an unrelated, downgraded, debug, unsigned or wrongly targeted artifact.
    apk = inspect_apk(opt.apk)
    with (HERE.parent / "measurements/lab-apk.csv").open() as f:
        expected = next(r for r in csv.DictReader(f) if r["side"] == opt.side)
    for key in ("version_code", "dex_sha256", "xml_sha256"):
        require(str(apk[key]) == expected[key], "Wrong lab build or benchmark arm: " + key)
    cert = output("apksigner", "verify", "--print-certs", opt.apk)
    require("Signer #1 certificate SHA-256 digest: " + opt.certificate.lower() in cert.splitlines(), "Signer mismatch")
    require(opt.serial and adb("get-state") == "device", "Operator-selected device is unavailable")
    model, sdk, abi = [shell("getprop", "ro." + prop) for prop in ("product.model", "build.version.sdk", "product.cpu.abi")]
    require(model == "M2006C3LG" and shell("getprop", "ro.product.device") == "dandelion"
            and sdk == "29" and abi == "armeabi-v7a", "Unexpected device")
    installed = shell("pm", "list", "packages", RELEASE).splitlines()
    require("package:" + RELEASE in installed, "Missing release")
    code = apk["version_code"]
    for package in (RELEASE, LAB):
        if "package:" + package in installed:
            current = number(r"versionCode=(\d+)", shell("dumpsys", "package", package))
            require(code >= current >= 14, "Check release version and version code")
    return dict(model=model, sdk=sdk, abi=abi, side=opt.side)


@contextmanager
def peers(silent):
    log = opt.output / ("silent.http" if silent else "regular.http")
    created = []
    with log.open("w") as stream:
        args = [sys.executable, "-B", HERE/"fleet.py", opt.repo]
        if silent:
            args.extend(["--hang", "18"])
        server = sp.Popen(args, stdout=stream, stderr=stream)
        try:
            limit = time.monotonic() + 20
            while "19 listeners ready" not in log.read_text():
                require(time.monotonic() < limit and server.poll() is None, "Check the peer log")
                time.sleep(.1)
            for port in range(43190, 43209):
                endpoint = f"tcp:{port}"
                adb("reverse", "--no-rebind", endpoint, endpoint)
                created.append(endpoint)
            yield
        finally:
            for endpoint in created:
                sp.run(["adb", "-s", opt.serial, "reverse", "--remove", endpoint], timeout=10, check=False)
            server.terminate()
            server.wait(timeout=10)


def focused(package=LAB):
    expected = re.compile(r"(?:^|\s)" + re.escape(package) + "/")
    return any(expected.search(line) for line in shell("dumpsys", "window").splitlines()
               if "mCurrentFocus=" in line)


def require_home():
    launcher = shell("cmd", "package", "resolve-activity", "--brief",
                     "-a", "android.intent.action.MAIN", "-c", "android.intent.category.HOME")
    top = launcher.splitlines()[-1] if launcher else ""
    package, separator, _ = top.partition("/")
    require(separator and package not in (LAB, RELEASE, "android") and focused(package),
            "Home screen is not in front. Leave the phone alone.")


def shot(name):
    require(focused(), "Lab is out of focus")
    data = sp.check_output(["adb", "-s", opt.serial, "exec-out", "screencap", "-p"], timeout=15)
    require(focused() and data.startswith(b"\x89PNG"), "Screen changed during capture")
    (opt.output / (name + ".png")).write_bytes(data)


def open_lab(link=None):
    args = ["am", "start", "-W", "-n", COMPONENT]
    if link:
        args += ["-a", "android.intent.action.VIEW", "-d", "specwithcode://" + link]
    else:
        args += ["-a", "android.intent.action.MAIN", "-c", "android.intent.category.LAUNCHER"]
    result = shell(*args)
    require("Status: ok" in result, result)


def marks(path, pid, labels, resumed=False):
    deadline = time.monotonic() + 105
    while True:
        raw = adb("logcat", "-d", "-v", "raw", "--pid=" + pid, "-s", "PersiFleetLab:I")
        path.write_text(raw + "\n")
        events = {}
        for label, ms, cpu in re.findall(r"^([a-z-]+) (\d+) (\d+)$", raw, re.M):
            if label == "resume":
                events = {}
            events[label] = (int(ms), int(cpu))
        if labels <= events.keys() and ("resume" in events) == resumed:
            return events
        require(time.monotonic() < deadline and shell("pidof", LAB) == pid,
                f"Check {path}. Missing {labels - events.keys()}")
        time.sleep(.65)


def emit(row):
    path = opt.output / "device.csv"
    new_file = not path.exists()
    with path.open("a") as f:
        writer = csv.DictWriter(f, fieldnames=FIELDS, lineterminator="\n")
        if new_file:
            writer.writeheader()
        writer.writerow(row)
    print(row, flush=True)


def launch(info, run, mode):
    print("Starting", mode, run, flush=True)
    temp = number(r"temperature: (\d+)", shell("dumpsys", "battery"))
    stem = opt.output / (mode + str(run))
    if mode == "warmup":
        require_home()
    else:
        require(focused(), "The lab lost focus between trials")
    shell("am", "force-stop", LAB)
    start = time.monotonic()
    open_lab()
    pid = shell("pidof", LAB)
    require(pid.isdigit(), "No unique lab process")
    silent = mode == "silent"
    labels = {"first-draw", "row-draw", "half", "eighteen" if silent else "all"}
    # Open at a fixed offset even if the last peer is still joining.
    marks(stem.with_suffix(".start"), pid, {"first-draw"})
    time.sleep(max(0, start + 20 - time.monotonic()))
    require(focused(), "Unexpected foreground app")
    if mode == "warmup":
        shot("list")
    open_lab("thread/lab-0/thr_1")
    events = marks(stem.with_suffix(".log"), pid, labels | {"open", "chat-draw"})
    if mode != "warmup":
        require("provisioned" not in events, "First provisioning is a separate sample")
    require(not silent or "all" not in events, "Silent machine counted as fresh")
    elapsed = lambda k: events[k][0] if k in events else ""
    chat = elapsed("chat-draw") - elapsed("open")
    require(chat >= 0, "Previous session still visible")
    mem = shell("dumpsys", "meminfo", pid)
    stem.with_suffix(".mem").write_text(mem)
    pss = number(r"TOTAL(?: PSS:)?\s+(\d+)", mem)
    common = dict(info, run=run, temp_tenths=temp)
    emit(dict(common, mode=mode, first_draw_ms=elapsed("first-draw"), row_ms=elapsed("row-draw"),
              half_ms=elapsed("half"), eighteen_ms=elapsed("eighteen"), all_ms=elapsed("all"),
              cpu_ms=events["eighteen" if silent else "all"][1], open_ms=elapsed("open"), chat_ms=chat, pss_kb=pss))
    if mode == "cold" and run == 1:
        shot("chat")
    require(focused(), "The lab lost focus after chat")
    open_lab("home")
    if mode == "cold" and run == 1:
        require(focused(), "Unexpected focus before backgrounding")
        shell("am", "start", "-W", "-a", "android.intent.action.MAIN", "-c", "android.intent.category.HOME")
        time.sleep(45)
        require_home()
        require(shell("pidof", LAB) == pid, "Process lost while backgrounded")
        open_lab()
        after = marks(stem.with_suffix(".resume"), pid, {"resume", "all"}, True)
        emit(dict(common, mode="resume", resume_ms=after["all"][0] - after["resume"][0]))


def main():
    os.umask(0o077)
    info = inspect()
    require_home()
    print("Lab preflight passed", info, flush=True)
    opt.output.mkdir(parents=True, exist_ok=False)
    (opt.output / "artifact.sha256").write_text(hashlib.sha256(opt.apk.read_bytes()).hexdigest() + "\n")
    if opt.already_installed:
        path = shell("pm", "path", LAB)
        require(path.startswith("package:/data/app/" + LAB + "-") and path.endswith("/base.apk"), "Unexpected lab path")
        require(shell("sha256sum", path[8:]).split()[0] == hashlib.sha256(opt.apk.read_bytes()).hexdigest(), "Installed lab differs")
    else:
        result = adb("install", "-r", str(opt.apk), timeout=120)
        require("Success" in result, result)
    print("Lab ready", flush=True)
    # Install in place. Never clear data, reset compilation state, or run instrumentation.
    with peers(False):
        launch(info, 0, "warmup")
        for run in range(1, opt.runs + 1):
            launch(info, run, "cold")
    with peers(True):
        launch(info, 1, "silent")
    shell("am", "force-stop", LAB)
    with (opt.output / "device.csv").open() as f:
        cold = [r for r in csv.DictReader(f) if r["mode"] == "cold"]
    for k in ("first_draw_ms", "row_ms", "all_ms", "cpu_ms", "open_ms", "chat_ms", "pss_kb"):
        values = sorted(int(r[k]) for r in cold)
        print(k, "median", median(values), "p90", values[ceil(.9*len(values))-1])


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--owner-handoff-confirmed", action="store_true", required=True)
    parser.add_argument("--qa-release-confirmed", action="store_true", required=True)
    parser.add_argument("--already-installed", action="store_true")
    parser.add_argument("--serial", required=True)
    parser.add_argument("--certificate", required=True, help="Confirmed release SHA-256 certificate digest")
    parser.add_argument("--side", choices=["before", "after"], required=True)
    parser.add_argument("--apk", type=Path, required=True)
    parser.add_argument("--repo", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--runs", type=int, default=10)
    opt = parser.parse_args()
    require(opt.runs >= 1 and re.fullmatch("[0-9a-fA-F]{64}", opt.certificate), "Check run settings")
    main()
