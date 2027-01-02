import {useEffect,useState,type ReactNode} from 'react'
import {auth,guestMode} from './auth'
import './access.css'

import {Language} from './Language'
export function Brand(){
  return <div dir="ltr" className="brand" aria-label="HamSet" role="img">
    <svg viewBox="0 0 46 36" aria-hidden="true"><path fill="currentColor" d="M11 2h10l-4 12h12l4-12h10L32 34H22l4-12H14l-4 12H0z"/></svg>
    <strong>HAM<span>SET</span></strong>
  </div>
}
type Mode='welcome'|'login'|'signup'
function accessError(error:unknown,signup:boolean){
  const {status,code,name,message}=(error??{}) as {status?:number,code?:string,name?:string,message?:string}
  if(status===429)return 'تعداد تلاش‌ها زیاد است. کمی بعد دوباره امتحان کن.'
  // Supabase also labels some gateway responses as retryable fetch errors.
  if(status&&status>=500)return 'سرویس ورود و ثبت‌نام موقتاً دچار مشکل شده است. کمی بعد دوباره تلاش کن.'
  if(status===0||status===408||name==='AuthRetryableFetchError'||name==='TimeoutError'||name==='AbortError')
    return 'ارتباط با سرویس ورود برقرار نشد. اینترنت و اتصال VPN را بررسی کن و دوباره تلاش کن.'
  if(!signup&&(code==='invalid_credentials'||(!code&&status===400&&message==='Invalid login credentials')))
    return 'ایمیل یا رمز عبور درست نیست. هر دو را بررسی کن.'
  return signup?'ثبت‌نام انجام نشد. ایمیل و رمز را بررسی کن یا وارد حساب قبلی شو.':'ورود کامل نشد. دوباره تلاش کن.'
}
function Access({guest}:{guest:()=>void}){
  const [mode,change]=useState<Mode>('welcome')
  const [email,setEmail]=useState('')
  const [password,setPassword]=useState('')
  const [repeat,confirmPassword]=useState('')
  const [pending,lock]=useState(false)
  const [error,warn]=useState('')
  const signup=mode==='signup'
  function go(m:Mode){change(m);warn('');setPassword('');confirmPassword('')}
  useEffect(()=>{window.scrollTo(0,0);document.querySelector<HTMLElement>('.access h1')?.focus({preventScroll:true})},[mode])
  async function submit(){
    if(!auth||pending)return
    warn('');lock(true)
    try{
      if(!navigator.onLine){warn('برای ورود به اینترنت وصل شوید. حالت مهمان آفلاین هم کار می‌کند.');return}
      if(signup&&password!==repeat){warn('تکرار رمز عبور یکسان نیست.');return}
      const credentials={email:email.trim(),password}
      const {data,error}=signup?await auth.signUp(credentials):await auth.signInWithPassword(credentials)
      if(error||!data.session)warn(accessError(error,signup))
    }catch(error){warn(accessError(error,signup))}finally{lock(false)}
  }
  const welcome=mode==='welcome'
  return <main className={'access '+(welcome?'welcome':'enter')}>
    <section className="portrait">
      <Brand/>{welcome&&<Language/>}
      {!welcome&&<button className="back" aria-label="بازگشت" disabled={pending} onClick={()=>go('welcome')}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>
      </button>}
    </section>
    <section className="access-body">
      {welcome?<><div className="eyebrow">هم‌ست</div>
        <h1 tabIndex={-1}>تمرین تو،<br/><span>با ریتم خودت</span></h1>
        <p>از انتخاب حرکت تا آخرین ست، برنامه‌ات را متناسب با هدف و زمانت بساز.</p>
        <button className="primary" onClick={()=>go('signup')}>ساخت حساب <i aria-hidden="true">←</i></button>
        <button className="secondary" onClick={()=>go('login')}>ورود به حساب</button>
      </>:<form onSubmit={e=>{e.preventDefault();void submit()}}>
        <div className="eyebrow">{signup?'عضویت در هم‌ست':'ورود به حساب'}</div>
        <h1 tabIndex={-1}>{signup?'حسابت را بساز':'خوش برگشتی'}</h1>
        <p>{signup?'نسخه آزمایشی است. ایمیل تأیید نمی‌شود و بازیابی رمز فعال نیست. از رمز مخصوص این تست استفاده کن.':'با ایمیل و رمز عبورت وارد شو.'}</p>
        <label>ایمیل<input required type="email" dir="ltr" autoComplete="username" value={email} onChange={e=>setEmail(e.target.value)} placeholder="name@example.com"/></label>
        <label>رمز عبور<input required type="password" dir="ltr" autoComplete={signup?'new-password':'current-password'} minLength={signup?10:1} value={password} onChange={e=>setPassword(e.target.value)} placeholder={signup?'حداقل ۱۰ نویسه':''}/></label>
        {signup&&<label>تکرار رمز عبور<input required type="password" dir="ltr" autoComplete="new-password" value={repeat} onChange={e=>confirmPassword(e.target.value)}/></label>}
        {!auth&&<small>ورود آنلاین فعال نیست. از حالت مهمان استفاده کن.</small>}
        {error&&<p role="alert">{error}</p>}
        <button className="primary" disabled={pending||!auth}>{pending?'در حال بررسی…':signup?'ثبت‌نام و ادامه':'ورود'}</button>
        <button type="button" disabled={pending} className="link" onClick={()=>go(signup?'login':'signup')}>{signup?'حساب داری؟ ورود':'حساب نداری؟ ثبت‌نام'}</button>
      </form>}
      <button className="link guest" disabled={pending} onClick={guest}>ادامه به‌عنوان مهمان</button>
    </section>
  </main>
}

export function Gate({children}:{children:(owner:string,exit:()=>void)=>ReactNode}){
  const [owner,setOwner]=useState<string|null|undefined>(auth?undefined:null)
  const [guest,setGuest]=useState(()=>guestMode())
  const [error,warn]=useState(false)
  useEffect(()=>{
    if(!auth)return
    const {data}=auth.onAuthStateChange((event,session)=>{
      if(session||event==='SIGNED_OUT'){guestMode(false);setGuest(false)}
      setOwner(session?.user.id??null)
    })
    return ()=>data.subscription.unsubscribe()
  },[])
  async function exit(){
    warn(false)
    try{sessionStorage.removeItem('hamset-intake')}catch{}
    if(owner&&auth){
      try{const result=await auth.signOut({scope:'local'});if(result.error)warn(true)}
      catch{warn(true)}
    }else{guestMode(false);setGuest(false)}
  }
  if(owner===undefined)return <main><Brand/><p>در حال بررسی ورود…</p></main>
  if(!owner&&!guest)return <Access guest={()=>{guestMode(true);setGuest(true)}}/>
  return <div key={owner??'guest'}>{error&&<p role="alert">خروج انجام نشد. اتصال را بررسی کنید.</p>}{children(owner??'local',exit)}</div>
}
