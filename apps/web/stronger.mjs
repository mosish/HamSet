// List local candidates only. A filename cannot establish model or movement accuracy.
import {readdirSync, readFileSync} from 'node:fs'
import {join} from 'node:path'
import {parseArgs} from 'node:util'

const {values:{root}}=parseArgs({options:{root:{type:'string'}}})
if(!root)throw Error('Pass --root pointing to the Stronger directory')
const catalog=JSON.parse(readFileSync(new URL('./src/catalog.generated.json',import.meta.url),'utf8'))
const slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')
const files=readdirSync(join(root,'male'),{withFileTypes:true})
for(const f of files){
  if(!f.isFile()||!/[.]mp4$/i.test(f.name))continue
  const name=slug(f.name.slice(0,-4))
  if(/female|woman|women|girl/.test(name))continue
  const key=name.replace(/^male-|-male$/g,'')
  const matches=catalog.filter(x=>!x.hd && [slug(x.name),String(x.id).replace(/^planfit:/,'')].includes(key))
  console.log(JSON.stringify({file:f.name,candidates:matches.map(x=>x.id),requiresMaleModelReview:true}))
}
