// The film: one set of blocks, 600 frames. Every frame is a pure function of its number, so scrolling back plays it backwards.
(() => {
const root = document.documentElement, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
if (!window.gsap || !window.ScrollTrigger) return;           // no library: the page stays a plain, readable page
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
gsap.registerPlugin(ScrollTrigger);
root.classList.add('js'); if (calm) root.classList.add('calm');

const C = { red: '#ff4a2b', ink: '#2b0b14', butter: '#ffc83d', lilac: '#c9b8ff', pink: '#ffb5c2', white: '#ffffff', wine: '#8f1830', leaf: '#4fc38a', dusk: '#3b2a5c' };
const END = 600, LAST = 720;                                  // 600..720 is the closing shot in the contact part
const KEYS = [0, 100, 200, 300, 400, 500, 600, 720];               // the frame on which each shape is complete
const GROUND = ['#14070b', '#170f05', '#1a0810', '#06120f', '#0b0a12', '#100c20', '#14070b', '#14070b'];   // dark all the way, one tint per scene
const GLOW = ['#5a1622', '#54390b', '#5c1c35', '#14493c', '#33204d', '#3a2c78', '#4a1a26', '#5a1622'];       // the light behind the blocks
const film = { f: 0, intro: calm ? 1 : 0 };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t;
const ease = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
const HOLD = .3;                                              // part of each stretch in which the shape rests
const at = f => { let k = 0; while (k < KEYS.length - 2 && f >= KEYS[k + 1]) k++; const t = (f - KEYS[k]) / (KEYS[k + 1] - KEYS[k]); return [k, clamp((t - HOLD) / (1 - HOLD))]; };

/* ---------- shapes: lists of [x, y, z, colour, size] ---------- */
const ABC = {                                                 // drawn by hand on a 9 by 15 grid, so every edge is clean
  R: 'xxxxxxx..|xxxxxxxx.|xxxxxxxxx|xxx...xxx|xxx...xxx|xxx...xxx|xxx...xxx|xxxxxxxxx|xxxxxxxx.|xxxxxxx..|xxx.xxx..|xxx.xxxx.|xxx..xxx.|xxx..xxxx|xxx...xxx',
  A: '..xxxxx..|.xxxxxxx.|xxxxxxxxx|xxxx.xxxx|xxx...xxx|xxx...xxx|xxx...xxx|xxx...xxx|xxxxxxxxx|xxxxxxxxx|xxxxxxxxx|xxx...xxx|xxx...xxx|xxx...xxx|xxx...xxx',
  O: '..xxxxx..|.xxxxxxx.|xxxxxxxxx|xxxx.xxxx|xxx...xxx|xxx...xxx|xxx...xxx|xxx...xxx|xxx...xxx|xxx...xxx|xxx...xxx|xxxx.xxxx|xxxxxxxxx|.xxxxxxx.|..xxxxx..',
  U: 'xxx...xxx|xxx...xxx|xxx...xxx|xxx...xxx|xxx...xxx|xxx...xxx|xxx...xxx|xxx...xxx|xxx...xxx|xxx...xxx|xxx...xxx|xxxx.xxxx|xxxxxxxxx|.xxxxxxx.|..xxxxx..',
  F: 'xxxxxxxxx|xxxxxxxxx|xxxxxxxxx|xxx......|xxx......|xxx......|xxxxxxxx.|xxxxxxxx.|xxxxxxxx.|xxx......|xxx......|xxx......|xxx......|xxx......|xxx......',
  H: 'xxx...xxx|xxx...xxx|xxx...xxx|xxx...xxx|xxx...xxx|xxx...xxx|xxxxxxxxx|xxxxxxxxx|xxxxxxxxx|xxx...xxx|xxx...xxx|xxx...xxx|xxx...xxx|xxx...xxx|xxx...xxx',
  E: 'xxxxxxxxx|xxxxxxxxx|xxxxxxxxx|xxx......|xxx......|xxx......|xxxxxxxx.|xxxxxxxx.|xxxxxxxx.|xxx......|xxx......|xxx......|xxxxxxxxx|xxxxxxxxx|xxxxxxxxx',
  L: 'xxx......|xxx......|xxx......|xxx......|xxx......|xxx......|xxx......|xxx......|xxx......|xxx......|xxx......|xxx......|xxxxxxxxx|xxxxxxxxx|xxxxxxxxx' };
function word(text, face) {                                   // bright face, red body, three blocks deep
  const o = [], half = (text.length * 11 - 3) / 2;
  [...text].forEach((l, n) => ABC[l].split('|').forEach((r, y) => [...r].forEach((c, x) => { if (c === 'x') for (let z = 0; z < 3; z++) o.push([n * 11 + x - half, 7 - y, 1 - z, z ? C.red : face, 1]); })));
  return o;
}
function chart() {
  const o = [], h = [3, 5, 4, 7, 9, 8, 12, 16];
  h.forEach((n, i) => { for (let y = 0; y < n; y++) for (let x = 0; x < 3; x++) for (let z = 0; z < 3; z++) { if (x === 1 && z === 1 && y < n - 1) continue; o.push([i * 4.2 - 14.7 + x - 1, y - 7, z - 1, i === 7 ? C.red : i % 2 ? C.butter : C.pink, 1]); } });
  for (let x = -18; x <= 18; x++) for (let z = -3; z <= 3; z++) o.push([x, -8.1, z, C.white, 1]);
  return o;
}
function bubble(o, cx, cy, w, h, z, col, tail, dots) {
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let d = 0; d < 2; d++) {
    const ex = Math.min(x, w - 1 - x), ey = Math.min(y, h - 1 - y); if (ex + ey < 3 && !(ex === 1 && ey === 1 && false)) continue;
    const dot = d === 0 && dots.some(p => Math.abs(x - p) <= 1 && Math.abs(y - (h - 1) / 2) <= 1);
    o.push([cx + x - (w - 1) / 2, cy + y - (h - 1) / 2, z - d + (dot ? .7 : 0), dot ? dots.col : col, 1]);
  }
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4 - i; j++) for (let d = 0; d < 2; d++) o.push([cx + tail * ((w - 1) / 2 - 3 - j), cy - (h - 1) / 2 - 1 - i, z - d, col, 1]);
}
function chat() {
  const o = [], a = [6, 12, 18], b = [4, 8, 12]; a.col = C.ink; b.col = C.white;
  bubble(o, -3, 5, 25, 13, 0, C.white, -1, a); bubble(o, 7, -9, 17, 9, 4, C.red, 1, b); return o;
}
function code() {
  const o = [], put = (x, y, c) => { for (let z = 0; z < 3; z++) o.push([x, y, 1 - z, c, 1]); };
  for (let i = -8; i <= 8; i++) { const a = Math.abs(i); for (let w = 0; w < 4; w++) { put(-17 + a + w, i, C.butter); put(17 - a - w, i, C.butter); } }
  for (let y = -10; y <= 10; y++) for (let w = 0; w < 4; w++) put(Math.round(y * .42) + w - 1.5, y, C.red); return o;
}
function data() {
  const o = [], R = 9.4;
  for (let t = 0; t < 3; t++) for (let y = 0; y < 4; y++) for (let x = -9; x <= 9; x++) for (let z = -9; z <= 9; z++) {
    const r = Math.hypot(x, z); if (r > R || (r < R - 1.15 && !(y === 3))) continue; if (y !== 3 && z < -4) continue;
    if (y === 3 && t < 2 && r < R - 2.2) continue;
    o.push([x, t * 6 + y - 7.5, z, y === 1 ? (t === 0 ? C.butter : t === 1 ? C.white : C.red) : C.lilac, 1]);
  } return o;
}
function browser() {
  const o = [], W = 35, H = 23, box = (x0, x1, y0, y1, c, z) => { for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) o.push([x - (W - 1) / 2, (H - 1) / 2 - y, z, c, 1]); };
  box(0, W - 1, 0, 2, C.lilac, 0); box(0, 0, 3, H - 1, C.lilac, 0); box(W - 1, W - 1, 3, H - 1, C.lilac, 0); box(1, W - 2, H - 1, H - 1, C.lilac, 0);
  box(2, 2, 1, 1, C.red, 1); box(4, 4, 1, 1, C.butter, 1); box(6, 6, 1, 1, C.pink, 1); box(10, 29, 1, 1, C.white, .6);
  box(3, 17, 5, 13, C.red, .5); box(20, 31, 5, 6, C.white, 0); box(20, 28, 8, 8, C.pink, 0); box(20, 30, 10, 10, C.pink, 0); box(20, 25, 12, 13, C.butter, .8);
  box(3, 11, 16, 20, C.butter, .5); box(13, 21, 16, 20, C.lilac, .5); box(23, 31, 16, 20, C.pink, .5); return o;
}

