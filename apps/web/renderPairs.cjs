// Offline authoring only. Reuse the HamSet anatomical mesh, replacing joint and load paths.
const fs=require('node:fs'),{spawn}=require('node:child_process'),{once}=require('node:events')
const {chromium}=require('playwright')
const out='../../mobile/media/extended27'
const rig=`
function pose(id,f,p){
  const bridge=id===50
  const t=(1-Math.cos(p))*.5
  const rise=bridge?.065+.31*t:0
  const up=bridge?V(0,-Math.sin(rise),-Math.cos(rise)):Y
  const face=bridge?V(0,Math.cos(rise),-Math.sin(rise)):Z
  const hip=bridge?plus(V(0,11,-48),up,-49):V(0,91,0)
  const neck=plus(hip,up,55),head=bridge?V(0,9,-67):plus(neck,up,13)
  const sides=[-1,1].map(s=>{
    const root=plus(hip,X,8*s),sh=plus(plus(hip,up,48),X,18*s)
    const ank=V(11*s,5,bridge?46:0),toe=plus(plus(ank,Z,15),Y,-2)
    if(bridge){
      const above=(start,end,len,normal)=>{
        const d=end.clone().sub(start)
        return plus(mid(start,end),normal.clone().cross(d).normalize(),Math.sqrt(Math.max(0,len*len-d.lengthSq()/4)))
      }
      const k=above(root,ank,41,V(-1,0,0))
      const h=plus(plus(hip,face,12),X,23*s)
      const e=above(sh,h,27,V(1,0,0))
      e.y=Math.max(5,e.y)
      return {root,sh,e,h,k,ank,toe,sign:s}
    }
    // Each half of the loop is one complete unilateral rep.
    const u=(p+(s<0?Math.PI:0))%(Math.PI*2)
    const lift=u<Math.PI?Math.sin(u)**2:0
    const flex=.09+lift*2.22
    const e=plus(sh,V(5*s,-28,1.4))
    const h=plus(e,V(s*3,-28*Math.cos(flex),28*Math.sin(flex)))
    const axis=V(Math.sin(.22+lift*1.33),0,s*Math.cos(.22+lift*1.33))
    const k=plus(mid(root,ank),Z,3)
    return {root,sh,e,h,k,ank,toe,sign:s,axis}
  })
  return {hip,neck,head,up,face,sides}
}
`
let src=fs.readFileSync('../../mobile/anatomy.mjs','utf8')
src=src.slice(0,src.indexOf('function pose'))+rig+src.slice(src.indexOf('function draw('))
src=src.replace('if (x.equipment === "dumbbell" || id === 306) {','if(id===224){const axis=sides.find(q=>q.sign===s).axis;')
 .replaceAll('plus(h, X,','plus(h, axis,')
 .replace('if (fixedBar(id, kind))',`
    const floor=V(0,-1,0)
    shape(plus(floor,X,-115),plus(floor,X,115),1,85,'#24262c',1)
    if(id===50){
      const bar=plus(hip,face,12)
      const rod=(a,b,r,c)=>shape(plus(bar,X,a),plus(bar,X,b),r,r,c,2)
      rod(-93,93,1.6,'#aaaeb6')
      rod(-17,17,4.3,'#353744')
      for(const side of [-1,1]){
        rod(53*side,86*side,2.5,'#8e9096')
        rod(55*side,60*side,17,'#383b45')
        rod(60*side,61*side,14,'#21232b')
        rod(61*side,62*side,5,'#727884')
      }
    }
    if(false)`)
src=src.replace('const body = (dx, dy, dz) => plus', 'const body = (dx, dy, dz) => id===50&&dy>=57?V(dx,9+dz,-48-(dy-49)):plus')
 .replace('ball(ank, 3);','ball(ank, 3);ball(plus(ank,Y,-1.5),3.6,dark);')
src=src.slice(0,src.indexOf('  if (!fit.has'))+`
  const center=id===50?V(0,27,-6):V(0,85,0)
  const yaw=id===50?1.14:.53
  camera.position.copy(plus(center,V(Math.sin(yaw),id===50?.21:.08,Math.cos(yaw)),300))
  camera.zoom=id===50?1.67:.94
  camera.updateProjectionMatrix()
  camera.lookAt(center)
  renderer.setClearColor(0x1c1e22,1)
  renderer.render(scene,camera)
  return renderer.domElement.toDataURL("image/jpeg",.96).split(",")[1]
}
window.sample=(id,p)=>draw(null,id,p,0,()=>({}),"",{primaryMuscles:[id===50?"glutes":"biceps"],secondaryMuscles:[]})
`
async function main(){
 fs.mkdirSync(out,{recursive:true})
 const code=require('esbuild').buildSync({stdin:{contents:src,resolveDir:process.cwd()},bundle:true,write:false}).outputFiles[0].text
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const page=await browser.newPage()
 await page.addScriptTag({content:code})
 for(const id of [50,224]){
   const frames=id===50?120:180
   const dest=out+'/hs'+id
   if(fs.existsSync(dest+'.mp4')||fs.existsSync(dest+'.webp'))throw Error('Output already exists: '+dest)
   if(process.env.FRAMES_ONLY){
     for(let i=0;i<4;i++)fs.writeFileSync(dest+'-'+i+'.jpg',Buffer.from(await page.evaluate(([id,p])=>window.sample(id,p),[id,i*Math.PI/2]),'base64'))
     continue
   }
   const proc=spawn(process.env.FFMPEG||'ffmpeg',['-loglevel','error','-f','image2pipe','-framerate','30','-i','-','-an','-c:v','libx264','-pix_fmt','yuv420p','-crf','20','-movflags','+faststart',dest+'.mp4'],{stdio:['pipe','inherit','inherit']})
   for(let i=0;i<frames;i++){
     const data=await page.evaluate(([id,p])=>window.sample(id,p),[id,i*2*Math.PI/frames])
     if(!proc.stdin.write(Buffer.from(data,'base64')))await once(proc.stdin,'drain')
   }
   proc.stdin.end()
   if((await once(proc,'close'))[0])throw Error('Video encoding failed')
   const poster=spawn(process.env.FFMPEG||'ffmpeg',['-v','error','-i',dest+'.mp4','-frames:v','1','-vf','scale=400:225',dest+'.webp'])
   if((await once(poster,'close'))[0])throw Error('Poster encoding failed')
   console.log('Rendered',id)
 }
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
