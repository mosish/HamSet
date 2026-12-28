// Store only user-selected clips on this device. Never persist signed media URLs.
const tutorialNames = {
  247: "پرس سرشانه دمبل نشسته",
  881: "لت دست‌باز از جلو",
  backSquat: "اسکوات هالتر از پشت",
};
function clipPanel(id) {
  if (!Object.hasOwn(tutorialNames,id)) return "";
  return `<details class="clip-panel" ontoggle="readClip(this,'${id}')">
    <summary>ویدیو · ${tutorialNames[id]}</summary>
    <video hidden muted controls playsinline loop preload="metadata" style="width:100%;max-height:50vh;border-radius:16px" onloadedmetadata="this.playbackRate=.75"></video>
    <small role="status"></small>
    <label>انتخاب ویدیو از گوشی<input type="file" accept="video/mp4" onchange="importClip(this,'${id}')"></label>
    <small>نمونهٔ آزمایشی · تکرار خودکار با سرعت ۰٫۷۵</small></details>`;
}
function tutorialStore(id,file) {
  return new Promise((resolve,reject)=>{
    const req=indexedDB.open("hamset-clips",1);
    req.onupgradeneeded=()=>req.result.createObjectStore("movies");
    req.onerror=()=>reject(req.error);
    req.onsuccess=()=>{
      const conn=req.result;
      const tx=conn.transaction("movies",file?"readwrite":"readonly");
      const store=tx.objectStore("movies");
      const op=file?store.put(file,String(id)):store.get(String(id));
      tx.oncomplete=()=>{conn.close();resolve(op.result)};
      tx.onabort=()=>{conn.close();reject(tx.error)};
    };
  });
}
async function readClip(panel,id){
  const v=panel.querySelector("video"),msg=panel.querySelector("small");
  v.pause();
  if(!panel.open)return;
  try{
    const file=await tutorialStore(id);
    if(!panel.isConnected||!panel.open)return;
    if(!file){msg.textContent="فایل MP4 همین حرکت را یک بار انتخاب کن.";return}
    const url=URL.createObjectURL(file);
    v.onerror=()=>{URL.revokeObjectURL(url);msg.textContent="پخش این فایل ممکن نیست."};
    v.onloadeddata=()=>URL.revokeObjectURL(url);
    v.hidden=false;v.src=url;
    msg.textContent="ذخیره‌شده روی این دستگاه";
    if(!reduced.matches)v.play().catch(()=>{});
  }catch{msg.textContent="دسترسی به حافظهٔ مرورگر ممکن نیست."}
}
async function importClip(input,id){
  const file=input.files[0];if(!file)return;
  const panel=input.closest("details"),msg=panel.querySelector("small");
  const probe=document.createElement("video"),url=URL.createObjectURL(file);
  try{
    await new Promise((resolve,reject)=>{probe.onloadedmetadata=resolve;probe.onerror=reject;probe.src=url});
    if(!probe.videoWidth)throw Error();
    await tutorialStore(id,file);
    await readClip(panel,id);
  }catch{msg.textContent="ذخیره نشد. فایل و فضای خالی دستگاه را بررسی کن."}
  finally{URL.revokeObjectURL(url);input.value=""}
}

const $ = (q) => document.querySelector(q),
  main = $("main"),
  dlg = $("dialog"),
  ic = (k) => icons[k] || "",
  n = (a) => String(a).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]),
  esc = (a) =>
    String(a)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll('"', "&quot;");
const btn = (a, f, c = "", i = "") =>
    `<button type="button" class="${c}" onclick="${f}" aria-label="${esc(a.replace(/<[^>]*>/g, " ") || i)}">${ic(i)}${a}</button>`,
  dismissPanel = () => dlg.close(),
  modal = (title, body) => {
    dlg.innerHTML =
      '<div class="between"><h2>' +
      title +
      "</h2>" +
      btn("", "dismissPanel()", "plain", "x") +
      "</div>" +
      body +
      "</div>";
    dlg.showModal();
    dlg.scrollTop = 0;
    startHD(dlg);
  };
const days = "شنبه یکشنبه دوشنبه سه‌شنبه چهارشنبه پنجشنبه جمعه".split(" "),
  mus = "سینه سرشانه پشت‌بازو شکم پشت جلو‌بازو چهارسر پشت‌ران باسن ساق".split(
    " ",
  ),
  risks = "زانو مچ‌پا لگن شانه آرنج کمر قلبی‌عروقی".split(" "),
  levels = ["مبتدی", "متوسط", "پیشرفته"],
  goals = [
    "کاهش وزن",
    "عضله‌سازی",
    "حفظ سلامتی",
    "آمادگی جسمانی",
    "تحرک بیشتر",
  ];
const groups = [
    "وزنه‌های آزاد",
    "نیمکت و رک",
    "ایستگاه‌ها",
    "شکم",
    "سینه و بازو",
    "پا",
    "پشت",
    "سایر",
  ],
  gear = [
    "دمبل|کتل‌بل|صفحه وزنه|هالتر EZ|هالتر کمبرد|هالتر",
    "نیمکت صاف|نیمکت شیب مثبت|نیمکت شیب منفی|فیله معکوس|رک قدرتی|میز لاری",
    "پارالل|بارفیکس|کراس‌اور|سیم‌کش بالا|سیم‌کش پایین|اسمیت",
    "چرخ شکم|میز شکم|کرانچ دستگاه|چرخش تنه",
    "پرس سینه دستگاه|جلو بازو دستگاه|زیرسینه|بالاسینه|لندماین|نشر جانب|پروانه|پرس شانه|دیپ پشت بازو|پشت بازو دستگاه",
    "پرس پا زاویه‌دار|ساق پا|هاک اسکوات|خارج ران|داخل ران|جلو ران|پرس پا افقی|پشت پا خوابیده|پشت پا نشسته|اسکوات دستگاه",
    "بارفیکس کمکی|فیله دستگاه|ددلیفت شراگ|شراگ بدون دستگیره|قایقی|لت|تی‌بار|میز فیله",
    "مت|صندلی|دیوار|کش دسته‌دار|کش مقاومتی|طناب|حوله|مدیسن بال|توپ تعادل|فوم رول|توپ ماساژ|PVC|بوسو|استپ|کش پیلاتس",
  ].map((x) => x.split("|")),
  eq = gear.flat();