// The house for the property job. A sixth value marks the blocks that keep moving: 1 smoke, 2 a window that lights up; the seventh is its turn.
const HOUSE = 3;
function house() {
  const o = [], put = (x, y, z, c, kind = 0, turn = 0) => o.push([x, y, z, c, 1, kind, turn]), D = 5;
  const win = (a, y) => y >= -5 && y <= -2 && a >= 0 && a <= 2;
  for (let y = -9; y <= 1; y++) for (let x = -8; x <= 8; x++) {                       // front wall, with a door and two windows
    const door = Math.abs(x) <= 1 && y <= -4, l = win(x + 7, y), r = win(x - 5, y);
    put(x, y, D + (door ? .35 : 0), door ? (x === 1 && y === -7 ? C.butter : C.wine) : l || r ? C.butter : C.white, l || r ? 2 : 0, l ? .1 : .55);
  }
  for (const s of [-8, 8]) for (let z = -D; z < D; z++) for (let y = -9; y <= 1; y++) { const l = win(z + 4, y), r = win(z - 1, y); put(s, y, z, l || r ? C.butter : C.white, l || r ? 2 : 0, l ? .3 : .8); }
  for (let y = 2; y <= 9; y++) for (let x = -8; x <= 8; x++) if (Math.abs(x) <= 9 - y) { const w = Math.abs(x) <= 1 && y >= 3 && y <= 5; put(x, y, D, w ? C.butter : C.white, w ? 2 : 0, .7); }
  for (let x = -11; x <= 11; x++) for (let z = -D - 1; z <= D + 2; z++) for (let d = 0; d < 2; d++) put(x, 10.6 - Math.abs(x) + d, z, C.red);
  for (let y = 6; y <= 12; y++) for (let x = 5; x <= 7; x++) for (let z = -3; z <= -1; z++) if (y > 11 - x && !(x === 6 && z === -2)) put(x, y, z, y === 12 ? C.white : C.pink);
  for (let i = 0; i < 16; i++) put(6 + (i % 2) * .6 - .3, 13, -2 + (i % 3) * .4 - .4, C.white, 1, i / 16);
  for (let x = -13; x <= 16; x++) for (let z = -7; z <= 11; z++) put(x, -10, z, Math.abs(x) <= 1 && z > D ? C.butter : C.leaf);
  for (let y = -9; y <= -6; y++) put(13, y, 3, C.wine);
  for (let x = -3; x <= 3; x++) for (let y = -3; y <= 3; y++) for (let z = -3; z <= 3; z++) { const r = Math.hypot(x, y, z); if (r <= 3.2 && r > 2) put(13 + x, -3 + y, 3 + z, C.leaf); }
  for (const x of [-7, -6, -5, -4, 4, 5, 6, 7]) put(x, -9, 7, C.pink);
  return o;
}

