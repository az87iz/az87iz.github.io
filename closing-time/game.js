// Closing Time, browser version. The rules, counts, dates, tolerances and safe code come from the
// Unity project; the shop itself is drawn in code.
(() => {
const $ = i => document.getElementById(i), T = THREE, V = (x, y, z) => new T.Vector3(x, y, z), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const RULES = { partAngle: 35, crank: 720, key: 90, dials: 10, code: [3, 1, 4], today: '14 MAR 2026',
  restock: { cereal: 3, chocolate: 2, tomato: 4, milk: 2 },
  dates: ['USE BY 28 MAR 2026', 'USE BY 02 MAR 2026', 'USE BY 16 MAR 2026', 'USE BY 18 MAR 2026', 'USE BY 02 MAR 2026', 'USE BY 21 MAR 2026', 'USE BY 27 FEB 2026', 'USE BY 17 MAR 2026', 'USE BY 23 MAR 2026', 'USE BY 02 MAR 2026'] };
const expired = d => / (FEB) | 02 MAR /.test(d);

const box = $('game'), canvas = $('view');
let gl; try { gl = new T.WebGLRenderer({ canvas, antialias: true }); } catch { $('begin').hidden = true; $('intro-text').textContent = 'This browser can’t show 3D graphics, so the game can’t run here.'; return; }
gl.setPixelRatio(Math.min(2, devicePixelRatio || 1)); gl.outputEncoding = T.sRGBEncoding; gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap;
const scene = new T.Scene(); scene.background = new T.Color('#060a12'); scene.fog = new T.Fog('#0b1220', 7, 17);
const cam = new T.PerspectiveCamera(66, 1, .03, 40); cam.rotation.order = 'YXZ'; cam.position.set(.4, 1.6, 1.9); scene.add(cam);
scene.add(new T.HemisphereLight('#dbe6ff', '#6b5a48', .62));
const lamp = (x, z, c, i) => { const l = new T.SpotLight(c, i, 11, 1.05, .7, 1.2); l.position.set(x, 3.1, z); l.target.position.set(x, 0, z); l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.bias = -.002; scene.add(l, l.target); return l; };
lamp(-2.4, .2, '#ffe9c4', 1.5); lamp(2.4, .2, '#ffe9c4', 1.5);
const glow = (x, y, z, c, i = .8, d = 3) => { const l = new T.PointLight(c, i, d, 1.6); l.position.set(x, y, z); scene.add(l); return l; };

// ---- building blocks
const mat = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: .7, ...o });
const mesh = (g, m, x = 0, y = 0, z = 0, p = scene) => { const o = new T.Mesh(g, typeof m === 'string' ? mat(m) : m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
const cube = (w, h, d, m, x, y, z, p) => mesh(new T.BoxGeometry(w, h, d), m, x, y, z, p);
const paint = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8; return t; };
const label = (w, h, lines, { bg = '#13315c', fg = '#fff', size = 60, lit = 0, align = 'center', sizes } = {}) => {
  const k = 512 / Math.max(w, h), o = new T.Mesh(new T.PlaneGeometry(w, h), mat('#fff', { roughness: .9 }));
  o.write = (ls, b = bg, f = fg) => { o.material.map?.dispose(); o.material.map = paint(Math.round(w * k), Math.round(h * k), (g, W, H) => { g.fillStyle = b; g.fillRect(0, 0, W, H); g.fillStyle = f; g.textAlign = align; g.textBaseline = 'middle'; g.font = `700 ${size}px "Familjen Grotesk", Arial, sans-serif`; ls.forEach((l, i) => { if (sizes) g.font = g.font.replace(/\d+px/, sizes[i] + 'px'); g.fillText(l, align === 'left' ? 26 : W / 2, H * (sizes ? [.17, .6][i] : (i + .5) / ls.length), W - 30); }); }); if (lit) { o.material.emissive = new T.Color('#fff'); o.material.emissiveMap = o.material.map; o.material.emissiveIntensity = lit; } o.material.needsUpdate = true; };
  o.write(lines); return o;
};
const at = (o, x, y, z, ry = 0, p = scene) => { o.position.set(x, y, z); o.rotation.y = ry; p.add(o); return o; };
const walls = []; const solid = (x, z, w, d) => walls.push([x - w / 2 - .28, x + w / 2 + .28, z - d / 2 - .28, z + d / 2 + .28]);

// ---- the shop
const tiles = paint(256, 256, g => { g.fillStyle = '#c9cdc6'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#b4bab3'; g.fillRect(0, 0, 128, 128); g.fillRect(128, 128, 128, 128); g.strokeStyle = '#949b94'; g.strokeRect(0, 0, 128, 128); g.strokeRect(128, 128, 128, 128); });
tiles.wrapS = tiles.wrapT = T.RepeatWrapping; tiles.repeat.set(5, 4);
const floor = mesh(new T.PlaneGeometry(10, 8), mat('#fff', { map: tiles, roughness: .45 })); floor.rotation.x = -Math.PI / 2;
const wallM = mat('#f3ead2'); cube(10, 3.3, .1, wallM, 0, 1.65, -4.05); cube(.1, 3.3, 8, wallM, -5.05, 1.65, 0); cube(.1, 3.3, 8, wallM, 5.05, 1.65, 0); cube(10, .08, 8, '#20262e', 0, 3.32, 0);
cube(4.1, 3.3, .1, wallM, -2.95, 1.65, 4.05); cube(4.1, 3.3, .1, wallM, 2.95, 1.65, 4.05); cube(1.8, .9, .1, wallM, 0, 2.85, 4.05);
[['#c4161c', -4.0, 0, 10, 0], ['#c4161c', 4.0, 0, 10, 0]].forEach(([c, z]) => cube(10, .16, .02, c, 0, 2.62, z * .998));
[-2.4, 2.4].forEach(x => { const t = cube(2.4, .05, .22, mat('#fff', { emissive: '#fff3d6', emissiveIntensity: 1.1 }), x, 3.24, .2); t.castShadow = false; });
at(label(3.4, .42, ['Vending'], { bg: '#c4161c', size: 50, lit: .55 }), 0, 2.95, -3.98); at(label(3, .42, ['Restock'], { bg: '#0b6b43', size: 50, lit: .55 }), -4.98, 2.95, -.2, Math.PI / 2); at(label(3, .42, ['Quality check'], { bg: '#13315c', size: 50, lit: .55 }), 4.98, 2.95, -.6, -Math.PI / 2);

const things = []; // everything you can point at
const make = (o, it) => { o.it = it; it.o = o; things.push(o); return it; };
const say = (t, ms = 3500) => { $('say').textContent = t; clearTimeout(say.t); say.t = setTimeout(() => $('say').textContent = '', ms); };

// sound
let ac; const beep = (f, len = .12, type = 'triangle', vol = .15, to = f) => { if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len); };
const sfx = { pick: () => beep(420, .08, 'triangle', .12, 560), place: () => beep(300, .1, 'sine', .2, 210), good: () => [523, 659, 784].forEach((f, i) => setTimeout(() => beep(f, .22), i * 90)), bad: () => beep(170, .25, 'sawtooth', .1, 110), tick: () => beep(1300, .025, 'square', .05), open: () => beep(140, .5, 'sine', .25, 320) };

// ---- objectives
const goals = [{ name: 'Fix the vending machines', n: 0, of: 3 }, { name: 'Restock the shelves', n: 0, of: 11 }, { name: 'Bin the expired products', n: 0, of: 4 }, { name: 'Open the safe', n: 0, of: 1 }, { name: 'Unlock the front door', n: 0, of: 1 }];
const board = at(label(1.7, 1.25, [''], { align: 'left', size: 34, bg: '#f7f4e6', fg: '#1b2a22' }), -2.6, 1.65, 3.985, Math.PI);
const plaques = ['Vending code', 'Restock code', 'Quality code'].map((t, i) => { const p = at(label(.42, .42, [t, '?'], { sizes: [66, 330] }), 3.12 - i * .5, 2.12, 3.985, Math.PI); p.name0 = t; return p; });
const refresh = () => {
  board.write(['CLOSING CHECKLIST', ...goals.map(g => `${g.n >= g.of ? '✓' : '○'}  ${g.name}${g.of > 1 ? `  ${g.n}/${g.of}` : ''}`), `Today is ${RULES.today}`]);
  $('list').replaceChildren(...goals.map(g => { const l = document.createElement('li'); l.textContent = g.name + (g.of > 1 ? ` ${g.n}/${g.of}` : ''); l.className = g.n >= g.of ? 'done' : ''; return l; }));
};
let idle = 0;
const score = (i, d = 1) => {
  const g = goals[i], was = g.n >= g.of; g.n += d; idle = 0; refresh();
  if (!was && g.n >= g.of && i < 3) { sfx.good(); plaques[i].write([plaques[i].name0, String(RULES.code[i])], '#0b6b43'); say(`${g.name}: done. A digit of the safe code is showing above the safe.`, 6000); }
  if (was && g.n < g.of && i === 1) plaques[1].write([plaques[1].name0, '?']);
};

// ---- vending machines and their parts
const steel = o => mat('#b9c2c9', { metalness: .75, roughness: .35, ...o });
const gearGeo = () => { const s = new T.Shape(), n = 10; for (let i = 0; i < n * 4; i++) { const a = i / (n * 4) * Math.PI * 2, r = i % 4 < 2 ? .15 : .115; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } const h = new T.Path(); h.absarc(0, 0, .04, 0, Math.PI * 2, true); s.holes.push(h); const g = new T.ExtrudeGeometry(s, { depth: .05, bevelEnabled: true, bevelSize: .006, bevelThickness: .006, bevelSegments: 1 }); g.translate(0, 0, -.025); return g; };
const shapes = {
  gear: (p, m) => mesh(gearGeo(), m || mat('#e0a92e', { metalness: .6, roughness: .35 }), 0, 0, 0, p),
  battery: (p, m) => { mesh(new T.CylinderGeometry(.065, .065, .2, 24), m || mat('#1d1f24', { roughness: .4 }), 0, 0, 0, p); mesh(new T.CylinderGeometry(.067, .067, .06, 24), m || mat('#e07b1c', { roughness: .4 }), 0, .075, 0, p); mesh(new T.CylinderGeometry(.024, .024, .03, 16), m || steel(), 0, .118, 0, p); },
  crank: (p, m) => { const a = mesh(new T.CylinderGeometry(.022, .022, .12, 14), m || steel(), 0, 0, 0, p); a.rotation.x = Math.PI / 2; cube(.035, .22, .025, m || steel(), 0, .1, .06, p); const h = mesh(new T.CylinderGeometry(.026, .026, .11, 14), m || mat('#c4161c'), 0, .2, .115, p); h.rotation.x = Math.PI / 2; }
};
// Round parts only need their axle lined up, the crank needs its whole rotation, as in the game.
const partAxis = { gear: V(0, 0, 1), battery: V(0, 1, 0) };
const angleOff = (kind, q, target) => {
  if (kind === 'crank') return T.MathUtils.radToDeg(q.angleTo(target));
  const a = partAxis[kind].clone().applyQuaternion(q), b = partAxis[kind].clone().applyQuaternion(target); let d = T.MathUtils.radToDeg(a.angleTo(b)); if (kind === 'gear') d = Math.min(d, 180 - d); return d;
};
const sockets = [];
[['Soda', 'gear', '#c4161c', -2.7], ['Snacks', 'battery', '#13315c', 0], ['Coffee', 'crank', '#5b3a1e', 2.7]].forEach(([name, kind, c, x]) => {
  const g = new T.Group(); at(g, x, 0, -3.55); solid(x, -3.6, 1.2, .9);
  cube(1.15, 2.1, .8, c, 0, 1.05, 0, g); cube(.66, 1.05, .04, mat('#0b1220', { emissive: '#7fb0ff', emissiveIntensity: .16, roughness: .15 }), -.18, 1.3, .4, g);
  for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) name === 'Coffee' ? mesh(new T.CylinderGeometry(.045, .035, .13, 12), '#efe6d6', -.41 + i * .155, .93 + r * .33, .44, g) : name === 'Soda' ? mesh(new T.CylinderGeometry(.045, .045, .17, 14), ['#e23b3b', '#3b8be2', '#38b36b', '#f0b429'][(i + r) % 4], -.41 + i * .155, .93 + r * .33, .44, g) : cube(.11, .17, .04, ['#f0b429', '#38b36b', '#e2683b', '#8a5bd0'][(i + r) % 4], -.41 + i * .155, .93 + r * .33, .44, g);
  cube(.66, .2, .05, '#0a0d12', -.18, .42, .4, g); at(label(1, .2, [name], { bg: '#fff', fg: '#12211a', size: 82, lit: .5 }), 0, 1.98, .41, 0, g);
  const plate = cube(.36, .44, .03, '#2c3540', .36, 1.3, .4, g), bulbM = mat('#ff3b30', { emissive: '#ff2d20', emissiveIntensity: 1.6 }); mesh(new T.SphereGeometry(.035, 16, 12), bulbM, .36, 1.62, .42, g);
  const seat = new T.Group(); at(seat, .36, 1.3, .47, 0, g); const ghostM = new T.MeshBasicMaterial({ color: '#8fd0ff', transparent: true, opacity: .4, depthWrite: false }); shapes[kind](seat, ghostM); seat.traverse(m => m.castShadow = false);
  const hit = cube(.46, .62, .3, new T.MeshBasicMaterial({ visible: false }), .36, 1.3, .5, g); hit.castShadow = false;
  const light = glow(x + .36, 1.6, -2.9, '#ff3b30', .7, 1.6), status = at(label(.36, .14, ['OUT OF ORDER'], { bg: '#3a0a0a', fg: '#ffb3ab', size: 66, lit: .6 }), .36, .99, .425, 0, g);
  const s = make(hit, { type: 'socket', kind, name, seat, ghostM, fixed: false, filled: false, wound: 0, status });
  s.fix = () => { s.fixed = true; bulbM.color.set('#30e070'); bulbM.emissive.set('#20d060'); light.color.set('#30e070'); status.write(['FIXED'], '#06351c', '#9dffc4'); score(0); if (goals[0].n < 3) { sfx.good(); say(`${name} machine fixed.`); } };
  sockets.push(s);
});

// ---- things you can carry
const carry = [];
const item = (o, x, y, z, it, rot) => { at(o, x, y, z); if (rot) o.rotation.set(...rot); const i = make(o, { type: 'item', ...it, zone: null }); i.home = o.position.clone(); i.homeQ = o.quaternion.clone(); carry.push(i); return i; };
const table = (x, z, w, d, h, c) => { cube(w, .06, d, c, x, h, z); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => cube(.06, h, .06, '#39424c', x + a * (w / 2 - .08), h / 2, z + b * (d / 2 - .08))); solid(x, z, w, d); };
table(-1.7, .2, 1.9, .95, .82, '#8a6a45'); const sup = at(label(1.2, .2, ['Restock supply'], { bg: '#0b6b43', size: 72 }), -1.7, .66, .685); sup.material.side = T.DoubleSide;
const pack = (kind, extra) => { const g = new T.Group(), art = { cereal: ['#e8a21a', '#fff', 'Cereal'], chocolate: ['#5a2c17', '#ffd9a8', 'Choco'], tomato: ['#c4161c', '#fff', 'Tomato'], milk: ['#f4f7fa', '#1c5fb0', 'Milk'] }[kind];
  const tex = paint(256, 320, (c, w, h) => { c.fillStyle = art[0]; c.fillRect(0, 0, w, h); c.fillStyle = art[1]; c.beginPath(); c.arc(w / 2, h * .62, 70, 0, 7); c.globalAlpha = .28; c.fill(); c.globalAlpha = 1; c.font = '700 62px "Familjen Grotesk", Arial'; c.textAlign = 'center'; c.fillText(art[2], w / 2, 90, w - 16); }), m = mat('#fff', { map: tex });
  if (kind === 'tomato') { mesh(new T.CylinderGeometry(.06, .06, .16, 20), m, 0, .08, 0, g).rotation.y = -Math.PI / 2; mesh(new T.CylinderGeometry(.061, .061, .012, 20), steel(), 0, .16, 0, g); }
  else if (kind === 'milk') { cube(.13, .22, .13, m, 0, .11, 0, g); const r = mesh(new T.CylinderGeometry(.02, .092, .07, 4), mat('#dfe8f2'), 0, .255, 0, g); r.rotation.y = Math.PI / 4; }
  else if (kind === 'chocolate') cube(.2, .12, .05, m, 0, .06, 0, g); else cube(.18, .27, .07, m, 0, .135, 0, g);
  if (extra) { const l = at(label(.2, .06, [extra.replace('USE BY ', '')], { bg: '#fff', fg: '#111', size: 78 }), 0, kind === 'chocolate' ? .125 : .06, kind === 'tomato' ? .064 : kind === 'milk' ? .068 : kind === 'chocolate' ? .03 : .038, 0, g); if (kind === 'chocolate') l.position.y = .035; }
  return g; };