const library = [
    [
      [225, "پرس سینه دمبل", 0, 6],
      [468, "پرس سینه دستگاه", 22],
      [230, "فلای دمبل", 0, 6],
      [580, "شنا سوئدی"],
      [45, "پرس سینه هالتر", 5, 6, 10],
      [716, "پرس سینه اسمیت", 17, 6],
      [226, "پرس دمبل دست موازی", 0, 6],
      [349, "فلای بالا سینه", 7, 0],
      [54, "پرس بالا سینه", 7, 5, 10],
      [201, "پرس زیر سینه", 8, 0],
    ],
    [
      [247, "پرس سرشانه دمبل", 0, 7],
      [682, "نشر جانب دمبل", 0],
      [667, "نشر جانب نشسته", 0, 6],
      [432, "پرس سرشانه دستگاه", 29],
      [238, "پرس تک دست", 0],
      [60, "پرس سرشانه هالتر", 5, 10, 7],
    ],
    [
      [472, "پشت بازو دستگاه", 31],
      [763, "کیک‌بک دمبل", 0],
      [847, "پشت بازو سیم‌کش", 15],
      [776, "پشت بازو بالای سر", 0],
      [581, "شنا دست جمع و باز"],
      [174, "پرس دست جمع", 5, 6, 10],
      [719, "پرس دست جمع اسمیت", 17, 6],
    ],
    [
      [192, "کرانچ"],
      [551, "پلانک"],
      [491, "کرانچ مورب"],
      [704, "دراز و نشست"],
      [872, "کرانچ با وزنه", 2],
      [0, "دراز و نشست کوتاه"],
    ],
    [
      [641, "قایقی نشسته", 46],
      [881, "لت دست باز", 47],
      [86, "پارویی دمبل", 0],
      [495, "پارویی تک دست", 0, 6],
      [857, "لت دست برعکس", 47],
      [87, "پارویی دست موازی", 0],
      [179, "لت دست جمع", 47],
    ],
    [
      [227, "جلو بازو دمبل", 0],
      [469, "جلو بازو دستگاه", 23],
      [224, "جلو بازو تناوبی", 0],
      [646, "جلو بازو نشسته", 0, 6],
    ],
    [
      [424, "پرس پا", 32],
      [96, "اسکوات وزن بدن"],
      [250, "اسکوات دمبل", 0],
      [97, "لانج راه رفتنی"],
      [154, "اسکوات اسمیت", 17],
      [484, "هاک اسکوات", 34],
      [729, "اسکوات اسمیت", 17],
      [756, "اسکوات پاشنه بالا", 2, 5, 10],
      [555, "اسکوات پا باز", 0],
      [306, "اسکوات جام", 1],
    ],
    [
      [460, "پشت پا خوابیده", 39],
      [659, "پشت پا نشسته", 40],
    ],
    [
      [702, "پل باسن تک پا"],
      [305, "کیک‌بک باسن"],
      [50, "پل باسن هالتر", 5],
    ],
    [
      [643, "ساق نشسته", 33],
      [772, "ساق دمبل", 0],
      [718, "ساق اسمیت", 17],
      [770, "ساق ایستاده", 33],
    ],
  ],
  extra = [
    [25, "چرخش بازو"],
    [254, "کشش پویای پشت"],
    [255, "کشش پویای سینه"],
    [536, "کشش بالای سر"],
    [859, "کشش پشت"],
    [676, "کشش شانه"],
    [850, "کشش پشت بازو"],
    [785, "کشش پهلو"],
    [316, "کشش پشت ران"],
    [652, "کشش نشسته پشت ران"],
    [614, "ساق هالتر", 5, 10],
    [310, "کشش ران و پشت"],
    [490, "کرانچ مورب"],
    [820, "سوپرمن"],
  ];
[...library, extra].forEach((list, m) =>
  list.forEach(([id, title, ...needs]) =>
    Object.assign(db[id], { title, m, needs }),
  ),
);
const initial = {
  name: "ورزشکار",
  level: 1,
  goal: 0,
  days: [0, 2, 4],
  gear: eq
    .map((_, i) => i)
    .filter(
      (i) =>
        i < 50 &&
        ![1, 4, 9, 11, 12, 13, 15, 29, 30, 38, 42, 43, 44].includes(i),
    ),
  risk: [],
  home: 0,
  min: 60,
  rest: 60,
  warm: true,
  cool: true,
  focus: [],
  steps: 10000,
};
const s = recovery.load({
    p: initial,
    plans: {},
    history: [],
  }),
  save = () => recovery.save(s);