/* ---------- the 3D set ---------- */
let gl = null;
try { gl = window.THREE && new THREE.WebGLRenderer({ canvas: $('#gl'), antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch { gl = null; }
const T = window.THREE;
let N = 0, forms = [], cols = [], alive, mesh, scene, cam, group, need = [], dirty = true, small = false, W = 1, H = 1;
const ptr = { x: 0, y: 0, tx: 0, ty: 0, on: 0, ton: 0 };
const rnd = (i, s) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };

function block() {                                            // a cube with soft edges
  const n = 4, g = new T.BoxGeometry(1, 1, 1, n, n, n), p = g.attributes.position, q = g.attributes.normal, v = new T.Vector3(), c = new T.Vector3(), r = .14, m = .5 - r;
  const line = [-.5, -m, 0, m, .5], snap = a => line[Math.round((a + .5) * n)];
  for (let i = 0; i < p.count; i++) { v.set(snap(p.getX(i)), snap(p.getY(i)), snap(p.getZ(i))); c.set(clamp(v.x, -m, m), clamp(v.y, -m, m), clamp(v.z, -m, m)); v.sub(c); if (v.lengthSq() < 1e-9) v.set(q.getX(i), q.getY(i), q.getZ(i)); v.normalize(); q.setXYZ(i, v.x, v.y, v.z); p.setXYZ(i, c.x + v.x * r, c.y + v.y * r, c.z + v.z * r); }
  g.scale(.965, .965, .965); return g;
}
function studio() {                                           // softboxes that the blocks reflect
  const s = new T.Scene(), add = (c, k, x, y, z, w, h) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  s.background = new T.Color('#8d8488'); add('#ffffff', 7, 0, 9, 3, 9, 5); add('#ffffff', 4, -9, 3, 5, 3, 9); add('#ffe6cf', 3, 9, 1, 4, 3, 8); add('#40303a', 1, 0, -9, 0, 20, 20);
  const pm = new T.PMREMGenerator(gl), t = pm.fromScene(s, .03).texture; pm.dispose(); return t;
}
function shapes() {
  const list = [word('RAOUF', C.butter), chart(), chat(), house(), code(), data(), browser(), word('HELLO', C.butter)];
  const was = N; N = Math.max(...list.map(l => l.length));
  const rgb = {}; for (const k in C) rgb[C[k]] = new T.Color(C[k]);
  forms = []; cols = []; need = [];
  list.forEach((l, k) => {
    // left to right in every shape, so neighbours travel together; spare blocks wait inside a used one, at size 0
    const s = l.slice().sort((a, b) => a[0] * 3 + a[1] - (b[0] * 3 + b[1])), P = new Float32Array(N * 4), Q = new Float32Array(N * 3); let w = 0, h = 0;
    for (let i = 0; i < N; i++) { const j = Math.floor(i * s.length / N), b = s[j], first = i === 0 || Math.floor((i - 1) * s.length / N) !== j, c = rgb[b[3]]; P.set([b[0], b[1], b[2], first ? 1 : 0], i * 4); Q.set([c.r, c.g, c.b], i * 3); w = Math.max(w, Math.abs(b[0]) + .5); h = Math.max(h, Math.abs(b[1]) + .5); }
    if (k === HOUSE) { alive = new Float32Array(N * 2); for (let i = 0; i < N; i++) { const b = s[Math.floor(i * s.length / N)]; alive.set([b[5], b[6]], i * 2); } }
    forms.push(P); cols.push(Q); need.push([w, h]);
  });
  if (!mesh || was !== N) { if (mesh) { group.remove(mesh); mesh.dispose(); }
    mesh = new T.InstancedMesh(shapes.geo ||= block(), shapes.mat ||= new T.MeshStandardMaterial({ roughness: .27, metalness: 0, envMapIntensity: .62 }), N);
    mesh.instanceColor = new T.InstancedBufferAttribute(new Float32Array(N * 3), 3); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; group.add(mesh); }
  shapes.dusk = rgb[C.dusk]; dirty = true;
}
//        where the shape stands: turn y, turn x, share of width, share of height, shift x, shift y (wide screens), then the same for phones
const POSE = [[-.32, .12, .8, .42, 0, .17, .86, .4, 0, .2], [.55, .28, .44, .62, .24, .02, .84, .4, 0, .2], [-.38, .06, .4, .6, .24, .02, .74, .4, 0, .2], [.62, .2, .42, .66, .24, .01, .8, .4, 0, .19], [.42, .1, .43, .6, .24, .02, .84, .36, 0, .2], [.3, .42, .38, .62, .24, .02, .7, .4, 0, .2], [-.4, .1, .43, .6, .24, .02, .86, .38, 0, .2], [.28, .08, .62, .4, 0, .23, .82, .34, 0, .22]];
const M = [], tmp = {};
function init() {
  gl.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap;
  scene = new T.Scene(); scene.environment = studio(); group = new T.Group(); scene.add(group); cam = new T.PerspectiveCamera(28, 1, 1, 400);
  const sun = new T.DirectionalLight('#ffffff', 2.1); sun.position.set(-11, 17, 40); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.radius = 5; sun.shadow.bias = -.0012; sun.shadow.normalBias = .05;
  Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 110 }); scene.add(sun, new T.AmbientLight('#ffffff', .45));
  const wall = new T.Mesh(new T.PlaneGeometry(400, 400), new T.ShadowMaterial({ color: '#000000', opacity: .5 })); wall.position.z = -7; wall.receiveShadow = true; scene.add(wall); init.wall = wall;
  tmp.o = new T.Object3D(); shapes(); size();
}
function size() { W = innerWidth; H = Math.max($('#gl').clientHeight, 1); small = W <= 760; gl.setSize(W, H, false); cam.aspect = W / H; dirty = true; }