[['cereal', 3, -2.45], ['tomato', 4, -1.85], ['chocolate', 2, -1.4], ['milk', 2, -1.0]].forEach(([k, n, x]) => { for (let i = 0; i < n; i++) item(pack(k), x + (k === 'tomato' ? (i % 2) * .17 : 0), .85, k === 'tomato' ? (i < 2 ? .02 : .28) : .42 - i * .24, { kind: k, name: k === 'tomato' ? 'tomato tin' : k }); });
const part = (kind, x, y, z, rot) => { const g = new T.Group(); shapes[kind](g); return item(g, x, y, z, { kind, part: true, name: kind }, rot); };
part('gear', 4.55, 1.775, -1.55, [1.5, .2, .4]); part('battery', 1.9, .98, 3.5, [0, .4, 1.57]); part('crank', -4.0, .06, 3.45, [1.5, .7, .3]);

// ---- restock shelves and fridge
const trays = {};
const tray = (kind, x, y, z, w, d, n) => { const m = mat('#434a54'), o = cube(d, .04, w, m, x, y, z); const t = make(o, { type: 'tray', kind, m, n, of: RULES.restock[kind], items: [], slots: n }); t.spot = i => V(x + .02, y + .02, z + ((i % n) - (Math.min(n, t.of) - 1) / 2) * (w / Math.max(2, n))); trays[kind] = t;
  const hit = cube(d + .1, .42, w, new T.MeshBasicMaterial({ visible: false }), x + .04, y + .2, z); hit.castShadow = false; hit.it = t; things.push(hit); return t; };
