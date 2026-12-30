// Run from apps/web after a full media build.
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
let overrides=0
for(const [slug,asset] of Object.entries(clips)){
  const item=ids.get('planfit:'+slug)
  assert(item,slug)
  const expected=matches.native[item.id]??asset
  if(expected!==asset)overrides++
  assert.equal(item.hd,expected,slug)
}
const additions=json('src/extraMedia.json')
const extraFiles=new Set(Object.values(additions))
for(const [key,asset] of Object.entries(additions))assert.equal(rows.find(x=>String(x.id)===key)?.hd,asset)
assert.equal(rows.filter(x=>x.hd).length,1031)
const main=rows.filter(x=>!x.extended)
assert.equal(main.length,715)
assert.equal(main.filter(x=>x.hd).length,704)
const streams=new Set()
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
  assert(movie.equals(read('../../mobile/media/'+(extraFiles.has(id)?'extended27/'+id+'.mp4':name))),name)
}
const manifest=JSON.parse(read('dist/library-sw.js','utf8').split('const files=')[1].split(', version=')[0])
assert.equal(matches.offline.length,20)
assert.deepEqual(manifest.filter(f=>f.endsWith('.mp4')).sort(),matches.offline.map(id=>'hd/'+id+'.mp4').sort())
for(const name of manifest)assert(read('dist/'+name).length>0,name)
console.log('Verified 648 joins including',overrides,'native overrides, all HD posters,',streams.size,'HD streams and',manifest.length,'offline files')
