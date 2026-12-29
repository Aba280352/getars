// העולם של GetArs: מפה תלת ממדית, מסלול, וסיאט איביזה שנוסעת לפי הגלילה.
// גרסת קוביות (blockout). הרכב והבניינים יוחלפו במודלים אחרי אישור.
import * as THREE from 'three';

const CELL = 12;
const ROAD = 3.4;
const COL = {
  yellow: new THREE.Color('#FDC602'), road: new THREE.Color('#E0AB00'),
  black: new THREE.Color('#0A0A0A'), paper: new THREE.Color('#F5F2E8'), white: new THREE.Color('#FFFFFF'),
  pink: new THREE.Color('#FF5CA8'), nGround: new THREE.Color('#141412'), nRoad: new THREE.Color('#050505'),
  nBuild: new THREE.Color('#6a675e'),
};
const ROUTE = [[0, 0], [0, -3], [2, -3], [2, -6], [-1, -6], [-1, -9], [3, -9], [3, -12], [0, -12], [0, -15]];
const KEYS = ['u', 'h', 'd', 'yaw', 'ahead', 'sx', 'sy', 'night', 'freha', 'alpha'];

function rng(seed) { let s = seed >>> 0; return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296; }
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
function lerpAngle(a, b, t) { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return a + d * t; }

function buildPath() {
  const pts = ROUTE.map(([x, z]) => new THREE.Vector3(x * CELL, 0, z * CELL));
  const path = new THREE.CurvePath();
  const R = 4.2;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1];
    const dir = b.clone().sub(a).normalize();
    const start = i === 0 ? a.clone() : a.clone().addScaledVector(dir, R);
    const end = i === pts.length - 2 ? b.clone() : b.clone().addScaledVector(dir, -R);
    path.add(new THREE.LineCurve3(start, end));
    if (i < pts.length - 2) {
      const dir2 = pts[i + 2].clone().sub(b).normalize();
      path.add(new THREE.QuadraticBezierCurve3(end.clone(), b.clone(), b.clone().addScaledVector(dir2, R)));
    }
  }
  return { path, pts };
}

function distToRoute(x, z, pts) {
  let best = Infinity;
  for (let i = 0; i < pts.length - 1; i++) {
    const ax = pts[i].x, az = pts[i].z, bx = pts[i + 1].x, bz = pts[i + 1].z;
    const dx = bx - ax, dz = bz - az;
    const t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz), 0, 1);
    best = Math.min(best, Math.hypot(x - (ax + dx * t), z - (az + dz * t)));
  }
  return best;
}

function windowTexture() {
  const c = document.createElement('canvas'); c.width = 64; c.height = 96;
  const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 64, 96);
  const r = rng(11); g.fillStyle = '#fff';
  for (let y = 0; y < 8; y++) for (let x = 0; x < 5; x++) if (r() < 0.42) g.fillRect(5 + x * 12, 6 + y * 11, 6, 5);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

function glowTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'); const gr = g.createRadialGradient(64, 64, 4, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