cube(.08, 2.1, 2.5, '#39424c', -4.93, 1.05, -1.1); [.55, 1.05, 1.55].forEach(y => cube(.55, .04, 2.5, '#6b7682', -4.68, y - .05, -1.1)); [-2.36, .16].forEach(z => cube(.55, 2.1, .05, '#39424c', -4.68, 1.05, z)); solid(-4.7, -1.1, .6, 2.6);
[['cereal', 1.55, 3, 'Cereal × 3'], ['chocolate', 1.05, 2, 'Chocolate × 2'], ['tomato', .55, 4, 'Tomato × 4']].forEach(([k, y, n, t]) => { tray(k, -4.66, y, -1.1, n * .32, .42, n); at(label(.9, .13, [t], { bg: '#fff', fg: '#12211a', size: 60 }), -4.39, y - .08, -1.1, Math.PI / 2); });
cube(.1, 2.1, 1.7, '#dfe6ea', -4.95, 1.05, 1.75); [.9, 2.6].forEach(z => cube(.72, 2.1, .06, '#dfe6ea', -4.62, 1.05, z)); cube(.72, .1, 1.7, '#dfe6ea', -4.62, 2.1, 1.75); cube(.72, .3, 1.7, '#dfe6ea', -4.62, .15, 1.75); [.75, 1.6].forEach(y => cube(.55, .03, 1.62, steel(), -4.66, y - .05, 1.75)); solid(-4.65, 1.75, .74, 1.8);
at(label(1.6, .24, ['Milk × 2'], { bg: '#dff1ff', fg: '#13315c', size: 62, lit: .7 }), -4.25, 2.1, 1.75, Math.PI / 2); glow(-4.4, 1.7, 1.75, '#cfe8ff', 1, 2.4); tray('milk', -4.64, 1.15, 1.75, .7, .42, 2); cube(.55, .03, 1.62, steel(), -4.66, 1.1, 1.75);
[[.95, 1], [2.55, -1]].forEach(([z, s]) => { const h = new T.Group(); at(h, -4.24, 0, z); const glass = cube(.03, 1.65, .79, mat('#bfe0f5', { transparent: true, opacity: .22, roughness: .05 }), 0, 1.15, s * .4, h); glass.castShadow = false; cube(.05, 1.7, .04, '#8d99a3', 0, 1.15, s * .78, h); cube(.05, 1.7, .04, '#8d99a3', 0, 1.15, s * .02, h); cube(.05, .4, .03, '#222b33', .05, 1.15, s * .7, h); make(h, { type: 'door', name: 'fridge door', angle: 0, max: 100, sign: s, h }); });
const doors = things.filter(o => o.it.type === 'door').map(o => o.it);

