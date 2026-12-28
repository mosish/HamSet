// Angles measured from the downward vertical. Each chain is articulated from the hip.
const muscles = {
  chest: "سینه",
  shoulders: "سرشانه",
  traps: "ذوزنقه‌ای",
  triceps: "پشت بازو",
  biceps: "جلو بازو",
  forearms: "ساعد",
  abdominals: "شکم",
  lats: "زیر بغل",
  "middle back": "میان پشت",
  "lower back": "پایین کمر",
  glutes: "باسن",
  quadriceps: "چهارسر ران",
  hamstrings: "پشت ران",
  calves: "ساق",
  adductors: "داخل ران",
  abductors: "خارج ران",
};
const patterns = {};
function group(ids, kind, cue) {
  for (const id of ids) patterns[id] = { kind, cue };
}
group(
  [225, 226, 45, 716, 174, 719, 54, 201],
  "bench",
  "کتف‌ها را روی نیمکت ثابت کن. وزنه را کنترل‌شده پایین بیاور و با مچ صاف به بالا فشار بده.",
);
group(
  [230, 349],
  "fly",
  "با آرنج کمی خم، دست‌ها را تا دامنه راحت باز کن و در یک قوس بالای سینه جمع کن.",
);
group(
  [468],
  "press",
  "دسته‌ها هم‌سطح سینه باشند. پشت را به تکیه‌گاه بچسبان و دسته‌ها را به جلو فشار بده.",
);
group(
  [580, 581],
  "push",
  "بدن را از شانه تا پاشنه یک‌خط نگه دار. آرنج‌ها را خم کن و با فشار کف دست بالا بیا.",
);
group(
  [247, 432, 60, 238],
  "over",
  "بدون قوس دادن به کمر، وزنه را از کنار شانه بالا ببر و آرام برگردان.",
);
group(
  [682, 667],
  "lateral",
  "با آرنج کمی خم، دست‌ها را تا ارتفاع شانه بالا بیاور. شانه‌ها را بالا نینداز.",
);
group(
  [472, 847],
  "extend",
  "بازو را ثابت نگه دار. آرنج را باز کن و با کنترل به شروع برگرد.",
);
group(
  [763],
  "kick",
  "از لگن خم شو. بازوها کنار تنه ثابت بمانند و ساعدها را به عقب باز کن.",
);
group(
  [776],
  "tricep",
  "بازوها کنار گوش بمانند. وزنه را پشت سر پایین ببر و با باز کردن آرنج بالا بیاور.",
);
group(
  [192, 872, 704, 0, 490, 491],
  "crunch",
  "هنگام بازدم دنده‌ها را به لگن نزدیک کن. گردن را نکش و آرام برگرد.",
);
group(
  [551],
  "plank",
  "آرنج زیر شانه، شکم منقبض و لگن هم‌راستا با تنه باشد. وضعیت را حفظ کن و منظم نفس بکش.",
);
group(
  [641, 86, 87, 495],
  "row",
  "کمر را خنثی نگه دار. آرنج را به سمت پهلو بکش، کتف‌ها را جمع کن و آرام برگرد.",
);
group(
  [881, 857, 179],
  "lat",
  "میله را به سمت بالای سینه بکش. آرنج‌ها را پایین بیاور و از تاب دادن بدن پرهیز کن.",
);
group(
  [820],
  "super",
  "روی شکم، دست و پا را کمی بالا بیاور و گردن را هم‌راستا با ستون فقرات نگه دار.",
);
group(
  [227, 224, 469, 646],
  "curl",
  "آرنج‌ها ثابت بمانند. ساعد را بدون تاب دادن تنه بالا بیاور و به‌آرامی پایین ببر.",
);
group(
  [96, 250, 154, 484, 729, 756, 555, 306],
  "squat",
  "لگن را عقب و پایین ببر. زانوها هم‌جهت با پنجه‌ها و کف پا روی زمین بماند.",
);
group(
  [424],
  "legpress",
  "لگن را به پشتی تکیه بده. صفحه را با تمام کف پا فشار بده و زانوها را قفل نکن.",
);
group(
  [97],
  "lunge",
  "یک قدم جلو بگذار، هر دو زانو را خم کن و با فشار پای جلو بلند شو. سمت را عوض کن.",
);
group(
  [460, 659],
  "legcurl",
  "محور دستگاه را با زانو تنظیم کن. پاشنه‌ها را به سمت پشت ران بکش و کنترل‌شده برگرد.",
);
group(
  [702, 50],
  "bridge",
  "با فشار پاشنه، لگن را تا هم‌راستایی شانه و زانو بالا ببر. کمر را بیش از حد قوس نده.",
);
group(
  [305],
  "donkey",
  "در حالت چهار دست‌وپا، زانو را خم نگه دار و پاشنه را بالا ببر. لگن نچرخد.",
);
group(
  [643, 772, 718, 770, 614],
  "calf",
  "با تکیه بر سینه پا، پاشنه‌ها را بالا ببر، مکث کن و آهسته پایین بیاور.",
);
group(
  [25],
  "circle",
  "بازوها را در ارتفاع شانه باز کن و با دایره‌های کوچک و کنترل‌شده بچرخان. جهت را عوض کن.",
);
group(
  [254],
  "swing",
  "بازوهای صاف را از جلو بالا ببر و آرام برگردان. دامنه را به‌تدریج بیشتر کن.",
);
group(
  [255],
  "open",
  "بازوها را از جلوی سینه باز کن و دوباره به جلو بیاور. از پرتاب دست‌ها پرهیز کن.",
);
group(
  [536],
  "reach",
  "انگشت‌ها را در هم قفل کن و کف دست را به سمت سقف بکش. شانه‌ها پایین بمانند.",
);
group(
  [859],
  "back",
  "دست‌ها را در هم بگیر و به جلو بکش. بالای پشت را کمی گرد کن.",
);
group(
  [676],
  "cross",
  "یک بازو را جلوی سینه بیاور و با دست دیگر به‌آرامی نگه دار. هر دو سمت را انجام بده.",
);
group(
  [850],
  "stretch",
  "یک دست پشت سر، آرنج رو به بالا. با دست دیگر به‌آرامی آرنج را نگه دار و سمت را عوض کن.",
);
group(
  [785],
  "bend",
  "با لگن ثابت و دست بالا، تنه را به پهلو خم کن. در هر دو سمت انجام بده.",
);
group(
  [316],
  "ham",
  "به پشت بخواب، ران را بالا نگه دار و زانو را آرام باز کن. برای پای دیگر تکرار کن.",
);
group(
  [652],
  "fold",
  "نشسته، یک پا را صاف کن و با پشت کشیده از لگن به جلو متمایل شو. سمت را عوض کن.",
);
group(
  [310],
  "groin",
  "کف پاها را به هم بچسبان. زانوها را بدون فشار به طرفین رها کن و از لگن کمی جلو برو.",
);
const shift = (p, x, y) => [p[0] + x, p[1] + y],
  polar = (p, a, r) =>
    shift(
      p,
      Math.sin((a * Math.PI) / 180) * r,
      Math.cos((a * Math.PI) / 180) * r,
    );
