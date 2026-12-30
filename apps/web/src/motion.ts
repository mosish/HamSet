import {patterns} from './patterns.ts'
import {patternMotion} from './patternMotion.ts'
import type {Exercise} from './catalog'

// Only explicitly reviewed guides may use a diagram. Never infer a pose from a title.
const poses=new Map([
  ['310','butterfly'],['536','stretch'],['cable-chest-press','cable'],['standing-lateral-raise-machine','lateral'],
  ['bodyweight-overhead-press','press'],['lying-lat-pulldown','pull'],
  ['step-box-leg-curl','curl'],['staggered-deadlift','hinge'],
  ['hip-bridge','bridge'],['kneeling-upper-back-rotation','rotation']
])
export const family=(x:Exercise)=>patterns[String(x.id).replace(/^planfit:/,'')]
export const pose=(x:Exercise)=>poses.get(String(x.id).replace(/^planfit:/,''))??family(x)
export const diagram=(x:Exercise)=>!x.hd&&(x.model!==undefined||!!pose(x))
type Point=[number,number]
const end=([x,y]:Point,length:number,angle:number):Point=>[x+length*Math.sin(angle),y+length*Math.cos(angle)]
// Two equal segments, constrained by a planted endpoint.
function joint(a:Point,b:Point,len:number,sign:number):Point{
  const x=b[0]-a[0],y=b[1]-a[1],d=Math.hypot(x,y)
  const k=sign*Math.sqrt(Math.max(0,len*len-d*d/4))/(d||1)
  return [a[0]+x/2-y*k,a[1]+y/2+x*k]
}
export function paint(canvas:HTMLCanvasElement,kind:string,phase:number){
  const c=canvas.getContext('2d')!,t=(1-Math.cos(phase))/2
  c.setTransform(3,0,0,3,0,0)
  c.clearRect(0,0,200,180)
  if(![...poses.values()].includes(kind)&&kind!=='pull')return patternMotion(c,kind,phase)
  const light='#e1e4eb',hot='#ff914d',shade='#787e8c',rail='#595d68'
  function line(a:Point,b:Point,w=9,color=light){
    c.strokeStyle=color;c.lineCap='round';c.lineWidth=w
    c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke()
  }
  const dot=(a:Point,w:number,color=light)=>line(a,a,w,color)
  const limb=(a:Point,b:Point,d:Point,color=light)=>{line(a,b,10,color);line(b,d,7)}
  const torso=(h:Point,s:Point,color=light)=>{
    line(h,s,19,shade);line(end(h,5,Math.atan2(s[0]-h[0],s[1]-h[1])),s,14,color)
    dot(end(s,18,Math.atan2(s[0]-h[0],s[1]-h[1])),19)
  }
  if(kind==='butterfly'){
    // Seated three-quarter view. The ankles stay together during the hip hinge.
    const hip:Point=[88,143],shoulders=end(hip,58,Math.PI-.42*Math.min(1,t*1.6))
    const ankle:Point=[121,153]
    for(const side of [-1,1]){
      const knee:Point=[106+side*42,136+side*9]
      limb(hip,knee,ankle,hot)
      line(ankle,[134,153],8)
    }
    torso(hip,shoulders)
    for(const side of [-1,1]){
      const s:Point=[shoulders[0]+side*10,shoulders[1]+6]
      limb(s,joint(s,ankle,39,side),ankle,shade)
    }
    return
  }
  if(kind==='stretch'){
    const hands:Point=[100,61-42*Math.min(1,t*1.6)]
    torso([100,108],[100,65],hot)
    for(const side of [-1,1]){
      const s:Point=[100+side*14,65]
      line([100+side*7,108],[100+side*12,155],11)
      line([100,65],s,12)
      limb(s,joint(s,hands,25,side),hands)
    }
    line([94,hands[1]],[106,hands[1]],7,shade)
    return
  }
  if(kind==='pull'){
    // Overhead view of a prone body. Both elbows travel toward the ribs.
    const s:Point=[100,68]
    for(const side of [-1,1]){
      const root:Point=[100+side*7,110],shoulder:Point=[100+side*14,68]
      line(root,[100+side*11,165],11)
      const elbow=end(shoulder,27,side*(2.76-1.6*t))
      limb(shoulder,elbow,end(elbow,25,side*(2.97+.16*t)))
      line(s,shoulder,12,hot)
    }
    torso([100,108],s,hot);return
  }
  line([18,162],[182,162],2,rail)
  if(kind==='bridge'){
    const s:Point=[49,148],h=end(s,52,1.56+.56*t),foot:Point=[141,155]
    torso(h,s);limb(h,joint(h,foot,37,-1),foot);dot(h,20,hot)
    line(foot,[154,157],7);line(s,[88,155],7,shade);return
  }
  if(kind==='rotation'){
    const h:Point=[68,116],s:Point=[120,110-14*t]
    limb(h,[68,155],[30,155]);line(s,[126,155],7,shade);torso(h,s,hot)
    const elbow=end(s,27,.56+2.32*t)
    limb(s,elbow,[140,104-14*t],hot);return
  }
  if(kind==='press'||kind==='lateral'){
    for(const side of [-1,1]){
      const hip:Point=[100+side*7,103],s:Point=[100+side*15,65]
      line(hip,[100+side*13,155],11);line([100,65],s,15)
      const lateral=kind==='lateral'
      const e=end(s,24,side*(lateral?.18+1.35*t:1.28+1.65*t))
      const hand=end(e,22,side*(lateral?.35+1.33*t:3.24))
      if(lateral){line([100+side*56,148],[100+side*56,64],4,rail);line([100+side*56,64],e,4,rail)}
      limb(s,e,hand);dot(s,14,hot)
      if(lateral)dot(e,11,shade)
    }
    torso([100,103],[100,65]);return
  }
  if(kind==='curl'){
    line([91,146],[140,146],19,rail)
    const h:Point=[101,76],k:Point=[90,106]
    limb(h,[108,106],[108,132],shade);line([108,132],[121,132],6)
    torso(h,[103,39]);limb(h,k,end(k,31,-.1-1.55*t),hot)
    limb([103,40],[119,53],h,shade);return
  }
  const hinge=kind==='hinge'
  const h:Point=[92-(hinge?20*t:0),93+(hinge?10*t:0)]
  const s=end(h,47,Math.PI-(hinge?1.12*t:.16))
  const foot:Point=[102,155],rear:Point=[hinge?76:65,151]
  limb(h,joint(h,rear,35,-1),rear,shade);line(rear,[rear[0]+11,157],6)
  torso(h,s,hinge?light:hot);limb(h,joint(h,foot,33,-1),foot,hinge?hot:light)
  line(foot,[117,156],7)
  if(hinge){
    const hand=end(s,49,-.13*t)
    line(s,hand,8,shade);dot(hand,17,rail);dot(hand,6)
  }else{
    const hand:Point=[s[0]+12+36*t,s[1]+5]
    line([25,30],[25,155],6,rail);line([25,48],hand,2,shade)
    limb(s,joint(s,hand,25,1),hand,shade);dot(hand,10)
  }
}
