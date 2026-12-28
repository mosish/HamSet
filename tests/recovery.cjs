const assert=require("node:assert/strict");

// Called by legacy.cjs on the offline test origin, never a personal profile.
module.exports=async function testRecovery(p) {
  const valid=await p.evaluate(()=>{
    beginNow();advance(true);pause();go(2);
    s.p.extra={optional:false,zero:0};
    s.history.push(structuredClone(s.history[0]));
    save();
    return localStorage.getItem("hamset1");
  });
  const raw=()=>p.evaluate(()=>localStorage.getItem("hamset1"));
  const setRaw=async value=>{
    await p.evaluate(x=>localStorage.setItem("hamset1",x),value);
    await p.reload();
  };
  const button=text=>p.getByRole("button",{name:text,exact:true});
  await button("پشتیبان و بازیابی").click();
  await button("ساخت یا جایگزینی نسخه مرورگر").click();
  await p.getByText("نسخه ذخیره و بررسی شد.").waitFor();
  await button("بستن").click();
  await p.evaluate(()=>recovery.stage());
  assert.equal(await p.evaluate(async()=>(await recovery.read()).raw),valid);
  assert.equal(await raw(),valid);
  console.log("PASS repeat staging, duplicate sessions, active cursor and unknown fields");

  const failures=await p.evaluate(async()=>{
    const original=IDBObjectStore.prototype.put;
    s.p.name="changed";save();
    const results=[];
    for (const kind of ["abort","QuotaExceededError"]){
      IDBObjectStore.prototype.put=function(...args){
        if(this.name==="meta"){
          if(kind==="abort"){this.transaction.abort();return}
          throw new DOMException("fixture",kind);
        }
        return original.apply(this,args);
      };
      try{await recovery.stage();results.push(false)}
      catch{results.push(true)}
      finally{IDBObjectStore.prototype.put=original}
    }
    return results;
  });
  assert.deepEqual(failures,[true,true]);
  assert.equal(await p.evaluate(async()=>(await recovery.read()).raw),valid);
  assert.equal(JSON.parse(await raw()).p.name,"changed");
  console.log("PASS interrupted and quota-failed migrations retain the prior checkpoint");
  const invalid=["{broken","null","[]","",...[
    d=>d.p.days=[],d=>d.p.risk=[99],d=>d.history[0].log=null,
    d=>d.history[0].date="2026-02-31",d=>d.run.i=d.run.q.length,
    d=>d.run.q[0].id="planfit:missing",d=>Object.values(d.plans)[0].ids=[null],
  ].map(mutate=>{const d=JSON.parse(valid);mutate(d);return JSON.stringify(d)})];
  for (const x of invalid){
    await setRaw(x);
    assert(await p.evaluate(()=>recovery.blocked));
    assert.equal(await raw(),x);
    assert(await button("دریافت فایل فعلی").isVisible());
  }
  const last=invalid.at(-1);
  const download=p.waitForEvent("download");
  await button("دریافت فایل فعلی").click();
  assert.equal(require("node:fs").readFileSync(await (await download).path(),"utf8"),last);
  await Promise.all([p.waitForEvent("dialog").then(d=>d.dismiss()),button("بازیابی نسخه مرورگر").click()]);
  assert.equal(await raw(),last);
  p.once("dialog",d=>d.accept());
  await Promise.all([p.waitForEvent("load"),button("بازیابی نسخه مرورگر").click()]);
  assert.equal(await raw(),valid);
  assert.equal(await p.evaluate(()=>recovery.blocked),false);
  console.log("PASS malformed inputs preserved, raw export, cancel and verified restore");

  // Exhaust the actual quota only in Playwright's isolated loopback origin.
  const quota=await p.evaluate(()=>{
    let reason;
    try {
      localStorage.setItem("quota-fixture","x".repeat(12*1024*1024));
    } catch (e) {reason=e.name}
    finally {localStorage.removeItem("quota-fixture")}
    if(reason==="QuotaExceededError"){
      s.p.extra.large="y".repeat(12*1024*1024);
      save();
      return recovery.blocked;
    }
    return false;
  });
  assert(quota);
  assert.equal(await raw(),valid);
  await p.reload();
  console.log("PASS browser-enforced localStorage quota preserves last saved data");

  await p.evaluate(()=>{
    Storage.prototype.setItem=()=>{throw new DOMException("fixture","QuotaExceededError")};
    s.p.name="pending";save();
  });
  assert.equal(await raw(),valid);
  assert(await button("دریافت تغییرات ذخیره‌نشده").isVisible());
  await p.reload();
  assert.equal(await raw(),valid);
  await p.evaluate(()=>{
    const native=Storage.prototype.setItem;
    Storage.prototype.setItem=function(...args){
      Storage.prototype.setItem=native;
      throw new DOMException("fixture","QuotaExceededError");
    };
    s.p.name="retried";save();
  });
  await Promise.all([p.waitForEvent("load"),button("تلاش دوباره برای ذخیره").click()]);
  assert.equal(JSON.parse(await raw()).p.name,"retried");
  await p.evaluate(()=>{
    const newer=JSON.parse(localStorage.getItem("hamset1"));
    newer.p.name="newer";
    localStorage.setItem("hamset1",JSON.stringify(newer));
    save();
  });
  assert(await p.evaluate(()=>recovery.blocked));
  assert.equal(JSON.parse(await raw()).p.name,"newer");
  console.log("PASS failed write, retry and stale-tab conflict");
  await p.reload();
  await p.evaluate(()=>new Promise((resolve,reject)=>{
    const req=indexedDB.open("hamset-phase0-guest");
    req.onsuccess=()=>{
      const tx=req.result.transaction("records","readwrite");
      tx.objectStore("records").delete("guest/profile");
      tx.oncomplete=()=>{req.result.close();resolve()};
      tx.onabort=reject;
    };
    req.onerror=reject;
  }));
  assert(await p.evaluate(()=>recovery.read().then(()=>false,()=>true)));
  assert.equal(JSON.parse(await raw()).p.name,"newer");
  await p.evaluate(()=>go(2));
  await button("پشتیبان و بازیابی").click();
  p.once("dialog",d=>d.accept());
  await button("حذف نسخه‌های پشتیبان مرورگر").click();
  await p.getByText("نسخه‌های پشتیبان حذف شدند.").waitFor();
  assert.equal(JSON.parse(await raw()).p.name,"newer");
  const denied=await p.context().newPage();
  const errors=[];
  denied.on("pageerror",e=>errors.push(e.message));
  await denied.addInitScript(()=>Object.defineProperty(window,"localStorage",{
    get(){throw new DOMException("denied","SecurityError")}
  }));
  await denied.goto(p.url());
  await denied.getByText("دسترسی به حافظه مرورگر ممکن نیست.").waitFor({timeout:4000});
  assert.deepEqual(errors,[]);
  await denied.close();
  console.log("PASS corrupt checkpoint rejected and unavailable localStorage handled");
};