const today = new Date();
today.setHours(12, 0, 0, 0);
const date = (d) => {
    let t = new Date(today);
    t.setDate(t.getDate() + d);
    return t;
  },
  key = (d) => date(d).toISOString().slice(0, 10),
  dow = (d) => (date(d).getDay() + 1) % 7,
  fa = (d) =>
    date(d).toLocaleDateString("fa-IR", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
let day = 0,
  page = 0,
  plan,
  draft,
  mode;
const available = (m, p) =>
  library[m]
    .map((a) => a[0])
    .filter(
      (id) =>
        db[id].needs.every(
          (k) => p.gear.includes(k) && (!p.home || k < 6 || k >= 50),
        ) &&
        !p.risk.some((r) =>
          [
            "6789",
            "6789",
            "36789",
            "0123458",
            "01245",
            "0123456789",
            "0123456789",
          ][r].includes(m),
        ),
    );
function settings(d) {
  let p = structuredClone(s.p),
    j = p.days.slice().sort().indexOf(dow(d));
  p.targets =
    p.days.length < 3
      ? [0, 4, 6, 3, 8, 1, 5, 2, 7, 9]
      : [
          [0, 1, 2, 3],
          [4, 5, 3],
          [6, 7, 8, 9],
        ][Math.max(0, j) % 3];
  p.targets.sort((a, b) => +p.focus.includes(b) - p.focus.includes(a));
  p.off = j < 0;
  return p;
}
function generate(p) {
  let lists = p.targets.map((m) => available(m, p)),
    ids = [];
  for (let i = 0; i < 10; i++)
    for (let l of lists) if (l[i] != null) ids.push(l[i]);
  let sets = p.min <= 15 ? 1 : p.level + 2,
    reps = [12, 10, 10, 12, 8][p.goal],
    count = Math.max(
      1,
      Math.floor((p.min * 60 + p.rest) / (sets * (50 + p.rest) + 30)),
    );
  let upper = p.targets.some((i) => i < 6);
  let warm = upper ? [25, 254, 255] : [96, 97],
    cool = upper ? [676, 859, 850] : [316, 652];
  if (p.risk.length) warm = cool = [];
  return {
    ...p,
    sets,
    reps,
    ids: ids.slice(0, count),
    before: p.warm ? warm.concat(warm) : [],
    after: p.cool ? cool.concat(cool) : [],
  };
}
const completed = (d) => s.history.some((h) => h.date === key(d) && h.done);
function go(i) {
  page = i;
  if (i !== 6) planfitPicker = null;
  dismissPanel();
  render();
  scrollTo(0, 0);
}

function paintTheme() {
  const light = recovery.theme() === "day";
  document.documentElement.dataset.theme = light ? "day" : "night";
  $("meta[name=theme-color]").content = light ? "#fff5ed" : "#100909";
  const b = $("#theme");
  b.innerHTML = ic(light ? "moon" : "sun");
  b.setAttribute("aria-label", light ? "حالت شب" : "حالت روز");
}
function switchTheme() {
  recovery.setTheme(
    document.documentElement.dataset.theme === "day" ? "night" : "day",
  );
  paintTheme();
}
function chart() {
  const points = Array.from({ length: 7 }, (_, i) =>
    s.history
      .filter((h) => h.date === key(i - 6))
      .reduce((sum, h) => sum + h.log.filter((x) => x.j).length, 0),
  );
  const peak = Math.max(1, ...points);
  const y = (i) => 102 - (82 * points[i]) / peak;
  return `<section class="panel"><div class="between"><h2>۷ روز اخیر</h2><b class="accent">${n(points.reduce((a, b) => a + b))} ست</b></div>
 <svg class="chart" viewBox="0 0 308 134" role="img" aria-label="تعداد ست روزانه"><defs><linearGradient id="bar" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".55"/><stop offset="1" stop-color="currentColor" stop-opacity=".02"/></linearGradient></defs>
 ${[20, 47, 74, 102].map((y) => `<path d="M0 ${y}H308" stroke="var(--line)"/>`).join("")}
 <polyline fill="none" stroke="currentColor" stroke-width="1.6" points="${points.map((_, i) => [22 + i * 44, y(i)].join(",")).join(" ")}"/>
 ${points.map((v, i) => `<g transform="translate(${22 + i * 44},0)"><rect x="-7" y="${y(i)}" width="14" height="${102 - y(i)}" fill="url(#bar)"/><circle cy="${y(i)}" r="3" fill="currentColor"/><text y="${y(i) - 8}">${n(v)}</text><text y="124">${date(i - 6).toLocaleDateString("fa-IR", { day: "numeric" })}</text></g>`).join("")}</svg></section>`;
}
function render() {
  $("header").innerHTML =
    `<div class="between"><div class="brand" dir="ltr"><svg viewBox="0 0 40 36"><path fill="#ff680d" d="M9 3H20L16 15H24L28 3H39L30 33H19L23 22H14L11 33H0Z"/></svg><span>Ham<i>Set</i></span></div><nav aria-label="بخش‌های هم‌ست">${[
      [0, "برنامه من", "calendar-days"],
      [4, "تمرین‌ها", "dumbbell"],
      [1, "پیشرفت", "chart-no-axes-column"],
      [2, "پروفایل", "user-round"],
    ].map(([id,label,icon]) => btn(label, "go(" + id + ")", (page === id || (id === 0 && page === 5) || (id === 4 && page === 6)) ? "active" : "", icon)).join("")}</nav><div class="row">${btn("", "edit(0)", "plain", "settings")}<button id="theme" onclick="switchTheme()"></button></div></div>`;
  paintTheme();
  if (page === 1) return historyPage();
  if (page === 2) return profile();
  if (page === 4) return exerciseLibrary();
  if (page === 6) return planfitLibrary();
  plan = s.plans[key(day)] || generate(settings(day));
  if (page === 5) return sessionDetails(plan);
  let p = plan,
    start = day - dow(day),
    week = days.map((a, i) => start + i),
    done = week.filter(completed).length,
    total = s.p.days.length;
  let banner = s.run
    ? btn("ادامه تمرین ذخیره‌شده", "resume()", "primary wide", "play")
    : "";
  main.innerHTML = `<div class="between"><div><h1>برنامه تمرین</h1><p class="muted">${fa(day)}</p></div>${btn("تمرین اختصاصی", "edit(1)", "primary", "plus")}</div>${banner}
 <section class="week panel">${btn("", "selectDay(day-7)", "plain", "chevron-right")}${week.map((d, i) => btn("<small>" + days[i] + "</small>" + date(d).toLocaleDateString("fa-IR", { day: "numeric" }) + '<i class="' + (completed(d) ? "done" : s.p.days.includes(i) || s.plans[key(d)] ? "on" : "") + '"></i>', "selectDay(" + d + ")", "day " + (d === day ? "selected" : ""))).join("")}${btn("", "selectDay(day+7)", "plain", "chevron-left")}</section>
 <div class="grid"><div class="stack"><section class="panel hero"><span class="tag">${ic(p.home ? "house" : "dumbbell")} ${p.home ? "خانه" : "باشگاه"} · ${levels[p.level]}</span><h1>${p.off ? "روز استراحت" : p.custom ? "تمرین اختصاصی" : p.targets.length > 5 ? "تمرین تمام بدن" : p.targets[0] >= 6 ? "تمرین پایین‌تنه" : "تمرین بالاتنه"}</h1>
 <p>${p.off ? "برای جلسه بعدی آماده شو" : targets(p)}</p>
 <div class="stats">${
   p.off
     ? ""
     : [
         ["clock-3", n(p.min) + " دقیقه"],
         ["dumbbell", n(p.ids.length) + " حرکت"],
         ["chart-no-axes-column", n(p.sets) + " ست"],
       ]
         .map(([i, t]) => "<span>" + ic(i) + t + "</span>")
         .join("")
 }</div>
 <div class="row">${p.off ? btn("ساخت تمرین", "edit(1)", "primary", "plus") : p.ids.length ? btn("جزئیات جلسه", "go(5)", "primary", "play") : btn("تنظیمات تمرین", "edit(0)", "primary")}${!p.off ? btn("", "edit(2)", "", "pencil") : ""}</div></section>
 <section class="panel"><div class="between"><h2 class="row">${ic("target")} هدف هفتگی</h2><b class="accent">${n(done)} از ${n(total)} جلسه</b></div><div class="bars">${s.p.days.map((_, i) => '<i class="' + (i < done ? "fill" : "") + '"></i>').join("")}</div><div class="between"><small>${n(Math.min(100, Math.round((done / total) * 100)))}٪ تکمیل شده</small>${btn("تاریخچه", "go(1)", "plain", "history")}</div></section>
 ${day ? btn("برگشت به امروز", "selectDay(0)") : ""}
 </div><section class="stack">
   <section class="panel"><h2>تمرین اختصاصی</h2><p class="muted">جلسه‌ای با عضلات هدف، زمان و تجهیزات دلخواه بساز.</p>${btn("ساخت جلسه", "edit(1)", "wide", "plus")}</section>
   <section class="panel"><h2>کتابخانهٔ حرکت‌ها</h2>${btn("دیدن حرکت‌ها", "go(4)", "wide", "dumbbell")}</section>
 </section></div>`;
}
function sessionDetails(p) {
  const equipment = [...new Set(p.ids.flatMap(id => {
    const item = planfitById.get(id);
    return item ? [planfitGear[item.equipment ?? "unspecified"]] : db[id].needs.map(key => eq[key]);
  }))];
  main.innerHTML = `<section class="narrow stack session-detail">
    <div class="between">${btn("برنامه", "go(0)", "plain", "arrow-right")}${btn("ویرایش جلسه", "edit(2)", "plain", "pencil")}</div>
    <section class="panel hero"><h1>${p.custom ? "تمرین اختصاصی" : p.home ? "تمرین خانه" : "تمرین باشگاه"}</h1>
      <p>${targets(p)}</p><div class="stats"><span>${n(p.min)} دقیقهٔ هدف</span><span>${n(p.ids.length)} حرکت اصلی</span><span>${levels[p.level]}</span></div></section>
    <section class="panel"><h2>تجهیزات این جلسه</h2><div class="wrap">${equipment.map(label=>'<span class="tag">'+label+'</span>').join("") || "وزن بدن"}</div></section>
    <section class="panel list"><h2>مراحل جلسه</h2>${btn("افزودن حرکت", "openPlanfitPicker()", "wide", "plus")}${sessionList(p)}</section>
    <div class="session-start">${btn(s.run ? "ادامه تمرین" : "شروع تمرین", "startSession()", "primary wide", "play")}</div>
  </section>`;
}
function targets(p) {
  return [...new Set(p.ids.map(exerciseCategory))].join("، ");
}
function selectDay(d) {
  day = d;
  render();
}
function exerciseCategory(id) {
  const item = planfitById.get(id);
  return item ? planfitParts[item.part] : mus[db[id].m] || "کشش و آماده‌سازی";
}
function exerciseTime(id) {
  const part = planfitById.get(id)?.part;
  return id === 551 || part === "cardio" || part === "sports" ? 30 : 0;
}
function exerciseAction(id) {
  return `info(${typeof id === "number" ? id : "'" + id + "'"})`;
}
function row(id, sub, f, act = "") {
  const item = planfitById.get(id);
  const title = item ? item.title : db[id].title;
  const preview=stillImage(id,true);
  return `<div class="between exercise"><button class="plain" onclick="${f}">${preview}<span><bdi>${esc(title)}</bdi><small>${sub}</small></span></button>${act}</div>`;
}
function sessionList(p) {
  const phase = (a, t, i) =>
    a.length
      ? "<details><summary>" +
        t +
        " · " +
        n(a.length * 30) +
        " ثانیه</summary>" +
        a.map((id) => row(id, "۳۰ ثانیه", "info(" + id + ")")).join("") +
        "</details>"
      : "";
  return (
    (p.risk.length
      ? '<small class="notice">فیلتر اولیه اعمال شده و گرم کردن و سرد کردن خودکار غیرفعال است. ایمنی حرکات را با متخصص بررسی کن.</small>'
      : "") +
    phase(p.before, "گرم کردن") +
    "<h3>تمرین اصلی</h3>" + p.ids
      .map((id, i) =>
        row(
          id,
          n(p.sets) +
            " ست × " +
            (exerciseTime(id) ? "۳۰ ثانیه" : n(p.reps) + " تکرار") +
            " · " +
            exerciseCategory(id),
          exerciseAction(id),
          btn("", "swap(" + i + ")", "", "repeat-2"),
        ),
      )
      .join("") +
    phase(p.after, "سرد کردن")
  );
}
const offlineHD=/*HD_OFFLINE*/{};
function hdId(id) {
  const native=sameExerciseId(id);
  if (typeof native==="number") return db[native].hd ?? planfitById.get("planfit:"+nativePlanfit[native])?.hd;
  return planfitById.get(id)?.hd;
}
const showModels=/*MODELS*/false;
function stillImage(id,small=false){
  const key=sameExerciseId(id);
  const src=offlineHD[hdId(key)]?.poster ?? db[key]?.thumbnail;
  if(!src)return "";
  const title=planfitById.get(id)?.title ?? db[key]?.title;
  return `<img class="${small?'thumb':'hamset-still'}" ${small?'loading="lazy"':''} src="${src}" alt="${small?'':esc(title)}">`;
}
function startHD(container){
  const video=container.querySelector(".hd-player video[autoplay]");
  if(!video)return;
  video.muted=true;
  video.play().catch(()=>{}); // A tap can still start playback under device restrictions.
}
function toggleHD(video){
  video.autoplay=false;
  if(video.paused)video.play().catch(()=>{});
  else video.pause();
}
function hdPanel(id, hidden=false) {
  const asset=hdId(id);
  if(!asset) return "";
  const title=planfitById.get(id)?.title ?? db[id].title;
  return `<section class="hd-player" ${hidden?"hidden":""} data-asset="${asset}">
    <video aria-label="انیمیشن هم‌ست · ${esc(title)}" muted playsinline loop ${hidden?'preload="none"':'autoplay'}
      tabindex="0" role="button" aria-pressed="false"
      onclick="toggleHD(this)" onkeydown="if(event.key===' '||event.key==='Enter'){event.preventDefault();if(!event.repeat)toggleHD(this)}"
      onplaying="this.setAttribute('aria-pressed','true')" onpause="this.setAttribute('aria-pressed','false')"
      poster="${offlineHD[asset]?.poster ?? 'media/hamset-hd/'+asset+'.webp'}"
      ${hidden?"data-src":"src"}="${location.protocol==='file:' && offlineHD[asset]?.movie || 'media/hd/'+asset+'.mp4'}"
      onerror="retryHD(this)"></video>
    <small role="status"></small></section>`;
}
async function retryHD(video){
  const unavailable=()=>{
    const still=document.createElement("img");
    still.src=video.poster;
    still.alt=video.getAttribute("aria-label");
    still.className="hamset-still";
    video.nextElementSibling.textContent="انیمیشن در دسترس نیست. راهنمای حرکت را بخوانید.";
    video.replaceWith(still);
  };
  // Some WebKit hosts reject ranged media requests. Retry once as a complete file.
  if(video.dataset.retried || !video.getAttribute("src")?.startsWith("media/hd/"))return unavailable();
  video.dataset.retried="1";
  const play=video.autoplay || !video.paused;
  try{
    const response=await fetch(video.src);
    if(!response.ok)throw Error();
    const blob=await response.blob();
    if(!video.isConnected)return;
    const url=URL.createObjectURL(blob);
    video.addEventListener("loadeddata",()=>URL.revokeObjectURL(url),{once:true});
    video.addEventListener("error",()=>URL.revokeObjectURL(url),{once:true});
    video.src=url;
    if(play && !video.closest("[hidden]"))video.play().catch(()=>{});
  }catch{if(video.isConnected)unavailable()}
}
function exerciseMedia(id) {
  if(!showModels)return hdPanel(id) || stillImage(id);
  id=sameExerciseId(id);
  if(typeof id!=="number"){
    const asset=hdId(id);
    const match=asset && Object.keys(db).find(key=>db[key].hd===asset);
    if(!match)return hdPanel(id);
    id=Number(match);
  }
  if(!hdId(id))return trainer(id)+clipPanel(id);
  return `<section class="motionDeck">
    <div class="motionTabs">
      <button aria-pressed="true" onclick="switchMotion(this,false)">مدل ۳۶۰°</button>
      <button aria-pressed="false" onclick="switchMotion(this,true)">انیمیشن هم‌ست HD</button>
    </div>
    ${trainer(id)}
    ${hdPanel(id,true)}
  </section>`;
}
function switchMotion(target, movie) {
  const deck=target.closest(".motionDeck");
  const model=deck.querySelector(".trainer"),box=deck.querySelector(".hd-player");
  model.hidden=movie;
  box.hidden=!movie;
  deck.querySelectorAll(".motionTabs button").forEach((b,i)=>b.setAttribute("aria-pressed",String(Boolean(i)===movie)));
  const video=box.querySelector("video");
  if(movie && !video.hasAttribute("src"))video.src=video.dataset.src;
  if(movie && !matchMedia("(prefers-reduced-motion: reduce)").matches)video.play().catch(()=>{});
  else video.pause();
  if(!movie)model.dirty=true;
}
dlg.addEventListener("close",()=>{
  if(dlg.open)return;
  dlg.querySelectorAll("video").forEach(v=>v.pause());
  dlg.querySelectorAll(".hd-player").forEach(box=>box.remove());
});
function instructionList(instructions) {
  const steps = instructions.map(step => `<li>${esc(step)}</li>`).join("");
  return `<ol class="instruction-steps" dir="rtl">${steps}</ol>`;
}
function info(id, guide=false) {
  if (page === 3 && s.run?.since) pause();
  const external = planfitById.get(id);
  if (external) {
    modal(esc(external.title), `<p>${exerciseCategory(id)} · ${planfitGear[external.equipment ?? "unspecified"]}</p>
      ${guide ? "" : exerciseMedia(id)}
      <h3>راهنمای اجرا</h3>${instructionList(external.instructions)}
      ${alternativesPanel(id)}`);
    return;
  }
  const x = db[id];
  const copy = `<p class="cue">${patterns[id].cue}</p>
    <p>${mus[x.m] || "کشش و آماده‌سازی"} · ${x.needs.map(k=>eq[k]).join("، ") || "وزن بدن"}</p>
    <details ${guide ? "open" : ""}><summary>راهنمای اجرا</summary>${instructionList(x.instructions)}</details>`;
  modal(x.title, (guide ? "" : exerciseMedia(id)) + copy + alternativesPanel(id));
}
function swap(i) {
  const id = plan.ids[i];
  const controls = btn("انتخاب از کتابخانه", "openPlanfitPicker(" + i + ")", "wide", "plus") +
    (plan.ids.length > 1 ? btn("حذف از جلسه", "removeSessionExercise(" + i + ")", "wide", "x") : "");
  modal(
    "ویرایش حرکت",
    controls + alternativesPanel(id,i),
  );
}
function replaceAt(i, id) {
  plan.ids[i] = id;
  s.plans[key(day)] = plan;
  save();
  dismissPanel();
  render();
}
function removeSessionExercise(index) {
  if (plan.ids.length <= 1) return;
  plan.ids.splice(index, 1);
  s.plans[key(day)] = plan;
  save();
  go(5);
}
function edit(k, section = "all") {
  mode = k;
  draft = structuredClone(
    k === 0
      ? s.p
      : k === 2
        ? plan
        : {
            ...settings(day),
            targets: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
            min: 30,
            custom: true,
          },
  );
  const choices = (t, key, list, multi = false, nums = false) =>
    "<div>" +
    t +
    '</div><div class="wrap">' +
    list
      .map((x, i) => {
        let v = nums ? x : i;
        return btn(
          n(x),
          `choose(this,'${key}',${v},${multi})`,
          (multi ? draft[key].includes(v) : draft[key] === v) ? "selected" : "",
        );
      })
      .join("") +
    "</div>";
  const schedule = choices("محل تمرین", "home", ["باشگاه", "خانه"]) +
    (k === 0 ? choices("روزهای تمرین", "days", days, true) : choices("عضلات هدف", "targets", mus, true)) +
    choices("مدت هدف (دقیقه)", "min", [10, 15, 20, 30, 40, 50, 60], false, true) +
    choices("استراحت (ثانیه)", "rest", [15, 30, 45, 60, 90, 120], false, true) +
    ["warm","cool"].map((key,i)=>`<label class="inline-check"><input type="checkbox" onchange="draft.${key}=this.checked" ${draft[key] ? "checked" : ""}> ${i ? "سرد" : "گرم"} کردن</label>`).join("");
  const preferences = k === 0 ? choices("هدف", "goal", goals) +
    choices("سطح", "level", levels) + choices("اولویت عضلات", "focus", mus, true) : choices("سطح", "level", levels);
  const equipment =
      '<details class="equip"><summary>تجهیزات · <span id="num">' +
      n(draft.gear.length) +
      "</span> انتخاب شده</summary><small>در خانه فقط وزنه آزاد و وسایل جانبی لحاظ می‌شود.</small>" +
      btn("بدون تجهیزات", "allGear(-1,false)", "wide") +
      groups
        .map(
          (t, i) =>
            "<details><summary>" +
            t +
            '</summary><div class="row">' +
            btn("همه", "allGear(" + i + ",true)") +
            btn("هیچ‌کدام", "allGear(" + i + ",false)") +
            "</div>" +
            gear[i]
              .map((a) => {
                let j = eq.indexOf(a);
                return `<label><input data-g="${i}" value="${j}" type="checkbox" onchange="readGear()" ${draft.gear.includes(j) ? "checked" : ""}> ${a}</label>`;
              })
              .join("") +
            "</details>",
        )
        .join("") +
      "</details>";
  const restrictions = choices("محدودیت‌های جسمانی", "risk", risks, true);
  const sections = {
    schedule: ["برنامهٔ اصلی", schedule],
    preferences: ["هدف، سطح و عضلات", preferences],
    equipment: ["تجهیزات من", equipment.replace("<details ", "<details open ")],
    restrictions: ["محدودیت‌های جسمانی", restrictions],
  };
  const [title, content] = sections[section] || [
    ["تنظیمات تمرینی", "تمرین اختصاصی", "ویرایش جلسه"][k],
    schedule + preferences + equipment + (k === 0 ? restrictions : ""),
  ];
  modal(title, '<div class="form">' + content +
      '<p class="notice" id="err"></p>' +
      btn(k === 1 ? "ساخت تمرین" : "ذخیره", "applyEdit()", "primary") +
      "</div>",
  );
}
function allGear(i, b) {
  document.querySelectorAll("[data-g]").forEach((x) => {
    if (i < 0 || x.dataset.g == i) x.checked = b;
  });
  readGear();
}
function readGear() {
  draft.gear = [...document.querySelectorAll("[data-g]:checked")].map(
    (e) => +e.value,
  );
  $("#num").textContent = n(draft.gear.length);
}
function choose(e, k, v, m) {
  if (m) {
    e.classList.toggle("selected");
    draft[k] = draft[k].includes(v)
      ? draft[k].filter((i) => i !== v)
      : [...draft[k], v];
  } else {
    e.parentNode.querySelector(".selected")?.classList.remove("selected");
    e.classList.add("selected");
    draft[k] = v;
  }
}
function applyEdit() {
  if (!draft.days.length || (!draft.targets?.length && mode))
    return ($("#err").textContent = "حداقل یک روز یا عضله انتخاب کن.");
  if (!mode) {
    s.p = draft;
    // Dated plans include manual edits. Only unsaved days inherit new defaults.
  } else {
    let p = generate({ ...draft, off: false });
    if (mode === 2) p.ids.push(...draft.ids.filter(id => planfitById.has(id)));
    if (!p.ids.length)
      return ($("#err").textContent = "حرکت سازگار با این انتخاب پیدا نشد.");
    s.plans[key(day)] = p;
  }
  save();
  go(mode ? 5 : page);
}
const field = (k, a, v = "", type = "number", min = 0) =>
  `<label>${a}<input id="${k}" type="${type}" value="${esc(v)}" min="${min}" step="any"></label>`;
const normalizeExerciseName = value => value.toLowerCase()
  .replace(/ي/g, "ی").replace(/ك/g, "ک").replace(/‌/g, " ").trim();
function exerciseLibrary() {
  planfitLibrary();
}
const planfitParts = {
  back: "پشت", lower_back: "پایین کمر", core: "میان‌تنه",
  chest: "سینه", shoulder: "سرشانه", leg: "پا",
  triceps: "پشت بازو", biceps: "جلو بازو", forearm: "ساعد",
  neck: "گردن", cardio: "هوازی", sports: "ورزشی",
};
const planfitGear = {
  body: "وزن بدن", normal: "عمومی", machine: "دستگاه",
  dumbbell: "دمبل", barbell: "هالتر", band: "کش",
  kettlebell: "کتل‌بل", pull_up_bar: "میلهٔ بارفیکس", dips_bar: "پارالل",
  foamroller: "فوم رولر", massageball: "توپ ماساژ", unspecified: "نامشخص",
};
const planfitById = new Map(planfit.map(item => ["planfit:" + item.slug, item]));

// Equivalent movements share the original HamSet entry. Old session IDs still resolve.
const nativePlanfit = {
  "45": "bench-press",
  "54": "incline-bench-press",
  "86": "dumbbell-row",
  "96": "squat",
  "97": "walking-lunge",
  "174": "close-grip-bench-press",
  "179": "close-grip-lat-pulldown",
  "192": "crunch",
  "201": "decline-dumbbell-bench-press",
  "225": "dumbbell-bench-press",
  "227": "dumbbell-bicep-curl",
  "230": "dumbbell-fly",
  "238": "one-arm-dumbbell-shoulder-press",
  "247": "dumbbell-shoulder-press",
  "250": "dumbbell-squat",
  "254": "dynamic-back-stretch",
  "255": "dynamic-chest-stretch",
  "305": "glute-kick-back",
  "306": "goblet-squat",
  "316": "lying-hamstring-stretch",
  "349": "incline-dumbbell-fly",
  "424": "leg-press",
  "460": "leg-curl",
  "468": "chest-press-machine",
  "472": "triceps-extension-machine",
  "551": "plank",
  "580": "push-up",
  "641": "seated-cable-row",
  "659": "seated-leg-curl",
  "676": "cross-body-shoulder-stretch",
  "682": "dumbbell-lateral-raise",
  "704": "sit-up",
  "716": "smith-machine-bench-press",
  "718": "smith-machine-calf-raise",
  "729": "smith-machine-squat",
  "776": "overhead-dumbbell-triceps-extension",
  "785": "standing-lateral-stretch",
  "820": "superman",
  "847": "cable-tricep-pushdown",
  "857": "underhand-cable-lat-pulldown",
  "872": "weighted-crunch",
  "881": "lat-pulldown"
};
const nativeByPlanfit = new Map(
  Object.entries(nativePlanfit).map(([id,slug]) => ["planfit:" + slug, Number(id)]),
);
const sameExerciseId = id => nativeByPlanfit.get(id) ?? id;
const nativePart = ["chest","shoulder","triceps","core","back","biceps","leg","leg","leg","leg"];
const nativeGearAliases = {
  "body only":"body", dumbbell:"dumbbell", barbell:"barbell", cable:"cable",
  machine:"machine", kettlebells:"kettlebell", "medicine ball":"medicine_ball",
};
const exerciseCatalog = [
  ...Object.entries(db).filter(([id]) => patterns[id]).map(([id,item]) => {
    const linked = planfitById.get("planfit:" + nativePlanfit[id]);
    return {
      id:Number(id), name:item.name, title:item.title, linked,
      part:nativePart[item.m] || "mobility",
      equipment:nativeGearAliases[item.equipment] || (item.needs.length ? "unspecified" : "body"),
      video: Boolean(hdId(Number(id))),
    };
  }),
  ...[...planfitById].filter(([id]) => !nativeByPlanfit.has(id))
    .map(([id,item]) => ({...item,id,linked:item})),
];
let planfitPicker = null;
function openPlanfitPicker(index = null) {
  planfitPicker = {day, index};
  go(6);
}
function closePlanfitPicker() {
  const destination = planfitPicker ? 5 : 4;
  planfitPicker = null;
  go(destination);
}
function addCatalogExercise(rawId, button) {
  const id = rawId.startsWith("planfit:") ? rawId : Number(rawId);
  if (!exerciseCatalog.some(item => item.id === id)) return;
  const selection = planfitPicker;
  const selectedDay = selection?.day ?? day;
  const session = s.plans[key(selectedDay)] || generate(settings(selectedDay));
  if (session.ids.some(candidate => sameExerciseId(candidate) === id) && !session.off) return;
  if (session.off) session.ids = [];
  if (selection?.index != null) session.ids[selection.index] = id;
  else session.ids.push(id);
  session.custom = true;
  session.off = false;
  s.plans[key(selectedDay)] = session;
  save();
  if (selection?.index != null) {
    closePlanfitPicker();
    return;
  }
  button.disabled = true;
  button.textContent = "اضافه شد";
  $("#planfit-selection").textContent = fa(selectedDay) + " · " + n(session.ids.length) + " حرکت در جلسه";
}
function motionFamily(item){
  const name=item.name.toLowerCase();
  if(/stretch|foam roll|massage|mobility/.test(name))return "mobility";
  if(/calf|heel raise/.test(name))return "calf";
  if(/leg curl|hamstring|romanian|stiff.leg/.test(name))return "hamstring";
  if(/glute|hip thrust|hip extension|hip abduction|hip adduction/.test(name))return "hip";
  if(/squat|lunge|leg press|leg extension|step.up/.test(name))return "knee";
  if(/press|push.up|pushup/.test(name))return "press";
  if(/row/.test(name))return "row";
  if(/pull.down|pulldown|pull.up|chin.up/.test(name))return "pull";
  if(/fly|flye|crossover/.test(name))return "fly";
  if(/curl/.test(name))return "curl";
  return "";
}
function alternativeChoices(id, swapping=false) {
  id=sameExerciseId(id);
  const ref=exerciseCatalog.find(x=>x.id===id);
  if(!ref || !ref.part)return [];
  const prefs=swapping?plan:s.p;
  const excluded=new Set([id,...(swapping?plan.ids:[]),...(prefs.intake?.avoid||[])].map(sameExerciseId));
  const native=typeof id==="number" ? db[id] : null;
  const eligible=new Set(library.flatMap((_,m)=>available(m,prefs)));
  const family=motionFamily(ref);
  const used=new Set();
  return exerciseCatalog.filter(x=>{
    if(excluded.has(x.id)||x.part!==ref.part||!x.video&&typeof x.id!=="number")return false;
    if(hdId(id) && hdId(x.id)===hdId(id))return false;
    const candidate=motionFamily(x);
    if((family==="mobility" || candidate==="mobility" || ref.part==="leg" && family) && candidate!==family)return false;
    if(typeof x.id==="number"){
      if(native && db[x.id].m!==native.m)return false;
      return swapping || prefs.risk.length ? eligible.has(x.id) : true;
    }
    if(prefs.risk.length)return false;
    if(!swapping)return true;
    const k={body:-1,dumbbell:0,barbell:5,kettlebell:1,pull_up_bar:13,dips_bar:12}[x.equipment];
    return k===-1 || (k!==undefined && prefs.gear.includes(k) && (!prefs.home || k<6));
  }).sort((a,b)=>{
    const score=x=>4*Number(family!=="" && motionFamily(x)===family)+2*Number(x.equipment===ref.equipment)+Number(typeof x.id==="number");
    return score(b)-score(a);
  }).filter(x=>{
    const key=hdId(x.id) ?? x.id;
    if(used.has(key))return false;
    used.add(key);
    return true;
  });
}
function alternativesPanel(id,index=null) {
  const choices=alternativeChoices(id,index!==null);
  if(!choices.length)return '<p>جایگزین سازگاری پیدا نشد.</p>';
  const items=choices.map(x=>{
    const action=index===null?exerciseAction(x.id):"replaceAt("+index+","+esc(JSON.stringify(x.id))+")";
    return row(x.id,planfitGear[x.equipment]||exerciseCategory(x.id),action);
  });
  return '<section class="hd-alternatives"><h3>جایگزین‌ها</h3>'+items.slice(0,3).join("")+
    (items.length>3?'<details><summary>گزینه‌های بیشتر</summary>'+items.slice(3).join("")+'</details>':"")+'</section>';
}
function planfitOptions(labels) {
  return '<option value="">همه</option>' +
    Object.entries(labels).map(([key,label]) => `<option value="${key}">${label}</option>`).join("");
}
function planfitLibrary() {
  main.innerHTML = `<section class="narrow stack">
    <div class="between"><h1>کتابخانه تمرین</h1>${planfitPicker ? btn("بازگشت به جلسه", "closePlanfitPicker()", "plain", "arrow-right") : ""}</div>
    <div class="panel form">
      <small id="planfit-selection" role="status">${planfitPicker?.index != null ? "انتخاب حرکت جایگزین" : "افزودن به جلسهٔ " + fa(day)}</small>
      ${btn("مشاهدهٔ جلسه", "openSelectedSession()", "", "list-checks")}
      <label>جستجوی حرکت<input id="planfit-search" type="search" placeholder="نام فارسی یا انگلیسی حرکت" oninput="showPlanfitResults()"></label>
      <div class="fields">
        <label>دسته<select id="planfit-part" onchange="showPlanfitResults()">${planfitOptions({...planfitParts,mobility:"کشش و آماده‌سازی"})}</select></label>
        <label>تجهیزات<select id="planfit-gear" onchange="showPlanfitResults()">${planfitOptions({...planfitGear,cable:"سیم‌کش",medicine_ball:"مدیسن‌بال"})}</select></label>
      </div>
      <label class="inline-check"><input id="show-external-links" type="checkbox" onchange="showPlanfitResults()"> نمایش حرکت‌های بدون انیمیشن</label>
      <label class="inline-check"><input id="exercise-video" type="checkbox" onchange="showPlanfitResults()"> فقط حرکت‌های دارای انیمیشن</label>
    </div>
    <section class="panel list">
      <p class="muted" id="planfit-count" role="status"></p>
      <div id="planfit-results"></div>
      <div id="planfit-pages" class="between"></div>
    </section>
  </section>`;
  showPlanfitResults();
}
function openSelectedSession() {
  const selectedDay = planfitPicker?.day ?? day;
  const session = s.plans[key(selectedDay)] || generate(settings(selectedDay));
  if (session.off || !session.ids.length) {
    $("#planfit-selection").textContent = "اول یک حرکت به جلسه اضافه کن.";
    return;
  }
  day = selectedDay;
  planfitPicker = null;
  go(5);
}
function showPlanfitResults(index = 0) {
  const pageSize = 30;
  const query = normalizeExerciseName($("#planfit-search").value);
  const part = $("#planfit-part").value;
  const gearType = $("#planfit-gear").value;
  const showLinks = $("#show-external-links").checked;
  const videoOnly = $("#exercise-video").checked;
  const matches = exerciseCatalog.filter(item =>
    (typeof item.id === "number" || item.video || showLinks) &&
    (!videoOnly || item.video) &&
    [item.title, item.name, item.linked?.name, item.linked?.title].some(name => name && normalizeExerciseName(name).includes(query)) &&
    (!part || item.part === part) &&
    (!gearType || (item.equipment ?? "unspecified") === gearType)
  );
  const first = index * pageSize;
  const end = Math.min(first + pageSize, matches.length);
  $("#planfit-count").textContent = n(matches.length) + " حرکت";
  const selectedDay = planfitPicker?.day ?? day;
  const selected = s.plans[key(selectedDay)] || generate(settings(selectedDay));
  $("#planfit-results").innerHTML = matches.slice(first,end).map(item => {
    const included = !selected?.off && selected?.ids.some(id => sameExerciseId(id) === item.id);
    return `<div class="planfit-result">
      <button type="button" class="plain planfit-guide-button" onclick="info(this.dataset.id.startsWith('planfit:') ? this.dataset.id : Number(this.dataset.id))" data-id="${esc(item.id)}">
        ${stillImage(item.id,true)}<span><strong dir="auto">${esc(item.title)}</strong><small>${planfitParts[item.part] || "کشش و آماده‌سازی"} · ${planfitGear[item.equipment] || (item.equipment === "cable" ? "سیم‌کش" : item.equipment === "medicine_ball" ? "مدیسن‌بال" : "نامشخص")}${item.video ? " · انیمیشن" : ""}</small></span>
      </button>
      <div class="stack">
        <button type="button" class="plain" onclick="addCatalogExercise(this.dataset.id,this)" data-id="${esc(item.id)}" ${included ? "disabled" : ""}>${included ? "در جلسه" : planfitPicker?.index != null ? "جایگزین کن" : "افزودن"}</button>
      </div>
    </div>`;
  }).join("") || "<p>حرکتی پیدا نشد.</p>";
  $("#planfit-pages").innerHTML = matches.length > pageSize ?
    `${index ? btn("قبلی", "changePlanfitPage(" + (index - 1) + ")") : "<span></span>"}
      <small>${n(first + 1)} تا ${n(end)}</small>
      ${end < matches.length ? btn("بعدی", "changePlanfitPage(" + (index + 1) + ")") : "<span></span>"}` : "";
}
function changePlanfitPage(index) {
  showPlanfitResults(index);
  $("#planfit-count").scrollIntoView({block:"start"});
}
function profile() {
  const p = s.p;
  main.innerHTML = `<section class="narrow stack">
    <h1>پروفایل</h1>
    ${btn("پشتیبان و بازیابی", "recovery.panel()", "wide")}
    <section class="panel profile-heading"><span class="profile-avatar">${ic("user-round")}</span><div><h2>${esc(p.name)}</h2><small>${goals[p.goal] || "برنامهٔ تمرینی هم‌ست"}</small></div></section>
    <details class="panel"><summary>اطلاعات شخصی</summary><div class="form">
      ${field("name", "نام", p.name, "text")}
      <div class="fields">${field("height", "قد (سانتی‌متر)", p.height)}${field("weight", "وزن (کیلوگرم)", p.weight)}</div>
      ${field("birth", "تاریخ تولد", p.birth, "date")}
      ${btn("ذخیره اطلاعات", "saveProfile()", "primary")}
    </div></details>
    <details class="panel"><summary>اهداف شخصی</summary><div class="form">
      <div class="fields">${field("target", "وزن هدف (کیلوگرم)", p.target)}${field("steps", "هدف قدم روزانه", p.steps)}</div>
      ${btn("ذخیره اهداف", "saveProfile()", "primary")}
    </div></details>
    <section class="panel stack"><h2>تنظیمات برنامه</h2>
      ${btn("برنامهٔ اصلی", "edit(0,'schedule')", "", "calendar-days")}
      ${btn("تجهیزات من", "edit(0,'equipment')", "", "dumbbell")}
      ${btn("هدف، سطح و عضلات", "edit(0,'preferences')", "", "target")}
      ${btn("محدودیت‌های جسمانی", "edit(0,'restrictions')", "", "circle-help")}
      ${btn("تقویم فعالیت", "go(1)", "", "history")}
      ${btn("تغییر تم", "switchTheme()", "", "sun")}
    </section>
    <small>اطلاعات پروفایل در همین مرورگر ذخیره می‌شود.</small>
  </section>`;
}
function saveProfile() {
  const fields = [...main.querySelectorAll("details[open] input")];
  if (!fields.every(input => input.reportValidity())) return;
  for (const input of fields) s.p[input.id] = input.value.trim();
  s.p.name ||= "ورزشکار";
  save();
  profile();
}
const seconds = (r) =>
    Math.floor((r.elapsed + (r.since ? Date.now() - r.since : 0)) / 1000),
  clock = (t) =>
    n(
      [Math.floor(t / 60), t % 60]
        .map((x) => String(x).padStart(2, "0"))
        .join(":"),
    );
function startSession() {
  if (s.run) return resume();
  if (day !== 0)
    return modal(
      "شروع تمرین امروز",
      "برنامه انتخابی برای امروز اجرا می‌شود و نتیجه در تاریخ امروز ثبت خواهد شد." +
        btn("شروع", "beginNow()", "primary wide"),
    );
  beginNow();
}
function beginNow() {
  dismissPanel();
  const p = plan,
    q = [],
    timed = (id, t) => q.push({ id, t, time: 30 });
  p.before.forEach((id) => timed(id, "گرم کردن"));
  p.ids.forEach((id) => {
    for (let j = 1; j <= p.sets; j++)
      q.push({
        id,
        t: "تمرین",
        j,
        time: exerciseTime(id),
        reps: p.reps,
        kg:
          s.history
            .flatMap((h) => h.log.slice().reverse())
            .find((x) => x.id === id)?.kg || 0,
      });
  });
  p.after.forEach((id) => timed(id, "سرد کردن"));
  s.run = {
    date: key(0),
    q,
    i: 0,
    log: [],
    sets: p.sets,
    rest: p.rest,
    elapsed: 0,
    since: Date.now(),
    until: q[0].time,
    resting: false,
  };
  player();
}
function resume() {
  if (!s.run.since) s.run.since = Date.now();
  page = 3;
  player();
}
function pause() {
  let r = s.run;
  if (r.since) {
    r.elapsed += Date.now() - r.since;
    r.since = 0;
  } else r.since = Date.now();
  player();
}
function player() {
  page = 3;
  save();
  $("header").hidden = true;
  let r = s.run,
    x = r.q[r.i],
    external = planfitById.get(x.id),
    title = external ? external.title : db[x.id].title,
    rest = r.resting,
    paused = !r.since;
  main.innerHTML = `<section class="player center"><div class="between">${btn("", "leave()", "plain", "x")}<b>${n(r.i + 1)} از ${n(r.q.length)}</b><b id="elapsed" class="clock"></b></div><progress style="width:100%" value="${r.i}" max="${r.q.length}"></progress>${exerciseMedia(x.id)}<section class="panel console stack"><div><span class="tag">${rest ? "استراحت" : x.t + (x.j ? " · ست " + n(x.j) + " از " + n(r.sets) : "")}</span><h1>${rest ? "بعدی · " : ""}${esc(title)}</h1>${external ? "" : `<p class="cue">${patterns[x.id].cue}</p>`}</div>
 ${rest || x.time ? '<div class="timer" id="counter"></div>' : '<div class="fields">' + field("reps", "تکرار واقعی", x.reps, "number", 1) + field("kg", "وزنه (کیلوگرم)", x.kg) + "</div>"}
 ${rest ? '<div class="row" style="justify-content:center">' + btn("۱۵+ ثانیه", "adjust(15)") + btn("۱۵− ثانیه", "adjust(-15)") + "</div>" : ""}
 <div class="row">${btn(paused ? "ادامه" : "توقف", "pause()", "", paused ? "play" : "pause")}${btn("راهنما", exerciseAction(x.id).replace(/\)$/, ",true)"), "plain", "circle-help")}${!rest ? btn("رد کردن", "advance(false)", "plain", "skip-forward") : ""}</div>
 ${paused ? "<small>تمرین متوقف شده</small>" : btn(rest ? "پایان استراحت" : x.j ? "ثبت ست" : "حرکت بعدی", "advance(true)", "primary", "check")}</section></section>`;
  startHD(main);
  if ($("#reps")) {
    $("#reps").step = "1";
    $("#reps").required = true;
  }
  if ($("#kg"))
    for (let k of ["reps", "kg"])
      $("#" + k).oninput = (e) => {
        x[k] = +e.target.value;
        save();
      };
  if (paused && main.querySelector('[aria-label="رد کردن"]'))
    main.querySelector('[aria-label="رد کردن"]').disabled = true;
  tick();
}
function leave() {
  if (s.run.since) pause();
  modal(
    "خروج از جلسه",
    btn("ذخیره و خروج", "home()", "wide") +
      btn("پایان و ثبت عملکرد", "finish()", "wide primary") +
      btn("حذف جلسه جاری", "discard()", "wide danger"),
  );
}
function discard() {
  delete s.run;
  save();
  home();
}
function home() {
  $("header").hidden = false;
  go(0);
}
function adjust(v) {
  s.run.until = Math.max(seconds(s.run) + 1, s.run.until + v);
  save();
  tick();
}
function advance(ok) {
  let r = s.run,
    x = r.q[r.i];
  if (!r.since) return;
  if (!r.resting) {
    if (
      ok &&
      x.j &&
      !x.time &&
      (!$("#reps").reportValidity() ||
        !$("#kg").reportValidity() ||
        !Number.isInteger(x.reps) ||
        x.reps < 1)
    )
      return;
    if (ok)
      r.log.push({
        ...x,
        actual: x.time
          ? Math.min(x.time, Math.max(0, seconds(r) - r.until + x.time))
          : 0,
      });
    if (++r.i === r.q.length) return finish();
    let next = r.q[r.i];
    if (x.j && next.id === x.id) next.kg = x.kg;
    r.resting = !!(ok && x.j && next.j);
  } else r.resting = false;
  r.until = seconds(r) + (r.resting ? r.rest : r.q[r.i].time);
  dismissPanel();
  player();
}
function tick() {
  if (recovery.blocked) return;
  if (page !== 3 || !s.run) return;
  let r = s.run,
    t = seconds(r),
    x = r.q[r.i];
  $("#elapsed").textContent = clock(t);
  if ($("#counter")) {
    $("#counter").textContent = clock(Math.max(0, r.until - t));
    if (t >= r.until && r.since) advance(true);
  }
}
setInterval(tick, 500);
function finish() {
  let r = s.run,
    h = {
      date: r.date,
      log: r.log,
      sec: seconds(r),
      done: r.log.length === r.q.length,
      total: r.q.length,
    };
  if (h.log.length) s.history.unshift(h);
  discard();
  modal("گزارش جلسه", report(h));
}
function report(h) {
  let a = h.log.filter((x) => x.j);
  return (
    "<p>" +
    n(h.log.length) +
    " از " +
    n(h.total) +
    " مرحله · <bdi>" +
    clock(h.sec) +
    "</bdi></p><p>" +
    n(a.length) +
    " ست · " +
    n(a.reduce((b, x) => b + (x.time ? 0 : x.reps), 0)) +
    " تکرار · " +
    n(a.reduce((b, x) => b + (x.time ? 0 : x.reps * x.kg), 0)) +
    " کیلوگرم حجم ثبت‌شده</p>" +
    h.log
      .map(
        (x) =>
          '<div class="between exercise">' +
          esc(planfitById.get(x.id)?.title ?? db[x.id]?.title ?? "حرکت") +
          "<small>" +
          (x.time
            ? n(x.actual) + " ثانیه"
            : n(x.reps) + " تکرار · " + n(x.kg) + " کیلوگرم") +
          "</small></div>",
      )
      .join("")
  );
}
let activityMonth = 0;
function activityCalendar() {
  const month = new Date(today.getFullYear(),today.getMonth()+activityMonth,1,12);
  const length = new Date(month.getFullYear(),month.getMonth()+1,0).getDate();
  const offset = (month.getDay()+1)%7;
  const monthLabel = month.toLocaleDateString("fa-IR-u-ca-gregory",{month:"long",year:"numeric"});
  return `<section class="panel"><div class="between">
    ${btn("ماه قبل", "shiftActivity(-1)", "plain", "chevron-right")}
    <h2>${monthLabel}</h2>
    ${btn("ماه بعد", "shiftActivity(1)", "plain", "chevron-left")}</div>
    <div class="activity-calendar">${days.map(d=>"<small>"+d[0]+"</small>").join("")}
    ${"<span></span>".repeat(offset)}
    ${Array.from({length},(_,i)=>{
      const d = new Date(month.getFullYear(),month.getMonth(),i+1,12);
      const iso = d.toISOString().slice(0,10);
      const count = s.history.filter(h=>h.date===iso).length;
      return `<span class="${count ? "logged-day" : ""}" aria-label="${n(i+1)}، ${n(count)} جلسه">${n(i+1)}</span>`;
    }).join("")}</div></section>`;
}
function shiftActivity(offset) {
  activityMonth += offset;
  historyPage();
}
function historyPage() {
  main.innerHTML =
    '<div class="narrow stack"><h1>پیشرفت</h1>' +
    `<section class="panel progress-overview">
      <div><strong>${n(s.history.filter(h=>h.done).length)}</strong><small>جلسهٔ کامل</small></div>
      <div><strong>${n(Math.round(s.history.reduce((total,h)=>total+h.sec,0)/60))}</strong><small>دقیقه تمرین</small></div>
      <div><strong>${n(s.history.reduce((total,h)=>total+h.log.filter(set=>set.j).length,0))}</strong><small>ست ثبت‌شده</small></div>
    </section>` +
    activityCalendar() + chart() + '<h2>سوابق تمرین</h2>' +
    (s.history
      .map(
        (h) =>
          '<details class="panel"><summary>' +
          new Date(h.date).toLocaleDateString("fa-IR") +
          " · " +
          (h.done ? "تکمیل شده" : "ناقص") +
          " · <bdi>" +
          clock(h.sec) +
          "</bdi></summary>" +
          report(h) +
          "</details>",
      )
      .join("") ||
      '<section class="panel">هنوز تمرینی ثبت نشده است.</section>') +
    "</div>";
}
if (recovery.blocked) recovery.panel();
else render();

window.addEventListener("pagehide", () => {
  if (!recovery.blocked && s.run?.since) {
    s.run.elapsed += Date.now() - s.run.since;
    s.run.since = 0;
    save();
  }
});
