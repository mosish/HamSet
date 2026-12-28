from pathlib import Path
import json,base64,re,subprocess
models=json.loads(Path('display.json').read_text())['models']
# Let esbuild's JS API resolve the platform binary, including on Windows.
engine=subprocess.check_output(['node', '-e',
    "require('esbuild').buildSync({entryPoints:['anatomy.mjs'],bundle:true,minify:true,format:'iife'})"
], encoding='utf-8') if models else ''

def uri(p,mime='image/jpeg'):
 return 'data:'+mime+';base64,'+base64.b64encode(Path(p).read_bytes()).decode()

icons={i:Path('node_modules/lucide-static/icons/'+i+'.svg').read_text() for i in 'calendar-days history settings user-round plus chevron-left chevron-right dumbbell clock-3 chart-no-axes-column play pencil repeat-2 target flame snowflake x check pause skip-forward arrow-right circle-help sliders-horizontal list-checks timer trophy house sun moon'.split()}
planfit = json.loads(Path('planfit.json').read_text())
planfit_fa = json.loads(Path("planfit.fa.json").read_text())
if {item["slug"] for item in planfit} != planfit_fa.keys() or not all(planfit_fa.values()):
    raise ValueError("Persian titles must cover all Planfit exercises")
planfit_instructions = json.loads(Path("planfit.instructions.fa.json").read_text())
if planfit_instructions.keys() != planfit_fa.keys() or any(
    not isinstance(steps, list) or not steps or
    any(not isinstance(step, str) or not step.strip() for step in steps)
    for steps in planfit_instructions.values()
):
    raise ValueError("Persian instructions must cover all Planfit exercises")
planfit_videos = json.loads(Path("planfit.videos.json").read_text())
if (not planfit_videos.keys() <= planfit_fa.keys() or
    not all(re.fullmatch(r"[0-9]+", video_id) for video_id in planfit_videos.values()) or
    len(set(planfit_videos.values())) != len(planfit_videos)):
    raise ValueError("Invalid Planfit video mapping")
matches=json.loads(Path('hd.matches.json').read_text())
assets=json.loads(Path('hd.assets.json').read_text())
if not matches['extra'].keys() <= (planfit_fa.keys()-planfit_videos.keys()):
    raise ValueError('Unknown or overlapping HD exercise')
motions={**planfit_videos,**matches['extra']}
if set(assets)!=set(motions.values())|set(matches['native'].values()):
    raise ValueError('Incomplete HD inventory')
for asset,row in assets.items():
    if not asset.isdecimal() or row['id']!=asset: raise ValueError(asset)
    path=Path('media/hamset-hd')/asset
    video=Path('media/hd')/(asset+'.mp4')
    if not path.with_suffix('.webp').is_file() or not video.is_file() or not video.stat().st_size:
        raise ValueError(f'Missing HD media {asset}. Run prepare_hd.py and encode_hd.py first.')
for item in planfit:
    if item["slug"] in motions:
        item["hd"]=motions[item["slug"]]
        item["video"]=True
    item["title"] = planfit_fa[item["slug"]]
    item["instructions"] = planfit_instructions[item["slug"]]
data=json.load(open('db.json'))
del data["378"]
for key,value in matches["native"].items(): data[key]["hd"]=value
# Keep the 20 previously bundled exercises playable without a connection.
for asset in matches['offline']:
    if asset not in assets: raise ValueError(asset)
    assets[asset]['movie']=uri('media/hd/'+asset+'.mp4','video/mp4')
    assets[asset]['poster']=uri('media/hamset-hd/'+asset+'.webp','image/webp')
offline={key:{k:assets[key][k] for k in ('movie','poster')} for key in matches['offline']}
for asset in assets:
    if asset not in offline:
        offline[asset]={'poster':uri('media/hamset-hd/'+asset+'.webp','image/webp')}
instructions_fa = json.loads(Path("instructions.fa.json").read_text())
if instructions_fa.keys() != data.keys() or not all(instructions_fa.values()):
    raise ValueError("Persian instructions must cover all active exercises")
for exercise_id, exercise in data.items():
    exercise["instructions"] = instructions_fa[exercise_id]
if models:
    for i,x in data.items():x['images']=[uri(f'media/{i}-{j}.jpg') for j in range(2)]
for i,x in data.items():x["thumbnail"]=uri(f"media/thumbs/{i}.webp","image/webp")
css=Path('style.css').read_text().replace('hero.jpg',uri('hero.jpg'))
for w in (400,700):css=css.replace(str(w)+'.woff2',uri(f'media/vazirmatn-arabic-{w}-normal.woff2','font/woff2'))
html=('<!doctype html><html dir="rtl" lang="fa"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#100909"><link rel="manifest" href="./manifest.webmanifest"><link rel="apple-touch-icon" href="./icon180.png"><title>HamSet | هم‌ست</title><style>'+css+'</style><body><header></header><main></main><dialog></dialog><script>'+engine+'</script><script>const icons='+json.dumps(icons)+',db='+json.dumps(data)+',planfit='+json.dumps(planfit)+';\n'+Path('coach.js').read_text()+'\n;'+Path('recovery.js').read_text()+'\n;'+Path('app.js').read_text()+'</script></body></html>')
html=html.replace('/*HD_OFFLINE*/{}',json.dumps(offline,separators=(',',':')),1)
html=html.replace('/*MODELS*/false',json.dumps(models))
html+=('<!-- '+Path('media/font-license').read_text()+' '+Path('media/icons-license').read_text()+' -->')

Path('index.html').write_bytes(html.encode('utf-8'))

import hashlib
assets=['index.html','manifest.webmanifest','icon180.png','icon192.png','icon512.png','worker.js']
clips=['media/hd/'+key+'.mp4' for key in matches['offline']]
assets.extend(clips)
version=hashlib.sha256(b''.join(Path(i).read_bytes() for i in assets)).hexdigest()[:16]
Path('sw.js').write_bytes(Path('worker.js').read_text().replace('BUILD_ID',version).replace('/*OFFLINE_CLIPS*/[]',json.dumps(clips)).encode('utf-8'))
