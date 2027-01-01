// Run from apps/web after a full media build.
import {createHash} from 'node:crypto'
import {readFileSync as read,readdirSync as ls} from 'node:fs'
import assert from 'node:assert/strict'
const json=f=>JSON.parse(read(f,'utf8'))
const clips=json('../../mobile/planfit.videos.json')
const matches=json('../../mobile/hd.matches.json')
const rows=json('src/catalog.generated.json')
const catalog=json('dist/assets/'+ls('dist/assets').find(f=>f.startsWith('catalog.generated-')))
assert.deepEqual(rows,catalog)
const ids=new Map(rows.flatMap(r=>r.legacyId?[[r.legacyId,r],[r.id,r]]:[[r.id,r]]))
assert.equal(Object.keys(clips).length,648)
const male=json('src/maleMedia.json')
const redirects=json('src/review.json').videos
for(const [key,source] of Object.entries(redirects)){
  const target=rows.find(x=>String(x.id)===key),clip=ids.get(source)
  assert(target.originalHd&&clip.archived&&!target.archived)
  assert.equal(target.hd,clip.hd)
  assert.deepEqual(target.stream,clip.stream)
}
const originalHash=row=>row.originalHd
  ?createHash('sha256').update(read('dist/hd/'+row.originalHd+'.mp4')).digest('hex')
  :row.stream.hash
const replacements=new Map()
const imported=new Set()
const names=new Set()
for(const {file,aliases,ids,sha256} of male){
  const id='m28-'+sha256.slice(0,16)
  imported.add(id)
  for(const key of [file,...aliases]){
    assert(!names.has(key))
    names.add(key)
  }
  for(const key of ids){
    assert(!replacements.has(key))
    replacements.set(key,id)
    const row=rows.find(x=>x.id===key)
    assert.equal(row.originalHd??row.hd,id)
    assert.equal(originalHash(row),sha256)
  }
  assert(read('dist/posters/'+id+'.webp').toString('ascii',8,12)==='WEBP')
}
assert.equal(names.size,353)
assert.equal(imported.size,338)
assert.equal(replacements.size,247)
const promoted=json('src/coaching.json')
assert.equal(promoted.length,108)
for(const spec of promoted){
  const clip=male.find(x=>x.file===spec.file)
  const row=ids.get(spec.id)
  assert.equal(row.originalHd??row.hd,'m28-'+clip.sha256.slice(0,16))
  assert([clip.sha256,spec.previewHash].includes(originalHash(row)))
}
let overrides=0
for(const [slug,asset] of Object.entries(clips)){
  const item=ids.get('planfit:'+slug)
  assert(item,slug)
  const expected=matches.native[item.id]??asset
  if(expected!==asset)overrides++
  assert.equal(item.originalHd??item.hd,replacements.get(item.id)??expected,slug)
}
const additions=json('src/extraMedia.json')
const extraFiles=new Set(Object.values(additions))
for(const [key,asset] of Object.entries(additions)){
  const row=rows.find(x=>String(x.id)===key)
  assert.equal(row.originalHd??row.hd,replacements.get(row.id)??asset)
}
assert.equal(rows.filter(x=>x.hd).length,1142)
const main=rows.filter(x=>!x.extended)
assert.equal(main.length,823)
assert.equal(main.filter(x=>x.hd).length,812)
const streams=new Set(imported)
for(const x of rows.filter(x=>x.hd||!x.extended)){
  const key=x.hd??'native-'+x.model
  const poster=read('dist/posters/'+key+'.webp')
  assert.equal(poster.toString('ascii',8,12),'WEBP')
  if(x.hd)streams.add(x.hd)
}
for(const id of streams){
  const name='hd/'+id+'.mp4'
  const movie=read('dist/'+name)
  assert.equal(movie.toString('ascii',4,8),'ftyp')
  assert(movie.equals(read('../../mobile/media/'+(imported.has(id)?'male28/'+id+'.mp4':extraFiles.has(id)?'extended27/'+id+'.mp4':name))),name)
}
const manifest=JSON.parse(read('dist/library-sw.js','utf8').split('const files=')[1].split(', version=')[0])
assert(!rows.some(x=>x.stream?.included))
assert.deepEqual(manifest.filter(f=>f.endsWith('.mp4')).sort(),[...new Set(rows.filter(x=>x.stream?.included).map(x=>x.hd))].map(id=>'hd/'+id+'.mp4').sort())
for(const name of manifest)assert(read('dist/'+name).length>0,name)
console.log('Verified 648 joins including',overrides,'native overrides, all HD posters,',streams.size,'HD streams and',manifest.length,'offline files')