function pose(k) {                                            // camera distance that gives shape k its share of the screen
  const p = POSE[k], s = small ? 6 : 2, t = Math.tan(cam.fov * Math.PI / 360), [w, h] = need[k], turn = Math.cos(p[0]) * w + Math.abs(Math.sin(p[0])) * 4;
  const d = Math.max(turn / (t * cam.aspect * p[s]), h / (t * p[s + 1])) + 4;
  return [p[0], p[1], d, p[s + 2], p[s + 3]];
}
function draw(time) {
  const f = film.f, [k, raw] = at(f), A = forms[k], B = forms[k + 1], ca = cols[k], cb = cols[k + 1], o = tmp.o, m = mesh.instanceMatrix.array, c = mesh.instanceColor.array;
  const pa = pose(k), pb = pose(k + 1), e = ease(raw), v = i => i === 2 ? pa[2] * (pb[2] / pa[2]) ** e * (1 + .16 * Math.sin(e * Math.PI)) : mix(pa[i], pb[i], e);
  const intro = film.intro, live = calm ? 0 : 1, d = v(2), home = k === HOUSE ? 1 - e : k + 1 === HOUSE ? e : 0;
  group.rotation.y = v(0) + (f - KEYS[k]) * .0012 + ptr.x * .16 * live + (Math.sin(time * .45) * .3 - (f - KEYS[HOUSE]) * .008) * home * live; group.rotation.x = v(1) - ptr.y * .1 * live;
  init.wall.position.z = -8;
  cam.position.set(0, 0, d); cam.setViewOffset(W, H, -v(3) * W, v(4) * H, W, H);
  // the pointer, on the plane of the blocks
  const t = Math.tan(cam.fov * Math.PI / 360), wx = (ptr.x - v(3) * 2) * t * d * cam.aspect, wy = (ptr.y - v(4) * 2) * t * d, R = d * .075;
  for (let i = 0; i < N; i++) {
    const a = i * 4, r1 = rnd(i, 1), r2 = rnd(i, 2), r3 = rnd(i, 3), late = (i / N) * .42 + r1 * .16, u = ease(clamp((raw - late) / .42)), arc = Math.sin(u * Math.PI);
    let x = mix(A[a], B[a], u), y = mix(A[a + 1], B[a + 1], u), z = mix(A[a + 2], B[a + 2], u), s = mix(A[a + 3], B[a + 3], u) + arc * .1;
    const swirl = (r2 - .5) * 2; x += arc * swirl * 5; y += arc * (3 + r1 * 7) * (r3 > .5 ? 1 : -.7); z += arc * (3 + r2 * 9);
    let turn = u * Math.PI * (r1 > .5 ? 1 : -1);
    if (intro < 1) { const q = clamp((intro - (i / N) * .5) / .5), b = 1 - (1 - q) ** 3; y += (1 - b) * (26 + r1 * 16); z += (1 - b) * 10 * swirl; turn += (1 - b) * 3 * swirl; s *= Math.min(1, q * 6); }
    let dim = 0;                                              // smoke climbs and fades; windows go dark and light again in turn
    if (home && alive[i * 2]) { const own = alive[i * 2 + 1], h = k === HOUSE ? 1 - u : u;
      if (alive[i * 2] === 1) { const q = (time * .16 + own) % 1; y += q * 9 * h; x += (Math.sin(q * 6 + own * 9) * .8 + q * 2.4) * h; s *= mix(1, Math.sin(q * Math.PI) * 1.25, h); }
      else dim = clamp(Math.sin(time * .8 + own * 6.28) * 4 - 2.4) * h * live; }
    if (live) { z += Math.sin(time * 1.3 + x * .32 + y * .2) * .16 * (1 - home);
      if (ptr.on > .01) { const dx = x - wx, dy = y - wy, l = Math.hypot(dx, dy); if (l < R) { const p = (1 - l / R) ** 2 * ptr.on; z += p * 4.2; x += dx / (l + .5) * p * 1.6; y += dy / (l + .5) * p * 1.6; turn += p * .9 * swirl; } } }
    o.position.set(x, y, z); o.rotation.set(turn, arc * swirl * 2, 0); o.scale.setScalar(Math.max(s, .0001)); o.updateMatrix(); o.matrix.toArray(m, i * 16);
    const j = i * 3; c[j] = mix(ca[j], cb[j], u); c[j + 1] = mix(ca[j + 1], cb[j + 1], u); c[j + 2] = mix(ca[j + 2], cb[j + 2], u);
    if (dim) { const n = shapes.dusk; c[j] = mix(c[j], n.r, dim); c[j + 1] = mix(c[j + 1], n.g, dim); c[j + 2] = mix(c[j + 2], n.b, dim); }
  }
  mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true; gl.render(scene, cam);
}
const mixG = GROUND.slice(1).map((g, i) => gsap.utils.interpolate(GROUND[i], g)), mixL = GLOW.slice(1).map((g, i) => gsap.utils.interpolate(GLOW[i], g));
let shown = -1;
function paint() {                                            // ground, glow and counter follow the frame
  const [k, raw] = at(film.f), e = clamp((raw - .2) / .5); root.style.setProperty('--ground', mixG[k](e)); root.style.setProperty('--glow', mixL[k](e)); root.style.setProperty('--gx', small ? '50%' : mix(50 + POSE[k][4] * 100, 50 + POSE[k + 1][4] * 100, e) + '%');
  const n = Math.round(Math.min(film.f, END)); if (n !== shown) { shown = n; $('#fr').textContent = n; $('.clips i').style.left = n / END * 100 + '%'; }
}