// ---- quality check shelf and bin
cube(.08, 1.75, 2.6, '#39424c', 4.93, .9, -1.2); [.7, 1.2, 1.72].forEach(y => cube(.5, .04, 2.6, '#6b7682', 4.7, y, -1.2)); [-2.5, .1].forEach(z => cube(.5, 1.75, .05, '#39424c', 4.7, .88, z)); solid(4.7, -1.2, .6, 2.7);
RULES.dates.forEach((d, i) => { const k = ['cereal', 'milk', 'tomato', 'chocolate'][i % 4]; const g = item(pack(k, d), 4.62, i < 5 ? 1.22 : .72, -2.2 + (i % 5) * .5, { kind: 'stock', date: d, bad: expired(d), name: d.toLowerCase().replace(/\b(\w{3}) (\d{4})/, (m, a, b) => a[0].toUpperCase() + a.slice(1) + ' ' + b) }, [0, -Math.PI / 2, 0]); g.o.scale.setScalar(1.25); });
const bin = new T.Group(); at(bin, 4.45, 0, 1.2); mesh(new T.CylinderGeometry(.27, .21, .72, 24, 1, true), mat('#3d4651', { side: T.DoubleSide }), 0, .36, 0, bin); mesh(new T.CylinderGeometry(.2, .2, .02, 24), '#11151a', 0, .05, 0, bin); mesh(new T.TorusGeometry(.27, .02, 10, 28), '#c4161c', 0, .72, 0, bin).rotation.x = Math.PI / 2; at(label(.6, .3, ['Expired', 'stock only'], { bg: '#c4161c', size: 88 }), .53, 1.25, 0, -Math.PI / 2, bin); solid(4.45, 1.2, .5, .5); make(bin, { type: 'bin' });
at(label(.8, .3, ['Today is', RULES.today], { bg: '#fff', fg: '#c4161c', size: 82, lit: .3 }), 4.98, 2.25, -1.2, -Math.PI / 2);

