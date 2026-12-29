import {createHash} from 'node:crypto'
import {existsSync,readFileSync,readdirSync,writeFileSync} from 'node:fs'
const offline=JSON.parse(readFileSync('../../mobile/hd.matches.json','utf8')).offline
const files=['index.html','library.webmanifest','icon180.png','icon192.png','icon512.png',
  ...readdirSync('dist/assets').map(file=>'assets/'+file),
  ...readdirSync('dist/posters').map(file=>'posters/'+file),
  ...offline.map(id=>'hd/'+id+'.mp4').filter(file=>existsSync('dist/'+file))]
const videos=Object.fromEntries(JSON.parse(readFileSync('src/catalog.generated.json','utf8'))
  .filter(x=>x.stream&&!x.stream.included).map(x=>['hd/'+x.hd+'.mp4',x.stream.hash+'&bytes='+x.stream.bytes]))
const worker=readFileSync('worker.js','utf8')
const hash=createHash('sha256').update(worker)
for(const file of files)hash.update(file).update(readFileSync('dist/'+file))
writeFileSync('dist/library-sw.js','const files='+JSON.stringify(files)+', version="'+hash.digest('hex').slice(0,16)+'";\nconst videos='+JSON.stringify(videos)+';\n'+worker)
