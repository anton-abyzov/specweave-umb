"""Offline inspection of a matched pair, before signing or accessing any device."""
import csv
from hashlib import sha256
from pathlib import Path
import re
import subprocess
import sys
from zipfile import ZipFile

LAB = "com.specwithcode.android.fleetlab"


def require(ok, reason):
    if not ok:
        raise ValueError(reason)


def inspect_apk(path):
    def dump(*args):
        return subprocess.check_output(["aapt", "dump", *args], text=True, timeout=30)

    badging = dump("badging", path)
    require(badging.startswith(f"package: name='{LAB}' "), "Unexpected application ID")
    require("application-debuggable" not in badging, "Debug build")
    require(re.search(r"^native-code: .*'armeabi-v7a'", badging, re.M), "Missing 32-bit ARM")
    code = int(re.search(r"versionCode='(\d+)'", badging)[1])
    require(code >= 14, "Version below release")
    manifest = dump("xmltree", path, "AndroidManifest.xml")
    schemes = re.findall(r'android:scheme\(\w+\)="([^"]+)"', manifest)
    require(set(schemes) == {"fleetlab-" + s for s in ("clerk", "studio", "studio-dev", "specwithcode")}, "Scheme conflict")
    providers = re.findall(r'android:authorities\(\w+\)="([^"]+)"', manifest)
    require(providers and all(item.startswith(LAB + ".") for item in providers), "Authority conflict")
    # Resource shrinking shortens the XML path. Resolve the ID actually referenced by the activity.
    shortcut_id = re.search(r'"android.app.shortcuts".*\n\s+A: android:resource\(\w+\)=@(\w+)', manifest)[1]
    resources = dump("--values", "resources", path)
    resource_path = re.search(r'resource ' + re.escape(shortcut_id) + r' [^\n]+:xml/shortcuts: t=.*\n\s+\(string\d+\) "([^"]+)"', resources)[1]
    shortcuts = dump("xmltree", path, resource_path)
    targets = re.findall(r'android:targetPackage\(\w+\)="([^"]+)"', shortcuts)
    require(targets == [LAB] * 3, "Shortcut escapes the lab")
    with ZipFile(path) as archive:
        require(archive.testzip() is None, "Corrupt archive")
        dex = archive.read("classes.dex")
        for label in ("PersiFleetLab", "first-draw", "row-draw", "chat-draw", "rows-model", "eighteen"):
            require(label.encode() in dex, "Missing " + label)
        profile = archive.read("assets/dexopt/baseline.prof")
        require(profile.startswith(b"pro\x00"), "Invalid ART profile")
    return dict(package=LAB, version_code=code, abi="armeabi-v7a", schemes=len(schemes), providers=len(providers),
                shortcuts=len(targets), xml_sha256=sha256((manifest+shortcuts).encode()).hexdigest(),
                dex_bytes=len(dex), dex_sha256=sha256(dex).hexdigest(), profile_bytes=len(profile),
                apk_bytes=path.stat().st_size, unsigned_sha256=sha256(path.read_bytes()).hexdigest())


if __name__ == "__main__":
    before, after = (inspect_apk(Path(path)) for path in sys.argv[1:])
    for k in ("version_code", "xml_sha256"):
        require(before[k] == after[k], "Unmatched " + k)
    require(before["dex_sha256"] != after["dex_sha256"], "Identical code")
    writer = csv.DictWriter(sys.stdout, fieldnames=["side", *before], lineterminator="\n")
    writer.writeheader()
    writer.writerow(dict(side="before", **before))
    writer.writerow(dict(side="after", **after))
