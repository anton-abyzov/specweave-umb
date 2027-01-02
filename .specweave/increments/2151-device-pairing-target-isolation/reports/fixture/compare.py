"""Check exactly what changed in the rebased PR. Run from the umbrella root."""
from pathlib import Path
import json
import subprocess

app = Path("repositories/anton-abyzov/specwithcode")
old_base = "02e6cbebe9b47d42d3bd998b0fdddef5dfb3278c"
old = "444dc80b60e4bd426e9f6c44bcba3827f206cab2"
new_base = "949feffa9afceb0dcc127c2a2a8d146030ad915d"
new = "4b51d649e1b05fd2cd5157804ee81d7763d36914"


def git(*args):
    return subprocess.check_output(["git", "-C", app, *args])


names = git("diff", "--name-only", old_base, old).decode().splitlines()
assert names == git("diff", "--name-only", new_base, new).decode().splitlines()
assert len(names) == 10
assert git("merge-base", new, new_base).decode().strip() == new_base
proof = {"prior": old, "base": new_base, "current": new, "identicalFiles": {}}
for name in names:
    if name != "CHANGELOG.md":
        entry = git("ls-tree", old, name)
        assert entry == git("ls-tree", new, name), name
        mode, _, blob = entry.decode().split("\t")[0].split()
        proof["identicalFiles"][name] = {"mode": mode, "blob": blob}
        continue
    line = next(line for line in git("show", old + ":" + name).splitlines()
                if line.startswith(b"- **Device approval prompts stay"))
    for base, head in [(old_base, old), (new_base, new)]:
        changed = git("show", head + ":" + name)
        assert changed.count(line) == 1
        assert changed.replace(line + b"\n\n", b"", 1) == git("show", base + ":" + name)
    proof["changelog"] = "Preserved all upstream entries and added the original approval note once."
print(json.dumps(proof, indent=2))
