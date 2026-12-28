from pathlib import Path
import json,base64,re,subprocess
# Let esbuild's JS API resolve the platform binary, including on Windows.
engine=subprocess.check_output(['node', '-e',
    "require('esbuild').buildSync({entryPoints:['anatomy.mjs'],bundle:true,minify:true,format:'iife'})"
], encoding='utf-8')

def uri(p,mime='image/jpeg'):
 return 'data:'+mime+';base64,'+base64.b64encode(Path(p).read_bytes()).decode()
movies={p.stem:uri(p,'video/mp4') for p in sorted(Path('media').glob('*.mp4'))}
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
for item in planfit:
    if item["slug"] in planfit_videos:
        video_id = planfit_videos[item["slug"]]
        video_path = f"media/planfit/{video_id}.mp4"
        if not Path(video_path).is_file():
            raise ValueError(f"Missing Planfit animation: {video_path}")
        item["video"] = video_path
    item["title"] = planfit_fa[item["slug"]]
    item["instructions"] = planfit_instructions[item["slug"]]
data=json.load(open('db.json'))
del data["378"]
instructions_fa = json.loads(Path("instructions.fa.json").read_text())
if instructions_fa.keys() != data.keys() or not all(instructions_fa.values()):
    raise ValueError("Persian instructions must cover all active exercises")
for exercise_id, exercise in data.items():
    exercise["instructions"] = instructions_fa[exercise_id]
for i,x in data.items():x['images']=[uri(f'media/{i}-{j}.jpg') for j in range(2)]
for i,x in data.items():x["thumbnail"]=uri(f"media/thumbs/{i}.webp","image/webp")
css=Path('style.css').read_text().replace('hero.jpg',uri('hero.jpg'))
for w in (400,700):css=css.replace(str(w)+'.woff2',uri(f'media/vazirmatn-arabic-{w}-normal.woff2','font/woff2'))
html=('<!doctype html><html dir="rtl" lang="fa"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#100909"><link rel="manifest" href="./manifest.webmanifest"><link rel="apple-touch-icon" href="./icon180.png"><title>HamSet | هم‌ست</title><style>'+css+'</style><body><header></header><main></main><dialog></dialog><script>'+engine+'</script><script>const icons='+json.dumps(icons)+',db='+json.dumps(data)+',planfit='+json.dumps(planfit)+';\n'+Path('coach.js').read_text()+'\n;'+'const motionSources='+json.dumps(movies)+';'+Path('recovery.js').read_text()+'\n;'+Path('app.js').read_text()+'</script></body></html>')
html+=('<!-- '+Path('media/font-license').read_text()+' '+Path('media/icons-license').read_text()+' -->')

Path('index.html').write_bytes(html.encode('utf-8'))

import hashlib
assets=['index.html','manifest.webmanifest','icon180.png','icon192.png','icon512.png','worker.js']
version=hashlib.sha256(b''.join(Path(i).read_bytes() for i in assets)).hexdigest()[:16]
Path('sw.js').write_bytes(Path('worker.js').read_text().replace('BUILD_ID',version).encode('utf-8'))
