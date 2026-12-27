set -euo pipefail
export S=/Users/anton/.specwithcode/m4/scratch/2026-12-25-tidebreak-campaign/release-d9081b5696 E=/Users/anton/.specwithcode/m4/evidence/tidebreak-scenes-d9081b5696 Y=/Users/anton/.specwithcode/m4/scratch/2026-12-25-tidebreak-yard YE=/Users/anton/.specwithcode/m4/evidence/tidebreak-yard-release-dec25 O=/Users/anton/.specwithcode/m4/scratch/2026-12-25-tidebreak-release
export L=/Users/anton/.specwithcode/m4/scratch/2026-12-25-tidebreak-campaign/lanes/first-visit
test -s "$S/REV"
REV=$(cat "$S/REV")
[[ "$REV" =~ ^[0-9a-f]{40}$ ]]
export REV
export PROD=https://tidebreak-run.anton-abyzov.workers.dev W=/Users/anton/.specwithcode/m4/scratch/2026-12-25-tidebreak-campaign/release-d9081b5696/site CI=1
unset TB_PRIVATE_DIR
cd /Users/anton/.specwithcode/m4/scratch/2026-12-25-tidebreak-campaign/release-d9081b5696
