import {createHash} from 'node:crypto'
// Build a read-only adapter without executing the legacy app or registering its worker.
import {readFileSync,writeFileSync,mkdirSync,copyFileSync,existsSync} from 'node:fs'
import assert from 'node:assert/strict'
const legacy=file=>new URL('../../mobile/'+file,import.meta.url)
const read=file=>readFileSync(legacy(file),'utf8')
const json=file=>JSON.parse(read(file+'.json'))
const source=read('app.js'),native=json('db'),steps=json('instructions.fa')
copyFileSync(legacy('hero.jpg'),'src/hero.generated.jpg')
copyFileSync(legacy('media/vazirmatn-arabic-400-normal.woff2'),'src/vazir.generated.woff2')
const titles=json('planfit.fa'),external=json('planfit'),guides=json('planfit.instructions.fa')
titles['barbell-hip-thrust']='هیپ تراست با هالتر'
guides['barbell-hip-thrust']=[
  'پایین کتف‌ها را به لبهٔ نیمکت ثابت تکیه بده و زانوها را خم کن.',
  'هالتر را با پد روی چین لگن بگذار و با هر دو دست ثابت نگه دار.',
  'کف پاها را محکم روی زمین بگذار. نفس بگیر و میان‌تنه را سفت کن.',
  'با فشار پاشنه‌ها لگن را آرام بالا بیاور. وقتی شانه، لگن و زانو در یک راستا قرار گرفتند، باسن را منقبض کن.',
  'لگن را با کنترل پایین بیاور و برای تکرار بعدی دوباره وضعیت پاها را بررسی کن.'
]
Object.assign(titles,{'marching-on-spot':'راه رفتن درجا','standing-hip-abduction':'دور کردن ران در حالت ایستاده','dumbbell-backward-lunge':'لانج معکوس دمبل','lying-back-extension':'فیله کمر خوابیده','stepback-handraise':'گام عقب با بالا بردن دست‌ها','single-leg-stretch':'کشش تک‌پا','low-lunge':'کشش لانج کوتاه','dumbbell-stiff-leg-deadlift':'ددلیفت پا صاف دمبل'})
Object.assign(guides,{
  'hip-extension':['روی ساعدها و یک زانو تکیه کن و میان‌تنه را ثابت نگه دار.','پای دیگر را آرام از مفصل ران بالا ببر و به کمر قوس اضافه نده.','پا را آرام برگردان و برای سمت دیگر تکرار کن.'],
  'back-extension':['پاها را روی میز فیله محکم کن. لبهٔ پد زیر چین لگن باشد.','دست‌ها را روی سینه بگذار و با پشت خنثی از لگن خم شو.','تا هم‌راستا شدن تنه با پاها برگرد. کمر را عقب نده.'],
  'dumbbell-backward-lunge':['دمبل‌ها را کنار بدن نگه دار و صاف بایست.','یک قدم به عقب برو و زانوها را در دامنهٔ راحت خم کن. کف پای جلو روی زمین بماند.','با فشار از پای جلو برگرد و برای پای دیگر تکرار کن.'],
  'dumbbell-stiff-leg-deadlift':['پاها را به عرض لگن بگذار و دمبل‌ها را جلوی ران نگه دار.','زانوها را قفل نکن. لگن را عقب بده و دمبل‌ها را نزدیک پاها پایین ببر.','پیش از گرد شدن کمر توقف کن و با باز کردن لگن بایست.'],
  'calf-raise':['روی سکوی ثابت، پنجه‌ها را محکم بگذار. اگر تعادل نداری از تکیه‌گاه استفاده کن.','پاشنه‌ها را آرام بالا بیاور.','بدون جهش و در دامنهٔ راحت پایین برگرد.']
})
const matches=json('hd.matches'),assets=json('hd.assets')
const additions=JSON.parse(readFileSync('src/extraMedia.json','utf8'))
const extraFiles=new Set(Object.values(additions))
assert.equal(extraFiles.size,329)
const video={...json('planfit.videos'),...matches.extra}
const aliases=JSON.parse(source.split('const nativePlanfit = ')[1].split(';')[0])
const linked=new Set(Object.values(aliases))
const section=source.split('const library = ')[1].split('[...library, extra]')[0]
const groups=JSON.parse(('['+section.replace(/,\s*extra = /,',').split(';')[0]+']').replace(/,\s*\]/g,']'))
assert(groups[0].length===10 && groups[0].flat().every(([id,title,...gear])=>
  Number.isInteger(id) && typeof title==='string' && steps[id] && gear.every(Number.isInteger)))