// ---- safe, key and front door
table(2.6, 3.5, 2, .8, .84, '#4c5663'); const safe = new T.Group(); at(safe, 2.9, .87, 3.6, Math.PI);
const sm = mat('#2b333d', { metalness: .5, roughness: .4 }); cube(.76, .06, .5, sm, 0, .03, 0, safe); cube(.76, .06, .5, sm, 0, .57, 0, safe); cube(.06, .6, .5, sm, -.35, .3, 0, safe); cube(.06, .6, .5, sm, .35, .3, 0, safe); cube(.76, .6, .05, sm, 0, .3, -.23, safe);
const lid = new T.Group(); at(lid, -.38, 0, .27, 0, safe); cube(.76, .6, .05, mat('#3b4653', { metalness: .5, roughness: .35 }), .38, .3, 0, lid);
const dials = [0, 1, 2].map(i => { const g = new T.Group(); at(g, .16 + i * .22, .34, .035, 0, lid); const k = mesh(new T.CylinderGeometry(.075, .082, .05, 30), steel(), 0, 0, 0, g); k.rotation.x = Math.PI / 2; const mark = cube(.012, .05, .012, '#c4161c', 0, .045, .028, g); const w = at(label(.12, .12, ['0'], { bg: '#0b0f14', fg: '#ffd23f', size: 380, lit: .7 }), .16 + i * .22, .16, .03, 0, lid); const kg = new T.Group(); g.add(kg); kg.add(k, mark); const hit = cube(.2, .34, .08, new T.MeshBasicMaterial({ visible: false }), 0, -.08, .02, g); hit.castShadow = false; return make(g, { type: 'dial', i, deg: 0, digit: 0, kg, w }); });
glow(2.6, 2, 3.2, '#ffd9a0', .7, 2.6); glow(-3.2, 2.5, -1.1, '#fff0d0', .7, 4); glow(3.3, 2.5, -1.2, '#fff0d0', .7, 4); glow(-1.4, 2.4, 2.9, '#fff0d0', .5, 4);
const keyO = new T.Group(); { const m = mat('#ffcf3f', { metalness: .8, roughness: .3 }); mesh(new T.TorusGeometry(.05, .013, 10, 22), m, 0, .08, 0, keyO); mesh(new T.CylinderGeometry(.012, .012, .15, 10), m, 0, -.04, 0, keyO); cube(.045, .015, .012, m, .025, -.1, 0, keyO); cube(.035, .015, .012, m, .02, -.07, 0, keyO); }
const key = item(keyO, 2.9, 1.0, 3.55, { kind: 'key', name: 'front door key' }, [1.2, 0, .3]); key.locked = true;
const exit = new T.Group(); at(exit, .9, 0, 4.05); cube(1.78, 2.38, .07, mat('#c4161c', { roughness: .5 }), -.89, 1.2, 0, exit); cube(1.3, 1, .08, mat('#0d1a2b', { roughness: .1, emissive: '#1b3a66', emissiveIntensity: .4 }), -.89, 1.65, 0, exit);
cube(.18, .3, .04, steel(), -1.62, 1.08, -.05, exit); const lock = new T.Group(); at(lock, -1.62, 1.12, -.085, Math.PI, exit); const cyl = mesh(new T.CylinderGeometry(.045, .045, .03, 20), mat('#8a6d1c', { metalness: .7, roughness: .4 }), 0, 0, 0, lock); cyl.rotation.x = Math.PI / 2; cube(.012, .05, .034, '#0a0a0a', 0, 0, .002, lock); { const h = cube(.34, .42, .12, new T.MeshBasicMaterial({ visible: false }), 0, 0, 0, lock); h.castShadow = false; }
const lockIt = make(lock, { type: 'lock', deg: 0, has: false }); at(label(1.1, .26, ['EXIT'], { bg: '#07492e', size: 100, lit: .9 }), 0, 2.62, 3.93, Math.PI);

