const {chromium,webkit}=require('playwright')
const assert=require('node:assert/strict')
async function run(){
  const {createServer}=await import('vite')
  const server=await createServer({root:__dirname+'/..',server:{host:'127.0.0.1',port:0}})
  await server.listen()
  try{
    for(const engine of [chromium,webkit]){
      const browser=await engine.launch(engine===chromium&&process.env.CHROME?{channel:'chrome'}:{})
      try{
        const page=await browser.newPage()
        await page.route('**/motion-test.html',r=>r.fulfill({contentType:'text/html',body:'<canvas></canvas>'}))
        await page.goto(server.resolvedUrls.local[0]+'motion-test.html')
        const results=await page.evaluate(async()=>{
          const {drawCoach}=await import('/src/illustration.generated.js')
          const {diagram,paint,pose}=await import('/src/motion.ts')
          const catalog=await (await fetch('/src/catalog.generated.json')).json()
          const canvas=document.querySelector('canvas')
          return catalog.filter(diagram).map(item=>{
            const kind=pose(item)
            canvas.width=kind?600:680
            canvas.height=kind?540:448
            const frames=[0,1.5,3].map(t=>{
              if(kind)paint(canvas,kind,t)
              else drawCoach(canvas,item.model,t)
              const ctx=canvas.getContext('2d')
              const pixels=ctx.getImageData(0,0,canvas.width,canvas.height).data
              let hash=0
              for(let i=0;i<pixels.length;i+=44)hash=Math.imul(hash^pixels[i],16777619)
              return hash
            })
            return [item.id,new Set(frames).size]
          })
        })
        assert.equal(results.length,124)
        console.log(engine.name(),results.length,'guides, static:',results.filter(([,n])=>n===1))
        assert(results.every(([,n])=>n>1))
      }finally{await browser.close()}
    }
  }finally{await server.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
