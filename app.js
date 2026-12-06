(async () => {
const T = THREE;
const $ = s => document.querySelector(s);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const loadScript0 = u => new Promise((res, rej) => { const sc = document.createElement('script'); sc.src = u; sc.onload = res; sc.onerror = rej; document.head.appendChild(sc); });
const loadImg = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
const bar = $('#lBar'); const setBar = p => bar.style.width = p + '%';
setBar(8);
try { await Promise.race([Promise.all([document.fonts.load('700 80px Amiri', 'النور عبدالله'), document.fonts.load('700 80px "Aref Ruqaa"', 'من المطار'), document.fonts.load('800 80px Cairo', 'العقار هو الابن البار'), document.fonts.load('600 40px Cairo', 'جواز'), document.fonts.load('500 40px "IBM Plex Sans Arabic"', 'نص')]), new Promise(r => setTimeout(r, 3500))]); } catch (e) { }
const IMG = {}; await Promise.all(['logoV_gold', 'logoV_color', 'logoMark_gold', 'logoH_gold', 'qr'].map(async n => IMG[n] = await loadImg('img/' + n + '.png')));
await loadScript0('img/plots.js').catch(()=>{}); const PLOTS = window.PLOTS || null;
setBar(20);

/* ---------------- renderer ---------------- */
const canvas = $('#gl');
const mobile = matchMedia('(pointer:coarse)').matches || innerWidth < 760;
const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 2 : 1.75));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
renderer.outputEncoding = T.sRGBEncoding; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = .86;
const scene = new T.Scene(); scene.background = new T.Color(0x0a0e11); scene.fog = new T.FogExp2(0x0a0e11, .0028);
const pmrem = new T.PMREMGenerator(renderer); const envT = pmrem.fromScene(new T.RoomEnvironment(), .04).texture;
const camera = new T.PerspectiveCamera(36, 1, .5, 2000);
scene.add(new T.HemisphereLight(0xfff3e2, 0x3a2e26, .75));
const key = new T.DirectionalLight(0xfff0dc, 1.25); key.position.set(-38, 80, 52); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
Object.assign(key.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, near: 10, far: 220 }); key.shadow.bias = -.0004; key.shadow.normalBias = .02; scene.add(key);
const rim = new T.DirectionalLight(0xbcd2e6, .5); rim.position.set(60, 40, -80); scene.add(rim);
const warm = new T.PointLight(0xffc77a, 0, 70, 2); scene.add(warm);
const floor = new T.Mesh(new T.CircleGeometry(400, 64), new T.MeshStandardMaterial({ color: 0x0b0f12, roughness: .95, metalness: 0 })); floor.rotation.x = -Math.PI / 2; floor.position.y = -.85; floor.receiveShadow = true; scene.add(floor);
{ const ring = new T.Mesh(new T.TorusGeometry(34, .16, 8, 220), new T.MeshStandardMaterial({ color: 0xc9a861, roughness: .3, metalness: 1, envMap: envT })); ring.rotation.x = Math.PI / 2; ring.position.y = .05; scene.add(ring);
  const disc = new T.Mesh(new T.CylinderGeometry(34, 34.4, .8, 128), new T.MeshStandardMaterial({ color: 0x151c21, roughness: .55, metalness: .25 })); disc.position.y = -.4; disc.receiveShadow = true; scene.add(disc); }
/* ---------------- textures ---------------- */
const MAXA = renderer.capabilities.getMaxAnisotropy();
function ctex(w, h, draw, srgb = true) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.direction = 'rtl'; draw(x, w, h); const t = new T.CanvasTexture(c); t.anisotropy = MAXA; if (srgb) t.encoding = T.sRGBEncoding; return { tex: t, c, x }; }
const GOLD = '#d2ad62', GOLDL = '#e9cd8c';
function gold(x, x0, y0, x1, y1) { const g = x.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, '#b78f45'); g.addColorStop(.35, '#f2d896'); g.addColorStop(.55, '#d4ac5e'); g.addColorStop(.8, '#f0d48e'); g.addColorStop(1, '#a8803a'); return g; }
const weaveCache = {};
function weaveTile(base) { if (weaveCache[base]) return weaveCache[base]; const n = 256, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d');
  const col = [1, 3, 5].map(i => parseInt(base.slice(i, i + 2), 16)); const R = rng(7); const im = x.createImageData(n, n), d = im.data, tw = 4, rn = [], cn = [];
  for (let i = 0; i < n / tw; i++) { rn.push((R() - .5) * .07); cn.push((R() - .5) * .07); }
  for (let y = 0; y < n; y++) for (let X = 0; X < n; X++) { const i = X / tw | 0, j = y / tw | 0, over = (i + j) & 1, fx = (X % tw + .5) / tw, fy = (y % tw + .5) / tw;
    let v = over ? 1 + cn[i] + .16 * Math.sin(Math.PI * fx) - .08 : 1 + rn[j] + .16 * Math.sin(Math.PI * fy) - .08; v += (R() - .5) * .1; const k = (y * n + X) * 4;
    d[k] = clamp(col[0] * v, 0, 255); d[k + 1] = clamp(col[1] * v, 0, 255); d[k + 2] = clamp(col[2] * v, 0, 255); d[k + 3] = 255; }
  x.putImageData(im, 0, 0); return weaveCache[base] = c; }
function weave(x, w, h, base) { x.save(); x.fillStyle = x.createPattern(weaveTile(base), 'repeat'); x.fillRect(0, 0, w, h); x.restore(); }
const leather = (x, w, h, base) => weave(x, w, h, base), linen = (x, w, h, base) => weave(x, w, h, base);
function leatherP(x, w, h, base, seed = 1) { x.fillStyle = base; x.fillRect(0, 0, w, h); const R = rng(seed); const n = w * h / 60;
  for (let i = 0; i < n; i++) { const px = R() * w, py = R() * h, r = 1 + R() * 3; x.fillStyle = R() > .5 ? `rgba(255,235,210,${.02 + R() * .03})` : `rgba(0,0,0,${.03 + R() * .05})`; x.beginPath(); x.ellipse(px, py, r, r * (.6 + R() * .6), R() * 3, 0, 7); x.fill(); } }
function rrect(x, X, Y, W, H, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + W, Y, X + W, Y + H, r); x.arcTo(X + W, Y + H, X, Y + H, r); x.arcTo(X, Y + H, X, Y, r); x.arcTo(X, Y, X + W, Y, r); x.closePath(); }
function img(x, im, cx, cy, h) { if (!im) return; const w = im.width * h / im.height; x.drawImage(im, cx - w / 2, cy - h / 2, w, h); }
function goldText(x, t, cx, cy, font, s, align = 'center') { x.font = font; x.textAlign = align; const m = x.measureText(t).width; x.fillStyle = gold(x, cx - m / 2, cy - s, cx + m / 2, cy + s * .2); x.shadowColor = 'rgba(0,0,0,.35)'; x.shadowBlur = s * .08; x.shadowOffsetY = s * .03; x.fillText(t, cx, cy); x.shadowColor = 'transparent'; x.shadowBlur = 0; x.shadowOffsetY = 0; }
function stitch(x, x0, y0, x1, y1, s) { x.save(); x.strokeStyle = 'rgba(232,200,130,.85)'; x.lineWidth = .07 * s; x.setLineDash([.32 * s, .2 * s]); x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.stroke(); x.restore(); }
const LEA = '#4f3626', LEA2 = '#4a3122', INN = '#7a5c47', LIDIN = '#5e4231';

/* ---------------- dimensions (cm) ---------------- */
const BW = 37, BD = 39, HB = 15, HF = 6.6, th = .32, L = Math.hypot(BD, HB - HF);
const IW = BW - .8, zF = 19.2, zR = -1.1, zB = -19.2, yS = 3.8, yR = 5.4, SL = 25 * Math.PI / 180, yT = yR + (zR - zB) * Math.tan(SL), faceLen = (zR - zB) / Math.cos(SL);
const PX = 36; // px per cm

// lid outside
const lidTop = ctex(Math.round((BW + .4) * PX), Math.round(L * PX), (x, w, h) => { const s = PX; weave(x, w, h, LEA);
  x.strokeStyle = gold(x, 0, 0, w, h); x.lineWidth = .09 * s; x.strokeRect(1.2 * s, 1.2 * s, w - 2.4 * s, h - 2.4 * s);
  img(x, IMG.logoMark_gold, w / 2, 11 * s, 7.4 * s);
  goldText(x, 'العقار', w / 2, 22.6 * s, `800 ${4.2 * s}px Cairo`, 4.2 * s);
  goldText(x, 'هــو الابــن البــار', w / 2, 27.6 * s, `700 ${2.25 * s}px Cairo`, 2.25 * s); });
