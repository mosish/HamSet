// Temporary read-only adapter for the pinned legacy catalog. Never execute app.js.
import { readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const read = file=>readFileSync(new URL('../../mobile/'+file,import.meta.url),'utf8')
const json = file=>JSON.parse(read(file+'.json'))
const source=read('app.js')
const native=json('db'), steps=json('instructions.fa'), titles=json('planfit.fa')
const video=json('planfit.videos'), external=json('planfit'), guides=json('planfit.instructions.fa')
const aliases=JSON.parse(source.split('const nativePlanfit = ')[1].split(';')[0])
const linked=new Set(Object.values(aliases))
const section=source.split('const library = ')[1].split('[...library, extra]')[0]
const labels=new Map([...section.matchAll(/\[(\d+),\s*"([^"]+)"/g)].map(([,id,title])=>[id,title]))
const rows=Object.keys(steps).map(key=>{
  const slug=aliases[key]
  return {id:Number(key),title:labels.get(key),name:native[key].name,alias:slug && (titles[slug]+' '+external.find(x=>x.slug===slug).name),steps:steps[key]}
})
assert.equal(rows.length,73)
for(const {slug,name} of external) if(video[slug] && !linked.has(slug))
  rows.push({id:'planfit:'+slug,title:titles[slug],name,steps:guides[slug]})
assert.equal(rows.length,679)
assert.equal(new Set(rows.map(x=>x.id)).size,rows.length)
for(const x of rows) assert(x.title && x.steps?.length,'Missing metadata for '+x.id)
writeFileSync(new URL('src/catalog.generated.json',import.meta.url),JSON.stringify(rows))
