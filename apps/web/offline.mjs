import {createHash} from 'node:crypto'
import {existsSync,readFileSync,readdirSync,writeFileSync} from 'node:fs'
const rows=JSON.parse(readFileSync('src/catalog.generated.json','utf8'))
const offline=[...new Set(rows.filter(x=>x.stream?.included).map(x=>x.hd))]
const gear=JSON.parse(readFileSync('src/gearPosters.json','utf8'))
const files=['index.html','library.webmanifest','icon180.png','icon192.png','icon512.png',
  ...readdirSync('dist/assets').map(file=>'assets/'+file),
  ...new Set([...gear,'9003',...rows.filter(x=>!x.archived&&x.hd).map(x=>x.hd)].map(key=>'posters/'+key+'.webp')),
  ...offline.map(id=>'hd/'+id+'.mp4').filter(file=>existsSync('dist/'+file))]
const videos=Object.fromEntries(rows
  .filter(x=>x.stream&&!x.stream.included).map(x=>['hd/'+x.hd+'.mp4',x.stream.hash+'&bytes='+x.stream.bytes]))
const worker=readFileSync('worker.js','utf8')
const hash=createHash('sha256').update(worker)
for(const file of files)hash.update(file).update(readFileSync('dist/'+file))
writeFileSync('dist/library-sw.js','const files='+JSON.stringify(files)+', version="'+hash.digest('hex').slice(0,16)+'";\nconst videos='+JSON.stringify(videos)+';\n'+worker)
