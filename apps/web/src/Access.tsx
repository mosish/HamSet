import {useEffect,useState,type ReactNode} from 'react'
import {auth,digits,guestMode} from './auth'
import './access.css'

export function Brand(){
  return <div dir="ltr" className="brand" aria-label="HamSet" role="img">
    <svg viewBox="0 0 46 36" aria-hidden="true"><path fill="currentColor" d="M11 2h10l-4 12h12l4-12h10L32 34H22l4-12H14l-4 12H0z"/></svg>
    <strong>HAM<span>SET</span></strong>
  </div>
}
type Mode='welcome'|'login'|'signup'
function Access({guest}:{guest:()=>void}){
  const [mode,change]=useState<Mode>('welcome')
  const [email,setEmail]=useState('')
  const [code,setCode]=useState('')
  const [sent,showCode]=useState(false)
  const [wait,count]=useState(0)
  const [pending,lock]=useState(false)
  const [error,warn]=useState('')
  const signup=mode==='signup'
  function go(m:Mode){change(m);warn('');showCode(false);setCode('')}
  useEffect(()=>{
    if(!wait)return
    const id=setTimeout(()=>count(wait-1),1000)
    return ()=>clearTimeout(id)
  },[wait])
  useEffect(()=>{window.scrollTo(0,0);document.querySelector<HTMLElement>('.access h1')?.focus({preventScroll:true})},[mode,sent])
  async function submit(verify:boolean){
    if(!auth||pending)return
    warn('');lock(true)
    try{
      if(!navigator.onLine){warn('برای ورود به اینترنت وصل شوید. حالت مهمان آفلاین هم کار می‌کند.');return}
      if(verify){
        const {error,data}=await auth.verifyOtp({email:email.trim(),token:code,type:'email'})
        if(error||!data.session)warn('کد تأیید نشد. آن را بررسی کنید یا کد جدید بگیرید.')
      }else{
        const {error}=await auth.signInWithOtp({email:email.trim(),options:{shouldCreateUser:signup}})
        if(error){warn('ارسال کد انجام نشد. ایمیل و نوع ورود را بررسی و کمی بعد تلاش کنید.');return}
        showCode(true);count(60);setCode('')
      }
    }catch{warn('ارتباط برقرار نشد. دوباره تلاش کنید.')}finally{lock(false)}
  }
  const welcome=mode==='welcome'
  return <main className={'access '+(welcome?'welcome':'enter')}>
    <section className="portrait">
      <Brand/>
      {!welcome&&<button className="back" aria-label="بازگشت" disabled={pending} onClick={()=>go(sent?mode:'welcome')}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>
      </button>}
    </section>
    <section className="access-body">
      {welcome?<><div className="eyebrow">هم‌ست</div>
        <h1 tabIndex={-1}>تمرین تو،<br/><span>با ریتم خودت</span></h1>
        <p>از انتخاب حرکت تا آخرین ست، برنامه‌ات را متناسب با هدف و زمانت بساز.</p>
        <button className="primary" onClick={()=>go('signup')}>ساخت حساب <i aria-hidden="true">←</i></button>
        <button className="secondary" onClick={()=>go('login')}>ورود به حساب</button>
      </>:<form onSubmit={e=>{e.preventDefault();void submit(sent)}}>
        <div className="eyebrow">{sent?'تأیید ایمیل':signup?'عضویت در هم‌ست':'ورود بدون رمز'}</div>
        <h1 tabIndex={-1}>{sent?'کد را وارد کن':signup?'حسابت را بساز':'خوش برگشتی'}</h1>
        <p>{sent?<>کد ارسال‌شده به <bdi>{email}</bdi> را وارد کن.</>:signup?'بعد از تأیید ایمیل، با چند سؤال برنامه‌ات را می‌سازیم.':'برای ورود به حسابت کد یک‌بارمصرف می‌فرستیم.'}</p>
        {sent?<label>کد یک‌بارمصرف<input dir="ltr" className="pin" inputMode="numeric" autoComplete="one-time-code" value={code}
          onChange={e=>setCode(digits(e.target.value))} required pattern="[0-9]{6,10}" maxLength={10} placeholder="• • • • • •"/></label>:
          <label>ایمیل<input type="email" dir="ltr" autoComplete="email" autoCapitalize="none" placeholder="name@example.com" value={email} onChange={e=>setEmail(e.target.value)} required/></label>}
        {!auth&&<small role="status">ارسال ایمیل در این پیش‌نمایش فعال نیست. برای ساخت برنامه، مهمان وارد شو و «ساخت برنامه شخصی» را انتخاب کن.</small>}
        {error&&<p role="alert">{error}</p>}
        <button className="primary" disabled={pending||!auth}>{pending?'در حال بررسی…':sent?'تأیید و ادامه':'دریافت کد'}</button>
        {sent?<button type="button" className="link" disabled={pending||wait>0} onClick={()=>submit(false)}>{wait?'ارسال مجدد تا '+wait.toLocaleString('fa-IR')+' ثانیه':'ارسال دوباره کد'}</button>:
        <button type="button" disabled={pending} className="link" onClick={()=>go(signup?'login':'signup')}>{signup?'حساب داری؟ ورود':'حساب نداری؟ ثبت‌نام'}</button>}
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
