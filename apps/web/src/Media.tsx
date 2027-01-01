import {withheldDemo} from './review'
import {diagram,paint,pose,family} from './motion'
import {cacheVideo,useSavedPreview,useVideoSettings} from './Downloads'
import display from '../../../mobile/display.json'
import {useEffect,useRef,useState} from 'react'
import type {Exercise} from './catalog'

// Side view. The forefoot stays planted while the ankle follows the heel.
function CalfRaise({play}:{play:boolean}){
  return <svg className="floor-calf" viewBox="0 0 160 160" aria-label="بالا و پایین بردن پاشنه روی زمین" role="img">
    <path d="M22 143H138" stroke="#86868e" strokeWidth="2"/>
    <g className={play?'calf-lift':''}>
      <path d="M62 15Q59 39 68 55Q53 74 66 98L70 127H83L88 67Q88 58 86 53L92 15" fill="#d3d5d9"/>
      <path d="M68 58Q51 76 72 106Q86 85 80 61Z" fill="#ff8845"/>
      <path d="M87 61L81 117" stroke="#8f949e" strokeWidth="3"/>
    </g>
    <path className={play?'heel-rise':''} d="M70 118L65 134Q62 142 72 142H120Q124 136 116 134L101 131L82 118Z" fill="#d3d5d9"/>
    <path d="M45 127V100M38 107L45 100L52 107" stroke="#ff914d" strokeWidth="3" fill="none"/>
  </svg>
}