// lid inside: linen, logo, welcome letter
const lidIn = ctex(Math.round((BW + .4) * PX), Math.round(L * PX), (x, w, h) => { const s = PX; weave(x, w, h, LIDIN); const cx = w / 2;
  goldText(x, 'إنجازات المستقبل العقارية', cx, 4.4 * s, `800 ${1.3 * s}px Cairo`, 1.3 * s);
  const pw = 28.5 * s, ph = 20.9 * s, px0 = (w - pw) / 2, py0 = (h - ph) / 2 + .4 * s, k = pw / 900; // letter drawn on the 900×660 reference grid
  x.fillStyle = 'rgba(0,0,0,.32)'; x.filter = `blur(${.3 * s}px)`; x.fillRect(px0 + .12 * s, py0 + .2 * s, pw, ph); x.filter = 'none';
  x.save(); x.translate(px0, py0); x.scale(k, k);
  x.fillStyle = '#CEB68C'; x.fillRect(0, 0, 900, 660); const R = rng(4);
  for (let i = 0; i < 9000; i++) { const v = R(); x.fillStyle = v > .5 ? `rgba(255,240,205,${R() * .16})` : `rgba(120,90,45,${R() * .13})`; x.fillRect(R() * 900, R() * 660, 1 + R() * 2.4, 1 + R() * 2.4); }
  x.strokeStyle = '#8f6a33'; x.lineWidth = 2; x.strokeRect(29, 29, 842, 602); x.lineWidth = 1; x.strokeRect(37, 37, 826, 586);
  x.fillStyle = '#8f6a33'; [[29, 29], [871, 29], [29, 631], [871, 631]].forEach(([a, b]) => { x.save(); x.translate(a, b); x.rotate(Math.PI / 4); x.fillRect(-6, -6, 12, 12); x.restore(); });
  img(x, IMG.logoMark_gold, 450, 82, 50); x.textAlign = 'center'; x.font = '800 9px Cairo'; x.fillStyle = '#b8902f'; x.fillText('INJAZAT', 450, 115);
  x.fillStyle = '#3b2a1c'; x.font = '800 34px Cairo'; x.fillText('أهلاً بكم في عائلة إنجازات', 450, 166);
  x.fillStyle = '#9a7840'; x.fillRect(367, 195, 74, 1.6); x.fillRect(459, 195, 74, 1.6); x.save(); x.translate(450, 195.8); x.rotate(Math.PI / 4); x.fillRect(-4, -4, 8, 8); x.restore();
  x.fillStyle = '#4a3726'; x.font = '500 25px Cairo';
  x.fillText('نبارك لكم تملّك أرضكم، ونرحّب بكم شركاءً', 450, 262); x.fillText('في رحلةٍ نبنيها معاً بثقةٍ واطمئنان', 450, 301);
  x.fillText('تجدون عقد التملّك مرفقاً خلف هذه الرسالة', 450, 367); x.fillText('وكل تفاصيل أرضكم بين يديكم', 450, 406);
  x.fillStyle = '#5a4430'; x.font = '700 17px Cairo'; x.fillText('مع خالص التهاني والتقدير', 450, 465);
  x.fillStyle = '#a5802f'; x.font = '800 23px Cairo'; x.fillText('إنجازات المستقبل العقارية', 450, 504);
  // gold seal
  const sx = 450, sy = 570; x.fillStyle = '#9c7430'; x.beginPath(); for (let i = 0; i < 64; i++) { const a = i / 64 * Math.PI * 2, rr = i % 2 ? 31 : 35; x.lineTo(sx + Math.cos(a) * rr, sy + Math.sin(a) * rr); } x.fill();
  const sg = x.createRadialGradient(sx - 8, sy - 8, 2, sx, sy, 30); sg.addColorStop(0, '#d8b260'); sg.addColorStop(1, '#a37a32'); x.fillStyle = sg; x.beginPath(); x.arc(sx, sy, 29, 0, 7); x.fill();
  x.strokeStyle = '#7a5520'; x.lineWidth = 1.5; x.beginPath(); x.arc(sx, sy, 23, 0, 7); x.stroke();
  if (IMG.logoMark_gold) { const o = document.createElement('canvas'); o.width = o.height = 128; const q = o.getContext('2d'); img(q, IMG.logoMark_gold, 64, 60, 84); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#f2dfa8'; q.fillRect(0, 0, 128, 128); x.drawImage(o, sx - 17, sy - 19, 34, 34); }
  x.font = '800 5px Cairo'; x.fillStyle = '#f2dfa8'; x.fillText('INJAZAT', sx, sy + 15);
  x.restore();
  // dark leather photo-corners
  const c = 2.4 * s, o = .2 * s; x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = .2 * s; x.shadowOffsetY = .06 * s;
  [[px0 - o, py0 - o, 1, 1], [px0 + pw + o, py0 - o, -1, 1], [px0 - o, py0 + ph + o, 1, -1], [px0 + pw + o, py0 + ph + o, -1, -1]].forEach(([X, Y, dx, dy]) => { x.fillStyle = '#3a271c'; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + c * dx, Y); x.lineTo(X, Y + c * dy); x.closePath(); x.fill(); });
  x.shadowColor = 'transparent'; x.shadowBlur = 0; x.shadowOffsetY = 0;
  [[px0 - o, py0 - o, 1, 1], [px0 + pw + o, py0 - o, -1, 1], [px0 - o, py0 + ph + o, 1, -1], [px0 + pw + o, py0 + ph + o, -1, -1]].forEach(([X, Y, dx, dy]) => { x.save(); x.beginPath(); x.moveTo(X, Y); x.lineTo(X + c * dx, Y); x.lineTo(X, Y + c * dy); x.closePath(); x.clip(); x.fillStyle = x.createPattern(weaveTile('#3a271c'), 'repeat'); x.globalAlpha = .6; x.fill(); x.restore(); }); });
const frontTex = ctex(Math.round(BW * PX), Math.round(HF * PX), (x, w, h) => { const s = PX; weave(x, w, h, LEA2); stitch(x, .6 * s, .55 * s, w - .6 * s, .55 * s, s); goldText(x, 'إنجازات المستقبل العقارية', w / 2, 3.9 * s, `700 ${1.15 * s}px Cairo`, 1.15 * s); });
const leaTile = ctex(256, 256, (x, w, h) => weave(x, w, h, LEA2)); leaTile.tex.wrapS = leaTile.tex.wrapT = T.RepeatWrapping; leaTile.tex.repeat.set(.14, .14);
const leaBox = ctex(256, 256, (x, w, h) => weave(x, w, h, LEA2)); leaBox.tex.wrapS = leaBox.tex.wrapT = T.RepeatWrapping; leaBox.tex.repeat.set(5, 5);
const linTile = ctex(256, 256, (x, w, h) => weave(x, w, h, INN)); linTile.tex.repeat.set(5, 5); linTile.tex.wrapS = linTile.tex.wrapT = T.RepeatWrapping;

const outerM = new T.MeshStandardMaterial({ map: leaBox.tex, roughness: .9 }), sideM = new T.MeshStandardMaterial({ map: leaTile.tex, roughness: .9 });
const innerM = new T.MeshStandardMaterial({ map: linTile.tex, roughness: .95 });


