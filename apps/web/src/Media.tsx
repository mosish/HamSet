import {cacheVideo} from './Downloads'
import display from '../../../mobile/display.json'
import {useEffect,useRef,useState} from 'react'
import type {Exercise} from './catalog'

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
  if(item.id==='planfit:kneeling-upper-back-rotation')return new URL('./rotation.webp',import.meta.url).href
  const key=item.hd ?? (item.model===undefined?undefined:'native-'+item.model)
  return key===undefined?undefined:import.meta.env.BASE_URL+'posters/'+key+'.webp'
}

export function Media({item}:{item:Exercise}){
  const [prepared,ready]=useState<string>()
  const [movie,setMovie]=useState(Boolean(item.hd))
  const [playing,setPlaying]=useState(false)
  function toggle(video:HTMLVideoElement){
    if(video.paused)void video.play().catch(()=>{})
    else video.pause()
  }
  const [failed,setFailed]=useState(false)
  const player=useRef<HTMLVideoElement>(null)
  useEffect(()=>{
    if(!item.stream||item.stream.included||!movie||failed)return
    let mounted=true
    const prepare=()=>{
      if(!navigator.serviceWorker?.controller)return
      // Keep saving even if the user moves to the next exercise.
      void cacheVideo(item).catch(()=>{}).finally(()=>{if(mounted)ready(item.hd)})
    }
    if(!navigator.serviceWorker?.controller)ready(item.hd)
    prepare()
    navigator.serviceWorker?.addEventListener('controllerchange',prepare)
    window.addEventListener('online',prepare)
    return ()=>{
      mounted=false
      navigator.serviceWorker?.removeEventListener('controllerchange',prepare)
      window.removeEventListener('online',prepare)
    }
  },[item,movie,failed])
  const playable=!item.stream||item.stream.included||prepared===item.hd
  useEffect(()=>{
    const video=player.current
    if(video&&playable){
      video.muted=true
      void video.play().catch(()=>{})
    }
  },[item.hd,movie,failed,playable])
  const base=import.meta.env.BASE_URL
  return <>
    {(!movie || failed) && !(display.models && item.model!==undefined && !movie) && imageUrl(item) &&
      <img className="hamset-still" src={imageUrl(item)} alt={item.title}/>}
    {display.models && item.model!==undefined && item.hd && <div className="controls">
      <button aria-pressed={!movie} onClick={()=>setMovie(false)}>{display.models && item.model!==undefined?'مدل ۳۶۰°':'تصویر هم‌ست'}</button>
      <button aria-pressed={movie} onClick={()=>setMovie(true)}>انیمیشن هم‌ست HD</button>
    </div>}
    {display.models && !movie && item.model!==undefined && <Model id={item.model}/>}
    {movie && item.hd && (failed?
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
        onError={()=>setFailed(true)} poster={base+'posters/'+item.hd+'.webp'} src={playable?base+'hd/'+item.hd+'.mp4':undefined}/>)}
  </>
}

// Offscreen rows release their decoder. Opening a full guide still uses the
// existing verified download path. Previews never enqueue an entire list.
export function MotionTile({item,play}:{item:Exercise,play:boolean}){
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
  return <span className="motion-tile" ref={ref} aria-hidden="true">
    {visible&&play&&active&&!broken&&item.hd?
      <video muted playsInline loop autoPlay disablePictureInPicture poster={poster} onError={()=>fail(true)}
        src={import.meta.env.BASE_URL+'hd/'+item.hd+'.mp4'}/>:
      poster?<img src={poster} alt="" loading="lazy"/>:<small>راهنما</small>}
    <i>i</i>
  </span>
}