function buildCar(mats) {
  const car = new THREE.Group();
  const inner = new THREE.Group(); inner.rotation.y = Math.PI / 2; car.add(inner); // החזית פונה ל-+z
  const W = 1.72;
  const prof = (pts) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return s; };
  const body = new THREE.Mesh(
    new THREE.ExtrudeGeometry(prof([[-1.95, 0.3], [-1.97, 0.72], [-1.7, 0.86], [-0.95, 0.93], [-0.38, 1.4], [1.15, 1.42], [1.82, 1.0], [1.96, 0.82], [1.96, 0.3]]),
      { depth: W, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 2 }), mats.body);
  body.position.z = -W / 2; inner.add(body);
  const glass = new THREE.Mesh(
    new THREE.ExtrudeGeometry(prof([[-0.86, 0.96], [-0.36, 1.33], [1.1, 1.35], [1.66, 0.99]]), { depth: W + 0.16, bevelEnabled: false }), mats.glass);
  glass.position.z = -(W + 0.16) / 2; inner.add(glass);
  const shield = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.52, W - 0.3), mats.glass);
  shield.position.set(-0.68, 1.14, 0); shield.rotation.z = -0.69; inner.add(shield);
  const rear = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.5, W - 0.34), mats.glass);
  rear.position.set(1.5, 1.2, 0); rear.rotation.z = 0.58; inner.add(rear);
  const wheels = [];
  const wg = new THREE.CylinderGeometry(0.36, 0.36, 0.26, 20); wg.rotateX(Math.PI / 2);
  const hg = new THREE.CylinderGeometry(0.17, 0.17, 0.28, 12); hg.rotateX(Math.PI / 2);
  for (const x of [-1.22, 1.2]) for (const z of [-0.82, 0.82]) {
    const w = new THREE.Group(); w.position.set(x, 0.36, z);
    w.add(new THREE.Mesh(wg, mats.tire)); w.add(new THREE.Mesh(hg, mats.hub));
    inner.add(w); wheels.push(w);
  }
  for (const z of [-0.6, 0.6]) {
    const l = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 0.36), mats.lamp); l.position.set(-1.99, 0.68, z); inner.add(l);
    const t = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, 0.3), mats.tail); t.position.set(1.99, 0.82, z); inner.add(t);
    const beam = new THREE.Mesh(new THREE.ConeGeometry(1.5, 7, 16, 1, true), mats.beam);
    beam.rotation.z = -Math.PI / 2; beam.position.set(-5.4, 0.6, z); inner.add(beam);
  }
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 6.6), mats.glow);
  glow.rotation.x = -Math.PI / 2; glow.position.y = 0.16; car.add(glow);
  return { car, wheels };
}