/* ---------------- models ---------------- */
const loadScript = u => new Promise((res, rej) => { const sc = document.createElement('script'); sc.src = u; sc.onload = res; sc.onerror = rej; document.head.appendChild(sc); });
const b64buf = b => { const s = atob(b), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a.buffer; };
// relief maps rebuilt from the full-detail print files: height grid + baked top colour texture
async function relief(n) { await loadScript('models/' + n + '_r.js'); const d = window.REL[n]; const im = await Promise.race([loadImg('models/' + n + '.jpg'), new Promise(r => setTimeout(() => r(null), 15000))]); const tex = new T.Texture(im || undefined); if (im) tex.needsUpdate = true;
  tex.encoding = T.sRGBEncoding; tex.anisotropy = MAXA;
  const raw = atob(d.h), hq = new Uint16Array(raw.length / 2); for (let i = 0; i < hq.length; i++) hq[i] = raw.charCodeAt(2 * i) | raw.charCodeAt(2 * i + 1) << 8;
  const { nx, ny, step, minx, miny, maxx, maxy, zmax } = d, cx = (minx + maxx) / 2, cy = (miny + maxy) / 2, k = .1;
  const pos = new Float32Array(nx * ny * 3), uv = new Float32Array(nx * ny * 2), idx = [];
  const H = (i, j) => hq[j * nx + i], hz = q => (q - 1) / 65000 * zmax;
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const t = j * nx + i, x = minx + i * step, y = miny + j * step, q = hq[t];
    pos[t * 3] = (x - cx) * k; pos[t * 3 + 1] = q ? hz(q) * k : 0; pos[t * 3 + 2] = -(y - cy) * k; uv[t * 2] = (x - minx) / (maxx - minx); uv[t * 2 + 1] = (y - miny) / (maxy - miny); }
  const inC = (i, j) => i >= 0 && j >= 0 && i < nx - 1 && j < ny - 1 && H(i, j) && H(i + 1, j) && H(i, j + 1) && H(i + 1, j + 1);
  const wall = [];
  const addWall = (i0, j0, i1, j1) => { const a = [pos[(j0 * nx + i0) * 3], pos[(j0 * nx + i0) * 3 + 1], pos[(j0 * nx + i0) * 3 + 2]], b = [pos[(j1 * nx + i1) * 3], pos[(j1 * nx + i1) * 3 + 1], pos[(j1 * nx + i1) * 3 + 2]];
    wall.push(a[0], a[1], a[2], b[0], b[1], b[2], b[0], 0, b[2], a[0], a[1], a[2], b[0], 0, b[2], a[0], 0, a[2]); };
  for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { if (!inC(i, j)) continue; const a = j * nx + i, b = a + 1, c = a + nx, e = c + 1; idx.push(a, b, c, b, e, c);
    if (!inC(i, j - 1)) addWall(i + 1, j, i, j); if (!inC(i, j + 1)) addWall(i, j + 1, i + 1, j + 1); if (!inC(i - 1, j)) addWall(i, j, i, j + 1); if (!inC(i + 1, j)) addWall(i + 1, j + 1, i + 1, j); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const top = new T.Mesh(g, new T.MeshStandardMaterial({ map: im ? tex : null, color: im ? 0xffffff : 0x68724d, roughness: .78, metalness: 0 })); top.castShadow = top.receiveShadow = true;
  const wg = new T.BufferGeometry(); wg.setAttribute('position', new T.BufferAttribute(new Float32Array(wall), 3)); wg.computeVertexNormals();
  const wm = new T.Mesh(wg, new T.MeshStandardMaterial({ color: 0x59613f, metalness: 0, roughness: .85, side: T.DoubleSide })); wm.castShadow = true; wm.userData.wall = true;
  const grp = new T.Group(); grp.add(top, wm); grp.userData.size = new T.Vector3((maxx - minx) * k, zmax * k, (maxy - miny) * k); delete window.REL[n]; return grp; }
const [route, bos] = await Promise.all([relief('route'), relief('bos')]); setBar(70);

/* ---------------- face & step textures ---------------- */
// face (flap) 36.4 x faceLen ; canvas top = hinge (back)
const FX = X => X - IW / 2, FZ = Y => Y - faceLen / 2;
const BOS = { X: 10.8, Y: 9.4 }, NAMEP = { X: 27.4, Y: 11.6 };
const faceTex = ctex(Math.round(IW * PX), Math.round(faceLen * PX), () => { });
function drawFace(sil) { const x = faceTex.x, w = faceTex.c.width, h = faceTex.c.height, s = PX; weave(x, w, h, INN);
  x.fillStyle = 'rgba(0,0,0,.4)'; x.filter = `blur(${.45 * s}px)`; rrect(x, (NAMEP.X - 5.5) * s, (NAMEP.Y - 2.3) * s, 11 * s, 5 * s, .5 * s); x.fill(); x.filter = 'none';
  if (sil) goldContour(x, w, h, s, sil, BOS);
  goldText(x, 'البوسنة والهرسك', 4.6 * s, 16.2 * s, `800 ${1.0 * s}px Cairo`, 1.0 * s); goldText(x, 'قلب أوروبا الأخضر', 4.6 * s, 17.4 * s, `600 ${.6 * s}px Cairo`, .6 * s);
  img(x, IMG.logoMark_gold, NAMEP.X * s, 3.7 * s, 4 * s); goldText(x, 'إنجازات المستقبل العقارية', NAMEP.X * s, 7.25 * s, `700 ${.95 * s}px Cairo`, .95 * s);
  x.fillStyle = gold(x, 0, 0, w, 0); x.fillRect((NAMEP.X - 6.5) * s, 7.9 * s, 13 * s, .035 * s); faceTex.tex.needsUpdate = true; }
function goldContour(x, w, h, s, sil, P) { const off = document.createElement('canvas'); off.width = w; off.height = h; const o = off.getContext('2d');
  const dot = (r, col) => { o.fillStyle = col; o.beginPath(); for (let i = 0; i < sil.length; i += 2) { const px = (P.X + sil[i]) * s, py = (P.Y + sil[i + 1]) * s; o.moveTo(px + r, py); o.arc(px, py, r, 0, 7); } o.fill(); };
  dot(.5 * s, '#000'); o.globalCompositeOperation = 'destination-out'; dot(.44 * s, '#000'); o.globalCompositeOperation = 'source-in'; o.fillStyle = gold(o, 0, 0, w, h); o.fillRect(0, 0, w, h); o.globalCompositeOperation = 'source-over'; x.drawImage(off, 0, 0); }
drawFace(null);
const stepD = zF - zR;
const MAP = { X: 10.6, Y: 7.6 }, DISTP = { X: 10.6, Y: 16.3 }, PAS = { X: 27.6, Y: 8.8 };
const stepC = ctex(Math.round(IW * PX), Math.round(stepD * PX), (x, w, h) => { const s = PX; weave(x, w, h, INN);
  const ms = route.userData.size, mw = ms.x, md = ms.z;
  x.fillStyle = 'rgba(0,0,0,.42)'; x.filter = `blur(${.45 * s}px)`; x.fillRect((MAP.X - mw / 2 + .1) * s, (MAP.Y - md / 2 + .3) * s, mw * s, md * s);
  rrect(x, (DISTP.X - 5.5) * s, (DISTP.Y - 1.1) * s, 11 * s, 2.6 * s, .5 * s); x.fill();
  rrect(x, (PAS.X - 4.5) * s, (PAS.Y - 6.3) * s, 9 * s, 12.7 * s, .5 * s); x.fillStyle = 'rgba(0,0,0,.45)'; x.fill(); x.filter = 'none';
  x.strokeStyle = gold(x, 0, 0, w, h); x.lineWidth = .06 * s; rrect(x, (PAS.X - 5.3) * s, (PAS.Y - 7.1) * s, 10.6 * s, 14.2 * s, .6 * s); x.stroke();
  rrect(x, (MAP.X - mw / 2 - .45) * s, (MAP.Y - md / 2 - .45) * s, (mw + .9) * s, (md + .9) * s, .35 * s); x.stroke();
  goldText(x, 'أرضك معك أينما كنت', PAS.X * s, (PAS.Y + 9.4) * s, `800 ${.95 * s}px Cairo`, .95 * s); });

// plates
function brushed(x, w, h) { const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#b88f48'); g.addColorStop(.35, '#e3c37f'); g.addColorStop(.6, '#cfa95f'); g.addColorStop(1, '#b48a44'); x.fillStyle = g; x.fillRect(0, 0, w, h); const R = rng(9); x.globalAlpha = .07; for (let i = 0; i < h; i += 2) { x.fillStyle = R() > .5 ? '#fff' : '#5a4020'; x.fillRect(0, i, w, 1); } x.globalAlpha = 1; }
const plateTex = ctex(1100, 500, (x, w, h) => { brushed(x, w, h); x.strokeStyle = 'rgba(70,45,20,.55)'; x.lineWidth = 5; rrect(x, 26, 26, w - 52, h - 52, 18); x.stroke();
  x.textAlign = 'center'; x.fillStyle = '#3a2616'; x.font = '700 62px Amiri'; x.fillText('النور 05', w / 2, 112);
  x.fillStyle = '#2e1d10'; x.font = '700 140px Amiri'; x.fillText('عبدالله عيد', w / 2, 270); x.fillStyle = 'rgba(58,38,22,.6)'; x.fillRect(w / 2 - 220, 312, 440, 3);
  x.font = '600 50px "IBM Plex Sans Arabic"'; const lbl = 'الأرض رقم', cr = 36, gap = 14, tw = x.measureText(lbl).width, total = tw + gap + cr * 2 + 10; let cx = w / 2 + total / 2;
  x.textAlign = 'right'; x.fillStyle = '#3a2616'; x.fillText(lbl, cx, 412); cx -= tw + gap;
  x.strokeStyle = '#3a2616'; x.lineWidth = 5; x.beginPath(); x.arc(cx - cr, 396, cr, 0, 7); x.stroke(); x.textAlign = 'center'; x.font = '700 38px "IBM Plex Sans Arabic"'; x.fillText('15', cx - cr, 409); });
const distTex = ctex(1100, 260, (x, w, h) => { brushed(x, w, h); x.strokeStyle = 'rgba(70,45,20,.55)'; x.lineWidth = 5; rrect(x, 20, 20, w - 40, h - 40, 14); x.stroke();
  x.textAlign = 'center'; x.fillStyle = '#2e1d10'; x.font = '700 76px "Aref Ruqaa"'; x.fillText('من المطار، لين أرضك', w / 2, 118); x.fillStyle = '#4a321e'; x.font = '600 54px "IBM Plex Sans Arabic"'; x.fillText('26 كم — 28 دقيقة بالسيارة', w / 2, 206); });
function plateMesh(w, d, tex) { const g = new T.Group(), r = .55, bs = .05, W = w - 2 * bs, D = d - 2 * bs; const sh = new T.Shape();
  sh.moveTo(-W / 2 + r, -D / 2); sh.lineTo(W / 2 - r, -D / 2); sh.quadraticCurveTo(W / 2, -D / 2, W / 2, -D / 2 + r); sh.lineTo(W / 2, D / 2 - r); sh.quadraticCurveTo(W / 2, D / 2, W / 2 - r, D / 2); sh.lineTo(-W / 2 + r, D / 2); sh.quadraticCurveTo(-W / 2, D / 2, -W / 2, D / 2 - r); sh.lineTo(-W / 2, -D / 2 + r); sh.quadraticCurveTo(-W / 2, -D / 2, -W / 2 + r, -D / 2);
  const geo = new T.ExtrudeGeometry(sh, { depth: .1, bevelEnabled: true, bevelThickness: .05, bevelSize: bs, bevelSegments: 5, curveSegments: 10 }); geo.rotateX(-Math.PI / 2); geo.translate(0, .05, 0);
  const side = new T.Mesh(geo, new T.MeshStandardMaterial({ color: 0xc9a050, metalness: .55, roughness: .38, envMap: envT, envMapIntensity: .45 })); side.castShadow = true; g.add(side);
  const tg = new T.ShapeGeometry(sh, 10); const uv = tg.attributes.uv, ps = tg.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, (ps.getX(i) + w / 2) / w, (ps.getY(i) + d / 2) / d); tg.rotateX(-Math.PI / 2);
  const top = new T.Mesh(tg, new T.MeshStandardMaterial({ map: tex, color: 0xe2aa4c, roughness: .42, metalness: .3, envMap: envT, envMapIntensity: .2 })); top.position.y = .205; g.add(top); return g; }