writeFileSync('src/groups.generated.json',JSON.stringify(groups[0]))
const parts=['chest','shoulder','triceps','core','back','biceps','leg','leg','leg','leg','mobility']
const labels=new Map()
for(const [group,list] of [...groups[0],groups[1]].entries()){
  for(const [id,title] of list)labels.set(id,{title,part:parts[group],group})
}
const equipment={'body only':'body',kettlebells:'kettlebell','medicine ball':'medicine_ball'}
const modelByAsset=new Map(Object.entries(matches.native).map(([id,asset])=>[asset,Number(id)]))
const rows=Object.keys(steps).map(key=>{
  const id=Number(key),slug=aliases[key],gear=native[key].equipment
  return {id,...labels.get(id),primary:native[key].primaryMuscles,secondary:native[key].secondaryMuscles,model:id,legacyId:slug?'planfit:'+slug:undefined,hd:matches.native[key]??video[slug],
    equipment:id===872?'plate':id===306?'dumbbell':equipment[gear]??gear??'unspecified',name:native[key].name,
    alias:slug && (titles[slug]+' '+external.find(x=>x.slug===slug).name),steps:steps[key],englishSteps:native[key].instructions}
})
assert.equal(rows.length,73)
for(const {slug,name,part,equipment} of external)if(!linked.has(slug)){
  const hd=video[slug]
  rows.push({id:'planfit:'+slug,title:titles[slug],name,part:part??'other',equipment:slug==='staggered-deadlift'?'dumbbell':slug==='superman-row'?'unspecified':equipment??'unspecified',
    hd,model:modelByAsset.get(hd),steps:slug==='staggered-deadlift'?['دو دمبل را کنار ران نگه دار. یک پا کمی عقب‌تر باشد و برای تعادل پنجهٔ آن را روی زمین بگذار.','با زانوهای کمی خم، لگن را عقب ببر و دمبل‌ها را نزدیک پاها تا محدودهٔ کنترل‌شده پایین ببر. پشت را خنثی نگه دار.','با فشار از پای جلو بایست و حرکت را برای سمت دیگر هم انجام بده.']:guides[slug],extended:!hd})
}
rows.push({id:'hamset:floor-calf',name:'Standing Floor Calf Raise',title:'ساق ایستاده روی زمین',part:'leg',equipment:'body',extended:true,
  steps:['روی سطح صاف بایست و پاها را به عرض لگن باز کن. برای حفظ تعادل در صورت نیاز از تکیه‌گاه ثابت کمک بگیر.','پنجه‌ها را روی زمین نگه دار و هر دو پاشنه را آرام بالا ببر.','کوتاه مکث کن و بدون جهش پاشنه‌ها را روی زمین برگردان.']})
