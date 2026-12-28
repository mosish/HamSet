// Phase 0: a verified, guest-only checkpoint. No automatic storage cutover.
const recovery = (() => {
  const key = "hamset1", themeKey = "hamset-theme";
  let observed, fault, pending, blocked = false;
  const object = x => x !== null && typeof x === "object" && !Array.isArray(x);
  const number = x => Number.isFinite(x) && x >= 0;
  const index = x => Number.isSafeInteger(x) && x >= 0;
  const list = (xs, fn) => Array.isArray(xs) && xs.every(fn);
  const date = x => typeof x === "string" && /^\d{4}-\d\d-\d\d$/.test(x) &&
    Number.isFinite(Date.parse(x)) && new Date(x).toISOString().slice(0,10) === x;
  const validIds = new Set([...Object.keys(db).map(Number), ...planfit.map(x=>"planfit:"+x.slug)]);
  const id = x => validIds.has(x);
  function check(ok) { if (!ok) throw new Error("Invalid HamSet data"); }
  function entry(x, historical=false) {
    // Historical records may refer to a retired movement. Reports have a fallback title.
    return object(x) && (id(x.id) || (historical && (index(x.id) ||
      typeof x.id==="string" && /^planfit:[a-z0-9-]+$/.test(x.id)))) && (x.time === false || number(x.time)) &&
      (x.j == null ? x.time > 0 : index(x.j) && x.j > 0 && number(x.kg) && number(x.reps));
  }
  function validate(raw) {
    const data = JSON.parse(raw);
    check(object(data) && object(data.p) && object(data.plans));
    const p = data.p;
    check(typeof p.name === "string" && list(p.days,n=>index(n)&&n<7) && p.days.length &&
      list(p.gear,index) && list(p.risk,n=>index(n)&&n<7) && list(p.focus,n=>index(n)&&n<10) &&
      index(p.level) && p.level<3 && index(p.goal) && p.goal<goals.length &&
      number(p.min) && p.min>0 && number(p.rest));
    for (const [day,w] of Object.entries(data.plans)) {
      check(date(day) && object(w) && list(w.ids,id) && list(w.before,id) && list(w.after,id) &&
        list(w.targets,n=>index(n)&&n<10) && list(w.risk,n=>index(n)&&n<7) && list(w.gear,index) &&
        index(w.sets) && w.sets>0 && number(w.reps) && number(w.rest));
    }
    check(list(data.history,h=>object(h) && date(h.date) && number(h.sec) &&
      typeof h.done==="boolean" && list(h.log,x=>entry(x,true)) && index(h.total) && h.total>=h.log.length));
    if (data.run != null) {
      const r=data.run;
      check(object(r) && date(r.date) && list(r.q,x=>entry(x)) && index(r.i) && r.i<r.q.length &&
        list(r.log,x=>entry(x)) && r.log.length<=r.i && number(r.elapsed) && number(r.since) &&
        number(r.until) && number(r.rest) && typeof r.resting==="boolean");
    }
    return data;
  }
  function load(defaults) {
    try {
      observed=localStorage.getItem(key);
      return observed===null ? defaults : validate(observed);
    } catch (e) {
      blocked=true;
      fault=observed===undefined ? "دسترسی به حافظه مرورگر ممکن نیست." : "اطلاعات ذخیره‌شده قابل خواندن نیست. نسخه اصلی حفظ شد.";
      return defaults;
    }
  }
  function theme() {
    try {return localStorage.getItem(themeKey)} catch {return null}
  }
  function setTheme(value) {
    try {localStorage.setItem(themeKey,value)}
    catch {alert("ذخیره تم ممکن نیست. فضای مرورگر را بررسی کنید.")}
  }
  function persist(raw) {
    if (localStorage.getItem(key)!==observed) throw new Error("stale");
    localStorage.setItem(key,raw);
    observed=raw;
  }
  function save(data) {
    if (blocked) return;
    const raw=JSON.stringify(data);
    try {persist(raw)}
    catch (e) {
      pending=raw;
      blocked=true;
      fault=e.message==="stale" ? "اطلاعات در صفحه دیگری تغییر کرده است. تغییرات این صفحه را دریافت کنید." :
        "تغییرات ذخیره نشد. فضای مرورگر یا مجوز ذخیره را بررسی کنید. پیش از خروج نسخه بگیرید.";
      queueMicrotask(panel);
    }
  }

  // Await transaction completion, not just individual request success.
  async function transaction(mode, action) {
    const conn=await new Promise((resolve,reject)=>{
      const req=indexedDB.open("hamset-phase0-guest",1);
      req.onupgradeneeded=()=>{for(const name of ["meta","records"])req.result.createObjectStore(name)};
      req.onerror=()=>reject(req.error);
      let waiting=false;
      req.onblocked=()=>{waiting=true;reject(new Error("blocked"))};
      req.onsuccess=()=>waiting?req.result.close():resolve(req.result);
    });
    try {
      return await new Promise((resolve,reject)=>{
        const tx=conn.transaction(["meta","records"],mode);
        let result;
        tx.oncomplete=()=>resolve(result);
        tx.onabort=()=>reject(tx.error || new Error("aborted"));
        try {result=action(tx.objectStore("meta"),tx.objectStore("records"))}
        catch(e){tx.abort();reject(e)}
      });
    } finally {conn.close()}
  }
  function rows(data) {
    const items=[["guest/profile",data.p]];
    for (const [day,w] of Object.entries(data.plans)) items.push(["guest/day/"+day,w]);
    // History is newest first. Count from the oldest to keep keys stable on prepend.
    data.history.forEach((h,i)=>items.push(["guest/history/"+(data.history.length-1-i),h]));
    if(data.run)items.push(["guest/active",data.run]);
    return items;
  }
  async function read() {
    const [meta,keys,values]=await transaction("readonly",(m,r)=>[m.get("checkpoint"),r.getAllKeys(),r.getAll()]);
    const v=meta.result;
    check(v?.version===1 && typeof v.raw==="string");
    const data=validate(v.raw);
    const actual=new Map(keys.result.map((key,i)=>[key,values.result[i]]));
    const expected=rows(data);
    check(expected.length===actual.size && expected.every(([k,x])=>JSON.stringify(actual.get(k))===JSON.stringify(x)));
    return v;
  }
  async function stage() {
    check(!blocked && observed!==null && localStorage.getItem(key)===observed);
    const raw=observed, items=rows(validate(raw));
    const snapshot={version:1,raw,theme:theme(),created:Date.now()};
    await transaction("readwrite",(m,r)=>{
      r.clear();
      for(const [k,v] of items)r.put(v,k);
      m.put(snapshot,"checkpoint");
    });
    check((await read()).raw===raw);
  }
  async function restore() {
    const v=await read();
    const previous=observed;
    check(previous!==undefined && localStorage.getItem(key)===previous);
    if(!confirm("بازیابی نسخه "+new Date(v.created).toLocaleString("fa-IR")+"؟ تغییرات پس از آن جایگزین می‌شوند. ابتدا فایل فعلی را دریافت کنید."))return;
    if(previous!==null)await transaction("readwrite",m=>m.put(previous,"beforeRestore"));
    check(previous===observed);
    persist(v.raw);
    blocked=true;
    location.reload();
  }
  function download(raw) {
    const link=document.createElement("a");
    link.href=URL.createObjectURL(new Blob([raw],{type:"application/json"}));
    link.download="hamset-"+Date.now()+".json";
    link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  }
  function panel() {
    const dialog=document.createElement("dialog");
    dialog.dir="rtl";
    dialog.innerHTML='<section class="stack"><h2>پشتیبان و بازیابی</h2><p></p><small>فایل شامل اطلاعات شخصی است. آن را خصوصی نگه دارید. نسخه مرورگر با پاک کردن داده‌های سایت از بین می‌رود. تم و ویدیوها هنگام بازیابی تغییر نمی‌کنند.</small><p role="status"></p></section>';
    dialog.querySelector("p").textContent=fault||"برای نگهداری خارج از این مرورگر فایل را دریافت کنید.";
    const status=dialog.querySelector("[role=status]");
    function button(label,fn) {
      const b=document.createElement("button");
      b.textContent=label;
      b.onclick=async()=>{
        const buttons=dialog.querySelectorAll("button");
        buttons.forEach(x=>x.disabled=true);
        try {await fn()}
        catch {status.textContent="عملیات انجام نشد. نسخه معتبر، فضای خالی و دسترسی مرورگر را بررسی کنید."}
        finally {buttons.forEach(x=>x.disabled=false)}
      };
      dialog.firstElementChild.append(b);
    }
    if(typeof observed==="string")button("دریافت فایل فعلی",()=>download(observed));
    if(pending!==undefined){
      button("دریافت تغییرات ذخیره‌نشده",()=>download(pending));
      button("تلاش دوباره برای ذخیره",()=>{persist(pending);location.reload()});
    }
    if(!blocked && observed!==null)button("ساخت یا جایگزینی نسخه مرورگر",async()=>{
      await stage();status.textContent="نسخه ذخیره و بررسی شد.";
    });
    if(observed!==undefined)button("بازیابی نسخه مرورگر",restore);
    button("دریافت فایل پیش از بازیابی",async()=>{
      const req=await transaction("readonly",m=>m.get("beforeRestore"));
      check(typeof req.result==="string");download(req.result);
    });
    if(!blocked)button("حذف نسخه‌های پشتیبان مرورگر",async()=>{
      if(!confirm("هر دو نسخه پشتیبان حذف شوند؟ تمرین‌های فعلی حفظ می‌شوند."))return;
      await transaction("readwrite",(m,r)=>{m.clear();r.clear()});
      status.textContent="نسخه‌های پشتیبان حذف شدند.";
    });
    if(blocked){
      dialog.oncancel=e=>e.preventDefault();
      button("بارگذاری دوباره",()=>{if(!pending||confirm("تغییرات ذخیره‌نشده رها شوند؟"))location.reload()});
    }else button("بستن",()=>dialog.close());
    dialog.onclose=()=>dialog.remove();
    document.body.append(dialog);
    dialog.showModal();
  }
  return {load,save,theme,setTheme,panel,stage,read,validate,get blocked(){return blocked}};
})();