/* ---------- scroll ---------- */
let lenis = null;
if (window.Lenis && !calm) { lenis = new Lenis({ duration: 1.2, easing: t => Math.min(1, 1.001 - 2 ** (-10 * t)) }); lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
const go = (y, o = {}) => lenis ? lenis.scrollTo(y, o) : typeof y === 'number' ? scrollTo(0, y) : y.scrollIntoView();
for (const a of $$('a[href^="#"]')) a.addEventListener('click', e => { const id = a.getAttribute('href'); e.preventDefault(); stop(); go(id === '#top' ? 0 : $(id), { duration: 1.6 }); });

const scenes = $$('.scene'), play = $('#play'); let st = null, run = null;
const yOf = f => st.start + (st.end - st.start) * f / END;
function stop() { if (run) { run.kill(); run = null; } play.classList.remove('on'); }
if (!calm) {
  const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '#film', start: 'top top', end: 'bottom bottom', scrub: 1.1 } });
  st = tl.scrollTrigger; tl.to(film, { f: END, duration: END }, 0);
  scenes.forEach((s, i) => {
    const parts = i ? [...s.firstElementChild.children] : [$('h1'), ...$('#s0>div>div').children], k = KEYS[i];
    if (i) tl.fromTo(s, { autoAlpha: 0 }, { autoAlpha: 1, duration: 12 }, k - 22).fromTo(parts, { y: 90 }, { y: 0, duration: 24, stagger: 5, ease: 'power3.out' }, k - 24);
    if (i < scenes.length - 1) tl.to(parts, { y: -80, duration: 20, stagger: 3, ease: 'power2.in' }, k + 32).to(s, { autoAlpha: 0, duration: 14 }, k + 40);
  });
  tl.set({}, {}, END);
  play.onclick = () => { if (run) return stop(); const from = film.f > END - 4 ? 0 : film.f, p = { y: yOf(from) }; if (!from) go(p.y, { immediate: true }); play.classList.add('on');
    run = gsap.to(p, { y: yOf(END), duration: Math.max(1, 20 * (1 - from / END)), ease: 'none', onUpdate: () => lenis ? lenis.scrollTo(p.y, { immediate: true, force: true }) : scrollTo(0, p.y), onComplete: stop }); };
  addEventListener('keydown', e => {                          // the strip is hidden, so its buttons answer to keys
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
    const b = e.key.toLowerCase() === 'p' ? play : $$('.clips button')[+e.key - 1]; if (b) { e.stopImmediatePropagation(); b.click(); }
  });
  for (const ev of ['wheel', 'touchstart', 'keydown']) addEventListener(ev, e => { if (run && !play.contains(e.target)) stop(); }, { passive: true });
  $$('.clips button').forEach((b, i) => { b.onclick = () => { stop(); go(yOf(Math.min(KEYS[i] + 8, END)), { duration: 1.8 }); }; });

  // the closing shot. It takes the film over only while the solid parts cover the canvas
  ScrollTrigger.create({ trigger: '#contact', start: 'top bottom', end: 'top 15%', scrub: true, onUpdate: s => { closing = s.progress; }, onLeaveBack: () => { closing = -1; } });
  // projects: each picture stands up as it arrives, and the page under it steps back
  $$('.big').forEach((b, i, all) => {
    gsap.fromTo(b.querySelector('.shot'), { rotationX: 34, rotationY: i % 2 ? -14 : 14, y: 90, scale: .9 }, { rotationX: 0, rotationY: i % 2 ? 5 : -5, y: 0, scale: 1, ease: 'power2.out', scrollTrigger: { trigger: b, start: 'top 95%', end: 'top 5%', scrub: 1 } });
    if (all[i + 1]) gsap.to(b.querySelector('.in'), { scale: .9, y: -40, ease: 'none', scrollTrigger: { trigger: all[i + 1], start: 'top bottom', end: 'top top', scrub: true } });
  });
  gsap.from('#player', { rotationY: -16, y: 80, ease: 'power2.out', scrollTrigger: { trigger: '#player', start: 'top 95%', end: 'top 35%', scrub: 1 } });
  $$('.side').forEach((s, i) => gsap.from(s.children, { x: () => (i ? 90 : -90), stagger: .1, ease: 'power2.out', scrollTrigger: { trigger: s, start: 'top 90%', end: 'top 30%', scrub: 1, invalidateOnRefresh: true } }));
  $$('.job').forEach(j => gsap.from(j.children, { y: 46, autoAlpha: 0, stagger: .09, duration: .8, ease: 'power3.out', scrollTrigger: { trigger: j, start: 'top 88%' } }));
  gsap.from('#path>i', { scaleY: 0, ease: 'none', scrollTrigger: { trigger: '#path', start: 'top 75%', end: 'bottom 65%', scrub: .6 } });
  gsap.from('#about img', { rotation: -9, scale: .8, ease: 'power2.out', scrollTrigger: { trigger: '#about', start: 'top 85%', end: 'top 15%', scrub: 1 } });
  gsap.from('#about>div>:not(.btn)', { y: 60, autoAlpha: 0, stagger: .1, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: '#about>div', start: 'top 78%' } });
}
let closing = -1;
if (matchMedia('(hover:hover) and (pointer:fine)').matches && !calm) {
  addEventListener('pointermove', e => { ptr.tx = e.clientX / innerWidth * 2 - 1; ptr.ty = 1 - e.clientY / innerHeight * 2; ptr.ton = 1; }, { passive: true });
  document.addEventListener('pointerleave', () => { ptr.ton = 0; });
}

