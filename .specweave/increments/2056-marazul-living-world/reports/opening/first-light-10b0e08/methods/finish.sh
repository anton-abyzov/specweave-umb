set -eu
e=$(cd "$(dirname "$0")" && pwd)
p=$1; shift
test "$(git rev-parse HEAD)" = "$(cat "$p/revision")"
python3 -B "$e/gather.py" first integration patrol gl gl2 "$@"
python3 -B "$e/bind.py" "$p"
python3 -B "$e/prep.py" "$p"
python3 -B "$e/pack.py" "$p"
python3 -B "$e/workflow.py" "$p"
python3 -B "$e/audit.py" "$p"
python3 -B "$e/models.py" "$p" "$e/$(git rev-parse HEAD)-first/dist"
python3 -B "$e/report.py" "$p"
python3 -B "$e/page.py" "$p"
python3 -B "$p/validate_frame.py"
python3 -B "$e/seal.py" "$p"
python3 -B "$p/verify.py" "$e/$(git rev-parse HEAD)-first/dist"