assert.equal(rows.filter(x=>!x.extended).length,715)
assert.equal(rows.filter(x=>x.hd).length,702)
assert.equal(new Set(rows.map(x=>x.id)).size,rows.length)
for(const x of rows)assert(x.title && x.steps?.length && (!x.hd || assets[x.hd]),'Missing metadata for '+x.id)
for(const row of rows)if(additions[row.id]){
  assert(!row.hd,'Never override an existing video')
  row.hd=additions[row.id]
}
assert.equal(rows.filter(x=>x.hd).length,1031)
for(const folder of ['hd','posters','licenses'])mkdirSync('public/'+folder,{recursive:true})
for(const size of [180,192,512])copyFileSync(legacy('icon'+size+'.png'),'public/icon'+size+'.png')
const manifest=JSON.parse(read('manifest.webmanifest'))
writeFileSync('public/library.webmanifest',JSON.stringify({...manifest,id:'./library-preview',name:'کتابخانه هم‌ست',short_name:'هم‌ست · تمرین'}))
for(const key of Object.keys(steps))copyFileSync(legacy('media/thumbs/'+key+'.webp'),'public/posters/native-'+key+'.webp')
for(const license of ['font-license','three-license'])copyFileSync(legacy('media/'+license),'public/licenses/'+license+'.txt')
// Stable exercise IDs keep history and plan eligibility independent of the clip.
const library=JSON.parse(readFileSync('src/maleMedia.json','utf8'))
const maleFiles=new Set(), names=new Set(), assigned=new Set()
const coaching=JSON.parse(readFileSync('src/coaching.json','utf8'))
const rules={}
const reviewed=new Map(coaching.map(x=>[x.file,x]))
assert.equal(reviewed.size,108)
const partsByFocus=['chest','shoulder','triceps','core','back','biceps','leg','leg','leg','leg','forearm','back']
const englishName=file=>file.replaceAll('-',' ').replace(/\b\w/g,c=>c.toUpperCase()).replace(/\b(Ez|Rdl|Jm|Kas)\b/g,c=>c.toUpperCase())
const bundled=new Set(matches.offline)
const byID=new Map(rows.map(row=>[row.id,row]))
for(const {file,aliases,ids,sha256,title} of library){
  for(const key of [file,...aliases]){
    assert(/^[a-z0-9-]+$/.test(key)&&!names.has(key),key)
    names.add(key)
  }
  const id='m28-'+sha256.slice(0,16)
  assert(!maleFiles.has(id))
  maleFiles.add(id)
  const path='media/male28/'+id
  const available=existsSync(legacy(path+'.mp4'))&&existsSync(legacy(path+'.webp'))
  if(!ids.length){
    const spec=reviewed.get(file)
    assert(spec&&title&&!byID.has(spec.id),file)
    const {id:key,gear,focus,kind,level,side,compound,seconds,optIn,manual,primary,secondary,equipment,steps,englishSteps}=spec
    if(available){
      const digest=createHash('sha256').update(readFileSync(legacy(path+'.mp4'))).digest('hex')
      assert([sha256,spec.previewHash].includes(digest),file)
    }
    const name=englishName(file)
    const row={id:key,title,name,alias:aliases.map(englishName).join(' '),part:partsByFocus[focus],
      equipment,primary,secondary,steps,englishSteps,hd:available?id:undefined}
    rows.push(row)
    byID.set(key,row)
    rules[key]={gear,focus,kind,level,side,compound,seconds,optIn,manual}
    if(!available&&process.env.REQUIRE_HD==='1')throw Error('Missing reviewed media: '+file)
    continue
  }
  if(!available){
    if(process.env.REQUIRE_HD==='1')throw Error('Missing reviewed media: '+file)
    continue
  }
  assert.equal(createHash('sha256').update(readFileSync(legacy(path+'.mp4'))).digest('hex'),sha256,file)
  for(const key of ids){
    const row=byID.get(key)
    assert(row&&!assigned.has(key),file)
    assigned.add(key)
    if(matches.offline.includes(row.hd))bundled.add(id)
    row.hd=id
    row.alias=[row.alias,...[file,...aliases].map(s=>s.replaceAll('-',' '))].filter(Boolean).join(' ')
  }
}
assert.equal(names.size,353)
assert.equal(maleFiles.size,338)
assert.equal(rows.length,1264)
// Archive by stable ID. Keep old log, template and backup lookups intact.
const review=JSON.parse(readFileSync('src/review.json','utf8'))
const active=new Set(review.active)
const regions=['chest','shoulders','triceps','abdominals','middle back','biceps','quadriceps','hamstrings','glutes','calves','forearms','neck','adductors','abductors','lats','traps','lower back']
const muscles=s=>s?s.split(' ').map(n=>regions[n]):[]
assert.equal(active.size,review.active.length)
for(const [id,spec] of Object.entries(review.prescriptions)){
  assert(active.has(/^\d+$/.test(id)?Number(id):id)&&!rules[id]&&[0,1,2].includes(spec.level),id)
  rules[id]={...spec,gear:review.gear[id]}
}
assert.equal(rows.filter(x=>active.has(x.id)).length,active.size)
for(const x of rows){
  if(review.muscles[x.id]){
    const [main,assist]=review.muscles[x.id].split('/')
    x.primary=muscles(main)
    x.secondary=muscles(assist)
  }
  if(!active.has(x.id)){x.archived=true;continue}
  x.homeOnly=review.floor.includes(x.id)
  x.kit=review.gear[x.id]
  assert(Array.isArray(x.kit),x.name)
  if(!x.kit.length)x.equipment='body'
  else if(x.kit.some(n=>[14,15,16].includes(n)))x.equipment='cable'
  else if(x.kit.includes(13))x.equipment='pull_up_bar'
  else if(x.kit.includes(49))x.equipment='machine'
  else if(x.kit.includes(26))x.equipment='barbell'
  else if(x.kit.includes(18)||x.equipment==='body')x.equipment='other'
  const change=review.edits[x.id]
  if(change){
    x.alias=[x.alias,x.name,x.title].filter(Boolean).join(' ')
    Object.assign(x,change)
    if(change.englishSteps)x.reviewedGuide=true
  }
  assert(x.primary?.length&&[...x.primary,...x.secondary??[]].every(k=>regions.includes(k)),x.name)
}
writeFileSync('src/rules.generated.json',JSON.stringify(rules))
const streams=new Set(rows.filter(x=>x.hd).map(x=>x.hd))
const ready=new Map()
for(const id of streams){
  const dir=maleFiles.has(id)?'media/male28/':extraFiles.has(id)?'media/extended27/':undefined
  const movie=legacy((dir??'media/hd/')+id+'.mp4'),poster=legacy((dir??'media/hamset-hd/')+id+'.webp')
  if(!existsSync(movie)||!existsSync(poster))continue
  copyFileSync(movie,'public/hd/'+id+'.mp4')
  copyFileSync(poster,'public/posters/'+id+'.webp')
  const bytes=readFileSync(movie)
  ready.set(id,{bytes:bytes.length,hash:createHash('sha256').update(bytes).digest('hex'),included:bundled.has(id)})
}
if(ready.size!==streams.size){
  if(process.env.REQUIRE_HD==='1')throw Error('Prepare the HamSet-HD bundle before release')
  console.warn('Missing HD files. Showing available media only.')
}
for(const row of rows) if(!ready.has(row.hd))delete row.hd
else row.stream=ready.get(row.hd)
console.log(ready.size+' HD files, '+rows.length+' exercises including extended guides')
// Resolve display media after source checks. Keep historical record keys and source joins.
for(const [key,source] of Object.entries(review.videos)){
  const target=rows.find(x=>String(x.id)===key)
  const clip=rows.find(x=>x.id===source)
  assert(target&&!target.archived&&clip?.archived,key)
  if(!clip.stream)continue
  assert(maleFiles.has(clip.hd))
  target.originalHd=target.hd
  target.hd=clip.hd
  target.stream=clip.stream
}
writeFileSync('src/catalog.generated.json',JSON.stringify(rows))

// Reuse the original motion equations and mesh renderer, without inline handlers or eval.
const coach=read('coach.js').split('function referencePhoto')[0]
const anatomy=read('anatomy.mjs').replace('window.renderAnatomy = draw;', 'export {draw};')
const db=Object.fromEntries(Object.keys(steps).map(id=>{
  const {equipment,primaryMuscles,secondaryMuscles}=native[id]
  return [id,{equipment,primaryMuscles,secondaryMuscles}]
}))
writeFileSync('src/anatomy.generated.js',anatomy)
writeFileSync('src/illustration.generated.js',`const db=${JSON.stringify(db)}\n${coach}\nexport {drawCoach}`)
writeFileSync('src/model.generated.js',`import {draw} from './anatomy.generated.js'
const db=${JSON.stringify(db)}
${coach}
let supported=true
export function render(canvas,id,phase,angle){
  if(supported){
    try{
      draw(canvas,id,phase,angle,frame,patterns[id].kind,db[id])
      return true
    }catch{supported=false}
  }
  if(canvas.width!==680){canvas.width=680;canvas.height=448}
  drawCoach(canvas,id,phase)
  return false
}`)