/* ---------- run ---------- */
const filmEl = $('#film'), end = $('#contact');
function tick(time) {
  const a = filmEl.getBoundingClientRect().bottom > 0, b = end.getBoundingClientRect().top < innerHeight; if (!a && !b) return;
  const keep = film.f; if (calm) film.f = b ? LAST : 0; else if (b && !a) film.f = END + (LAST - END) * clamp(.3 + closing * .8);
  paint();
  if (mesh) { ptr.x += (ptr.tx - ptr.x) * .07; ptr.y += (ptr.ty - ptr.y) * .07; ptr.on += (ptr.ton - ptr.on) * .06; if (!calm || dirty || tmp.last !== film.f) draw(time); tmp.last = film.f; dirty = false; }
  film.f = keep;
}
window.__film = { film, draw: t => { paint(); if (mesh) draw(t || 0); }, stop: () => gsap.ticker.remove(tick) };   // for tests
{
  if (gl) try { init(); } catch (e) { console.warn(e); mesh = null; }
  ScrollTrigger.refresh(); gsap.ticker.add(tick);
  if (!calm) { gsap.to(film, { intro: 1, duration: 2.3, ease: 'power1.out' }); if (scrollY < 40) gsap.from('header>*', { y: -90, duration: 1, stagger: .1, ease: 'power3.out', delay: .3 }); }
  addEventListener('resize', () => { if (mesh) size(); });
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
}
})();
