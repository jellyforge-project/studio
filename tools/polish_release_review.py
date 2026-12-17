"""Read-only release review: no deletion, staging or publishing."""
from pathlib import Path
import subprocess, zipfile, hashlib
root=Path(__file__).resolve().parents[1]
archive=root/'docs/JellyForge-offline.zip'
if archive.is_file():
    with zipfile.ZipFile(archive) as z:
        assert z.testzip() is None, 'Offline archive corrupt'
        assert z.read('studio.html')==(root/'docs/studio.html').read_bytes(), 'Offline HTML is stale; rebuild'
        print('PASS: offline HTML matches current build; ZIP integrity OK')
        for name in z.namelist(): print('  ',name)
    print('SHA-256:',hashlib.sha256(archive.read_bytes()).hexdigest())
else: print('BLOCKER: existing offline ZIP missing')
print('\nReview working files (do not use git add .):')
subprocess.run(['git','status','--short','--untracked-files=all'],cwd=root,check=False)
print('\nKeep local installers, backups, private tools and extra source ZIPs out of release commits. Review each path before staging or moving it.')