/* ---------------- the gift ---------------- */
const gift = new T.Group(); scene.add(gift);
function boxm(w, h, d, x, y, z, mat) { const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m; }
function profile(pts, depth, mat) { const s = new T.Shape(); pts.forEach(([z, y], i) => i ? s.lineTo(-z, y) : s.moveTo(-z, y)); const geo = new T.ExtrudeGeometry(s, { depth, bevelEnabled: false }); const m = new T.Mesh(geo, mat); m.rotation.y = Math.PI / 2; m.castShadow = m.receiveShadow = true; return m; }
gift.add(boxm(BW, th, BD, 0, th / 2, 0, outerM));
{ const fr = new T.Mesh(new T.BoxGeometry(BW, HF, th), [outerM, outerM, outerM, outerM, new T.MeshStandardMaterial({ map: frontTex.tex, roughness: .78 }), innerM]); fr.position.set(0, HF / 2, BD / 2 - th / 2); fr.castShadow = fr.receiveShadow = true; gift.add(fr); }
gift.add(boxm(BW, HB, th, 0, HB / 2, -BD / 2 + th / 2, outerM));
{ const sp = [[-BD / 2, 0], [BD / 2, 0], [BD / 2, HF], [-BD / 2, HB]]; const s1 = profile(sp, th, sideM); s1.position.x = -BW / 2; gift.add(s1); const s2 = profile(sp, th, sideM); s2.position.x = BW / 2 - th; gift.add(s2); }
// stitches along the slanted top edges
{ const n = 70, geo = new T.BoxGeometry(.06, .05, .3), im = new T.InstancedMesh(geo, new T.MeshStandardMaterial({ color: 0xe6c886, roughness: .6 }), n * 2 + 60); const m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(); let k = 0;
  [-1, 1].forEach(sg => { for (let i = 0; i < n; i++) { const t = (i + .5) / n, z = lerp(-BD / 2, BD / 2, t), y = lerp(HB, HF, t) - .45; e.set(Math.atan2(HB - HF, BD), 0, 0); q.setFromEuler(e); m4.compose(new T.Vector3(sg * (BW / 2 + .005), y, z), q, new T.Vector3(1, 1, 1)); im.setMatrixAt(k++, m4); } });
  im.count = k; gift.add(im); }
// insert
gift.add(boxm(IW, yS - th, zF - zR, 0, th + (yS - th) / 2, (zF + zR) / 2, innerM));
// riser wall + compartment
gift.add(boxm(IW, yR - th, .5, 0, th + (yR - th) / 2, zR - .25, innerM));
const foamY = 3.4;
const foamTex = ctex(Math.round(IW * PX), Math.round((zR - zB) * PX), (x, w, h) => { const s = PX; x.fillStyle = '#4b3022'; x.fillRect(0, 0, w, h); const R = rng(8); for (let i = 0; i < 9000; i++) { x.fillStyle = `rgba(${R() > .5 ? '255,220,190' : '0,0,0'},${R() * .06})`; x.fillRect(R() * w, R() * h, 2, 2); }
  const cut = (X, Y, W, H, r) => { x.fillStyle = '#20140e'; rrect(x, (X - W / 2) * s, (Y - H / 2) * s, W * s, H * s, r * s); x.fill(); x.strokeStyle = 'rgba(0,0,0,.6)'; x.lineWidth = .15 * s; x.stroke(); };
  cut(IW / 2 - 9.6, 9.6, 10.6, 10.6, 5.3); cut(IW / 2 + .6, 9.6, 2.9, 8.2, 1.2); cut(IW / 2 + 10.2, 9.6, 12.4, 7.4, .3); });
const COMP = { mab: new T.Vector3(-9.6, 0, zB + 9.6), oud: new T.Vector3(.6, 0, zB + 9.6), inc: new T.Vector3(10.2, 0, zB + 9.6) };
{ const f = boxm(IW, foamY - th, zR - zB - .5, 0, th + (foamY - th) / 2, (zR + zB) / 2 - .25, new T.MeshStandardMaterial({ color: 0x4b3022, roughness: 1 })); gift.add(f);
  const top = new T.Mesh(new T.PlaneGeometry(IW, zR - zB - .5).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: foamTex.tex, roughness: 1 })); top.position.set(0, foamY + .01, (zR + zB) / 2 - .25); top.receiveShadow = true; gift.add(top); }
const step = new T.Group(); step.position.set(0, yS, (zF + zR) / 2); gift.add(step);
{ const p = new T.Mesh(new T.PlaneGeometry(IW, stepD).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: stepC.tex, roughness: .95 })); p.position.y = .01; p.receiveShadow = true; step.add(p); }
const SX = X => X - IW / 2, SZ = Y => Y - stepD / 2;
route.position.set(SX(MAP.X), .01, SZ(MAP.Y)); step.add(route);

// flap (slanted face) hinged at the back
const flapPivot = new T.Group(); flapPivot.position.set(0, yT, zB); gift.add(flapPivot);
const flap = new T.Group(); flap.rotation.x = SL; flapPivot.add(flap);
{ const board = new T.Mesh(new T.BoxGeometry(IW, .4, faceLen), [innerM, innerM, new T.MeshStandardMaterial({ map: faceTex.tex, roughness: .95 }), innerM, innerM, innerM]); board.position.set(0, -.2, faceLen / 2); board.castShadow = board.receiveShadow = true; flap.add(board); }
bos.position.set(FX(BOS.X), 0, FZ(BOS.Y) + faceLen / 2); flap.add(bos);
// footprint of Bosnia for the gold contour on the face
{ const pts = []; const v = new T.Vector3(); flap.updateMatrixWorld(true); const inv = new T.Matrix4().copy(bos.matrixWorld).invert(); bos.traverse(o => { if (o.isMesh && o.userData.wall) { const a = o.geometry.attributes.position; for (let i = 0; i < a.count; i += 7) { v.fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld).applyMatrix4(inv); pts.push(v.x, v.z); } } }); drawFace(pts); }
const namePlate = plateMesh(11, 5, plateTex.tex); namePlate.position.set(FX(NAMEP.X), 0, FZ(NAMEP.Y) + faceLen / 2); flap.add(namePlate);
const showcase = new T.Group(); { const a = plateMesh(11, 5, plateTex.tex), b = plateMesh(11, 2.6, distTex.tex); a.position.z = -2.2; b.position.z = 2.6; showcase.add(a, b); showcase.scale.setScalar(.001); showcase.visible = false; }
const distPlate = plateMesh(11, 2.6, distTex.tex); showcase.position.set(0, 22, 8); showcase.rotation.x = .62; gift.add(showcase); distPlate.position.set(SX(DISTP.X), 0, SZ(DISTP.Y)); step.add(distPlate);

