import {
  Vector3,
  Mesh,
  MeshStandardMaterial,
  WebGLRenderer,
  Scene,
  OrthographicCamera,
  HemisphereLight,
  DirectionalLight,
  SphereGeometry, LatheGeometry, Vector2,
  BoxGeometry,
  CylinderGeometry,
} from "three";
const V = (...xyz) => new Vector3(...xyz),
  plus = (a, b, k = 1) => a.clone().addScaledVector(b, k),
  mid = (a, b, k = 0.5) => a.clone().lerp(b, k),
  X = V(1, 0, 0),
  Y = V(0, 1, 0),
  Z = V(0, 0, 1);
let renderer, scene, camera, geometry;
const pool = [],
  mats = new Map(),
  fit = new Map();
function init() {
  renderer = new WebGLRenderer({ alpha: true, antialias: true });
  renderer.setSize(1280, 720, false);
  scene = new Scene();
  camera = new OrthographicCamera(-160, 160, 90, -90, 0.1, 1000);
  // Radius samples from proximal to distal end, normalized to the joint span.
  const contour = radii => new LatheGeometry(radii.map((r,i)=>
    new Vector2(r,2*i/(radii.length-1)-1)),32);
  geometry = [
    new SphereGeometry(1, 20, 16),
    new BoxGeometry(2, 2, 2),
    new CylinderGeometry(1, 1, 2, 24),
    contour([0,.85,1,.99,.94,.88,.8,.71,.64,.59,.56,.52,0]),
    contour([0,.82,.86,.81,.76,.78,.85,.95,1,1,.93,.62,0]),
    contour([0,.54,.79,.92,.99,1,.98,.91,.77,.55,0]),
  ];
  scene.add(new HemisphereLight(0xfffaff, 0x73778e, 1.4));
  for (const [x, y, z, c, strength] of [
    [4, 7, 5, 0xffeee0, 2.4],
    [-5, 4, -3, 0xaabfff, 3],
    [2, 2, -6, 0xffc7ac, 1.8],
  ]) {
    const light = new DirectionalLight(c, strength);
    light.position.set(x, y, z);
    scene.add(light);
  }
}
function pose(id, f, p, kind) {
  const t = (1 - Math.cos(p)) / 2,
    fly = kind === "fly",
    front = f.front && !fly;
  const map = ([x, y]) => (front ? V(x, -y, 0) : V(0, -y, x));
  let hip = map(f.hip),
    neck = map(f.neck),
    head = map(f.head);
  if (fly) {
    const a = id === 349 ? 0.56 : 0;
    neck = V(0, 50 * Math.sin(a), -50 * Math.cos(a));
    head = neck.clone().multiplyScalar(1.34);
  }
  const up = neck.clone().sub(hip).normalize(),
    face = X.clone().cross(up).normalize();
  const sides = f.sides.map((s, i) => {
    const sign = i ? 1 : -1;
    const joint = (key, width) => {
      const a = map(s[key]);
      if (!front) {
        a.x = sign * width;
        a.z -= sign * (width === 8 ? 3 : 4);
      }
      return a;
    };
    const sh = plus(neck, X, sign * 18),
      root = plus(hip, X, sign * 8);
    let e = joint("elbow", 19),
      h = joint("hand", 19),
      k = joint("knee", 10),
      ank = joint("heel", 11),
      toe = joint("toe", 11);
    if (front || fly) {
      k = plus(root, Z, f.seated ? 36 : 0);
      k.y -= f.seated ? 0 : 36;
      ank = plus(k, Y, -36);
      toe = plus(ank, Z, 13);
      if (kind === "groin") {
        k = plus(plus(root, X, sign * 20), Z, 30);
        ank = plus(hip, Z, 51);
        toe = plus(ank, Y, 10);
      }
      if (kind === "circle" || kind === "open") {
        const angle = kind === "open" ? (t * Math.PI) / 2 : Math.PI / 2;
        let u = V(sign * Math.sin(angle), 0, Math.cos(angle));
        if (kind === "circle")
          u = V(sign, 0.16 * Math.sin(p), 0.16 * Math.cos(p)).normalize();
        e = plus(sh, u, 26);
        h = plus(e, u, 24);
      }
      if (kind === "cross" || kind === "stretch") {
        e.z += 10;
        h.z += kind === "cross" ? 15 : -8;
      }
      if (kind === "lat" || kind === "over") {
        e.z = 6;
        h.z = 12;
      }
    }
    if (fly) {
      const a = 0.12 + t * 1.12;
      e = plus(plus(sh, X, sign * 26 * Math.cos(a)), Y, 26 * Math.sin(a));
      h = plus(
        plus(e, X, sign * 24 * Math.cos(a + 0.48)),
        Y,
        24 * Math.sin(a + 0.48),
      );
    }
    if (f.bench || kind === "press") {
      const u = f.bench ? Y : Z,
        along = f.bench ? Z : Y.clone().negate();
      const a = -0.1 + 1.58 * t,
        r = 26 * Math.cos(a),
        grip = [174, 719].includes(id) ? 0.36 : 0.81;
      e = plus(
        plus(
          plus(sh, X, sign * r * grip),
          along,
          r * Math.sqrt(1 - grip * grip),
        ),
        u,
        26 * Math.sin(a),
      );
      let dx = sign * ([174, 719].includes(id) ? 16 : 28) - e.x;
      h = plus(plus(e, X, dx), u, Math.sqrt(576 - dx * dx));
    }
    if (kind === "squat") {
      if ([729, 756, 154, 484].includes(id)) {
        h = plus(plus(sh, X, sign * 12), Z, -7);
        e = plus(sh, Y, -24);
      }
      if (id === 306) {
        h = plus(plus(neck, Z, 19), X, sign * 4);
        e = plus(sh, Y, -24);
      }
      if (id === 555) {
        h = plus(plus(sh, Y, -47), X, -sign * 13);
        h.z += 9;
      }
    }
    if (id === 305 || id === 702 || id === 316) {
      if (i) toe = plus(ank, Z, 10);
    }
    return { sh, root, e, h, k, ank, toe, sign };
  });
  return { hip, neck, head, up, face, sides };
}
function draw(canvas, id, p, angle, frame, kind, x) {
  if (!renderer) init();
  if (renderer.getContext().isContextLost()) throw Error("WebGL context lost");
  let index = 0;
  function shape(a, b, width, depth, name = "", type = 0) {
    const color = name.startsWith("#")
      ? name
      : x.primaryMuscles.includes(name)
        ? "#ff6729"
        : x.secondaryMuscles.includes(name)
          ? "#ffb01c"
          : "#c2c2c4";
    if (!mats.has(color))
      mats.set(
        color,
        new MeshStandardMaterial({ color, roughness: 0.89, metalness: 0 }),
      );
    if (!pool[index]) {
      let m = new Mesh(geometry[type], mats.get(color));
      scene.add(m);
      pool.push(m);
    }
    const m = pool[index++];
    m.visible = true;
    m.geometry = geometry[type];
    m.material = mats.get(color);
    m.position.copy(mid(a, b));
    m.scale.set(width, Math.max(0.05, a.distanceTo(b) * 0.5), depth);
    m.quaternion.setFromUnitVectors(Y, b.clone().sub(a).normalize());
  }
  const ball = (a, w, name) => shape(plus(a, Y, -w), plus(a, Y, w), w, w, name);
  const { hip, neck, head, up, face, sides } = pose(id, frame(id, p), p, kind);
  const body = (dx, dy, dz) => plus(plus(plus(hip, X, dx), up, dy), face, dz);
  const gray = "#737986",
    dark = "#292c38";
  shape(body(0, -6, 0), body(0, 56, 0), 18, 10, "", 4);
  
  shape(body(0, -8, 0), body(0, 10, 0), 13, 9, dark);
  shape(neck, head, 5, 5);
  shape(body(0, 57, 1), body(0, 79, 0), 8, 9, "", 5);
  shape(body(0, 57, 4), body(0, 71, 5), 6.6, 5);
  shape(body(0, 63, 10), body(0, 68, 9), 1.45, 1.8);
  for (const { sh, root, e, h, k, ank, toe, sign: s } of sides) {
    const B = (a, b, c) => body(a * s, b, c);
    const torso = (a, b, w, d, m) => shape(B(...a), B(...b), w, d, m);
    torso([3, 49, 6], [14, 42, 6], 7.8, 5, "chest");
    torso([2, 55, -3], [17, 45, -4], 4, 4, "traps");
    torso([5, 48, -7], [7, 32, -8], 6, 3, "middle back");
    torso([14, 42, -5], [7, 15, -5], 5, 4, "lats");
    torso([4, 32, -7], [4, 5, -7], 3.7, 3, "lower back");
    torso([12, 32, 1], [9, 6, 2], 4, 6, "abdominals");
    for (let j = 0; j < 4; j++)
      torso([4, 37 - 7 * j, 7], [4, 28 - 7 * j, 7], 4.4, 2.4, "abdominals");
    torso([6, 7, -5], [7, -10, -6], 7, 6, "glutes");
    ball(B(7.7, 66, 0), 1.7);
    shape(sh, e, 5.4, 5.4, "", 3);
    ball(e, 3.8);
    const bulge = (a, b, offset, r, m) =>
      shape(
        plus(mid(a, b, 0.05), offset, 0.6),
        plus(mid(a, b, 0.96), offset),
        r,
        r,
        m, 5,
      );
    let normal = e.clone().sub(sh).cross(X).normalize();
    if (normal.length() < 0.1) normal.copy(face);
    bulge(sh, e, normal.clone().multiplyScalar(2.6), 3.7, "biceps");
    bulge(sh, e, normal.clone().multiplyScalar(-2.6), 4, "triceps");
    shape(mid(sh,e,-.16),mid(sh,e,.39),6.4,6.1,"shoulders",5);
    shape(e, h, 4.5, 4.5, "", 3);
    bulge(
      e,
      mid(e, h, 0.85),
      X.clone().multiplyScalar(s * 0.8),
      4.1,
      "forearms",
    );
    shape(mid(e,h,.92),mid(e,h,1.15),3.7,2.7,"",5);
    shape(root, k, 9, 8, "", 3);
    const quad = k.clone().sub(root).cross(X).normalize();
    bulge(root, k, quad.clone().multiplyScalar(3.9), 5.7, "quadriceps");
    bulge(root, k, quad.clone().multiplyScalar(-4), 5.2, "hamstrings");
    bulge(root, k, X.clone().multiplyScalar(-s * 4.4), 3.5, "adductors");
    bulge(
      root,
      mid(root, k, 0.75),
      X.clone().multiplyScalar(s * 5.2),
      3.8,
      "abductors",
    );
    ball(k, 5);
    shape(k, ank, 5.6, 5, "", 3);
    const calf = ank.clone().sub(k).cross(X).normalize().multiplyScalar(-3);
    bulge(k, mid(k, ank, 0.78), calf, 5, "calves");
    ball(ank, 3);
    shape(ank, toe, 4, 3.7, dark);
    if (x.equipment === "dumbbell" || id === 306) {
      shape(plus(h, X, -9), plus(h, X, 9), 1.5, 1.5, gray, 2);
      for (let sign of [-1, 1])
        shape(plus(h, X, sign * 6), plus(h, X, sign * 11), 6, 6, dark, 2);
    }
  }
  if (fixedBar(id, kind))
    shape(plus(sides[0].h, X, -22), plus(sides[1].h, X, 22), 1.5, 1.5, gray, 2);
  if (kind === "bench" || kind === "fly" || frame(id, p).seated) {
    shape(body(0, -7, -12), body(0, 79, -12), 13, 2, dark, 1);
    const seat = plus(hip, V(0, -10, 0));
    shape(seat, plus(seat, Z, 31), 10, 2, dark, 1);
    if (kind === "bench" || kind === "fly")
      for (const point of [body(0, 51, -12), plus(seat, Z, 25)]) {
        const foot = point.clone();
        foot.y = sides[0].ank.y - 3;
        shape(point, foot, 2, 2, gray, 1);
        shape(plus(foot, X, -15), plus(foot, X, 15), 2, 2, gray, 1);
      }
  }
  for (; index < pool.length; index++) pool[index].visible = false;
  if (!fit.has(id)) {
    const points = [];
    for (let j = 0; j <= 12; j++) {
      let f = pose(id, frame(id, (j * Math.PI) / 6), (j * Math.PI) / 6, kind);
      points.push(
        f.head,
        f.hip,
        ...f.sides.flatMap((s) => [s.e, s.h, s.ank, s.toe, s.k]),
      );
    }
    let min = V(Infinity, Infinity, Infinity),
      max = V(-Infinity, -Infinity, -Infinity);
    points.forEach((q) => {
      min.min(q);
      max.max(q);
    });
    fit.set(id, {
      center: mid(min, max),
      span: Math.max(
        max.y - min.y + 58,
        Math.hypot(max.z - min.z, max.x - min.x) * 0.69 + 30,
      ),
    });
  }
  const { center, span } = fit.get(id);
  let back = x.primaryMuscles.some((m) =>
    [
      "lats",
      "triceps",
      "glutes",
      "calves",
      "hamstrings",
      "middle back",
      "lower back",
    ].includes(m),
  );
  let yaw = angle + (back ? 2.54 : 0.55);
  if (
    [
      "bench",
      "fly",
      "plank",
      "push",
      "bridge",
      "crunch",
      "ham",
      "donkey",
      "super",
    ].includes(kind)
  )
    yaw = angle + 1.15;
  camera.position.copy(
    plus(center, V(Math.sin(yaw), 0.28, Math.cos(yaw)), 300),
  );
  camera.zoom = 180 / span;
  camera.updateProjectionMatrix();
  camera.lookAt(center);
  renderer.render(scene, camera);
  const ctx = canvas.getContext("2d");
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(renderer.domElement, 0, 0, canvas.width, canvas.height);
}
function fixedBar(id, kind) {
  return (
    kind === "lat" || [45, 174, 716, 719, 54, 60, 729, 756, 154].includes(id)
  );
}
window.renderAnatomy = draw;
