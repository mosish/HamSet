type P=[number,number]
// Abstract joint paths, independent of equipment geometry.
export function patternMotion(c:CanvasRenderingContext2D,k:string,a:number){
  const t=(1-Math.cos(a))/2,v=Math.sin(a),ink='#e5e5ea',accent='#ff914d',dim='#7b8290'
  function link(x:P,y:P,w=8,color=ink){
    c.beginPath();c.lineWidth=w;c.lineCap='round';c.strokeStyle=color
    c.moveTo(...x);c.lineTo(...y);c.stroke()
  }
  function path(x:P,y:P,z:P,color=ink){link(x,y,8,color);link(y,z,7,color)}
  const polar=([x,y]:P,r:number,b:number):P=>[x+r*Math.sin(b),y+r*Math.cos(b)]
  function body(h:P,s:P){
    link(h,s,16)
    const head=polar(s,17,Math.atan2(s[0]-h[0],s[1]-h[1]))
    link(head,head,19)
  }
  if(k==='cycle'){
    for(const x of [49,151]){
      c.beginPath();c.arc(x,124,29,0,Math.PI*2);c.strokeStyle=dim;c.lineWidth=4;c.stroke()
    }
    path([49,124],[86,88],[101,125],dim)
    path([101,125],[137,86],[151,124],dim)
    body([86,84],[114,48]);path([114,48],[129,65],[137,86])
    for(const i of [1,-1]){
      const foot=polar([101,125],16*i,a)
      path([86,84],[122+i*10*v,96+9*i*Math.cos(a)],foot,i>0?accent:dim)
    }
    return
  }
  if(k==='stride'||k==='box'){
    const h:P=[93,96+3*v],s:P=[97,50+3*v]
    body(h,s)
    for(const i of [-1,1]){
      const knee=polar(h,31,k==='box'?i*.42:.21+i*.53*v)
      path(h,knee,polar(knee,30,k==='box'?i*.32:-.32+i*.42*v),i>0?ink:dim)
      if(k==='stride'){
        const elbow=polar(s,23,-.52*i*v)
        path(s,elbow,polar(elbow,22,1-.51*i*v),accent)
      }else{
        const reach=Math.max(0,i*v)
        path(s,[107+13*reach,70-19*reach],[114+29*reach,42+6*reach],i>0?accent:dim)
      }
    }
    return
  }
  if(k==='wrist'){
    link([30,96],[107,96],16)
    const hand=polar([107,96],35,1.1+t)
    link([107,96],hand,12,accent);link(hand,hand,17,dim)
    return
  }
  if(k==='activity'||k==='massage'){
    // Activity log categories have no prescribed exercise technique.
    for(let i=0;i<3;i++){
      c.beginPath();c.lineWidth=7;c.strokeStyle=[accent,ink,dim][i]!
      const b=a*(1+i*.2)+i*2
      c.arc(100,90,52-i*12,b,b+3.8+i*.5);c.stroke()
    }
    if(k==='massage')link([90+v*12,90],[90+v*12,90],23,accent)
    return
  }
  link([18,158],[182,158],2,dim)
  if(['crunch','legs','invert','legCurl','bridge','legPress','extend','fold'].includes(k)){
    const h:P=[91,k==='bridge'?145-26*t:k==='invert'?138-44*t:143]
    const angle=k==='extend'||k==='legPress'?3.43:k==='fold'?3-.82*t:k==='crunch'?4.65-.82*t:4.65
    const s:P=k==='bridge'?[42,143]:polar(h,49,angle)
    body(h,s)
    const b=k==='legs'?1.7+t*1.38:k==='invert'?2.6+t*.9:k==='extend'?1.6:k==='legPress'?3-t*1.1:k==='fold'?1.48:2.57
    const knee=polar(h,36,b)
    path(h,knee,polar(knee,36,k==='extend'?1.55*t:k==='legCurl'?1.6-1.3*t:k==='legPress'?1+t*.75:k==='bridge'||k==='crunch'?.56:b),accent)
    link(s,polar(s,38,k==='fold'?1.5:1.2),6,dim)
    return
  }
  if(['plank','climb','pushup','back','dog'].includes(k)){
    const h:P=[88,k==='dog'?114-52*t:k==='pushup'?105+32*t:k==='back'?144:111]
    const s:P=[137,k==='pushup'?96+34*t:k==='back'?143-34*t:k==='dog'?112-22*t:97]
    path(h,[57,132],[26,152],dim)
    if(k==='climb')path(h,[60+63*t,131],[29+58*t,150],accent)
    body(h,s)
    path(s,[136-(k==='pushup'?24*t:0),128],[146,153],accent)
    if(k==='plank')link(s,polar(s,48,1.55*t),7,accent)
    return
  }
  const low=['squat','thruster','clean','lunge','jump'].includes(k)?1-t:0
  const lift=k==='calf'?8*t:k==='jump'?18*Math.max(0,-v):0
  const h:P=[97-low*19,94+low*29-lift]
  const lean=k==='hinge'?1.1*t:k==='bentRow'?.94:k==='drive'?.58:k==='bend'?.61*v:low*.38
  const s=polar(h,46,Math.PI-lean)
  for(const i of [-1,1]){
    let f:P=[97+i*14,154-lift],j:P=[97+i*10+low*20,124+low*5-lift]
    if(k==='lunge'&&i<0){f=[39,149];j=[74,122+26*low]}
    if(i>0&&k==='step'){j=polar(h,31,1.55*t);f=polar(j,30,0)}
    if(i<0&&(k==='side'||k==='kick')){j=polar(h,31,-.2-t*(k==='side'?1.05:.65));f=polar(j,30,k==='side'?-.2-t:-.3-t*.7)}
    path(h,j,f,i<0?dim:ink)
    link(f,[f[0]+9,f[1]],5)
  }
  body(h,s)
  if(k==='breath')link([88-t*6,80],[106+t*6,80],5,accent)
  for(const i of [-1,1]){
    const root:P=[s[0]+12*i,s[1]]
    link(s,root,11)
    let u=.16,b=.25
    switch(k){
      case 'row':case 'bentRow':case 'drive':{
        const d=k==='bentRow'?.1:1.4
        path(s,polar(s,25,d-1.55*t),polar(s,47-27*t,d),accent);continue
      }
      case 'chest':case 'squeeze':{
        const x:P=[s[0]+9+37*t,s[1]+6]
        path(s,[s[0]+23*t,s[1]+24-18*t],x,accent);continue
      }
      case 'curl':u=.12;b=.25+2.48*t;break
      case 'triceps':u=.09;b=1.85-1.72*t;break
      case 'press':case 'thruster':case 'clean':u=1.25+1.68*t;b=3;break
      case 'raise':u=b=.18+1.6*t;break
      case 'fly':case 'rear':{
        const d=k==='rear'?t:1-t
        path(root,[root[0]+i*24*d,s[1]+9],[100+i*(5+51*d),s[1]+3],accent);continue
      }
      case 'rotate':path(root,[root[0],s[1]+23],[root[0]+i*(44*t-19),s[1]+16],accent);continue
      case 'twist':link([100-42*v,52],[100+42*v,63],7,accent);continue
      case 'overhead':u=2.8;b=.22+2.65*t;break
      case 'pullover':u=b=3-1.65*t;break
      default:u=b=k==='hinge'?.03:.2+.1*t
    }
    path(root,polar(root,22,u*i),polar(polar(root,22,u*i),21,b*i),accent)
  }
}