function frame(id, phase) {
  const kind = patterns[id].kind,
    is = (...a) => a.includes(id);
  let t = (1 - Math.cos(phase)) / 2;
  if (
    ["cross", "stretch", "reach", "back", "fold", "bend", "groin"].includes(
      kind,
    )
  )
    t = Math.min(1, t * 3);
  const seated = is(
    468,
    247,
    432,
    60,
    667,
    472,
    641,
    881,
    857,
    179,
    469,
    646,
    659,
    643,
  );
  let front = [
    "circle",
    "open",
    "lateral",
    "over",
    "lat",
    "cross",
    "stretch",
    "bend",
    "reach",
    "groin",
  ].includes(kind);
  let lean = 180,
    thigh = seated ? 90 : 0,
    shin = 0,
    arm = 5,
    wrist = 4,
    hip = [0, 0],
    bench = false,
    scale = 1;
  const ground = (a, b) => {
    thigh = a;
    shin = b;
    hip = polar(polar([0, 72], b, -36), a, -36);
  };
  switch (kind) {
    case "fly":
      front = true;
      lean = 180;
      arm = 86 + 74 * t;
      wrist = arm + 16;
      thigh = 6;
      shin = 0;
      break;
    case "bench":
      lean = is(54, 349) ? -127 : is(201) ? -72 : -90;
      thigh = 78;
      shin = 0;
      bench = true;
      arm = 62 + 110 * t;
      wrist = 184;
      break;
    case "press":
      arm = 20 + 70 * t;
      wrist = 142 - 52 * t;
      break;
    case "push":
    case "plank":
      arm = kind === "plank" ? 0 : -65 * t;
      wrist = kind === "plank" ? 90 : 0;
      const rise =
        26 * Math.cos((arm * Math.PI) / 180) +
        24 * Math.cos((wrist * Math.PI) / 180);
      lean = 90 + (Math.asin((rise - 10) / 122) * 180) / Math.PI;
      thigh = shin = lean - 180;
      hip = [0, -10 - (72 * (rise - 10)) / 122];
      break;
    case "over":
      arm = 72 + 100 * t;
      wrist = 180 + 5 * t;
      break;
    case "lateral":
      arm = 8 + 80 * t;
      wrist = arm + 9;
      break;
    case "extend":
      arm = id === 472 ? 45 : 0;
      wrist = arm + 98 * (1 - t);
      break;
    case "kick":
      lean = 113;
      arm = -68;
      wrist = -68 * t;
      break;
    case "tricep":
      arm = 185;
      wrist = 320 - 135 * t;
      break;
    case "crunch":
      lean = -90 - (is(704, 0) ? 68 : 24) * t;
      thigh = 49;
      shin = 131;
      arm = 105 + lean + 90;
      wrist = 60;
      break;
    case "row":
      lean = id === 641 ? 180 : 111;
      arm = (id === 641 ? 84 : 15) - 94 * t;
      wrist = id === 641 ? 90 : 0;
      if (id === 641) {
        thigh = 107;
        shin = 73;
      }
      break;
    case "lat":
      arm = 157 - 128 * t;
      wrist = 169 - 12 * t;
      break;
    case "super":
      lean = 90 + 14 * t;
      arm = wrist = lean;
      thigh = shin = -90 - 12 * t;
      break;
    case "curl":
      arm = id === 469 ? 53 : 4;
      wrist = arm + 128 * t;
      break;
    case "squat":
      ground(4 + 82 * t, -4 - 20 * t);
      lean = 177 - 29 * t;
      arm = id === 96 ? 90 : is(250, 555) ? 0 : 20;
      wrist = id === 96 ? 90 : is(250, 555) ? 0 : 162;
      break;
    case "lunge":
      ground(34 + 53 * t, -9);
      lean = 175;
      break;
    case "legpress":
      lean = -133;
      thigh = 173 - 41 * t;
      shin = 60 + 66 * t;
      arm = 60;
      wrist = 71;
      break;
    case "legcurl":
      if (id === 460) {
        lean = 78;
        thigh = -74;
        shin = -74 - 99 * t;
        arm = 45;
        wrist = 0;
      } else shin = 84 - 94 * t;
      break;
    case "bridge":
      lean = -90 - 29 * t;
      hip = [0, 50 * Math.cos((lean * Math.PI) / 180)];
      thigh = 44 + 18 * t;
      shin = 136 + 32 * t;
      arm = wrist = 90;
      break;
    case "donkey":
      lean = 90;
      shin = -90;
      arm = wrist = 0;
      break;
    case "calf":
      hip = [0, id === 643 ? 0 : -7 * t];
      thigh = id === 643 ? 90 + 11 * t : 0;
      break;
    case "circle":
      arm = 90 + 11 * Math.sin(phase);
      wrist = arm;
      scale = 0.96 + 0.04 * Math.cos(phase);
      break;
    case "swing":
      arm = wrist = 15 + 160 * t;
      break;
    case "open":
      arm = 110 - 20 * t;
      wrist = 175 - 85 * t;
      scale = 0.35 + 0.65 * t;
      break;
    case "reach":
      arm = 166;
      wrist = 211;
      break;
    case "back":
      lean = 180 - 10 * t;
      arm = wrist = 91;
      break;
    case "bend":
      lean = 180 - 19 * t;
      break;
    case "ham":
      lean = -90;
      thigh = shin = 90;
      arm = 109;
      wrist = 122;
      break;
    case "fold":
      lean = 164 - 35 * t;
      thigh = shin = 90;
      arm = wrist = 65;
      break;
    case "groin":
      thigh = 95;
      shin = -60;
      arm = 18;
      wrist = -50;
      break;
  }
  const neck = polar(hip, lean, 50),
    head = polar(neck, lean, 17);
  const sides = [-1, 1].map((side) => {
    const sign = front ? side : 1;
    let a = arm,
      b = wrist,
      c = thigh,
      d = shin;
    if (is(490, 491)) {
      a = 175 + side * 22 * t;
      b = -76 - 20 * t;
      if (id === 490 && side < 0) {
        c = 134;
        d = 90;
      }
    }
    if (side < 0) {
      if (id === 97) {
        c = -25 + 23 * t;
        d = -29 - 58 * t;
      }
      if (id === 702) c = d = 108 + 11 * t;
      if (id === 305) {
        c = -90 * t;
        d = c - 90;
      }
      if (id === 316) {
        c = 180;
        d = 92 + 82 * t;
      }
      if (id === 224) b = 130 - 125 * t;
      if (id === 238) {
        a = 12;
        b = 8;
      }
      if (id === 495) {
        a = 0;
        b = 0;
      }
    }
    if (kind === "cross") {
      a = side < 0 ? -83 : -26;
      b = side < 0 ? -88 : -157;
    }
    if (kind === "stretch") {
      a = side < 0 ? 184 : 142;
      b = side < 0 ? -35 : 239;
    }
    if (kind === "bend" && side < 0) {
      a = 186;
      b = 210;
    }
    let shoulder = shift(neck, side * (front ? 16 : 4), 0),
      root = shift(hip, side * (front ? 8 : 3), 0);
    const elbow = polar(shoulder, sign * a, 26 * scale),
      hand = polar(elbow, sign * b, 24 * scale);
    if (kind === "fly") {
      hand[0] = sign * (63 - 57 * t);
      hand[1] = -49 - 10 * t;
      elbow[0] = sign * (41 - 27 * t);
      elbow[1] = -46 + 6 * t;
    }
    const knee = polar(root, sign * c, 36),
      heel = polar(knee, sign * d, 36);
    return {
      shoulder,
      root,
      elbow,
      hand,
      knee,
      heel,
      toe: polar(
        heel,
        sign *
          (kind === "calf"
            ? 90 - 33 * t
            : kind === "push" || kind === "plank"
              ? -35
              : 80),
        14,
      ),
    };
  });
  return { sides, hip, head, neck, front, bench, seated };
}
const bounds = {};
function drawCoach(canvas, id, phase) {
  const ctx = canvas.getContext("2d"),
    x = db[id],
    kind = patterns[id].kind;
  if (!bounds[id]) {
    const pts = Array.from({ length: 17 }, (_, j) =>
      frame(id, (Math.PI * j) / 8),
    ).flatMap((f) => [f.head, ...f.sides.flatMap((s) => Object.values(s))]);
    const [l, h] = [0, 1].map((k) => Math.min(...pts.map((p) => p[k]))),
      [r, b] = [0, 1].map((k) => Math.max(...pts.map((p) => p[k])));
    bounds[id] = [
      (l + r) / 2,
      (h + b) / 2,
      Math.min(330 / (r - l + 38), 220 / (b - h + 34)),
    ];
  }
  const [cx, cy, z] = bounds[id],
    { sides, hip, head, neck, front, bench, seated } = frame(id, phase);
  ctx.setTransform(2, 0, 0, 2, 0, 0);
  ctx.clearRect(0, 0, 340, 224);
  ctx.translate(170, 112);
  ctx.scale(z, z);
  ctx.translate(-cx, -cy);
  function tone(name) {
    return x.primaryMuscles.includes(name)
      ? "#ff492e"
      : x.secondaryMuscles.includes(name)
        ? "#ffc052"
        : "#a4abb8";
  }
  function line(a, b, w, color = "#637085") {
    ctx.beginPath();
    ctx.lineCap = "round";
    ctx.lineWidth = w;
    ctx.strokeStyle = color;
    ctx.moveTo(...a);
    ctx.lineTo(...b);
    ctx.stroke();
  }
  function oval(a, b, w, name) {
    let dx = b[0] - a[0],
      dy = b[1] - a[1];
    ctx.save();
    ctx.translate(a[0] + dx / 2, a[1] + dy / 2);
    ctx.rotate(Math.atan2(dy, dx));
    const g = ctx.createLinearGradient(0, -w, 0, w);
    g.addColorStop(0, "#30303b");
    g.addColorStop(0.33, tone(name));
    g.addColorStop(0.68, tone(name));
    g.addColorStop(1, "#282733");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(0, 0, Math.hypot(dx, dy) / 2 + w * 0.28, w, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#151520";
    ctx.lineWidth = 0.5;
    ctx.stroke();
    ctx.restore();
  }
  const mid = (a, b, t) => a.map((v, k) => v + (b[k] - v) * t);
  if (bench || seated) {
    line(shift(hip, -10, 11), shift(hip, 32, 11), 6);
    line(shift(hip, 12, 12), shift(hip, 12, 40), 4);
    if (bench) line(shift(hip, 0, 11), shift(head, 0, 12), 6);
  }
  for (let s of sides) {
    let { root, knee, heel, toe } = s;
    line(root, knee, 12);
    line(knee, heel, 8);
    line(heel, toe, 6);
    const thigh =
      x.primaryMuscles.find((m) =>
        ["adductors", "abductors", "hamstrings"].includes(m),
      ) || "quadriceps";
    oval(root, knee, 7.8, thigh);
    if (x.secondaryMuscles.includes("hamstrings"))
      oval(shift(root, -4, 0), shift(knee, -3, 0), 3, "hamstrings");
    oval(knee, mid(knee, heel, 0.76), 5, "calves");
    oval(shift(root, -3, -5), shift(root, -4, 4), 8, "glutes");
  }
  line(hip, neck, 19);
  line(neck, head, 9);
  const back = ["lats", "middle back", "lower back", "traps"].find((m) =>
    x.primaryMuscles.includes(m),
  );
  for (let i = 0; i < 2; i++) {
    let { shoulder, root } = sides[i],
      side = i ? 1 : -1;
    const top = mid(neck, shoulder, 0.65),
      bottom = mid(hip, root, 0.8);
    oval(top, bottom, 8.5, back === "lats" ? "lats" : "");
    oval(shift(neck, 0, -4), shoulder, 4, "traps");
    oval(
      top,
      mid(top, bottom, 0.33),
      front ? 9 : 10,
      back === "middle back" ? back : "chest",
    );
    for (let j = 0; j < 3; j++)
      oval(
        mid(top, bottom, 0.43 + j * 0.16),
        mid(top, bottom, 0.55 + j * 0.16),
        5,
        back === "lower back" ? back : "abdominals",
      );
  }
  oval(shift(head, 0, -8), shift(head, 0, 8), 8);
  for (let s of sides) {
    const { shoulder, elbow, hand } = s;
    line(shoulder, elbow, 9);
    line(elbow, hand, 7);
    oval(
      shoulder,
      elbow,
      5.6,
      x.primaryMuscles.includes("triceps") ||
        x.secondaryMuscles.includes("triceps")
        ? "triceps"
        : "biceps",
    );
    oval(elbow, hand, 4.3, "forearms");
    oval(shoulder, mid(shoulder, elbow, 0.26), 6.8, "shoulders");
    line(hand, hand, 8, "#cad2dc");
    if (x.equipment === "dumbbell" || id === 306) {
      line(shift(hand, -9, 0), shift(hand, 9, 0), 3, "#ecf0f3");
      for (let dx of [-8, 8])
        line(shift(hand, dx, -5), shift(hand, dx, 5), 5, "#505364");
    }
  }
  if (kind === "circle") {
    for (const { hand } of sides) {
      ctx.beginPath();
      ctx.arc(
        hand[0] - 5 * Math.cos(phase),
        hand[1] + 9 * Math.sin(phase),
        8,
        0,
        Math.PI * 2,
      );
      ctx.strokeStyle = "#ffcb6b";
      ctx.lineWidth = 0.9;
      ctx.stroke();
    }
  }
  if (kind === "lat" || [45, 174, 716, 719, 54, 60].includes(id)) {
    const [a, b] = sides.map((s) => s.hand);
    line(shift(a, -14, 0), shift(b, 14, 0), 3, "#ced3df");
  }
}
function referencePhoto(b, id) {
  const el = b.closest(".trainer"),
    pic = el.querySelector("img"),
    c = el.querySelector("canvas");
  const stage = (el.stage = ((el.stage || 0) + 1) % 3);
  el.querySelector(".views").hidden = !!stage;
  pic.hidden = !stage;
  c.hidden = !!stage;
  if (stage) pic.src = db[id].images[stage - 1];
  b.textContent = ["عکس شروع", "عکس پایان", "مدل متحرک"][stage];
  el.querySelector(".demoKeys").hidden = !!stage;
}
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
function trainer(id) {
  const x = db[id],
    names = (arr) => arr.map((m) => muscles[m]).join("، ");
  return `<div class="trainer" data-id="${id}"><canvas width="1280" height="720" aria-label="مدل آموزشی ${x.title}"></canvas><img hidden alt="عکس مرجع ${x.title}"><button class="ref" onclick="referencePhoto(this,${id})">عکس شروع</button><div class="demoKeys"><button onclick="toggleDemo(this)" aria-label="پخش یا مکث مدل">${ic(reduced.matches ? "play" : "pause")}</button><button onclick="slowDemo(this)">1×</button></div><div class="views"><button onclick="turn(this,-1)">↶</button><span>۳D · چرخش با لمس</span><button onclick="turn(this,1)">↷</button></div><div class="legend"><span>اصلی · ${names(x.primaryMuscles)}</span>${x.secondaryMuscles.length ? "<span>کمکی · " + names(x.secondaryMuscles) + "</span>" : ""}</div></div>`;
}
function toggleDemo(b) {
  let el = b.closest(".trainer");
  el.running = !(el.running ?? !reduced.matches);
  b.innerHTML = ic(el.running ? "pause" : "play");
}
function slowDemo(b) {
  let el = b.closest(".trainer");
  el.slow = !el.slow;
  b.textContent = el.slow ? "0.5×" : "1×";
}
let has3D = true;
function turn(b, d) {
  const el = b.closest(".trainer");
  el.angle = (el.angle || 0) + (d * Math.PI) / 4;
  el.dirty = true;
}
function showModel(el) {
  const canvas = el.querySelector("canvas"),
    id = +el.dataset.id;
  if (!el.bound) {
    el.bound = true;
    if (canvas.closest(".motionDeck")) {
      canvas.onclick = () => { if (!el.moved) switchMotion(canvas,true); };
    }
    canvas.onpointerdown = (e) => {
      canvas.setPointerCapture(e.pointerId);
      el.moved=false;
      el.originX=e.clientX;
      el.drag = e.clientX;
    };
    canvas.onpointermove = (e) => {
      if (canvas.hasPointerCapture(e.pointerId)) {
        if(Math.abs(e.clientX-el.originX)>5) el.moved=true;
        el.angle = (el.angle || 0) + (e.clientX - el.drag) * 0.02;
        el.drag = e.clientX;
        el.dirty = true;
      }
    };
  }
  if (has3D) {
    try {
      window.renderAnatomy(
        canvas,
        id,
        el.phase,
        el.angle || 0,
        frame,
        patterns[id].kind,
        db[id],
      );
      return;
    } catch (error) {
      console.warn(error);
      has3D = false;
    }
  }
  if (canvas.width !== 680) {
    canvas.width = 680;
    canvas.height = 448;
    el.querySelector(".views").textContent = "مدل دوبعدی · WebGL در دسترس نیست";
  }
  drawCoach(canvas, id, el.phase);
}
function animateCoach(time) {
  const node = dlg.open ? dlg : main,
    el = node.querySelector(".trainer");
  if (el && !el.hidden && !el.stage) {
    let playing =
      (el.running ?? !reduced.matches) && (node === dlg || s.run?.since);
    if (el.dirty || !el.last || (playing && time - el.last >= 33)) {
      el.phase =
        (el.phase || 0) +
        (playing && el.last
          ? (Math.min(time - el.last, 250) * Math.PI * 2) /
            (el.slow ? 8000 : 4000)
          : 0);
      el.dirty = false;
      showModel(el);
      el.last = time;
    }
  }
  requestAnimationFrame(animateCoach);
}
if (/*MODELS*/false) requestAnimationFrame(animateCoach);
if ("serviceWorker" in navigator && location.protocol !== "file:")
  navigator.serviceWorker.register("./sw.js").catch(console.error);