function Illustration({item,preview}:{item:Exercise,preview?:boolean}){
  const node=useRef<HTMLCanvasElement>(null)
  const [playing,toggle]=useState(()=>!matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [failed,fail]=useState(false)
  const progress=useRef(0)
  const kind=pose(item)
  const active=preview===undefined?playing:preview&&playing
  useEffect(()=>{
    let stop=false,handle=0,last=-100
    const canvas=node.current!
    const render=async()=>{
      const draw=kind?undefined:(await import('./illustration.generated.js')).drawCoach
      const tick=(ms:number)=>{
        if(stop)return
        if(ms-last>=50){
          last=ms
          const phase=progress.current
          if(active)progress.current+=Math.PI/42
          try{
            if(kind)paint(canvas,kind,phase)
            else draw!(canvas,item.model!,phase)
          }catch{fail(true);return}
        }
        if(active)handle=requestAnimationFrame(tick)
      }
      tick(performance.now())
    }
    void render().catch(()=>{if(!stop)fail(true)})
    return ()=>{stop=true;cancelAnimationFrame(handle)}
  },[active,item,kind])
  if(failed)return imageUrl(item)?<img src={imageUrl(item)} alt=""/>:<small>راهنمای اجرا</small>
  const art=<canvas className="motion-figure" ref={node} width={kind?600:680} height={kind?540:448} aria-label={item.title}/>
  return preview!==undefined?art:<>{art}<button className="text-btn" onClick={()=>toggle(!playing)} aria-pressed={playing}>
    {playing?'توقف':'پخش'} نمایش شماتیک حرکت</button>
    {family(item)&&<small>{['activity','massage'].includes(kind!)?'نماد متحرک فعالیت':'نمای کلی الگوی حرکت · برای جزئیات این نوع حرکت، مراحل اجرا را بخوان.'}</small>}</>
}

function Model({id}:{id:number}){
  const canvas=useRef<HTMLCanvasElement>(null)
  const angle=useRef(0),phase=useRef(0)
  const [active,setActive]=useState(()=>!matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [status,setStatus]=useState('در حال آماده‌سازی مدل…')
  const [angleStep,redraw]=useState(0)
  useEffect(()=>{
    let cancelled=false,handle=0,previous=0
    const node=canvas.current!
    import('./model.generated.js').then(({render})=>{
      const paint=(now:number)=>{
        if(cancelled)return
        if(!previous||now-previous>=33){
          if(active && previous)phase.current+=Math.min(150,now-previous)*Math.PI/2000
          previous=now
          try{
            const rotated=render(node,id,phase.current,angle.current)
            setStatus(rotated?'برای چرخاندن مدل، آن را به چپ یا راست بکشید.':'نمای دوبعدی · چرخش در دسترس نیست')
          }catch{setStatus('مدل در دسترس نیست. راهنمای حرکت را بخوانید.');return}
        }
        if(active)handle=requestAnimationFrame(paint)
      }
      if(!cancelled)paint(performance.now())
    }).catch(()=>{if(!cancelled)setStatus('دریافت مدل ممکن نشد.')})
    return ()=>{cancelled=true;cancelAnimationFrame(handle)}
  },[active,id,angleStep])
  function turn(by:number){
    angle.current+=by
    if(!active)redraw(x=>x+1)
  }
  const last=useRef(0)
  return <section>
    <canvas width={1280} height={720} ref={canvas} aria-label="مدل آموزشی حرکت"
      onPointerDown={e=>{last.current=e.clientX;e.currentTarget.setPointerCapture(e.pointerId)}}
      onPointerMove={e=>{
        if(e.currentTarget.hasPointerCapture(e.pointerId)){
          turn((e.clientX-last.current)*.02)
          last.current=e.clientX
        }
      }}/>
    <small role="status">{status}</small>
    <div className="controls">
      <button onClick={()=>setActive(!active)}>{active?'مکث':'پخش'}</button>
      {!status.includes('دوبعدی')&&<>
        <button onClick={()=>turn(.55)}>چرخش راست</button>
        <button onClick={()=>turn(-.55)}>چرخش چپ</button>
      </>}
    </div>
  </section>
}

export function imageUrl(item:Exercise){
  if(withheldDemo(item.id))return
  if(!item.hd&&item.id==='planfit:kneeling-upper-back-rotation')return new URL('./rotation.webp',import.meta.url).href
  const key=item.hd ?? (item.model===undefined?undefined:'native-'+item.model)
  return key===undefined?undefined:import.meta.env.BASE_URL+'posters/'+key+'.webp'
}

export function Media({item}:{item:Exercise}){
  return item.id===154||withheldDemo(item.id)?null:<Player item={item}/>
}
function Player({item}:{item:Exercise}){
  const [native,setNative]=useState(false)
  const [prepared,ready]=useState<string>()
  const [movie,setMovie]=useState(Boolean(item.hd))
  const [playing,setPlaying]=useState(false)
  function toggle(video:HTMLVideoElement){
    if(video.paused)void video.play().catch(()=>{})
    else video.pause()
  }
  const [failed,setFailed]=useState(false)
  const player=useRef<HTMLVideoElement>(null)
  const {restricted}=useVideoSettings()
  const cached=useSavedPreview(item,movie&&!failed)
  useEffect(()=>{
    if(restricted||!item.stream||!movie||failed)return
    let mounted=true
    const prepare=()=>{
      if(!window.caches){ready(item.hd);return}
      // Keep saving even if the user moves to the next exercise.
      void cacheVideo(item).catch(()=>{if(mounted)ready(item.hd)})
    }
    prepare()
    window.addEventListener('online',prepare)
    return ()=>{
      mounted=false
      window.removeEventListener('online',prepare)
    }
  },[item,movie,failed,restricted])
  const local=native?undefined:cached
  const playable=!!local||(!restricted&&(native||!item.stream||prepared===item.hd))
  useEffect(()=>{
    const video=player.current
    if(video&&playable){
      video.muted=true
      void video.play().catch(()=>{})
    }
  },[item.hd,movie,failed,playable])
  const base=import.meta.env.BASE_URL
  return <>
    {!item.hd&&item.id==='hamset:floor-calf'&&<CalfRaise play/>}
    {diagram(item)&&!display.models&&<Illustration key={item.id} item={item}/>}
    {(!movie || failed) && !diagram(item) && !(display.models && item.model!==undefined && !movie) && imageUrl(item) &&
      <img className="hamset-still" src={imageUrl(item)} alt={item.title}/>}
    {display.models && item.model!==undefined && item.hd && <div className="controls">
      <button aria-pressed={!movie} onClick={()=>setMovie(false)}>{display.models && item.model!==undefined?'مدل ۳۶۰°':'تصویر هم‌ست'}</button>
      <button aria-pressed={movie} onClick={()=>setMovie(true)}>انیمیشن هم‌ست HD</button>
    </div>}
    {display.models && !movie && item.model!==undefined && <Model id={item.model}/>}
    {movie && item.hd && (restricted&&!local?<small role="status">ویدیو ذخیره نشده و اتصال Wi-Fi تأیید نشد.</small>:failed?
      <div role="alert">دریافت انیمیشن ممکن نشد.<button onClick={()=>{ready(undefined);setFailed(false)}}>تلاش دوباره</button></div>:
      <video ref={player} autoPlay playsInline muted loop role="button" tabIndex={0} aria-pressed={playing}
        onPlaying={()=>setPlaying(true)} onPause={()=>setPlaying(false)}
        onClick={e=>toggle(e.currentTarget)}
        onKeyDown={e=>{
          if(e.key===' ' || e.key==='Enter'){
            e.preventDefault()
            if(!e.repeat)toggle(e.currentTarget)
          }
        }} aria-label={item.title}
        onError={()=>{
          // Some native media stacks reject blob URLs. Keep Wi-Fi restrictions on fallback.
          if(local&&!restricted)setNative(true)
          else setFailed(true)
        }} poster={base+'posters/'+item.hd+'.webp'} data-file={base+'hd/'+item.hd+'.mp4'} src={local||(playable?base+'hd/'+item.hd+'.mp4':undefined)}/>)}
  </>
}

// Offscreen rows release their decoder. Opening a full guide still uses the
// existing verified download path. Previews never enqueue an entire list.
export function MotionTile({item,play}:{item:Exercise,play:boolean}){
  return item.id===154||withheldDemo(item.id)?null:<Preview item={item} play={play}/>
}
function Preview({item,play}:{item:Exercise,play:boolean}){
  const ref=useRef<HTMLSpanElement>(null)
  const [visible,show]=useState(false)
  const [broken,fail]=useState(false)
  const [active,wake]=useState(!document.hidden)
  useEffect(()=>{
    const update=()=>wake(!document.hidden)
    const retry=()=>fail(false)
    const observer=new IntersectionObserver(([entry])=>show(!!entry?.isIntersecting))
    observer.observe(ref.current!)
    document.addEventListener('visibilitychange',update)
    window.addEventListener('online',retry)
    return ()=>{observer.disconnect();document.removeEventListener('visibilitychange',update);window.removeEventListener('online',retry)}
  },[])
  const poster=imageUrl(item)
  const cached=useSavedPreview(item,visible&&play&&active&&!broken)
  return <span className="motion-tile" ref={ref} aria-hidden="true">
    {diagram(item)&&visible?<Illustration item={item} preview={play&&active}/>:!item.hd&&item.id==='hamset:floor-calf'?<CalfRaise play={visible&&play&&active}/>:cached?
      <video muted playsInline loop autoPlay disablePictureInPicture poster={poster} onError={()=>fail(true)}
        src={cached}/>:
      poster?<img src={poster} alt="" loading="lazy"/>:<small>راهنما</small>}
    <i>i</i>
  </span>
}