// lid
const lidPivot = new T.Group(); lidPivot.position.set(0, HB, -BD / 2); gift.add(lidPivot);
const lid = new T.Mesh(new T.BoxGeometry(BW + .4, .5, L + .2), [outerM, outerM, new T.MeshStandardMaterial({ map: lidTop.tex, roughness: .72 }), new T.MeshStandardMaterial({ map: lidIn.tex, roughness: .95 }), outerM, outerM]);
lid.position.set(0, .25, L / 2); lid.castShadow = true; lidPivot.add(lid);
const letterRef = new T.Mesh(new T.PlaneGeometry(28.5, 20.9).rotateX(Math.PI / 2), new T.MeshBasicMaterial({ visible: false })); letterRef.position.set(0, -.3, -.4); lid.add(letterRef);
const CLOSED = Math.asin((HB - HF) / L), OPEN = CLOSED - 108 * Math.PI / 180;
const strapM = new T.MeshStandardMaterial({ color: 0x2c1e16, roughness: .9 }); const straps = [-1, 1].map(sg => { const m = new T.Mesh(new T.BoxGeometry(.9, .06, 1), strapM); gift.add(m); return { m, sg }; });
function updStraps(open) { const a = new T.Vector3(), b = new T.Vector3(); straps.forEach(({ m, sg }) => { a.set(sg * (BW / 2 - .7), HB - 3, -BD / 2 + 6); b.set(sg * (BW / 2 - .55), -.05, 8.5); lidPivot.localToWorld(b); gift.worldToLocal(b); m.visible = open > .6; m.scale.z = a.distanceTo(b); m.position.copy(a).add(b).multiplyScalar(.5); m.lookAt(gift.localToWorld(b.clone())); }); }

/* ---------------- compartment pieces ---------------- */
// incense box
const incTex = ctex(12 * PX, 7 * PX, (x, w, h) => { const s = PX; weave(x, w, h, '#6a4a36'); x.strokeStyle = gold(x, 0, 0, w, h); x.lineWidth = .05 * s; x.strokeRect(.5 * s, .5 * s, w - s, h - s);
  img(x, IMG.logoMark_gold, w / 2, 2.1 * s, 2 * s); goldText(x, 'بخور', w / 2, 4.7 * s, `800 ${1.2 * s}px Cairo`, 1.2 * s); goldText(x, 'إنجازات المستقبل العقارية', w / 2, 5.8 * s, `700 ${.5 * s}px Cairo`, .5 * s); });
const incense = new T.Group(); { const m = new T.Mesh(new T.BoxGeometry(12, 2.4, 7), [outerM, outerM, new T.MeshStandardMaterial({ map: incTex.tex, roughness: .7 }), outerM, outerM, outerM]); m.position.y = 1.2; m.castShadow = true; incense.add(m); }
incense.position.copy(COMP.inc).setY(foamY - 1.2); gift.add(incense);
// oud bottle (lying, cap to the back)
const oudTex = ctex(512, 256, (x, w, h) => { x.fillStyle = '#4a0f14'; x.fillRect(0, 0, w, h); const g = x.createLinearGradient(0, 0, w, 0); for (let i = 0; i <= 8; i++) g.addColorStop(i / 8, i % 2 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.25)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.strokeStyle = '#e3c27a'; x.lineWidth = 2.4; for (let k = 0; k < 4; k++) { const cx = (k + .5) * w / 4; x.beginPath(); x.moveTo(cx, h * .12); x.lineTo(cx, h * .88); x.stroke(); for (let j = 0; j < 6; j++) { const y = h * (.2 + j * .12); x.beginPath(); x.moveTo(cx, y + 10); x.lineTo(cx - 14, y - 4); x.moveTo(cx, y + 10); x.lineTo(cx + 14, y - 4); x.stroke(); } x.beginPath(); x.arc(cx, h * .1, 5, 0, 7); x.fill && (x.fillStyle = '#e3c27a', x.fill()); } });
const oud = new T.Group(); { const body = new T.Mesh(new T.CylinderGeometry(1.05, 1.05, 4.6, 8), new T.MeshPhysicalMaterial({ map: oudTex.tex, roughness: .18, metalness: .1, clearcoat: 1, clearcoatRoughness: .08, envMap: envT, envMapIntensity: .6 })); body.rotation.x = Math.PI / 2; body.position.z = 1.1; body.castShadow = true; oud.add(body);
  const capM = new T.MeshStandardMaterial({ color: 0xe0b85e, metalness: 1, roughness: .2, envMap: envT }); const cap = new T.Mesh(new T.CylinderGeometry(.82, .86, 2.2, 32), capM); cap.rotation.x = Math.PI / 2; cap.position.z = -2.3; cap.castShadow = true; oud.add(cap);
  const dome = new T.Mesh(new T.SphereGeometry(.82, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), capM); dome.rotation.x = -Math.PI / 2; dome.position.z = -3.4; oud.add(dome);
  const neck = new T.Mesh(new T.CylinderGeometry(.9, 1.05, .35, 8), capM); neck.rotation.x = Math.PI / 2; neck.position.z = -1.05; oud.add(neck); }
oud.position.copy(COMP.oud).setY(foamY + .15); gift.add(oud);
// mabkhara — turned walnut puck Ø9.2 with an inset brushed-steel bowl and a laser-burnt logo (concept)
function vnoise(seed) { const R = rng(seed), P = new Float32Array(256 * 256); for (let i = 0; i < P.length; i++) P[i] = R(); const f = t => t * t * (3 - 2 * t);
  return (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = f(x - xi), yf = f(y - yi), g = (a, b) => P[((b & 255) << 8) | (a & 255)]; return lerp(lerp(g(xi, yi), g(xi + 1, yi), xf), lerp(g(xi, yi + 1), g(xi + 1, yi + 1), xf), yf); }; }
function walnutTex(w, h, seed, sx, sy, logo) { return ctex(w, h, (x) => { const n1 = vnoise(seed), n2 = vnoise(seed + 9), im = x.createImageData(w, h), d = im.data;
  const A = [62, 33, 17], B = [98, 57, 31], C = [124, 76, 42];
  for (let y = 0; y < h; y++) for (let X = 0; X < w; X++) { const u = X / w * sx, v = y / h * sy; const warp = n1(u * .6, v * 2.2) * 6 + n2(u * 2.5, v * 9) * .8;
    const ring = .5 + .5 * Math.sin((v * 9 + warp) * Math.PI); const fine = n2(u * 40, v * 3) * .25 + n1(u * 120, v * 1.5) * .12; let t = clamp(.35 + Math.pow(ring, 3) * .45 + fine - .1, 0, 1);
    const c0 = t < .5 ? A.map((a, i) => lerp(a, B[i], t * 2)) : B.map((b, i) => lerp(b, C[i], (t - .5) * 2)); const k = (y * w + X) * 4, pore = n1(u * 300, v * 60) > .82 ? .78 : 1;
    d[k] = c0[0] * pore; d[k + 1] = c0[1] * pore; d[k + 2] = c0[2] * pore; d[k + 3] = 255; }
  x.putImageData(im, 0, 0);
  if (logo && IMG.logoMark_gold) { const o = document.createElement('canvas'); o.width = o.height = 256; const q = o.getContext('2d'); img(q, IMG.logoMark_gold, 128, 118, 170); q.font = '800 30px Cairo'; q.textAlign = 'center'; q.fillStyle = '#000'; q.fillText('INJAZAT', 128, 232); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#1c0b03'; q.fillRect(0, 0, 256, 256);
    x.globalAlpha = .82; const sz = h * .7; x.filter = 'blur(.6px)'; x.drawImage(o, logo * w - sz / 2, h * .14, sz, sz); x.filter = 'none'; x.globalAlpha = 1; } }); }
const woodSide = walnutTex(1536, 192, 77, 10, 1.2, .5), woodTop = walnutTex(768, 768, 91, 1, 2.2, 0);
const steelTex = ctex(64, 1024, (x, w, h) => { const R = rng(5); for (let y = 0; y < h; y++) { const v = 200 + R() * 40; x.fillStyle = `rgb(${v},${v + 2},${v + 5})`; x.fillRect(0, y, w, 1); } });
const mab = new T.Group(); { const woodM = (t) => new T.MeshPhysicalMaterial({ map: t, roughness: .5, clearcoat: .55, clearcoatRoughness: .35, envMap: envT, envMapIntensity: .35 });
  const H = 3.0, R0 = 4.6, Ri = 3.25;
  const side = new T.Mesh(new T.LatheGeometry([[R0 - .12, 0], [R0 - .02, .08], [R0, .3], [R0, H - .5], [R0 - .04, H - .26], [R0 - .16, H - .08], [R0 - .34, H]].map(([r, y]) => new T.Vector2(r, y)), 160, Math.PI, Math.PI * 2), woodM(woodSide.tex)); side.castShadow = true; mab.add(side);
  const top = new T.Mesh(new T.RingGeometry(Ri + .12, R0 - .33, 128, 2).rotateX(-Math.PI / 2), woodM(woodTop.tex)); top.position.y = H; mab.add(top);
  const bev = new T.Mesh(new T.LatheGeometry([[Ri + .12, H], [Ri + .02, H - .1], [Ri, H - .25]].map(([r, y]) => new T.Vector2(r, y)), 128), woodM(woodTop.tex)); mab.add(bev);
  const steel = new T.MeshStandardMaterial({ map: steelTex.tex, color: 0xffffff, metalness: .92, roughness: .2, envMap: envT, envMapIntensity: 1.25, side: T.DoubleSide });
  const bowl = new T.Mesh(new T.SphereGeometry(Ri, 128, 48, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), steel); bowl.scale.y = .42; bowl.position.y = H - .22; mab.add(bowl);
  const lip = new T.Mesh(new T.TorusGeometry(Ri, .07, 12, 160), new T.MeshStandardMaterial({ color: 0xe9ecef, metalness: 1, roughness: .1, envMap: envT })); lip.rotation.x = Math.PI / 2; lip.position.y = H - .2; mab.add(lip);
  const coal = new T.Mesh(new T.CylinderGeometry(1.15, 1.2, .35, 32), new T.MeshStandardMaterial({ color: 0x1a1612, roughness: 1 })); coal.position.y = H - 1.4; mab.add(coal); coal.visible = false; }
