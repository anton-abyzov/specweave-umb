"""Check reviewed revisions, hosted gates, merge receipts and the removal ledger."""
import json
from pathlib import Path
import subprocess

reports = Path(__file__).resolve().parent
ledger = (reports / 'audit.md').read_text()
assert sum(line.startswith('- `') for line in ledger.splitlines()) == 25
for repo, number, revision, merge, count in [
    ('specweave', 2410, '8915482d2', '9890cff98', 8),
    ('vskill', 294, 'a5fc9150', '9959489ad', 15),
    ('vskill-platform', 261, '0231c7bf', '5579d28f', 9),
]:
    data = json.loads(subprocess.check_output([
        'gh', 'pr', 'view', str(number), '-R', 'anton-abyzov/' + repo,
        '--json', 'state,headRefOid,mergeCommit,statusCheckRollup,files',
    ]))
    assert data['state'] == 'MERGED'
    assert data['headRefOid'].startswith(revision)
    assert data['headRefOid'] in (reports / 'review.md').read_text()
    assert data['mergeCommit']['oid'].startswith(merge)
    assert all(f['path'].endswith('.test.ts') for f in data['files'])
    checks = data['statusCheckRollup']
    assert len(checks) >= count and all(c.get('conclusion') == 'SUCCESS' for c in checks)
    print(repo, number, merge, len(checks), 'green checks')
