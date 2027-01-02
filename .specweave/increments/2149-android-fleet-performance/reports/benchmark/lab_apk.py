"""Offline inspection of the unsigned inputs and isolated test-signed builds."""
import csv
from hashlib import sha256
from pathlib import Path
import re
import subprocess
import sys
from zipfile import ZipFile

LAB = "com.specwithcode.android.fleetlab"
MEASUREMENTS = Path(__file__).resolve().parent.parent / "measurements"
PRODUCTION_SIGNER = "0db254db3bf5863834ad9805cd6fe4b9aa14b9fe6710c766664b1ed174c39150"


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
    require("sharedUserId" not in manifest, "Lab must use its own UID")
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
                apk_bytes=path.stat().st_size, apk_sha256=sha256(path.read_bytes()).hexdigest())


def pair(name):
    with (MEASUREMENTS / name).open() as f:
        rows = list(csv.DictReader(f))
    require(len(rows) == 2 and {r["side"] for r in rows} == {"before", "after"}, "Invalid build pair")
    return {r["side"]: r for r in rows}


def checked_pair():
    source = pair("lab-apk.csv")
    signed = pair("lab-signed.csv")
    require(len({r["signer_sha256"] for r in signed.values()}) == 1, "Unmatched lab certificates")
    require(len({r["signed_sha256"] for r in signed.values()}) == 2, "Identical signed builds")
    for side, row in signed.items():
        require(all(row[k] == source[side][k] for k in ("package", "version_code", "abi", "unsigned_sha256")),
                "Signed evidence does not match the unsigned input")
        require(row["package"] == LAB and row["version_code"] == "14" and row["abi"] == "armeabi-v7a",
                "Unexpected lab package, version or ABI")
        require(row["verified_api"] == "29" and row["schemes"] == "v2+v3" and int(row["unchanged_entries"]) > 0,
                "Incomplete signature evidence")
        require(all(re.fullmatch("[0-9a-f]{64}", row[k]) for k in ("signed_sha256", "unsigned_sha256", "signer_sha256")),
                "Invalid digest")
        require(row["signer_sha256"] != PRODUCTION_SIGNER, "Production signer forbidden for lab use")
    return source, signed


def verify_signed(path, side):
    source, signed = checked_pair()
    apk = inspect_apk(path)
    for key in ("version_code", "dex_sha256", "xml_sha256"):
        require(str(apk[key]) == source[side][key], "Wrong lab build or benchmark arm: " + key)
    expected = signed[side]
    require(apk["apk_sha256"] == expected["signed_sha256"] and str(apk["apk_bytes"]) == expected["signed_bytes"],
            "Unrecognized signed APK")
    result = subprocess.check_output(["apksigner", "verify", "--min-sdk-version", "29", "--max-sdk-version", "29",
                                      "--verbose", "--print-certs", path], text=True, timeout=30)
    require("Number of signers: 1" in result.splitlines() and
            "Signer #1 certificate SHA-256 digest: " + expected["signer_sha256"] in result.splitlines(),
            "Isolated lab signer mismatch")
    return signed


if __name__ == "__main__":
    before, after = (inspect_apk(Path(path)) for path in sys.argv[1:])
    for k in ("version_code", "xml_sha256"):
        require(before[k] == after[k], "Unmatched " + k)
    require(before["dex_sha256"] != after["dex_sha256"], "Identical code")
    for record in (before, after):
        record["unsigned_sha256"] = record.pop("apk_sha256")
    writer = csv.DictWriter(sys.stdout, fieldnames=["side", *before], lineterminator="\n")
    writer.writeheader()
    writer.writerow(dict(side="before", **before))
    writer.writerow(dict(side="after", **after))