mab.position.copy(COMP.mab).setY(foamY - 1.2); gift.add(mab);

/* ---------------- land passport ---------------- */
const PW = 8.8, PH = 12.5;
const passCover = ctex(Math.round(PW * 90), Math.round(PH * 90), (x, w, h) => { const s = 90; leatherP(x, w, h, '#432a1e', 91); x.strokeStyle = gold(x, 0, 0, w, h); x.lineWidth = .05 * s; rrect(x, .5 * s, .5 * s, w - s, h - s, .45 * s); x.stroke();
  img(x, IMG.logoMark_gold, w / 2, 3.5 * s, 3.4 * s); goldText(x, 'إنجازات المستقبل العقارية', w / 2, 5.75 * s, `700 ${.38 * s}px Cairo`, .38 * s);
  goldText(x, 'جواز الأرض الذكي', w / 2, 8.4 * s, `700 ${.78 * s}px Cairo`, .78 * s); x.save(); x.direction = 'ltr'; goldText(x, 'L A N D    P A S S P O R T', w / 2, 9.15 * s, `600 ${.3 * s}px Cairo`, .3 * s); x.restore();
  x.strokeStyle = GOLDL; x.lineWidth = .05 * s; rrect(x, w / 2 - .55 * s, 10.6 * s, 1.1 * s, .7 * s, .1 * s); x.stroke(); x.beginPath(); x.arc(w / 2, 10.95 * s, .2 * s, 0, 7); x.stroke(); x.beginPath(); x.moveTo(w / 2 - .55 * s, 10.95 * s); x.lineTo(w / 2 - .2 * s, 10.95 * s); x.moveTo(w / 2 + .2 * s, 10.95 * s); x.lineTo(w / 2 + .55 * s, 10.95 * s); x.stroke(); });
function paper(x, w, h, s) { x.fillStyle = '#e6d2a6'; x.fillRect(0, 0, w, h); const R = rng(17); for (let i = 0; i < 5000; i++) { x.fillStyle = `rgba(150,110,60,${R() * .07})`; x.fillRect(R() * w, R() * h, 2, 2); }
  x.strokeStyle = 'rgba(190,150,90,.22)'; x.lineWidth = 1.2; for (let k = 0; k < 18; k++) { x.beginPath(); for (let X = 0; X <= w; X += 6) x.lineTo(X, (k + .5) * h / 18 + Math.sin(X * .035 + k) * 6); x.stroke(); }
  x.strokeStyle = '#b8914a'; x.lineWidth = .04 * s; rrect(x, .4 * s, .4 * s, w - .8 * s, h - .8 * s, .3 * s); x.stroke(); rrect(x, .55 * s, .55 * s, w - 1.1 * s, h - 1.1 * s, .25 * s); x.stroke();
  x.fillStyle = '#c09a50'; [[.4, .4], [w / s - .4, .4], [.4, h / s - .4], [w / s - .4, h / s - .4]].forEach(([a, b]) => { x.save(); x.translate(a * s, b * s); x.rotate(Math.PI / 4); x.fillRect(-.14 * s, -.14 * s, .28 * s, .28 * s); x.restore(); }); }
const passInfo = ctex(Math.round(PW * 80), Math.round(PH * 80), (x, w, h) => { const s = 80; paper(x, w, h, s); const cx = w / 2;
  img(x, IMG.logoMark_gold, cx, 1.65 * s, 1.5 * s); x.textAlign = 'center'; x.fillStyle = '#3b2a1e'; x.font = `800 ${.68 * s}px Cairo`; x.fillText('جواز الأرض الذكي', cx, 3.4 * s);
  x.save(); x.direction = 'ltr'; x.fillStyle = '#b08840'; x.font = `600 ${.2 * s}px Cairo`; x.fillText('L A N D   P A S S P O R T', cx, 3.8 * s); x.restore();
  x.fillStyle = '#b8914a'; x.fillRect(cx - 2.4 * s, 4.2 * s, 2 * s, .02 * s); x.fillRect(cx + .4 * s, 4.2 * s, 2 * s, .02 * s);
  const field = (lbl, val, X, Y, W, big) => { x.textAlign = 'right'; x.fillStyle = '#7a5418'; x.font = `700 ${.28 * s}px Cairo`; x.fillText(lbl, X, Y); x.fillStyle = '#1e140c'; x.font = `800 ${(big ? .56 : .42) * s}px Cairo`; x.fillText(val, X, Y + (big ? .62 : .5) * s); x.fillStyle = 'rgba(160,120,60,.35)'; x.fillRect(X - W, Y + (big ? .82 : .7) * s, W, .02 * s); };
  const R0 = w - 1.0 * s; field('اسم المالك', 'عبدالله عيد', R0, 5.0 * s, 6.8 * s, true);
  field('المشروع', 'منتجع النور 05', R0, 6.65 * s, 3.2 * s); field('الموقع', 'إلياش، سراييفو', R0 - 3.5 * s, 6.65 * s, 3.2 * s);
  field('المساحة', '400 متر مربع', R0, 8.05 * s, 3.2 * s); field('تاريخ التملّك', '2026 / 12 / 01', R0 - 3.5 * s, 8.05 * s, 3.2 * s);
  x.strokeStyle = '#b8914a'; x.lineWidth = .04 * s; x.beginPath(); x.arc(cx, 10.25 * s, .95 * s, 0, 7); x.stroke(); x.textAlign = 'center'; x.fillStyle = '#2e2017'; x.font = `800 ${.85 * s}px Cairo`; x.fillText('15', cx, 10.4 * s); x.fillStyle = '#a07a38'; x.font = `700 ${.22 * s}px Cairo`; x.fillText('رقم الأرض', cx, 10.75 * s);
  x.fillStyle = '#8a6a40'; x.font = `600 ${.26 * s}px Cairo`; x.fillText('إنجازات المستقبل العقارية', cx, 11.75 * s); });
const passPlan = ctex(Math.round(PW * 80), Math.round(PH * 80), (x, w, h) => { const s = 80; paper(x, w, h, s); const cx = w / 2;
  x.textAlign = 'center'; x.fillStyle = '#3b2a1e'; x.font = `800 ${.52 * s}px Cairo`; x.fillText('مخطط الأرض', cx, 1.6 * s); x.fillStyle = '#b8914a'; x.fillRect(cx - 1.6 * s, 1.85 * s, 3.2 * s, .02 * s);
  x.textAlign = 'right'; x.font = `600 ${.26 * s}px Cairo`; x.fillStyle = '#3b2a1e'; x.fillText('أرضك', w - 1.5 * s, 2.75 * s); x.fillText('أراضي المشروع', w - 1.5 * s, 3.2 * s);
  x.fillStyle = '#d92b2b'; x.fillRect(w - 1.35 * s, 2.55 * s, .28 * s, .22 * s); x.fillStyle = '#5f7a3a'; x.fillRect(w - 1.35 * s, 3.0 * s, .28 * s, .22 * s);
  if (PLOTS) { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; PLOTS.plots.forEach(p => p.poly.forEach(([a, b]) => { x0 = Math.min(x0, a); x1 = Math.max(x1, a); z0 = Math.min(z0, b); z1 = Math.max(z1, b); }));
    const ax = PLOTS.axis, ang = -Math.atan2(ax[1], ax[0]); const cxm = (x0 + x1) / 2, czm = (z0 + z1) / 2;
    const tr = ([a, b]) => { const dx = a - cxm, dz = b - czm; return [dx * Math.cos(ang) - dz * Math.sin(ang), dx * Math.sin(ang) + dz * Math.cos(ang)]; };
    let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9; PLOTS.plots.forEach(p => p.poly.forEach(q => { const [u, v] = tr(q); u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); }));
    const k = Math.min(6.6 * s / (u1 - u0), 3.6 * s / (v1 - v0)), ox = cx, oy = 5.9 * s; const P = q => { const [u, v] = tr(q); return [ox - (u - (u0 + u1) / 2) * k, oy - (v - (v0 + v1) / 2) * k]; };
    PLOTS.outlines.forEach(o => { x.beginPath(); o.forEach((q, i) => { const [a, b] = P(q); i ? x.lineTo(a, b) : x.moveTo(a, b); }); x.closePath(); x.strokeStyle = '#4a3020'; x.lineWidth = .16 * s; x.stroke(); });
    PLOTS.plots.forEach(p => { x.beginPath(); p.poly.forEach((q, i) => { const [a, b] = P(q); i ? x.lineTo(a, b) : x.moveTo(a, b); }); x.closePath(); x.fillStyle = p.n === 15 ? '#d11f1f' : '#5f7a3a'; x.fill(); x.strokeStyle = '#c2a060'; x.lineWidth = .025 * s; x.stroke(); }); }
  x.fillStyle = 'rgba(255,255,255,.35)'; rrect(x, cx - 1.25 * s, 8.6 * s, 2.5 * s, 2.5 * s, .15 * s); x.fill(); x.strokeStyle = '#c2a060'; x.lineWidth = .03 * s; x.stroke();
  if (IMG.qr) x.drawImage(IMG.qr, cx - 1.08 * s, 8.77 * s, 2.16 * s, 2.16 * s);
  x.textAlign = 'center'; x.fillStyle = '#7a5418'; x.font = `700 ${.36 * s}px Cairo`; x.textBaseline = 'middle'; x.fillText('امسح الرمز… وسافر إلى أرضك', cx, 11.525 * s); x.textBaseline = 'alphabetic'; });
