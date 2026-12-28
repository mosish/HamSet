"""Pack only runtime files and verify that the playback tree is complete."""
import json,zipfile
from pathlib import Path
base=Path(__file__).resolve().parent
assets=json.loads((base/'hd.assets.json').read_text())
files='index.html sw.js manifest.webmanifest icon180.png icon192.png icon512.png'.split()
for key in assets:
    files.extend([f'media/hd/{key}.mp4',f'media/hamset-hd/{key}.webp'])
html=(base/'index.html').read_text(encoding='utf-8')
if 'media/planfit/' in html or 'planfit.ai/en/exercise' in html or 'const offlineHD=' not in html:
    raise ValueError('Rebuild before packaging')
with zipfile.ZipFile(base.parent/'HamSet-HD-PWA.zip','w') as bundle:
    for name in files:bundle.write(base/name,name)
with zipfile.ZipFile(base.parent/'HamSet-HD-PWA.zip') as bundle:
    assert len(bundle.namelist())==len(files) and bundle.testzip() is None
print(len(files),'runtime files verified')