// ---- looking, walking and picking up
let on = false, over = false, held = null, heldRot = new T.Quaternion(), turning = null, yaw = 0, pitch = -.06, look = null, t0 = 0, secs = 0;
const keys = {}, ray = new T.Raycaster(), tween = []; ray.far = 3;
const find = o => { while (o && !o.it) o = o.parent; return o?.it; };
const aim = (x = 0, y = 0) => { ray.setFromCamera({ x, y }, cam); for (const h of ray.intersectObjects(scene.children, true)) { if (held && find(h.object) === held) continue; const i = find(h.object); if (i) { if (i.type === 'item' && (i.locked || i.done)) continue; if (i.type === 'tray' && !held) { continue; } return { it: i, p: h.point, h }; } if (h.object.material.visible === false || h.object.material.transparent) continue; return { it: null, p: h.point, h }; } return null; };
const usable = (i, h) => i && (i.type === 'item' ? !h : i.type === 'door' ? true : i.type === 'dial' ? !h && !lidOpen : i.type === 'lock' ? (h?.kind === 'key' && !i.has) || (!h && i.has && !goals[4].n) : i.type === 'socket' ? (h ? h.part && !i.filled : i.kind === 'crank' && i.filled && !i.fixed) : i.type === 'bin' ? h : i.type === 'tray' ? h : false);
let lidOpen = false;
const socketOff = s => angleOff(s.kind, held.o.getWorldQuaternion(new T.Quaternion()), s.seat.getWorldQuaternion(new T.Quaternion()));
const prompt = a => {
  const i = a?.it; if (!i || !usable(i, held)) return held ? (held.date ? held.name[0].toUpperCase() + held.name.slice(1) + '. ' : '') + 'Click to put it down' : '';
  switch (i.type) {
    case 'item': return 'Pick up the ' + (i.kind === 'stock' ? 'product: ' + i.name : i.name);
    case 'door': return i.angle > 15 ? 'Click to close the fridge' : 'Click to open the fridge';
    case 'dial': return 'Hold and drag to turn the dial, or click for the next number';
    case 'lock': return held ? 'Click to put the key in' : 'Hold and drag to turn the key';
    case 'bin': return 'Click to throw it away';
    case 'tray': return held.kind === i.kind ? 'Click to put it on the tray' : 'This tray is for ' + i.kind;
    case 'socket': if (!held) return `Hold and drag to wind the crank (${Math.round(i.wound / RULES.crank * 100)}%)`; if (held.kind !== i.kind) return 'That part doesn’t belong here'; return socketOff(i) <= RULES.partAngle ? 'It lines up. Click to fit it' : 'Rotate the part until the outline turns green';
  }
};
const take = i => { if (i.zone) { i.zone.items.splice(i.zone.items.indexOf(i), 1); i.zone.m.color.set('#434a54'); i.zone = null; score(1, -1); } held = i; heldRot.copy(cam.quaternion).invert().multiply(i.o.quaternion); sfx.pick(); box.classList.add('holding'); };
const drop = (p, q, done) => { const i = held; held = null; box.classList.remove('holding'); i.o.quaternion.copy(q); i.o.position.copy(p); i.o.updateMatrixWorld(); if (done) i.done = true; return i; };
const home = i => { i.o.position.copy(i.home); i.o.quaternion.copy(i.homeQ); };
const use = a => {
  const i = a?.it; idle = Math.min(idle, 20);
  if (!held) { if (i?.type === 'item') take(i); else if (i?.type === 'door') { const to = i.angle > 15 ? 0 : 100; sfx.open(); tween.push(dt => { i.angle += Math.sign(to - i.angle) * dt * 220; const end = to ? i.angle >= to : i.angle <= to; if (end) i.angle = to; i.h.rotation.y = T.MathUtils.degToRad(i.angle) * i.sign; return end; }); } return; }
  const up = new T.Quaternion();
  if (i?.type === 'socket' && !i.filled) {
    if (!held.part || held.kind !== i.kind) { sfx.bad(); say(held.part ? 'Wrong part for this machine.' : 'That isn’t a machine part.'); return; }
    if (socketOff(i) > RULES.partAngle) { sfx.bad(); say('Right part, wrong angle. Rotate it until the outline turns green.'); return; }
    const h = drop(i.seat.getWorldPosition(V()), i.seat.getWorldQuaternion(new T.Quaternion()), true); i.filled = true; i.seat.visible = false; i.part = h; sfx.place();
    if (i.kind === 'crank') { i.status.write(['WIND THE CRANK'], '#3a2c06', '#ffe08a'); say('Now wind the crank: hold the mouse button on it and drag.', 6000); } else i.fix(); return;
  }
  if (i?.type === 'tray') {
    if (held.kind !== i.kind) { sfx.bad(); say(`This tray is for ${i.kind}.`); return; }
    if (i.kind === 'milk' && !doors.some(d => d.angle > 15)) { sfx.bad(); say('Open the fridge door first.'); return; }
    if (i.items.length >= i.of) return; const used = i.items.map(x => x.slot); let s = 0; while (used.includes(s)) s++;
    const h = drop(i.spot(s), up.setFromEuler(new T.Euler(0, Math.PI / 2, 0))); h.slot = s; h.zone = i; i.items.push(h); sfx.place(); if (i.items.length === i.of) i.m.color.set('#2bd06a'); score(1); return;
  }
  if (i?.type === 'bin') {
    if (held.bad) { const h = drop(V(4.45, .3, 1.2), held.o.quaternion.clone(), true); h.o.visible = false; sfx.place(); score(2); if (goals[2].n < 4) say('Binned. ' + (4 - goals[2].n) + ' more to find.'); }
    else { const h = held; drop(h.home, h.homeQ); home(h); sfx.bad(); say(h.kind === 'stock' ? `Still in date (${h.name}). It’s back on the shelf.` : 'You’ll need that. It’s back where you found it.'); } return;
  }
  if (i?.type === 'lock' && held.kind === 'key') { const h = drop(i.o.getWorldPosition(V()).add(V(0, 0, -.1)), up.setFromEuler(new T.Euler(-Math.PI / 2, 0, 0)), true); i.has = h; sfx.place(); say('Turn the key: hold and drag.', 5000); return; }
  if (i?.type === 'door') { const h = held; held = null; use(a); held = h; return; }
  let p = a && a.p.distanceTo(cam.position) < 2.4 && a.h.face && a.h.face.normal.clone().transformDirection(a.h.object.matrixWorld).y > .6 ? a.p.clone() : null;
  if (!p) { p = cam.position.clone().add(V(0, 0, -1).applyQuaternion(cam.quaternion).setY(0).normalize().multiplyScalar(.7)); p.x = clamp(p.x, -4.2, 4.2); p.z = clamp(p.z, -3, 3.3); if (walls.some(w => p.x > w[0] && p.x < w[1] && p.z > w[2] && p.z < w[3])) p.copy(cam.position); p.y = 0; }
  const isPart = held.part || held.kind === 'key'; p.y += isPart ? .07 : 0; drop(p, isPart ? held.o.quaternion.clone() : up.setFromEuler(new T.Euler(0, yaw, 0))); sfx.place();
};
const turnBy = (i, d) => {
  if (i.type === 'dial') { i.deg += d * .7; i.kg.rotation.z = -T.MathUtils.degToRad(i.deg); const n = ((Math.round(i.deg / 36) % 10) + 10) % 10; if (n !== i.digit) { i.digit = n; i.w.write([String(n)]); sfx.tick(); if (dials.every((x, k) => x.digit === RULES.code[k])) { lidOpen = true; turning = null; key.locked = false; sfx.good(); sfx.open(); score(3); say('The safe is open. Take the key.', 5000); let a = 0; tween.push(dt => { a = Math.min(1, a + dt / .8); lid.rotation.y = -a * a * (3 - 2 * a) * 1.75; return a === 1; }); } } }
  if (i.type === 'socket') { const b = Math.floor(i.wound / 30); i.wound = Math.min(RULES.crank, i.wound + Math.abs(d) * .9); i.part.o.rotateZ(-T.MathUtils.degToRad(Math.abs(d) * .9)); if (Math.floor(i.wound / 30) > b) sfx.tick(); if (i.wound >= RULES.crank) { turning = null; i.fix(); } }
  if (i.type === 'lock') { i.deg = Math.min(RULES.key, i.deg + Math.abs(d) * .45); i.has.o.rotation.set(-Math.PI / 2, T.MathUtils.degToRad(i.deg), 0); i.o.rotation.z = -T.MathUtils.degToRad(i.deg); if (i.deg >= RULES.key) { turning = null; score(4); win(); } }
};
const win = () => { over = true; sfx.open(); setTimeout(sfx.good, 700); exit.add(key.o); key.o.position.set(-1.62, 1.12, -.12); let a = 0; tween.push(dt => { a = Math.min(1, a + dt / 2.2); exit.rotation.y = a * a * (3 - 2 * a) * 1.75; if (a === 1) { document.exitPointerLock?.(); const m = Math.floor(secs / 60), s = Math.floor(secs % 60); $('won-time').textContent = `You got out in ${m} min ${s} s.`; $('won').hidden = false; $('again').focus(); } return a === 1; }); };