export function createWorld(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  const scene = new THREE.Scene();
  const sky = COL.yellow.clone();
  scene.background = sky;
  scene.fog = new THREE.Fog(sky.getHex(), 50, 180);
  const camera = new THREE.PerspectiveCamera(40, 1, 0.5, 700);
  const amb = new THREE.AmbientLight(0xffffff, 1.5);
  const sun = new THREE.DirectionalLight(0xffffff, 2.4); sun.position.set(-30, 60, 20);
  scene.add(amb, sun);

  const { path, pts } = buildPath();
  const LEN = path.getLength();

  // קרקע וכבישים
  const groundMat = new THREE.MeshBasicMaterial({ color: COL.road.clone() });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400), groundMat);
  ground.rotation.x = -Math.PI / 2; ground.position.set(12, -0.02, -90); scene.add(ground);

  const I0 = -9, I1 = 11, J0 = -22, J1 = 5;
  const plateMat = new THREE.MeshBasicMaterial({ color: COL.yellow.clone() });
  const nCells = (I1 - I0 + 1) * (J1 - J0 + 1);
  const plates = new THREE.InstancedMesh(new THREE.BoxGeometry(CELL - ROAD, 0.12, CELL - ROAD), plateMat, nCells);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), s = new THREE.Vector3();

  // בניינים
  const r = rng(7); const boxes = []; let n = 0;
  for (let i = I0; i <= I1; i++) for (let j = J0; j <= J1; j++) {
    const cx = (i + 0.5) * CELL, cz = (j + 0.5) * CELL;
    plates.setMatrixAt(n++, m4.makeTranslation(cx, 0.04, cz));
    const count = 1 + Math.floor(r() * 3);
    for (let k = 0; k < count; k++) {
      const w = 2.4 + r() * 3.4, d = 2.4 + r() * 3.4, inner = CELL - ROAD - 1.2;
      const x = cx + (r() - 0.5) * (inner - w), z = cz + (r() - 0.5) * (inner - d);
      const near = distToRoute(x, z, pts);
      let h = 1.4 + Math.pow(r(), 2.4) * 15;
      if (near - Math.max(w, d) * 0.71 < 7.6) continue;
      if (near < 15) h = Math.min(h, 5);
      const c = r();
      boxes.push({ x, z, w, d, h, c });
    }
  }
  const buildMat = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: COL.yellow.clone(), emissiveMap: windowTexture(), emissiveIntensity: 0 });
  const bg = new THREE.BoxGeometry(1, 1, 1); bg.translate(0, 0.5, 0);
  const builds = new THREE.InstancedMesh(bg, buildMat, boxes.length);
  const dark = [new THREE.Color('#0A0A0A'), new THREE.Color('#181715'), new THREE.Color('#25231f')];
  boxes.forEach((b, i) => {
    builds.setMatrixAt(i, m4.compose(v.set(b.x, 0.1, b.z), q, s.set(b.w, b.h, b.d)));
    builds.setColorAt(i, b.c < 0.78 ? dark[i % 3] : b.c < 0.93 ? COL.paper : COL.white);
  });
  scene.add(plates, builds);

  // נקודות המסלול. מסודרות מהסוף להתחלה, כדי שאפשר יהיה להעלים את מה שכבר עברנו.
  const dotMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const ND = Math.floor(LEN / 2.3);
  const dots = new THREE.InstancedMesh(new THREE.BoxGeometry(0.42, 0.06, 1.05), dotMat, ND);
  const up = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < ND; i++) {
    const u = 1 - (i + 0.5) / ND; const p = path.getPointAt(u), t = path.getTangentAt(u);
    q.setFromAxisAngle(up, Math.atan2(t.x, t.z));
    dots.setMatrixAt(i, m4.compose(v.set(p.x, 0.07, p.z), q, s.set(1, 1, 1)));
  }
  q.identity(); scene.add(dots);

  // סיכות המיקום (תחנות)
  const pinMat = new THREE.MeshBasicMaterial({ color: COL.black.clone() });
  const holeMat = new THREE.MeshBasicMaterial({ color: COL.yellow.clone() });
  const pins = new THREE.Group(); scene.add(pins);
  const headG = new THREE.SphereGeometry(0.9, 24, 16), tipG = new THREE.ConeGeometry(0.8, 1.9, 24), holeG = new THREE.SphereGeometry(0.36, 16, 12);
  tipG.rotateX(Math.PI);
  function addPin(u, scale = 0.8, side = -3, fwd = 4.5) {
    const p = path.getPointAt(clamp(u, 0, 1)), t = path.getTangentAt(clamp(u, 0.001, 0.999));
    const g = new THREE.Group();
    const head = new THREE.Mesh(headG, pinMat); head.position.y = 2.5;
    const tip = new THREE.Mesh(tipG, pinMat); tip.position.y = 1.3;
    const hole = new THREE.Mesh(holeG, holeMat); hole.position.y = 2.5; hole.scale.set(1, 1, 2.6);
    g.add(head, tip, hole); g.scale.setScalar(scale);
    g.position.set(p.x + t.z * side + t.x * fwd, 0.1, p.z - t.x * side + t.z * fwd); g.rotation.y = Math.atan2(t.x, t.z) + Math.PI / 2;
    pins.add(g);
  }

  // הרכב
  const mats = {
    body: new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x000000 }),
    glass: new THREE.MeshBasicMaterial({ color: 0x0a0a0a }), tire: new THREE.MeshBasicMaterial({ color: 0x0a0a0a }),
    hub: new THREE.MeshBasicMaterial({ color: 0xc9c6bb }), lamp: new THREE.MeshBasicMaterial({ color: 0xfff3c2 }),
    tail: new THREE.MeshBasicMaterial({ color: 0xc4261d }),
    beam: new THREE.MeshBasicMaterial({ color: 0xffe9a0, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }),
    glow: new THREE.MeshBasicMaterial({ color: COL.yellow.clone(), map: glowTexture(), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }),
  };
  const { car, wheels } = buildCar(mats); scene.add(car);

  const state = { u: 0, h: 95, d: 14, yaw: 0, ahead: 0, sx: 0, sy: 0, night: 0, freha: 0, alpha: 0.2 };
  const target = { ...state };
  let camYaw = Math.PI, dirty = true, W = 0, H = 0, last = 0, reduced = false;
  const tmp = new THREE.Color(), tmp2 = new THREE.Color(), look = new THREE.Vector3();
  const root = document.documentElement;

  function apply() {
    const u = clamp(state.u, 0, 1);
    const p = path.getPointAt(u), t = path.getTangentAt(clamp(u, 0.0005, 0.9995));
    const yawT = Math.atan2(t.x, t.z);
    car.position.set(p.x, 0.1, p.z); car.rotation.y = yawT;
    const spin = (u * LEN) / 0.36; wheels.forEach((w) => (w.rotation.z = spin));
    dots.count = clamp(Math.round(ND * (1 - u) - 1.6), 0, ND);

    const cy = camYaw + state.yaw;
    camera.position.set(p.x - Math.sin(cy) * state.d, state.h, p.z - Math.cos(cy) * state.d);
    look.set(p.x + Math.sin(yawT) * state.ahead, 1, p.z + Math.cos(yawT) * state.ahead);
    camera.lookAt(look);
    if (W > 1) camera.setViewOffset(W, H, state.sx * W, state.sy * H, W, H);
    scene.fog.near = 34 + state.h * 0.85; scene.fog.far = 150 + state.h * 1.3;

    const nt = clamp(state.night, 0, 1), fr = clamp(state.freha, 0, 1);
    sky.copy(COL.yellow).lerp(COL.black, nt); scene.fog.color.copy(sky);
    plateMat.color.copy(COL.yellow).lerp(COL.nGround, nt);
    groundMat.color.copy(COL.road).lerp(COL.nRoad, nt);
    buildMat.color.copy(COL.white).lerp(COL.nBuild, nt);
    buildMat.emissive.copy(COL.yellow).lerp(COL.pink, fr); buildMat.emissiveIntensity = nt * 0.95;
    tmp.copy(COL.yellow).lerp(COL.pink, fr);
    dotMat.color.copy(COL.white).lerp(tmp, nt);
    pinMat.color.copy(COL.black).lerp(tmp, nt);
    holeMat.color.copy(COL.yellow).lerp(COL.black, nt);
    mats.glow.color.copy(tmp); mats.glow.opacity = nt * 0.75; mats.beam.opacity = nt * 0.2;
    mats.body.emissive.setScalar(nt * 0.28);
    amb.intensity = 1.5 - nt * 0.95; sun.intensity = 2.4 - nt * 1.7;

    canvas.style.opacity = String(clamp(state.alpha, 0, 1));
    root.style.setProperty('--sky', '#' + tmp2.copy(sky).getHexString());
    const mode = fr > 0.5 ? 'freha' : nt > 0.5 ? 'night' : 'day';
    if (root.dataset.sky !== mode) root.dataset.sky = mode;
  }

  function resize() {
    const w = window.innerWidth, h = window.innerHeight;
    if (w < 2 || h < 2) return;
    W = w; H = h; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); dirty = true;
  }

  function step(dt) {
    const k = reduced ? 1 : 1 - Math.exp(-dt * 3.2);
    let moved = false;
    for (const key of KEYS) {
      const diff = target[key] - state[key];
      if (Math.abs(diff) > 1e-4) { state[key] += diff * k; moved = true; } else state[key] = target[key];
    }
    const t = path.getTangentAt(clamp(state.u, 0.0005, 0.9995)); const yawT = Math.atan2(t.x, t.z);
    const before = camYaw; camYaw = lerpAngle(camYaw, yawT, reduced ? 1 : 1 - Math.exp(-dt * 2.4));
    if (Math.abs(camYaw - before) > 1e-4) moved = true;
    return moved;
  }

  function frame(now) {
    const dt = Math.min(0.1, Math.max(0, (now - last) / 1000)); last = now;
    if (step(dt) || dirty) { apply(); renderer.render(scene, camera); dirty = false; }
    requestAnimationFrame(frame);
  }

  window.addEventListener('resize', resize);
  resize(); requestAnimationFrame(frame);

  return {
    state, target, addPin,
    setTarget(o) { Object.assign(target, o); },
    setReduced(vl) { reduced = vl; },
    // קפיצה ישר ליעד וציור מיידי. לבדיקות, ולמי שביקש פחות תנועה.
    jump() {
      Object.assign(state, target);
      const t = path.getTangentAt(clamp(state.u, 0.0005, 0.9995)); camYaw = Math.atan2(t.x, t.z);
      resize(); apply(); renderer.render(scene, camera);
    },
  };
}