const pageM = new T.MeshStandardMaterial({ color: 0xf0e2c4, roughness: .9 });
const coverEdge = new T.MeshStandardMaterial({ color: 0x4a3226, roughness: .8 });
const passport = new T.Group(); // origin = center of the closed passport, bottom face at y=0
const pBack = new T.Mesh(new T.BoxGeometry(PW, .1, PH), [coverEdge, coverEdge, new T.MeshStandardMaterial({ map: passPlan.tex, roughness: .85, color: 0xd2c4ae }), new T.MeshStandardMaterial({ map: passCover.tex, roughness: .7 }), coverEdge, coverEdge]); pBack.position.y = .05; pBack.castShadow = true; passport.add(pBack);
const pBlock = new T.Mesh(new T.BoxGeometry(PW - .25, .3, PH - .25), [pageM, pageM, new T.MeshStandardMaterial({ map: passPlan.tex, roughness: .85, color: 0xd2c4ae }), pageM, pageM, pageM]); pBlock.position.y = .25; passport.add(pBlock);
const coverHinge = new T.Group(); coverHinge.position.set(PW / 2, .45, 0); passport.add(coverHinge);
const pCover = new T.Mesh(new T.BoxGeometry(PW, .1, PH), [coverEdge, coverEdge, new T.MeshStandardMaterial({ map: passCover.tex, roughness: .62 }), new T.MeshStandardMaterial({ map: passInfo.tex, roughness: .85, color: 0xd2c4ae }), coverEdge, coverEdge]); pCover.position.set(-PW / 2, 0, 0); pCover.castShadow = true; coverHinge.add(pCover);
// flip the inside page so it reads correctly when the cover opens

{ const uv = pCover.geometry.attributes.uv; for (let i = 12; i < 16; i++) { uv.setY(i, 1 - uv.getY(i)); uv.setX(i, 1 - uv.getX(i)); } uv.needsUpdate = true; }
gift.add(passport);
const PASS_HOME = new T.Vector3(SX(PAS.X), yS - .2, SZ(PAS.Y) + (zF + zR) / 2);
const PASS_FLOAT = new T.Vector3(-1, 21, 13);
const QR_LOCAL = new T.Vector3(0, .41, (8.6 + 1.25) - PH / 2); // on the left page (block top)
// sparkles
const spark = (() => { const n = 160, p = new Float32Array(n * 3), seeds = []; const r = rng(12); for (let i = 0; i < n; i++) seeds.push([r() * 6.28, r() * 3.14, 4 + r() * 10, r()]);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); const tex = ctex(64, 64, (x) => { const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,240,200,1)'); gr.addColorStop(.3, 'rgba(255,210,130,.6)'); gr.addColorStop(1, 'rgba(255,200,120,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); });
  const m = new T.Points(g, new T.PointsMaterial({ map: tex.tex, size: .55, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending })); gift.add(m); return { m, seeds, g }; })();