// ---- input: mouse with pointer lock where allowed, otherwise drag to look
let ptr = null, locked = false; const touch = matchMedia('(pointer:coarse)').matches; if (touch) box.classList.add('touch');
const move = (dx, dy, right) => { if (turning) turnBy(turning, dx - dy); else if (held && right) heldRot.premultiply(new T.Quaternion().setFromEuler(new T.Euler(dy * .009, dx * .009, 0))); else { yaw -= dx * .0026 * (locked ? 1 : 1.5); pitch = clamp(pitch - dy * .0026 * (locked ? 1 : 1.5), -1.35, 1.35); } };
const lockOn = () => { if (!touch) try { canvas.requestPointerLock()?.catch?.(() => {}); } catch {} };
document.addEventListener('pointerlockchange', () => { locked = document.pointerLockElement === canvas; box.classList.toggle('locked', locked); if (!locked) { turning = null; for (const k in keys) keys[k] = 0; } });
const grabTurn = a => { const i = a?.it; if (i && !held && usable(i, null) && ['dial', 'socket', 'lock'].includes(i.type)) { turning = i; return true; } };
canvas.addEventListener('contextmenu', e => e.preventDefault());
canvas.addEventListener('pointerdown', e => { if (!on || over) return; canvas.focus(); const r = canvas.getBoundingClientRect(), nx = locked ? 0 : (e.clientX - r.left) / r.width * 2 - 1, ny = locked ? 0 : 1 - (e.clientY - r.top) / r.height * 2;
  ptr = { x: e.clientX, y: e.clientY, far: 0, right: e.button === 2, a: aim(nx, ny) }; canvas.setPointerCapture?.(e.pointerId); if (e.button === 2) return; grabTurn(ptr.a); if (locked && !turning) { use(ptr.a); ptr.used = 1; } });
canvas.addEventListener('pointermove', e => { if (!on || over) return; if (locked) return move(e.movementX, e.movementY, e.buttons & 2); if (!ptr) return; const dx = e.clientX - ptr.x, dy = e.clientY - ptr.y; ptr.x = e.clientX; ptr.y = e.clientY; ptr.far += Math.abs(dx) + Math.abs(dy); move(dx, dy, ptr.right); });
const release = () => { if (!ptr) return; if (turning) { if (ptr.far < 5 && turning.type === 'dial' && !locked) turnBy(turning, 36 / .7); } else if (!ptr.used && !ptr.right && ptr.far < 9) { use(ptr.a); lockOn(); } turning = null; ptr = null; };
canvas.addEventListener('pointerup', release); canvas.addEventListener('pointercancel', () => { ptr = turning = null; });
canvas.addEventListener('wheel', e => { if (held && locked) { e.preventDefault(); heldRot.premultiply(new T.Quaternion().setFromAxisAngle(V(0, 0, 1), Math.sign(e.deltaY) * .2)); } }, { passive: false });
const moves = 'KeyW KeyA KeyS KeyD ArrowUp ArrowDown ArrowLeft ArrowRight KeyQ KeyE KeyR KeyF KeyZ KeyX ShiftLeft'.split(' ');
canvas.addEventListener('keydown', e => { if (!on) return; if (moves.includes(e.code)) { keys[e.code] = 1; e.preventDefault(); } if ((e.code === 'Space' || e.code === 'Enter') && !e.repeat && !over) { e.preventDefault(); const a = aim(); if (grabTurn(a)) { const i = turning; turning = null; turnBy(i, i.type === 'dial' ? 36 / .7 : 70); } else use(a); } });
addEventListener('keyup', e => { keys[e.code] = 0; }); addEventListener('blur', () => { for (const k in keys) keys[k] = 0; });
document.querySelectorAll('#pad button, #spin button').forEach(b => { const k = b.dataset.k; b.onpointerdown = e => { e.preventDefault(); b.setPointerCapture(e.pointerId); keys[k] = 1; }; b.onpointerup = b.onpointercancel = () => keys[k] = 0; b.oncontextmenu = e => e.preventDefault(); });