const halo = new T.Sprite(new T.SpriteMaterial({ map: ctex(256, 256, (x) => { const gr = x.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(255,215,140,.55)'); gr.addColorStop(.45, 'rgba(255,190,100,.16)'); gr.addColorStop(1, 'rgba(255,190,100,0)'); x.fillStyle = gr; x.fillRect(0, 0, 256, 256); }).tex, transparent: true, depthWrite: false, opacity: 0, blending: T.AdditiveBlending })); halo.scale.set(34, 34, 1); gift.add(halo);
const rays = new T.Sprite(new T.SpriteMaterial({ map: ctex(512, 512, (x) => { x.translate(256, 256); for (let i = 0; i < 28; i++) { x.rotate(Math.PI * 2 / 28); const g = x.createLinearGradient(0, 0, 250, 0); g.addColorStop(0, 'rgba(255,225,160,.55)'); g.addColorStop(1, 'rgba(255,200,120,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(0, 0); x.lineTo(250, -(i % 2 ? 9 : 18)); x.lineTo(250, i % 2 ? 9 : 18); x.closePath(); x.fill(); } }).tex, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending })); rays.scale.set(46, 46, 1); gift.add(rays);
setBar(92);

/* ---------------- slides ---------------- */
const wp = (o, v) => { o.updateMatrixWorld(true); return o.localToWorld(v ? v.clone() : new T.Vector3()); };
const S = [
  { lid: 0, flap: 0, pass: 0, fit: () => [gift], c: new T.Vector3(0, 5.5, 0), k: .9, th: .62, ph: 1.0, auto: .09 },
  { lid: 0, flap: 0, pass: 0, fit: () => [lid], k: .78, th: .1, ph: .5 },
  { lid: 1, flap: 0, pass: 0, fit: () => [lid], k: .6, th: 0, ph: 1.3 },
  { lid: 1, flap: 0, pass: 0, fit: () => [namePlate], k: .8, th: 0, ph: .58, swing: .3 },
  { lid: 1, flap: 0, pass: 0, fit: () => [bos], k: 1.0, th: .1, ph: .7 },
  { lid: 1, flap: 1, pass: 0, fit: () => [incense], k: 1.1, th: -.2, ph: .72 },
  { lid: 1, flap: 1, pass: 0, fit: () => [oud], k: 1.35, th: .15, ph: .7 },
  { lid: 1, flap: 1, pass: 0, fit: () => [mab], k: 1.15, th: .1, ph: .72 },
  { lid: 1, flap: 0, pass: 0, fit: () => [route, distPlate], k: .95, th: .2, ph: .78 },
  { lid: 1, flap: 0, pass: 1, open: 0, fit: () => [passport], k: 1.3, th: 0, ph: .95 },
  { lid: 1, flap: 0, pass: 1, open: 1, fit: () => [passport], k: .95, th: 0, ph: .95 },
  { lid: 1, flap: 0, pass: 1, open: 1, fit: () => [passport], k: .9, th: .45, ph: .9, auto: .1 },
  { lid: 1, flap: 0, pass: 1, open: 1, scan: 1, cam: () => ({ t: wp(passport, QR_LOCAL), r: 13, th: 0, ph: .95 }) },
  { lid: 0, flap: 0, pass: 0, open: 0, fit: () => [gift], c: new T.Vector3(0, 5.5, 0), k: .9, th: .62, ph: 1.0, auto: .09 },
];
const _bx = new T.Box3(), _sp = new T.Sphere(); let freeTop = 0, freeBot = 0;
function measure() { const c = document.querySelector('.slide.on .card'); const H = innerHeight; freeTop = 12; let fb = H - 90; if (c) { const r = c.getBoundingClientRect(); if (r.height > 20 && r.top > H * .3) fb = r.top - 10; } freeBot = innerWidth > innerHeight ? H - 20 : fb; }
function fitGoal(s) { if (s.cam) return s.cam(); _bx.makeEmpty(); s.fit().forEach(o => { o.updateMatrixWorld(true); _bx.expandByObject(o); }); _bx.getBoundingSphere(_sp);
  const t = s.c ? s.c.clone() : _sp.center.clone(); if (s.up) t.y += s.up * .3, t.z -= s.up; const rad = _sp.radius * s.k + (s.up || 0);
  const H = innerHeight, W = innerWidth, A = Math.max(120, freeBot - freeTop), half = camera.fov * Math.PI / 360;
  const tv = Math.tan(half) * A / H, wFrac = W > H ? .55 : .94, thz = Math.tan(half) * camera.aspect * wFrac; const ang = Math.atan(Math.min(tv, thz));
  return { t, r: rad / Math.sin(ang), th: s.th, ph: s.ph }; }
const N = S.length;
$('#prog').innerHTML = S.map(() => '<i></i>').join('');
const slides = [...document.querySelectorAll('.slide')];
let cur = -1, enterT = 0;
const st = { lid: 0, flap: 0, pass: 0, open: 0, show: 0 };
const cam = { t: new T.Vector3(0, 6, 0), r: 140, th: 1.2, ph: 1.2 }; let goal = null; let autoTh = 0;
let scanTimers = [];
function go(i) { i = clamp(i, 0, N - 1); if (i === cur) return; const from = cur; cur = i; enterT = performance.now(); uTh = 0; uPh = 0;
  slides.forEach(s => s.classList.toggle('on', +s.dataset.i === i)); measure();
  [...$('#prog').children].forEach((e, k) => { e.className = k < i ? 'on' : k === i ? 'cur' : ''; });
  $('#bPrev').disabled = i === 0; $('#bNext').disabled = i === N - 1;
  autoTh = 0; document.body.classList.toggle('pass', i >= 9 && i <= 11);
  scanTimers.forEach(clearTimeout); scanTimers = []; document.body.classList.remove('scan', 'scanned', 'web');
  if (S[i].scan) { const f = $('#webF'); if (!f.getAttribute('src')) f.src = 'land/index.html?v=' + Date.now(); scanTimers.push(setTimeout(() => document.body.classList.add('scan'), 1100), setTimeout(() => document.body.classList.add('scanned'), 2400), setTimeout(() => { document.body.classList.remove('scan', 'scanned'); document.body.classList.add('web'); }, 3400)); }
  if (i === 9 && from < 9) burstT = performance.now();
}
let burstT = -1; let uTh = 0, uPh = 0, drag = null;
canvas.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY }; try { canvas.setPointerCapture(e.pointerId); } catch (_) { } });
canvas.addEventListener('pointermove', e => { if (!drag) return; uTh -= (e.clientX - drag.x) * .009; uPh -= (e.clientY - drag.y) * .006; drag = { x: e.clientX, y: e.clientY }; });
addEventListener('pointerup', () => drag = null); addEventListener('pointercancel', () => drag = null);
$('#bNext').addEventListener('click', () => go(cur + 1)); $('#bPrev').addEventListener('click', () => go(cur - 1));
addEventListener('keydown', e => { if (e.key === 'ArrowLeft') go(cur + 1); if (e.key === 'ArrowRight') go(cur - 1); });

/* ---------------- loop ---------------- */
function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; const portrait = h > w; camera.fov = portrait ? 42 : 30; camera.updateProjectionMatrix(); }
addEventListener('resize', () => { resize(); measure(); }); resize();
const tmp = new T.Vector3(), q0 = new T.Quaternion(), q1 = new T.Quaternion();
const FLOAT_Q = new T.Quaternion().setFromEuler(new T.Euler(.95 - Math.PI / 2 + Math.PI / 2 * 0, 0, 0));
let last = performance.now();
function frame(now) { const dt = Math.min(.05, (now - last) / 1000); last = now; const s = S[cur];
  const k = r => 1 - Math.exp(-dt * r);
  st.lid += ((s.lid) - st.lid) * k(2.2); st.flap += (s.flap - st.flap) * k(2.4); st.pass += (s.pass - st.pass) * k(2.2); st.open += ((s.open || 0) - st.open) * k(2.4); st.show += ((s.show || 0) - st.show) * k(3);
  showcase.visible = st.show > .01; showcase.scale.setScalar(2.3 * Math.max(.001, ease(clamp(st.show, 0, 1))));
  rays.material.opacity += ((cur === 9 ? .55 : 0) - rays.material.opacity) * k(2.5); rays.position.copy(halo.position).add(tmp.set(0, 0, -1.5)); rays.material.rotation = now / 7000;
  lidPivot.rotation.x = lerp(CLOSED, OPEN, ease(clamp(st.lid, 0, 1))); updStraps(st.lid);
  flapPivot.rotation.x = -66 * Math.PI / 180 * ease(clamp(st.flap, 0, 1));
  // passport: from its recess to a floating pose facing the viewer
  const pe = ease(clamp(st.pass, 0, 1)); const lift = Math.sin(Math.PI * clamp(st.pass, 0, 1)) * 4;
  passport.position.lerpVectors(PASS_HOME, PASS_FLOAT, pe); passport.position.y += lift; passport.position.x -= PW / 2 * ease(clamp(st.open, 0, 1));
  { const bt = burstT > 0 ? (now - burstT) / 1000 : 9; const sp = 0; passport.rotation.set(lerp(0, .62, pe), sp, lerp(0, -.04, pe)); } passport.position.y += Math.sin(now / 900) * .25 * pe;
  coverHinge.rotation.z = -Math.PI * ease(clamp(st.open, 0, 1)) * .985;
  // fx
  const pf = cur >= 9 && cur <= 11 ? 1 : 0; warm.intensity += (pf * 1.0 - warm.intensity) * k(2); warm.position.copy(passport.position).add(tmp.set(0, 9, 8));
  halo.material.opacity += ((pf ? .3 : 0) - halo.material.opacity) * k(2); halo.position.copy(passport.position).add(tmp.set(PW / 2 * ease(st.open), 0, -2));
  { const bt = burstT > 0 ? (now - burstT) / 1000 : 9; const a = spark.g.attributes.position; const on = pf ? 1 : 0; spark.m.material.opacity += (on * (bt < 3.5 ? 1 : .55) - spark.m.material.opacity) * k(3);
    spark.seeds.forEach((sd, i) => { const tt = (now / 1000 * .25 + sd[3]) % 1; const R = sd[2] * (bt < 2.5 ? ease(clamp(bt / 1.6, 0, 1)) : 1) * (.6 + .4 * tt); const a1 = sd[0] + now / 4000, a2 = sd[1];
      a.setXYZ(i, halo.position.x + Math.cos(a1) * Math.sin(a2) * R, halo.position.y + Math.cos(a2) * R * .6 + tt * 3, halo.position.z + Math.sin(a1) * Math.sin(a2) * R * .5); }); a.needsUpdate = true; }
  // camera
  if ((now | 0) % 4 === 0 || !freeBot) measure(); goal = fitGoal(s); if (s.auto && !drag) autoTh += dt * s.auto;
  const kc = k(cur === 0 && now - enterT < 3000 ? 1.1 : 2.1);
  cam.t.lerp(goal.t, kc); cam.r += (goal.r - cam.r) * kc; const gph = clamp(goal.ph + uPh, .12, 1.52); uPh = gph - goal.ph; const kd = drag ? k(14) : kc; const sw = s.swing ? Math.sin((now - enterT) / 2600) * s.swing : 0; cam.th += (goal.th + autoTh + sw + uTh - cam.th) * kd; cam.ph += (gph - cam.ph) * kd;
  camera.position.set(cam.t.x + cam.r * Math.sin(cam.ph) * Math.sin(cam.th), cam.t.y + cam.r * Math.cos(cam.ph), cam.t.z + cam.r * Math.sin(cam.ph) * Math.cos(cam.th)); camera.lookAt(cam.t);
  const portrait = innerHeight > innerWidth; if (portrait) camera.setViewOffset(innerWidth, innerHeight, 0, S[cur].scan ? 0 : innerHeight / 2 - (freeTop + freeBot) / 2, innerWidth, innerHeight); else camera.setViewOffset(innerWidth, innerHeight, -innerWidth * .2, 0, innerWidth, innerHeight);
  if (S[cur].scan) { const vf = document.querySelector('#scan .vf'); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; [[-1.3, -1.3], [1.3, -1.3], [-1.3, 1.3], [1.3, 1.3]].forEach(([a, b]) => { const v = passport.localToWorld(QR_LOCAL.clone().add(new T.Vector3(a, 0, b))).project(camera); const X = (v.x + 1) / 2 * innerWidth, Y = (1 - v.y) / 2 * innerHeight; x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); });
    const sz = Math.max(x1 - x0, y1 - y0) + 24, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2; Object.assign(vf.style, { left: (cx - sz / 2) + 'px', top: (cy - sz / 2) + 'px', width: sz + 'px', height: sz + 'px' }); }
  if (!document.body.classList.contains('web')) renderer.render(scene, camera); requestAnimationFrame(frame); }
go(0); goal = fitGoal(S[0]); cam.t.copy(goal.t); setBar(100);
requestAnimationFrame(t => { last = t; frame(t); });
setTimeout(() => $('#loader').classList.add('done'), 400);
window.__go = go; window.__st = st;
})().catch(e => { console.error(e); const t = document.getElementById('lTxt'); if (t) t.textContent = 'تعذّر التحميل، حدّث الصفحة'; });