// ---- hints get more specific the longer you're stuck, like the wall sign in the game
const hint = () => { const n = i => goals[i].n < goals[i].of, s = sockets.find(s => !s.fixed);
  if (n(0)) { const w = { gear: 'The gear is on top of the quality check shelf.', battery: 'The battery is on the table with the safe.', crank: 'The crank is on the floor beside the fridge.' }; return s.filled ? 'The coffee machine’s crank still needs winding.' : idle > 100 ? w[s.kind] : `The ${s.name.toLowerCase()} machine needs a ${s.kind}.`; }
  if (n(1)) { const k = Object.values(trays).find(t => t.items.length < t.of).kind; return k === 'milk' ? 'The milk goes in the fridge. Open the glass doors first.' : `The ${k} tray isn’t full yet. Stock is on the wooden table.`; }
  if (n(2)) return idle > 100 ? 'Look for 27 February and 2 March.' : `Today is ${RULES.today}. Anything dated before that goes in the bin.`;
  if (n(3)) return 'The three digits are on the wall above the safe.'; return held?.kind === 'key' ? 'Take the key to the lock on the red door.' : 'Use the key on the red front door.'; };
$('hint').onclick = () => { say(hint(), 6000); idle += 30; canvas.focus(); };

// ---- run
const size = () => { const w = box.clientWidth, h = box.clientHeight; gl.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 78 : 66; cam.updateProjectionMatrix(); draw(); };
const draw = () => gl.render(scene, cam);
const step = dt => {
  const k = keys, f = (k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0), s = (k.KeyD ? 1 : 0) - (k.KeyA ? 1 : 0); yaw += ((k.ArrowLeft ? 1 : 0) - (k.ArrowRight ? 1 : 0)) * 1.9 * dt;
  if ((f || s) && !over) { const v = (k.ShiftLeft ? 3.4 : 2.2) * dt / Math.hypot(f, s), sn = Math.sin(yaw), c = Math.cos(yaw), x = cam.position.x + (-sn * f + c * s) * v, z = cam.position.z + (-c * f - sn * s) * v, ok = (x, z) => x > -4.7 && x < 4.7 && z > -3.7 && z < 3.7 && !walls.some(w => x > w[0] && x < w[1] && z > w[2] && z < w[3]); if (ok(x, cam.position.z)) cam.position.x = x; if (ok(cam.position.x, z)) cam.position.z = z; }
  cam.rotation.set(pitch, yaw, 0); cam.updateMatrixWorld();
  if (held) { const e = dt * 1.9, r = new T.Euler(((k.KeyF ? 1 : 0) - (k.KeyR ? 1 : 0)) * e, ((k.KeyX ? 1 : 0) - (k.KeyZ ? 1 : 0)) * e, ((k.KeyQ ? 1 : 0) - (k.KeyE ? 1 : 0)) * e); heldRot.premultiply(new T.Quaternion().setFromEuler(r)); held.o.position.copy(V(.13, -.1, -.62).applyQuaternion(cam.quaternion).add(cam.position)); held.o.quaternion.copy(cam.quaternion).multiply(heldRot); held.o.updateMatrixWorld(); }
  for (let i = tween.length; i--;) if (tween[i](dt)) tween.splice(i, 1);
  if (!over) { secs += dt; idle += dt; }
  look = aim(); const u = usable(look?.it, held); $('dot').className = u ? 'on' : '';
  if (!over) $('prompt').textContent = turning ? 'Keep dragging' : touch && !u ? (held ? 'Tap a place to put it down' : '') : prompt(look); else $('prompt').textContent = '';
  for (const s of sockets) if (!s.filled) { const near = held?.kind === s.kind; s.ghostM.color.set(near && socketOff(s) <= RULES.partAngle ? '#30ff80' : '#8fd0ff'); s.ghostM.opacity = near ? .75 : .32; }
};
let last = 0, seen = true; const loop = t => { requestAnimationFrame(loop); const dt = Math.min(.05, (t - last) / 1000); last = t; if (!on || !seen) return; step(dt); draw(); };
new IntersectionObserver(e => seen = e[0].isIntersecting).observe(box);
new ResizeObserver(size).observe(box); refresh(); cam.rotation.set(-.05, .25, 0); size(); requestAnimationFrame(loop); document.fonts?.ready.then(() => { refresh(); draw(); });
const begin = () => { on = true; $('intro').hidden = true; box.classList.add('on'); try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch {} canvas.focus(); lockOn(); say(touch ? 'Drag to look. Tap things to use them.' : 'Read the checklist behind you, or start with a vending machine.', 7000); };
$('begin').onclick = begin; $('again').onclick = () => location.reload();
$('full').onclick = () => { document.fullscreenElement ? document.exitFullscreen() : box.requestFullscreen?.().catch(() => {}); };
window.closingTime = { step, draw, aim, use, turnBy, goals, sockets, carry, trays, dials, doors, lockIt, cam, key, heldRot, get held() { return held; }, set view(v) { [yaw, pitch] = v; }, begin, bin: bin.it, things };
})();
