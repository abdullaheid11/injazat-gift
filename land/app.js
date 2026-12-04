{
/* ============ بيانات المشروع (تُدار من منصة إنجازات) ============ */
const PROJECT = {
  name: 'منتجع النور 05', place: 'إلياش · سراييفو، البوسنة', short: 'إلياش · سراييفو',
  client: '',                       // اسم العميل من الرابط ?c=
  km: 25.5, min: 28,                  // من المطار (بيانات المشروع)
  // من منشور إنجازات (فبراير 2025) — يتحدث من المنصة
  prices: { cash: 5250, orig: 6500, reg: 380, deposit: 100, holdDays: 1 },
  priceIn: { KWD: 5250, SAR: 64000, AED: 63000, QAR: 62500, BHD: 6450, OMR: 6600, USD: 17100 },
  origIn: { KWD: 6500, SAR: 79250, AED: 78000, QAR: 77400, BHD: 7990, OMR: 8170, USD: 21170 },
  cur: { KWD: 'د.ك', SAR: 'ر.س', AED: 'د.إ', QAR: 'ر.ق', BHD: 'د.ب', OMR: 'ر.ع', USD: '$' },
  features: [
    { i: 'plane', t: '25.5 كم من مطار سراييفو', s: 'حوالي 28 دقيقة بالسيارة' },
    { i: 'mount', t: 'أراضٍ مرتفعة ومطلة', s: 'على تلة تطل على وادي إلياش' },
    { i: 'tree', t: 'وسط الطبيعة', s: 'غابات وبساتين من كل الجهات' },
    { i: 'road', t: 'شارع داخلي دائري', s: 'كل قطعة على شارع' },
    { i: 'road', t: `آخر ${GEO.gravelM} م طريق رملي ممهد`, s: 'تسلكه السيارات العادية حتى مدخل الأرض' },
    { i: 'grid', t: '33 قطعة فقط', s: 'مساحة القطعة من 400 إلى 442 م²' },
  ],
  // حالة تجريبية — تتحدث من المنصة
  available: [4, 7, 9, 10, 15, 18, 21, 22, 25, 27, 31, 33], reserved: [12, 20, 28],
  wa: '96522459134', tel: '+96522459134',
  lat: 43.9810, lon: 18.2700,
  owner: 'عبدالله عيد', plot: 15, area: 400, date: '2026 / 12 / 01',
  links: { land: 'https://maps.app.goo.gl/P6QJyAn7riHhVvts7', kw: 'https://maps.app.goo.gl/kkgkQc8KgAjhMFq48', ba: 'https://www.google.com/maps/search/?api=1&query=Sarajevo+International+Airport' },
};
// بطاقة لكل مقطع من الطريق + مدة ظهوره بالثواني
const SEG_FX = [
  { i: 'plane', t: 'الانطلاق من مطار سراييفو', s: 'شارع كورت شورك أمام المطار مباشرة', dur: 6 },
  { i: 'road', t: 'الدخول إلى الطريق السريع', s: 'دوّار واحد ثم الأوتوستراد', dur: 3.6 },
  { i: 'clock', t: '18 كم على الطريق السريع A1', s: 'أطول جزء من الرحلة وأكثرها راحة', dur: 16 },
  { i: 'pin', t: 'مخرج إلياش', s: 'المتبقي أقل من 4 كم', dur: 5 },
  { i: 'road', t: 'طرق القرية المعبّدة', s: 'آخر 2 كم بين المنازل', dur: 7 },
  { i: 'mount', t: 'طريق رملي ممهد', s: `${GEO.gravelM} م فقط · صالح لجميع السيارات`, dur: 9 },
];
const SEGS = GEO.segs.map((g, i) => ({ ...g, ...SEG_FX[i] }));
const SEG_T = [0]; SEGS.forEach(g => SEG_T.push(SEG_T[SEG_T.length - 1] + g.dur));
const ALT = { local: 520, main: 600, motorway: 820, regional: 560, village: 430, dirt: 300 };

/* ============ أدوات ============ */
const $ = s => document.querySelector(s);
const params = new URLSearchParams(location.hash.length > 1 ? location.hash.slice(1) : location.search);
PROJECT.client = params.get('c') || '';
const mobile = matchMedia('(pointer:coarse)').matches || innerWidth < 760;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const G = GEO;
const dec = (s, T) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new T(u.buffer); };
const HB = dec(G.HB, Uint16Array), HN = dec(G.HN, Uint16Array), HC = dec(G.HC, Uint16Array);
const RT = dec(G.ROUTE, Float32Array), TR = dec(G.TREES, Float32Array);
const ic = n => `<svg class="ic"><use href="#i-${n}"/></svg>`;
const fmt = n => Math.round(n).toLocaleString('en-US');
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.remove('off'); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.add('off'), 2200); };

['sLogo', 'tLogo', 'iLogo'].forEach(id => $('#' + id).src = MEDIA.logo);
if (PROJECT.client) $('#iHi').textContent = `مرحباً ${PROJECT.client}، هذا عرض خاص لك`;

/* ============ الارتفاعات ============ */
const toG = (x, z) => { const lon = G.lon0 + x / G.kx, lat = G.lat0 - z / G.kz; return [(lon + 180) / 360, (1 - Math.asinh(Math.tan(lat * Math.PI / 180)) / Math.PI) / 2]; };
const toL = (gx, gy) => { const lon = gx * 360 - 180, lat = Math.atan(Math.sinh(Math.PI * (1 - 2 * gy))) * 180 / Math.PI; return [(lon - G.lon0) * G.kx, -(lat - G.lat0) * G.kz]; };
const llToL = (lat, lon) => [(lon - G.lon0) * G.kx, -(lat - G.lat0) * G.kz];
function sampleGrid(g, A, fx, fz) {
  if (fx < 0 || fz < 0 || fx > g.cols - 1 || fz > g.rows - 1) return null;
  const x0 = Math.min(g.cols - 2, fx | 0), z0 = Math.min(g.rows - 2, fz | 0), ax = fx - x0, az = fz - z0, i = z0 * g.cols + x0;
  return g.hmin + ((A[i] * (1 - ax) + A[i + 1] * ax) * (1 - az) + (A[i + g.cols] * (1 - ax) + A[i + g.cols + 1] * ax) * az) / 10;
}
const rectH = (g, A, x, z) => sampleGrid(g, A, (x - g.x0) / (g.x1 - g.x0) * (g.cols - 1), (z - g.z0) / (g.z1 - g.z0) * (g.rows - 1));
function bigH(x, z) { const b = G.big, [gx, gy] = toG(x, z); const v = sampleGrid(b, HB, (gx - b.gx0) / (b.gx1 - b.gx0) * (b.cols - 1), (gy - b.gy0) / (b.gy1 - b.gy0) * (b.rows - 1)); return v ?? 450; }
const H = (x, z) => rectH(G.core, HC, x, z) ?? rectH(G.near, HN, x, z) ?? bigH(x, z);
const inside = (g, x, z, m) => x > g.x0 + m && x < g.x1 - m && z > g.z0 + m && z < g.z1 - m;

/* ============ المشهد ============ */
const canvas = $('#gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: !mobile, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.75 : 2));
renderer.useLegacyLights = true;
const maxTex = renderer.capabilities.maxTextureSize;
const scene = new THREE.Scene();
const HAZE = 0xcdd8e2;
scene.fog = new THREE.FogExp2(HAZE, 0.000045);
const camera = new THREE.PerspectiveCamera(55, 1, 2, 90000);
const sunDir = new THREE.Vector3(-0.55, 0.62, 0.55).normalize();
scene.add(new THREE.HemisphereLight(0xffffff, 0x6e7f6a, 0.92));
const sun = new THREE.DirectionalLight(0xfff0d8, 0.42); sun.position.copy(sunDir); scene.add(sun);

const sky = new THREE.Mesh(new THREE.SphereGeometry(80000, 32, 16), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { sun: { value: sunDir } },
  vertexShader: 'varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=p.xyww;}',
  fragmentShader: 'varying vec3 vD;uniform vec3 sun;void main(){vec3 d=normalize(vD);float h=max(d.y,0.);vec3 hor=vec3(.804,.847,.886),top=vec3(.36,.56,.84);vec3 c=mix(hor,top,pow(h,.5));float s=max(dot(d,sun),0.);c+=vec3(1.,.86,.62)*(pow(s,600.)*1.6+pow(s,10.)*.18);gl_FragColor=vec4(c,1.);}'
}));
scene.add(sky);

function indices(cols, rows) {
  const ix = new Uint32Array((cols - 1) * (rows - 1) * 6); let k = 0;
  for (let j = 0; j < rows - 1; j++) for (let i = 0; i < cols - 1; i++) { const a = j * cols + i, b = a + 1, c = a + cols, d = c + 1; ix[k++] = a; ix[k++] = c; ix[k++] = b; ix[k++] = b; ix[k++] = c; ix[k++] = d; }
  return new THREE.BufferAttribute(ix, 1);
}
function fadeMat(tex, edge) {
  const m = new THREE.MeshLambertMaterial({ map: tex });
  if (edge) m.onBeforeCompile = s => {
    s.fragmentShader = s.fragmentShader.replace('void main() {', 'void main() {').replace('#include <clipping_planes_fragment>',
      `#include <clipping_planes_fragment>
      float e_=min(min(vMapUv.x,1.-vMapUv.x),min(vMapUv.y,1.-vMapUv.y));
      if(e_<${edge.toFixed(4)}){float r_=fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.9898,78.233)))*43758.5453);if(r_>e_/${edge.toFixed(4)})discard;}`);
  };
  return m;
}
function rectMesh(g, A, tex, edge, sink) {
  const n = g.cols * g.rows, pos = new Float32Array(n * 3), uv = new Float32Array(n * 2);
  for (let j = 0; j < g.rows; j++) for (let i = 0; i < g.cols; i++) {
    const k = j * g.cols + i, u = i / (g.cols - 1), v = j / (g.rows - 1);
    const x = g.x0 + (g.x1 - g.x0) * u, z = g.z0 + (g.z1 - g.z0) * v;
    let y = g.hmin + A[k] / 10; if (sink) y -= sink(x, z);
    pos[k * 3] = x; pos[k * 3 + 1] = y; pos[k * 3 + 2] = z; uv[k * 2] = u; uv[k * 2 + 1] = 1 - v;
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setIndex(indices(g.cols, g.rows)); geo.computeVertexNormals();
  return new THREE.Mesh(geo, fadeMat(tex, edge));
}
/* ============ بلاطات عالية الدقة على طول الطريق ============ */
const TL = G.TILES, TS = TL.T;
let tix0 = 1e9, tix1 = -1e9, tiz0 = 1e9, tiz1 = -1e9; TL.tiles.forEach(([x, z]) => { tix0 = Math.min(tix0, x); tix1 = Math.max(tix1, x); tiz0 = Math.min(tiz0, z); tiz1 = Math.max(tiz1, z); });
const MW = tix1 - tix0 + 1, MH = tiz1 - tiz0 + 1, maskData = new Uint8Array(MW * MH * 4);
const maskTex = new THREE.DataTexture(maskData, MW, MH); maskTex.magFilter = maskTex.minFilter = THREE.NearestFilter; maskTex.needsUpdate = true;
const maskU = { tMask: { value: maskTex }, uMaskO: { value: new THREE.Vector4(tix0 * TS, tiz0 * TS, MW * TS, MH * TS) } };
function setMask(ix, iz, v) { const i = ((iz - tiz0) * MW + (ix - tix0)) * 4; maskData[i] = v ? 255 : 0; maskTex.needsUpdate = true; }
function maskify(mat) {
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, maskU);
    s.vertexShader = 'varying vec3 vWp;\n' + s.vertexShader.replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWp=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader = 'varying vec3 vWp;uniform sampler2D tMask;uniform vec4 uMaskO;\n' + s.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nvec2 mq=(vWp.xz-uMaskO.xy)/uMaskO.zw;if(mq.x>0.&&mq.y>0.&&mq.x<1.&&mq.y<1.&&texture2D(tMask,mq).r>.5)discard;');
  };
  return mat;
}
const tiles = new Map(); let tLoading = 0;
const TILE_N = 41;
function tileGeo(ix, iz) {
  const n = TILE_N, x0 = ix * TS, z0 = iz * TS, st = TS / (n - 1), cnt = n * n + 4 * n;
  const pos = new Float32Array(cnt * 3), uv = new Float32Array(cnt * 2), idx = [];
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = j * n + i, x = x0 + i * st, z = z0 + j * st; pos.set([x, H(x, z) + .6, z], k * 3); uv.set([i / (n - 1), 1 - j / (n - 1)], k * 2); }
  for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) { const a = j * n + i; idx.push(a, a + n, a + 1, a + 1, a + n, a + n + 1); }
  // skirts
  const edges = [[...Array(n).keys()].map(i => i), [...Array(n).keys()].map(i => (n - 1) * n + i), [...Array(n).keys()].map(j => j * n), [...Array(n).keys()].map(j => j * n + n - 1)];
  let k = n * n;
  edges.forEach(e => { const s0 = k; e.forEach(v => { pos.set([pos[v * 3], pos[v * 3 + 1] - 25, pos[v * 3 + 2]], k * 3); uv.set([uv[v * 2], uv[v * 2 + 1]], k * 2); k++; }); for (let q = 0; q < n - 1; q++) { const a = e[q], b = e[q + 1], c = s0 + q, d = s0 + q + 1; idx.push(a, c, b, b, c, d, a, b, c, b, d, c); } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const NE = G.near;
function tileMat(tex) {
  const m = new THREE.MeshLambertMaterial({ map: tex, side: THREE.DoubleSide });
  m.onBeforeCompile = s => {
    s.vertexShader = 'varying vec3 vWp;\n' + s.vertexShader.replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWp=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader = 'varying vec3 vWp;\n' + s.fragmentShader.replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>\nif(vWp.x>${(G.core.x0 + 60).toFixed(1)}&&vWp.x<${(G.core.x1 - 60).toFixed(1)}&&vWp.z>${(G.core.z0 + 60).toFixed(1)}&&vWp.z<${(G.core.z1 - 60).toFixed(1)})discard;`);
  };
  return m;
}
const readyQ = [];
function loadTile(ix, iz) {
  const key = ix + '_' + iz, T = { state: 'loading' }; tiles.set(key, T); tLoading++;
  let url = `tiles/t_${ix}_${iz}.jpg`;
  const done = (src, bmp) => { tLoading--; if (T.state === 'dead') { if (bmp && src.close) src.close(); return; } readyQ.push({ T, ix, iz, src, bmp }); };
  const viaImg = () => { const img = new Image(); img.decoding = 'async'; img.onload = () => (img.decode ? img.decode().catch(() => { }) : Promise.resolve()).then(() => done(img, false)); img.onerror = () => { tLoading--; T.state = 'err'; }; img.src = url; };
  const go = () => {
  if (window.__TL && __TL[key]) url = __TL[key];
  if (window.createImageBitmap && window.fetch) {
    // فك ضغط الصورة خارج الخيط الرئيسي حتى لا تعلق الحركة
    fetch(url).then(r => r.blob()).then(b => createImageBitmap(b, { imageOrientation: 'flipY' })).then(bm => done(bm, true)).catch(() => viaImg());
  } else viaImg();
  };
  if (window.__TL && __TL[key]) go(); else loadScript(`tiles/t_${ix}_${iz}.js`).then(go, go);
}
// رفع صورة واحدة فقط لكرت الشاشة في كل إطار
function uploadOne() {
  const q = readyQ.shift(); if (!q) return;
  const tex = new THREE.Texture(q.src); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  if (q.bmp) tex.flipY = false; tex.needsUpdate = true; renderer.initTexture(tex);
  const mesh = new THREE.Mesh(tileGeo(q.ix, q.iz), tileMat(tex)); scene.add(mesh); q.T.mesh = mesh; q.T.tex = tex; q.T.state = 'ready'; setMask(q.ix, q.iz, 1);
}
function dropTile(key, T) { T.state = 'dead'; if (T.mesh) { scene.remove(T.mesh); T.mesh.geometry.dispose(); T.mesh.material.dispose(); if (T.tex.image && T.tex.image.close) T.tex.image.close(); T.tex.dispose(); const [ix, iz] = key.split('_').map(Number); setMask(ix, iz, 0); } tiles.delete(key); }
const TR_KEEP = mobile ? 2600 : 4200, TR_DROP = TR_KEEP + 900;
const tv = new THREE.Vector3();
function updateTiles(focusPts) {
  const want = [];
  for (const [ix, iz] of TL.tiles) {
    const cx = (ix + .5) * TS, cz = (iz + .5) * TS; let d = 1e9;
    for (const p of focusPts) d = Math.min(d, Math.hypot(cx - p.x, cz - p.z));
    const key = ix + '_' + iz, T = tiles.get(key);
    if (d < TR_KEEP && !T) want.push([d, ix, iz]);
    if (T && d > TR_DROP) dropTile(key, T);
  }
  want.sort((a, b) => a[0] - b[0]);
  for (const [, ix, iz] of want) { if (tLoading >= 4) break; loadTile(ix, iz); }
}
function bigMesh(tex) {
  const b = G.big, n = b.cols * b.rows, pos = new Float32Array(n * 3), uv = new Float32Array(n * 2);
  for (let j = 0; j < b.rows; j++) for (let i = 0; i < b.cols; i++) {
    const k = j * b.cols + i, u = i / (b.cols - 1), v = j / (b.rows - 1);
    const [x, z] = toL(b.gx0 + (b.gx1 - b.gx0) * u, b.gy0 + (b.gy1 - b.gy0) * v);
    let y = b.hmin + HB[k] / 10; if (inside(G.near, x, z, 260)) y -= 60;
    pos[k * 3] = x; pos[k * 3 + 1] = y; pos[k * 3 + 2] = z; uv[k * 2] = u; uv[k * 2 + 1] = 1 - v;
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setIndex(indices(b.cols, b.rows)); geo.computeVertexNormals();
  return new THREE.Mesh(geo, maskify(fadeMat(tex, 0)));
}
// قاعدة بعيدة تحت كل شي حتى ما تبان حواف
const floor = new THREE.Mesh(new THREE.PlaneGeometry(200000, 200000).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x55634c }));
floor.position.y = 380; scene.add(floor);

/* ============ تحميل الصور ============ */
function loadScript(src) { return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.body.appendChild(s); }); }
function texFrom(uri, maxW) {
  return new Promise(res => {
    const img = new Image(); img.onload = () => {
      let src = img;
      const lim = Math.min(maxTex, maxW || 99999);
      if (img.width > lim || img.height > lim) { const s = lim / Math.max(img.width, img.height); const c = document.createElement('canvas'); c.width = Math.floor(img.width * s); c.height = Math.floor(img.height * s); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); src = c; }
      const t = new THREE.Texture(src); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); t.needsUpdate = true; res(t);
    }; img.src = uri;
  });
}
const sBar = $('#sBar');

/* ============ الطريق ============ */
const RN = RT.length / 3, RP = [], RD = [0];
for (let i = 0; i < RN; i++) RP.push(new THREE.Vector3(RT[i * 3], RT[i * 3 + 1], RT[i * 3 + 2]));
for (let i = 1; i < RN; i++) RD.push(RD[i - 1] + Math.hypot(RP[i].x - RP[i - 1].x, RP[i].z - RP[i - 1].z));
const RL = RD[RN - 1];
function routeAt(d, out) {
  d = Math.max(0, Math.min(RL, d)); let lo = 0, hi = RN - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (RD[m] < d) lo = m; else hi = m; }
  const t = (d - RD[lo]) / Math.max(1e-6, RD[hi] - RD[lo]);
  return (out || new THREE.Vector3()).lerpVectors(RP[lo], RP[hi], t);
}
const routeMat = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, fog: true, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6,
  uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uProg: { value: 0 }, uTime: { value: 0 }, uShow: { value: 0 }, uTail: { value: 0 }, uDirt: { value: 1 }, uLen: { value: 1 } }]),
  vertexShader: `attribute float aT;attribute float aS;attribute vec3 aSide;uniform float uDirt;varying float vT;varying float vS;varying float vDist;
  #include <fog_pars_vertex>
  void main(){vT=aT;vS=aS;vec3 p=position;float dist=distance(p,cameraPosition);vDist=dist;
   float dirt=step(uDirt,aT);float w=max(mix(3.2,1.7,dirt),dist*mix(.0036,.0019,dirt));
   p+=aSide*aS*w;p.y+=.7+dist*.0022;
   vec4 mvPosition=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mvPosition;
  #include <fog_vertex>
  }`,
  fragmentShader: `uniform float uProg;uniform float uTime;uniform float uShow;uniform float uTail;uniform float uDirt;uniform float uLen;varying float vT;varying float vS;varying float vDist;
  #include <fog_pars_fragment>
  void main(){float edge=1.-abs(vS);float a=smoothstep(0.,.35,edge);
  float dirt=step(uDirt,vT);
  float done=step(vT,uProg);
  vec3 asphalt=vec3(.93,.13,.17);vec3 sand=vec3(.98,.78,.42);
  vec3 c=mix(vec3(1.,.98,.94),mix(asphalt,sand,dirt),done);
  c=mix(c,c*.55,smoothstep(.55,1.,abs(vS))*.6);
  float dl=max(6.,vDist*.012);float dash=mix(1.,step(.42,fract(vT*uLen/dl-uTime*.25)),dirt);
  float hd=(uProg-vT)*uLen/40.;float head=exp(-hd*hd)*(1.-uTail)*uShow;c+=head*vec3(1.,.85,.7);
  float vis=max(uShow,uTail*dirt);
  gl_FragColor=vec4(c,a*mix(.7,1.,max(done,uTail*dirt))*vis*dash);
  #include <fog_fragment>
  }`
});
function buildRoute() {
  const pos = [], side = [], at = [], as = [], idx = [];
  for (let i = 0; i < RN; i += 2) {
    const a = RP[Math.max(0, i - 2)], b = RP[Math.min(RN - 1, i + 2)];
    let dx = b.x - a.x, dz = b.z - a.z; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
    const p = RP[i], y = H(p.x, p.z);
    pos.push(p.x, y, p.z, p.x, y, p.z); side.push(-dz, 0, dx, -dz, 0, dx);
    at.push(RD[i] / RL, RD[i] / RL); as.push(-1, 1);
  }
  const n = pos.length / 6; for (let i = 0; i < n - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aSide', new THREE.Float32BufferAttribute(side, 3)); g.setAttribute('aT', new THREE.Float32BufferAttribute(at, 1)); g.setAttribute('aS', new THREE.Float32BufferAttribute(as, 1)); g.setIndex(idx);
  const m = new THREE.Mesh(g, routeMat); m.renderOrder = 3; m.frustumCulled = false; scene.add(m);
  routeMat.uniforms.uLen.value = RL; routeMat.uniforms.uDirt.value = SEGS[SEGS.length - 1].a;
}
function glowTex(r, g, b) { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); const gr = x.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, `rgba(255,255,255,1)`); gr.addColorStop(.18, `rgba(${r},${g},${b},.9)`); gr.addColorStop(1, `rgba(${r},${g},${b},0)`); x.fillStyle = gr; x.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
const comet = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(255, 60, 60), transparent: true, depthWrite: false, depthTest: false, fog: false }));
comet.scale.set(90, 90, 1); comet.visible = false; scene.add(comet);

/* ============ الأراضي ============ */
const PL = G.PLOTS.plots, PC = G.PLOTS.center, AX = G.PLOTS.axis;
const status = {}; PL.forEach(p => status[p.n] = 0);
{ const pp = +params.get('p'), po = +params.get('o'); if (pp > 0) { const k = pp / PROJECT.prices.cash; for (const c in PROJECT.priceIn) PROJECT.priceIn[c] = Math.round(PROJECT.priceIn[c] * k / 10) * 10; PROJECT.priceIn.KWD = pp; PROJECT.prices.cash = pp; } if (po > 0) { const k = po / PROJECT.prices.orig; for (const c in PROJECT.origIn) PROJECT.origIn[c] = Math.round(PROJECT.origIn[c] * k / 10) * 10; PROJECT.origIn.KWD = po; PROJECT.prices.orig = po; } }
{ const pa = params.get('a'), pr = params.get('r'); if (pa !== null) PROJECT.available = pa ? pa.split('.').map(Number) : []; if (pr !== null) PROJECT.reserved = pr ? pr.split('.').map(Number) : []; }
const tell = (t, d) => { try { if (parent !== window) parent.postMessage({ src: 'injz-sales', t, c: PROJECT.client, ...d }, '*'); } catch (e) { } }; tell('open', {});
PL.forEach(p => status[p.n] = 4); status[PROJECT.plot] = 3;

let bx0 = 1e9, bx1 = -1e9, bz0 = 1e9, bz1 = -1e9;
PL.forEach(p => p.poly.forEach(([x, z]) => { bx0 = Math.min(bx0, x); bx1 = Math.max(bx1, x); bz0 = Math.min(bz0, z); bz1 = Math.max(bz1, z); }));
bx0 -= 14; bx1 += 14; bz0 -= 14; bz1 += 14;
const BW = bx1 - bx0, BH = bz1 - bz0;
PL.forEach(p => { let A = 0, cx = 0, cz = 0; const q = p.poly; for (let i = 0; i < q.length; i++) { const [x1, z1] = q[i], [x2, z2] = q[(i + 1) % q.length], f = x1 * z2 - x2 * z1; A += f; cx += (x1 + x2) * f; cz += (z1 + z2) * f; } p.c = [cx / (3 * A), cz / (3 * A)]; });
let PHL = 0; PL.forEach(p => { const s0 = (p.c[0] - PC[0]) * AX[0] + (p.c[1] - PC[1]) * AX[1]; PHL = Math.max(PHL, Math.abs(s0) + 14); });
const LC = document.createElement("canvas"); LC.width = 4096; LC.height = Math.round(4096 * BH / BW);
const IC = document.createElement("canvas"); IC.width = 2048; IC.height = Math.round(2048 * BH / BW);
{
  const sx = LC.width / BW, x = LC.getContext('2d'); x.strokeStyle = '#fff'; x.lineJoin = "miter"; x.lineWidth = 0.4 * sx;
  const y = IC.getContext('2d'), si = IC.width / BW;
  PL.forEach(p => {
    x.beginPath(); p.poly.forEach(([px, pz], i) => x[i ? 'lineTo' : 'moveTo']((px - bx0) * sx, (pz - bz0) * sx)); x.closePath(); x.stroke();
    y.fillStyle = `rgb(${p.n},0,0)`; y.beginPath(); p.poly.forEach(([px, pz], i) => y[i ? 'lineTo' : 'moveTo']((px - bx0) * si, (pz - bz0) * si)); y.closePath(); y.fill();
  });
}
const IDD = IC.getContext('2d').getImageData(0, 0, IC.width, IC.height).data;
const tLines = new THREE.CanvasTexture(LC); tLines.anisotropy = 8;
const tId = new THREE.CanvasTexture(IC); tId.magFilter = tId.minFilter = THREE.NearestFilter; tId.generateMipmaps = false;
const stArr = new Float32Array(40);
const syncStatus = () => { PL.forEach(p => stArr[p.n] = status[p.n]); };
syncStatus();
const plotMat = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, fog: true, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
  uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { tLines: { value: tLines }, tId: { value: tId }, uSt: { value: stArr }, uHover: { value: -1 }, uSel: { value: -1 }, uRT: { value: -1 }, uTime: { value: 0 }, uC: { value: new THREE.Vector2(PC[0], PC[1]) }, uAx: { value: new THREE.Vector2(AX[0], AX[1]) }, uHL: { value: PHL } }]),
  vertexShader: `varying vec2 vUv;varying vec3 vW;
  #include <fog_pars_vertex>
  void main(){vUv=uv;vW=position;vec4 mvPosition=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;
  #include <fog_vertex>
  }`,
  fragmentShader: `uniform sampler2D tLines;uniform sampler2D tId;uniform float uSt[40];uniform float uHover;uniform float uSel;uniform float uRT;uniform float uTime;uniform vec2 uC;uniform vec2 uAx;uniform float uHL;varying vec2 vUv;varying vec3 vW;
  #include <fog_pars_fragment>
  void main(){
   float t=uRT; if(t<0.){discard;}
   float id=floor(texture2D(tId,vUv).r*255.+.5);float l=texture2D(tLines,vUv).a;
   vec2 q=vW.xz-uC;float r=length(q);float sn=dot(q,uAx)/uHL;
   vec4 col=vec4(0.);
   // 1) نبضة ضوء ذهبية
   float rr=t*95.;float ring=exp(-pow((r-rr)/7.,2.))*(1.-smoothstep(1.,1.7,t));
   // 3) خطوط التقسيم تمسح على طول المشروع
   float front=-1.15+(t-1.5)*1.9;float lineOn=step(sn,front);float headL=exp(-pow((sn-front)*7.,2.))*step(1.5,t)*(1.-smoothstep(2.7,3.,t));
   if(id>.5&&id<39.5){int i=int(id);float st=uSt[i];vec3 c;float a;
    if(st>3.5){c=vec3(1.,.9,.7);a=.0;}
    else {c=vec3(.9,.1,.13);a=.68+.14*sin(uTime*2.6);}
    // 4) تعبئة متتابعة
    float d0=st>2.5&&st<3.5?3.6:2.5+(id-1.)*.035;float fill=smoothstep(d0,d0+.35,t);float flash=exp(-pow((t-d0-.25)*6.,2.));
    a*=fill;c=mix(c,vec3(1.),flash*.6);a+=flash*.35;
    // 6) نبض المتاح
    if(st>2.5&&st<3.5){float pu=max(0.,sin((t-4.2)*6.283*.9))*step(4.2,t)*(1.-step(6.4,t));c=mix(c,vec3(.6,1.,.75),pu*.6);a+=pu*.35;}
    if(abs(id-uHover)<.5){c=mix(c,vec3(1.),.3);a+=.12;}
    if(abs(id-uSel)<.5){c=mix(c,vec3(1.),.4);a=.55+.18*sin(uTime*4.);}
    col=vec4(c,a);}
   float lv=l*lineOn;col.rgb=mix(col.rgb,vec3(1.,.88,.62),lv);col.a=max(col.a,lv*.95);
   col.rgb+=vec3(1.,.85,.5)*(headL*l*1.5);
   gl_FragColor=col;
   #include <fog_fragment>
  }`
});
// 2) الحد الخارجي يترسم بخط ذهبي
const outlineMat = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, fog: true, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -8, polygonOffsetUnits: -8,
  uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uRT: { value: -1 } }]),
  vertexShader: `attribute float aP;attribute float aS;varying float vP;varying float vS;
  #include <fog_pars_vertex>
  void main(){vP=aP;vS=aS;vec4 mvPosition=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;
  #include <fog_vertex>
  }`,
  fragmentShader: `uniform float uRT;varying float vP;varying float vS;
  #include <fog_pars_fragment>
  void main(){float t=uRT;if(t<0.)discard;float pr=(t-.35)/1.5;float on=step(vP,pr);float hd=exp(-pow((pr-vP)*30.,2.))*step(pr,1.02);
   float e=1.-abs(vS);float a=smoothstep(0.,.5,e)*(on*.95+hd);vec3 c=mix(vec3(.98,.82,.45),vec3(1.),hd);
   if(a<.01)discard;gl_FragColor=vec4(c,a);
  #include <fog_fragment>
  }`
});
function buildOutline() {
  G.PLOTS.outlines.forEach(O => {
    const pos = [], ap = [], as = [], idx = []; let L = 0; const cum = [0];
    for (let i = 1; i <= O.length; i++) { const a = O[i - 1], b = O[i % O.length]; L += Math.hypot(b[0] - a[0], b[1] - a[1]); cum.push(L); }
    for (let i = 0; i <= O.length; i++) {
      const p = O[i % O.length], pv = O[(i - 1 + O.length) % O.length], nx = O[(i + 1) % O.length];
      let dx = nx[0] - pv[0], dz = nx[1] - pv[1]; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; const w = .5, y = H(p[0], p[1]) + .7;
      pos.push(p[0] - dz * w, y, p[1] + dx * w, p[0] + dz * w, y, p[1] - dx * w); ap.push(cum[i] / L, cum[i] / L); as.push(-1, 1);
    }
    for (let i = 0; i < O.length; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aP', new THREE.Float32BufferAttribute(ap, 1)); g.setAttribute('aS', new THREE.Float32BufferAttribute(as, 1)); g.setIndex(idx);
    const m = new THREE.Mesh(g, outlineMat); m.renderOrder = 4; scene.add(m);
  });
}
let plotMesh;
const ringMat = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, fog: true, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
  uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uRT: { value: -1 }, uC: { value: new THREE.Vector2(PC[0], PC[1]) } }]),
  vertexShader: `varying vec3 vW;
  #include <fog_pars_vertex>
  void main(){vW=position;vec4 mvPosition=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;
  #include <fog_vertex>
  }`,
  fragmentShader: `uniform float uRT;uniform vec2 uC;varying vec3 vW;
  #include <fog_pars_fragment>
  void main(){float t=uRT;if(t<0.||t>1.75)discard;float r=length(vW.xz-uC);float rr=t*95.;
   float ring=exp(-pow((r-rr)/7.,2.))*(1.-smoothstep(1.,1.7,t));if(ring<.01)discard;
   gl_FragColor=vec4(vec3(1.,.85,.5)*1.4,ring*.6);
  #include <fog_fragment>
  }`
});
function buildRingMesh() {
  const R = 175, st = 2.5, n = Math.ceil(2 * R / st) + 1, pos = new Float32Array(n * n * 3);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = j * n + i, x = PC[0] - R + i * st, z = PC[1] - R + j * st; pos[k * 3] = x; pos[k * 3 + 1] = H(x, z) + .8; pos[k * 3 + 2] = z; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(indices(n, n));
  const m = new THREE.Mesh(g, ringMat); m.renderOrder = 3; m.frustumCulled = false; scene.add(m);
}
function buildPlotMesh() {
  const st = 1.2, cols = Math.ceil(BW / st) + 1, rows = Math.ceil(BH / st) + 1, pos = new Float32Array(cols * rows * 3), uv = new Float32Array(cols * rows * 2);
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const k = j * cols + i, u = i / (cols - 1), v = j / (rows - 1), x = bx0 + BW * u, z = bz0 + BH * v;
    pos[k * 3] = x; pos[k * 3 + 1] = H(x, z) + .45; pos[k * 3 + 2] = z; uv[k * 2] = u; uv[k * 2 + 1] = 1 - v;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(indices(cols, rows));
  plotMesh = new THREE.Mesh(g, plotMat); plotMesh.renderOrder = 2; scene.add(plotMesh);
}
function plotAt(uvx, uvy) { const px = Math.floor(uvx * IC.width), py = Math.floor((1 - uvy) * IC.height); if (px < 0 || py < 0 || px >= IC.width || py >= IC.height) return 0; return IDD[(py * IC.width + px) * 4]; }

/* ============ الأشجار ============ */
function treeTex(kind) {
  const c = document.createElement('canvas'); c.width = 128; c.height = 256; const x = c.getContext('2d');
  const R = (a, b) => a + Math.random() * (b - a);
  x.fillStyle = '#3b3024'; x.fillRect(61, 170, 6, 86);
  if (kind === 0) { // صنوبر نحيف
    for (let i = 0; i < 900; i++) { const y = R(8, 220), w = (y - 4) / 216 * 46 * R(.5, 1), xx = 64 + R(-w, w); const l = R(22, 48); x.fillStyle = `hsla(${R(105, 125)},${R(25, 35)}%,${l * (xx > 64 ? .8 : 1)}%,${R(.5, .9)})`; x.beginPath(); x.arc(xx, y, R(2, 4.5), 0, 7); x.fill(); }
  } else { // ورقي بتاج دائري ناعم
    const blobs = 9;
    for (let b = 0; b < blobs; b++) { const cx = 64 + R(-30, 30), cy = R(55, 150), rr = R(22, 34);
      for (let i = 0; i < 160; i++) { const a = R(0, 6.28), d = Math.sqrt(Math.random()) * rr, px = cx + Math.cos(a) * d, py = cy + Math.sin(a) * d * .9; const lit = (cx - px + cy - py) / rr; x.fillStyle = `hsla(${R(78, 100)},${R(22, 34)}%,${18 + lit * 7 + R(0, 9)}%,${R(.55, .95)})`; x.beginPath(); x.arc(px, py, R(2.5, 5), 0, 7); x.fill(); } }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function crossGeo() {
  const g = new THREE.BufferGeometry(), w = .5;
  g.setAttribute('position', new THREE.Float32BufferAttribute([-w, 0, 0, w, 0, 0, w, 1, 0, -w, 1, 0, 0, 0, -w, 0, 0, w, 0, 1, w, 0, 1, -w], 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1], 2));
  g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
  g.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7]); return g;
}
function inPoly(x, z, poly) { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, zi] = poly[i], [xj, zj] = poly[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; }
function buildTrees() {
  const N = Math.min(TR.length / 4, mobile ? 22000 : 45000), geo = crossGeo(), o = new THREE.Object3D(), col = new THREE.Color();
  const sets = [[], []];
  for (let i = 0; i < N; i++) { const x = TR[i * 4], z = TR[i * 4 + 2]; if (x > bx0 - 4 && x < bx1 + 4 && z > bz0 - 4 && z < bz1 + 4) continue; sets[i % 5 === 0 ? 0 : 1].push(i); }
  sets.forEach((list, k) => {
    const mat = new THREE.MeshLambertMaterial({ map: treeTex(k), alphaTest: .5, side: THREE.DoubleSide });
    const im = new THREE.InstancedMesh(geo, mat, list.length);
    list.forEach((i, j) => {
      const x = TR[i * 4], z = TR[i * 4 + 2], s = TR[i * 4 + 3] * (k ? .85 : 1);
      o.position.set(x, H(x, z) - .4, z); o.rotation.y = (i * 2.399) % 6.283; const sc = k ? s * .78 : s * 1.05; o.scale.set(sc * (k ? .95 : .42), sc, sc * (k ? .95 : .42)); o.updateMatrix(); im.setMatrixAt(j, o.matrix);
      const v = .82 + ((i * 7919) % 100) / 400; col.setRGB(v, v * (1.02), v * .95); im.setColorAt(j, col);
    });
    scene.add(im);
  });
}

/* ============ الغيوم ============ */
const clouds = new THREE.Group(); scene.add(clouds);
{
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  for (let i = 0; i < 40; i++) { const cx = 128 + (Math.random() - .5) * 130, cy = 128 + (Math.random() - .5) * 60, r = 30 + Math.random() * 50; const g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); }
  const id = x.getImageData(0, 0, 256, 256).data; for (let i = 0; i < id.length; i += 4) { id[i] = id[i + 1] = id[i + 2] = 255; }
  const t = new THREE.DataTexture(new Uint8Array(id), 256, 256, THREE.RGBAFormat); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; t.needsUpdate = true;
  const [ax, az] = llToL(43.8246, 18.3315);
  for (let i = 0; i < (mobile ? 18 : 34); i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, opacity: .5, fog: true }));
    const a = Math.random() * 6.28, r = 1500 + Math.random() * 9000;
    s.position.set(ax + Math.cos(a) * r - 3000, 2300 + Math.random() * 500, az + Math.sin(a) * r - 6000);
    const k = 1600 + Math.random() * 2200; s.scale.set(k, k * .45, 1); clouds.add(s);
  }
}

/* ============ ملصقات ============ */
const labels = [];
function addLabel(html, pos, cls, show) { const el = document.createElement('div'); el.className = 'lb ' + (cls || ''); el.innerHTML = html; document.body.appendChild(el); const L = { el, pos, show: show || (() => true) }; labels.push(L); return L; }
const [AIRX, AIRZ] = llToL(43.8246, 18.3315);
const tmpV = new THREE.Vector3();
let mode = 'load';
function initLabels() {
  addLabel('مطار سراييفو', new THREE.Vector3(AIRX, H(AIRX, AIRZ) + 60, AIRZ), '', () => mode !== 'land');
  const [ix, iz] = llToL(43.9511, 18.2697); addLabel('إلياش', new THREE.Vector3(ix, H(ix, iz) + 80, iz), '', () => mode === 'flight');
  const [sx, sz] = llToL(43.8563, 18.4131); addLabel('سراييفو', new THREE.Vector3(sx, H(sx, sz) + 80, sz), '', () => mode !== 'land');
  const ae = routeAt(SEGS[SEGS.length - 1].a * RL); if(0)addLabel(`<em style="background:#f4b95a;color:#111">نهاية الإسفلت · بداية الطريق الممهد</em><i></i>`, new THREE.Vector3(ae.x, H(ae.x, ae.z) + 30, ae.z), 'pin', () => (mode === 'flight' && segIdx >= SEGS.length - 2) || mode === 'land');
  const dm = routeAt((SEGS[SEGS.length - 1].a + .55 * (1 - SEGS[SEGS.length - 1].a)) * RL); if(0)addLabel(`<span style="background:rgba(0,0,0,.6);padding:4px 9px;border-radius:8px">طريق رملي ممهد · ${GEO.gravelM} م<br><small style="font-weight:400;color:#f4d9a8">صالح لكل السيارات</small></span>`, new THREE.Vector3(dm.x, H(dm.x, dm.z) + 12, dm.z), '', () => mode === 'land');
  { const mp = PL.find(p => p.n === PROJECT.plot); addLabel(`<em>أرضك · ${PROJECT.plot}</em><i></i>`, new THREE.Vector3(mp.c[0], H(mp.c[0], mp.c[1]) + 26, mp.c[1]), 'pin', () => (mode === 'land' || mode === 'warp') && plotMat.uniforms.uRT.value > 3.9); }
  PL.forEach(p => { const el = document.createElement('div'); el.className = 'pn'; el.textContent = p.n; document.body.appendChild(el); p.el = el; p.pos = new THREE.Vector3(p.c[0], H(p.c[0], p.c[1]) + 1.2, p.c[1]); });
}
function updateLabels() {
  const W = innerWidth, Hh = innerHeight;
  for (const L of labels) {
    if (!L.show()) { L.el.style.opacity = 0; continue; }
    tmpV.copy(L.pos).project(camera);
    const vis = tmpV.z < 1 && Math.abs(tmpV.x) < .85 && Math.abs(tmpV.y) < .9;
    L.el.style.opacity = vis ? 1 : 0;
    if (vis) L.el.style.transform = `translate(${(tmpV.x + 1) / 2 * W}px,${(1 - tmpV.y) / 2 * Hh}px) translate(-50%,-100%)`;
  }
  const rt = plotMat.uniforms.uRT.value, showN = (mode === 'land' || (mode === 'flight' && flightSec > FLIGHT_DUR - 2.5)) && rt > 3;
  const dist = camera.position.distanceTo(tmpV.set(PC[0], H(PC[0], PC[1]), PC[1]));
  const fs = Math.max(10, Math.min(16, 3800 / dist));
  for (const p of PL) {
    if (!showN || dist > 900) { p.el.style.opacity = 0; continue; }
    tmpV.copy(p.pos).project(camera);
    if (tmpV.z > 1) { p.el.style.opacity = 0; continue; }
    const t0 = 3.3 + (p.n - 1) * .03, a = ss(t0, t0 + .3, rt); p.el.style.opacity = a; p.el.style.fontSize = fs + 'px';
    p.el.style.color = status[p.n] === 3 ? '#fff' : 'rgba(255,255,255,.6)'; p.el.style.fontSize = (status[p.n] === 3 ? fs * 1.35 : fs) + 'px';
    p.el.style.transform = `translate(${(tmpV.x + 1) / 2 * W}px,${(1 - tmpV.y) / 2 * Hh}px) translate(-50%,-50%) scale(${.5 + .5 * a + .25 * Math.sin(Math.PI * a)})`;
  }
}

/* ============ الكاميرا ============ */
const LAND_Y = H(PC[0], PC[1]);
const target = new THREE.Vector3(PC[0], LAND_Y, PC[1]);
const orbit = { az: 0, el: .62, r: 320, tx: PC[0], tz: PC[1] };
const portrait = () => innerHeight > innerWidth;
function defaultOrbit() { orbit.az = portrait() ? Math.atan2(AX[1], AX[0]) + .25 : Math.atan2(AX[0], -AX[1]) + .15; orbit.el = portrait() ? .78 : .62; orbit.r = portrait() ? 360 : 300; orbit.tx = PC[0]; orbit.tz = PC[1]; }
defaultOrbit();
const orbitGoal = { ...orbit };
function orbitPose(o, pos, look) { const ty = H(o.tx, o.tz); look.set(o.tx, ty, o.tz); pos.set(o.tx + Math.cos(o.az) * Math.cos(o.el) * o.r, ty + Math.sin(o.el) * o.r, o.tz + Math.sin(o.az) * Math.cos(o.el) * o.r); }
const camPos = new THREE.Vector3(), camLook = new THREE.Vector3(), wantPos = new THREE.Vector3(), wantLook = new THREE.Vector3(), arrPos = new THREE.Vector3(), arrLook = new THREE.Vector3();
let introT = 0, flightT = 0, revealT = -1, paused = false, scrub = false, warpT = 0, lastTouch = 0;
const warpFromP = new THREE.Vector3(), warpFromL = new THREE.Vector3();
function startReveal() { revealT = 0; }
const FLIGHT_DUR = SEG_T[SEG_T.length - 1];
let flightSec = 0, segIdx = -1, altCur = 500;
function distAtTime(t) { t = Math.min(FLIGHT_DUR, Math.max(0, t)); let i = 0; while (i < SEGS.length - 1 && t > SEG_T[i + 1]) i++; let f = Math.min(1, Math.max(0, (t - SEG_T[i]) / SEGS[i].dur)); if (i === 0) f = f * f * (3 - 2 * f) * .5 + f * .5; if (i === SEGS.length - 1) f = 1 - Math.pow(1 - f, 2.2); return { i, frac: SEGS[i].a + (SEGS[i].b - SEGS[i].a) * Math.min(1, f) }; }
function introPose(t, pos, look) {
  const a = -0.9 + t * .022; look.set(AIRX - 1200, 520, AIRZ - 2600);
  pos.set(AIRX + Math.cos(a) * 3800, 2900, AIRZ + Math.sin(a) * 3800 + 1500);
}

/* ============ تفاعل اللمس ============ */
const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
const pts = new Map(); let pinch0 = 0, r0 = 0, moved = 0, downT = 0;
canvas.addEventListener('pointerdown', e => { lastTouch = performance.now(); canvas.setPointerCapture(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); moved = 0; downT = performance.now(); if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch0 = Math.hypot(a.x - b.x, a.y - b.y); r0 = orbitGoal.r; } });
canvas.addEventListener('pointermove', e => {
  if (mode !== 'land') return;
  const p = pts.get(e.pointerId);
  if (!p) { if (e.pointerType === 'mouse') hoverPick(e.clientX, e.clientY); return; }
  const dx = e.clientX - p.x, dy = e.clientY - p.y; moved += Math.abs(dx) + Math.abs(dy);
  if (pts.size === 1) { orbitGoal.az -= dx * .006; orbitGoal.el = Math.min(1.4, Math.max(.22, orbitGoal.el + dy * .004)); }
  p.x = e.clientX; p.y = e.clientY;
  if (pts.size === 2) { const [a, b] = [...pts.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y); orbitGoal.r = Math.min(1400, Math.max(70, r0 * pinch0 / d)); }
});
const up = e => { const wasTap = pts.size === 1 && moved < 10 && performance.now() - downT < 400; pts.delete(e.pointerId); if (wasTap && mode === 'land') tapPick(e.clientX, e.clientY); };
canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', e => pts.delete(e.pointerId));
canvas.addEventListener('wheel', e => { if (mode !== 'land') return; e.preventDefault(); orbitGoal.r = Math.min(1400, Math.max(70, orbitGoal.r * Math.exp(e.deltaY * .0012))); }, { passive: false });
function pick(x, y) { if (!plotMesh) return 0; ptr.set(x / innerWidth * 2 - 1, -(y / innerHeight) * 2 + 1); ray.setFromCamera(ptr, camera); const h = ray.intersectObject(plotMesh)[0]; return h ? plotAt(h.uv.x, h.uv.y) : 0; }
function hoverPick(x, y) { const id = pick(x, y); plotMat.uniforms.uHover.value = id || -1; canvas.style.cursor = id ? 'pointer' : 'grab'; }
function tapPick(x, y) { const id = pick(x, y); if (id === PROJECT.plot) selectPlot(id); else if (id) toast('أرض مجاورة ضمن المشروع'); }

/* ============ واجهة الأسعار والورقة ============ */
let cur = 'KWD', tab = 'land', sel = 0, mine = null;
const rate = () => PROJECT.priceIn[cur] / PROJECT.priceIn.KWD;
const money = v => `${fmt(v * rate())} <small>${PROJECT.cur[cur]}</small>`;
const STN = ['متاحة', 'محجوزة', 'مباعة', 'محجوزة لك'], STC = ['a', 'r', 's', 'm'];
const TABS = [['land', 'أرضي'], ['loc', 'المواقع'], ['docs', 'مستنداتي'], ['contact', 'تواصل معنا']];
$('#cur').innerHTML = Object.keys(PROJECT.cur).map((k, i) => `<button data-c="${k}" class="${i ? '' : 'on'}">${PROJECT.cur[k]}</button>`).join('');
$('#tabs').innerHTML = TABS.map(([k, t]) => `<button data-t="${k}">${t}</button>`).join('');
$('#tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; tab = b.dataset.t; sel = 0; plotMat.uniforms.uSel.value = -1; render(); setSheet('full'); });
$('#cur').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; cur = b.dataset.c; [...$('#cur').children].forEach(x => x.classList.toggle('on', x === b)); render(); });
function counts() { const c = [0, 0, 0]; PL.forEach(p => c[Math.min(2, status[p.n] === 3 ? 1 : status[p.n])]++); return c; }
function renderLegend() { $('#legend').innerHTML = `<span><i style="background:var(--sd)"></i>أرضك</span><span><i style="background:transparent;border:1.5px solid #f0d9a8"></i>أراضي المشروع</span>`; }
const P = PROJECT.prices;
function priceBlock() {
  const o = PROJECT.origIn[cur], n = PROJECT.priceIn[cur];
  return `<div class="pc hl pr"><span>سعر القطعة</span><s class="old">${fmt(o)} ${PROJECT.cur[cur]}</s><div class="now"><b>${fmt(n)} <small>${PROJECT.cur[cur]}</small></b><em class="save">وفّر ${fmt(o - n)} ${PROJECT.cur[cur]}</em></div><span class="after">السعر بعد الخصم</span></div>
  <div class="rows"><div><span>رسوم التسجيل ووكالة الملكية</span><b>${money(P.reg)}</b></div><div><span>عربون الحجز</span><b>${money(P.deposit)}</b></div><div><span>مدة الحجز</span><b>يوم عمل واحد</b></div></div>
  <p class="note">العربون غير مسترجع عند إلغاء الحجز، ويُحتسب من قيمة الأرض عند إتمام الشراء. رسوم التسجيل تُدفع من كاتب العدل البوسني.</p>`;
}
const DOCS = [
  { k: 'deed', t: 'عقد التملّك', s: 'موقّع ومصدّق من كاتب العدل', d: PROJECT.date },
  { k: 'title', t: 'شهادة الملكية', s: 'سند الملكية الرسمي للأرض', d: PROJECT.date },
  { k: 'poa', t: 'وكالة التسجيل', s: 'لتسجيل الأرض باسم المالك', d: PROJECT.date },
  { k: 'plan', t: 'مخطط الأرض', s: 'حدود الأرض ومساحتها', d: PROJECT.date },
  { k: 'pay', t: 'إيصال السداد', s: 'سداد كامل قيمة الأرض', d: PROJECT.date },
];
function landCard() {
  return `<div class="own"><div class="pk"><div class="num own-n">${PROJECT.plot}</div><div><span class="ow-l">المالك</span><h3>${PROJECT.owner}</h3><span class="badge m">مسجّلة باسمك</span></div></div></div>
  <div class="rows"><div><span>المشروع</span><b>${PROJECT.name}</b></div><div><span>الموقع</span><b>${PROJECT.short}</b></div><div><span>رقم الأرض</span><b>${PROJECT.plot}</b></div><div><span>المساحة</span><b>${PROJECT.area} م²</b></div><div><span>تاريخ التملّك</span><b dir="ltr">${PROJECT.date}</b></div><div><span>من مطار سراييفو</span><b>${PROJECT.km} كم · ${PROJECT.min} دقيقة</b></div></div>
  <button class="btn2" id="bMine">${ic('pin')}عرض أرضي عن قرب</button>
  <button class="btn2" id="bAll">${ic('spark')}عرض المشروع كاملاً</button>`;
}
function linkCard(href, icon, t, s, cls) { return `<a class="lk ${cls || ''}" href="${href}" target="_blank" rel="noopener"><span class="fi">${ic(icon)}</span><span class="tx"><b>${t}</b><span>${s}</span></span><span class="go">${ic('out')}</span></a>`; }
function render() {
  renderLegend();
  [...$('#tabs').children].forEach(b => b.classList.toggle('on', b.dataset.t === tab && !sel));
  const B = $('#body');
  $('#shTitle').textContent = 'جواز الأرض الذكي';
  if (sel || tab === 'land') B.innerHTML = landCard();
  else if (tab === 'loc') B.innerHTML = `<div class="lks">${linkCard(PROJECT.links.land, 'pin', 'موقع أرضك', PROJECT.name + ' · ' + PROJECT.short, 'red')}${linkCard(PROJECT.links.kw, 'build', 'مقر إنجازات · الكويت', 'زيارة المكتب الرئيسي')}${linkCard(PROJECT.links.ba, 'plane', 'مقر إنجازات · البوسنة', 'داخل مطار سراييفو الدولي')}</div><p class="note">تُفتح المواقع مباشرة في خرائط Google.</p>`;
  else if (tab === 'docs') B.innerHTML = `<div class="lks">${DOCS.map(d => `<button class="lk" data-doc="${d.k}"><span class="fi">${ic('doc')}</span><span class="tx"><b>${d.t}</b><span>${d.s}</span></span><span class="dt" dir="ltr">PDF</span></button>`).join('')}</div><p class="note">كل مستندات أرضك محفوظة هنا، ويمكنك فتحها في أي وقت.</p>`;
  else if (tab === 'contact') B.innerHTML = `<div class="lks">${linkCard('https://wa.me/' + PROJECT.wa + '?text=' + encodeURIComponent('السلام عليكم، أنا ' + PROJECT.owner + ' مالك الأرض رقم ' + PROJECT.plot + ' في ' + PROJECT.name), 'wa', 'واتساب', 'تواصل مباشر مع فريق إنجازات', 'wa')}${linkCard('tel:' + PROJECT.tel, 'phone', 'اتصال', '<span dir="ltr">+965 2245 9134</span>')}${linkCard('https://wa.me/' + PROJECT.wa + '?text=' + encodeURIComponent('أرغب بحجز موعد لزيارة أرضي رقم ' + PROJECT.plot + ' في ' + PROJECT.name), 'clock', 'حجز موعد لزيارة الأرض', 'ننسّق لك الزيارة والاستقبال من المطار')}</div>`;
}
function renderPlot(B) { render(); }
function openDoc(k) {
  const d = DOCS.find(x => x.k === k); const M = $('#modal');
  $('#mbox').innerHTML = `<div class="paper"><img src="${MEDIA.logo}" alt=""><h3>${d.t}</h3><span class="sub">إنجازات المستقبل العقارية</span><div class="pl-rows"><div><span>اسم المالك</span><b>${PROJECT.owner}</b></div><div><span>المشروع</span><b>${PROJECT.name}</b></div><div><span>رقم الأرض</span><b>${PROJECT.plot}</b></div><div><span>المساحة</span><b>${PROJECT.area} م²</b></div><div><span>التاريخ</span><b dir="ltr">${d.d}</b></div></div><div class="lines"><i></i><i></i><i></i><i style="width:70%"></i></div><div class="seal">إنجازات</div><span class="wm">نموذج للعرض</span></div><button class="cta" id="mOk">إغلاق</button>`;
  $('#mbox').onclick = e => { if (e.target.closest('#mOk')) M.classList.add('hide'); };
  M.classList.remove('hide');
}
$('#body').addEventListener('click', e => {
  const c = e.target.closest('[data-p]'); if (c) return selectPlot(+c.dataset.p);
  const im = e.target.closest('[data-img]'); if (im) { $('#viewer img').src = MEDIA[im.dataset.img]; $('#viewer').classList.remove('hide'); return; }
  const id = e.target.closest('button,a')?.id;
  const dc = e.target.closest('[data-doc]'); if (dc) return openDoc(dc.dataset.doc);
  if (id === 'bMine') selectPlot(PROJECT.plot);
  if (id === 'bAll') { sel = 0; plotMat.uniforms.uSel.value = -1; defaultOrbit(); Object.assign(orbitGoal, orbit); startReveal(); render(); setSheet('closed'); }
  if (id === 'bX') { sel = 0; plotMat.uniforms.uSel.value = -1; orbitGoal.r = Math.max(orbitGoal.r, 260); orbitGoal.tx = PC[0]; orbitGoal.tz = PC[1]; render(); setSheet('peek'); }
  if (id === 'bRes') openFlow('res'); if (id === 'bBuy') openFlow('buy');
  if (id === 'bNext') { const p = PL.find(q => status[q.n] === 0 && q.n > sel) || PL.find(q => status[q.n] === 0); if (p) selectPlot(p.n); }
  if (id === 'bFly') startFlight();
  if (id === 'bDirt') { const a = routeAt(SEGS[SEGS.length - 1].a * RL); orbitGoal.tx = (a.x + PC[0]) / 2; orbitGoal.tz = (a.z + PC[1]) / 2; orbitGoal.r = 1500; orbitGoal.el = .9; setSheet('peek'); }
});
$('#viewer').addEventListener('click', () => $('#viewer').classList.add('hide'));
function selectPlot(n) {
  sel = n; plotMat.uniforms.uSel.value = n; const p = PL.find(q => q.n === n);
  orbitGoal.tx = p.c[0]; orbitGoal.tz = p.c[1]; orbitGoal.r = 95; orbitGoal.el = Math.max(orbitGoal.el, .8);
  tab = 'land'; render(); setSheet('peek'); if (navigator.vibrate) try { navigator.vibrate(8); } catch (e) { }
}

/* ============ الحجز والشراء (نموذج عرض) ============ */
function openFlow(kind) {
  const M = $('#modal'), box = $('#mbox'); let step = 0;
  const steps = kind === 'res' ? 3 : 2;
  const draw = () => {
    const bar = `<div class="steps">${Array.from({ length: steps }, (_, i) => `<i class="${i <= step ? 'on' : ''}"></i>`).join('')}</div>`;
    if (step === 0) box.innerHTML = `<h3>${kind === 'res' ? 'حجز' : 'شراء'} القطعة ${sel}</h3><span class="note">${PROJECT.name} · ${PL.find(q => q.n === sel).area} م²</span>${bar}
      <label for="fN">الاسم الكامل</label><input id="fN" type="text" autocomplete="name" value="${PROJECT.client}">
      <label for="fP">رقم الهاتف</label><input id="fP" type="tel" inputmode="tel" autocomplete="tel" placeholder="+965">
      <label>صورة الجواز (لتسجيل وكالة الملكية)</label><label class="up" for="fF">${ic('up')}<span id="fFn">إرفاق صورة جواز السفر</span></label><input id="fF" type="file" accept="image/*" class="hide">
      <button class="cta" id="mNext">متابعة</button><button class="ghost" id="mX">إلغاء</button>`;
    else if (step === 1 && kind === 'res') box.innerHTML = `<h3>دفع العربون</h3><span class="note">يحجز لك القطعة ${sel} لمدة يوم عمل واحد</span>${bar}
      <div class="rows" style="margin:0 0 14px"><div><span>العربون</span><b>${money(P.deposit)}</b></div><div><span>يُحتسب من قيمة الأرض</span><b>نعم</b></div></div>
      <div class="pay"><label><input type="radio" name="pm" checked>كي نت</label><label><input type="radio" name="pm">بطاقة فيزا / ماستر</label><label><input type="radio" name="pm">Apple Pay</label></div>
      <p class="note">العربون غير مسترجع عند إلغاء الحجز. (نسخة عرض: لا يتم أي دفع فعلي)</p>
      <button class="cta" id="mNext">ادفع ${fmt(P.deposit * rate())} ${PROJECT.cur[cur]} واحجز</button><button class="ghost" id="mBack">رجوع</button>`;
    else if (step === 1 && kind === 'buy') box.innerHTML = `<h3>طريقة الشراء</h3>${bar}
      <div class="pay"><label><input type="radio" name="pp" checked>كاش — ${money(P.cash)} <s class="old sm">${fmt(PROJECT.origIn[cur])}</s></label><label><input type="radio" name="pp">أقساط — يتواصل معك فريق المبيعات بالتفاصيل</label></div>
      <p class="note">بعد الإرسال يتواصل معك فريق المبيعات لإتمام العقد. (نسخة عرض)</p>
      <button class="cta" id="mDone">إرسال طلب الشراء</button><button class="ghost" id="mBack">رجوع</button>`;
    else box.innerHTML = `<div class="ok"><div class="ring">${ic('check')}</div><h3>${kind === 'res' ? 'تم حجز القطعة ' + sel : 'تم استلام طلبك للقطعة ' + sel}</h3><span class="note">${kind === 'res' ? 'محجوزة باسمك لمدة يوم عمل. سيتواصل معك فريق إنجازات.' : 'سيتواصل معك فريق إنجازات لإتمام الشراء.'}</span><button class="cta" id="mOk">حسناً</button></div>`;
  };
  const finish = () => { tell(kind === 'res' ? 'res' : 'buy', { n: sel }); if (kind === 'res') { status[sel] = 3; mine = { n: sel, until: Date.now() + 24 * 3600e3 }; syncStatus(); } step = steps - 1 + (kind === 'buy' ? 1 : 0); step = 99; draw(); };
  box.onclick = e => {
    const id = e.target.closest('button')?.id;
    if (id === 'mX' || id === 'mOk') { M.classList.add('hide'); render(); return; }
    if (id === 'mBack') { step--; draw(); return; }
    if (id === 'mNext') { if (step === 0 && (!$('#fN').value.trim() || $('#fP').value.trim().length < 6)) { toast('يرجى إدخال الاسم ورقم الهاتف'); return; } if (kind === 'res' && step === 1) return finish(); step++; draw(); }
    if (id === 'mDone') finish();
  };
  box.onchange = e => { if (e.target.id === 'fF' && e.target.files[0]) $('#fFn').textContent = e.target.files[0].name; };
  const draw0 = draw; const drawWrap = () => { if (step === 99) { box.innerHTML = ''; step = 99; } draw0(); };
  draw(); M.classList.remove('hide');
}
setInterval(() => { const c = $('#cd'); if (c && mine) { const s = Math.max(0, (mine.until - Date.now()) / 1000 | 0); c.textContent = [s / 3600 | 0, (s / 60 | 0) % 60, s % 60].map(v => String(v).padStart(2, '0')).join(':'); } }, 1000);

/* ============ الورقة السفلية ============ */
const sheet = $('#sheet'); let sheetState = 'closed';
const desk = () => innerWidth >= 900;
function setSheet(s) {
  if (s === 'peek' || s === 'mid') s = 'full';
  sheetState = s; const mb = document.getElementById('menuBtn'); if (mb) mb.classList.toggle('on', s === 'closed' && mode === 'land'); sheet.classList.toggle('closed', s === 'closed');
  if (desk()) { sheet.style.transform = ''; return; }
  const h = sheet.offsetHeight, peek = $('#grab').offsetHeight + $('#sheetMain').offsetHeight + 8;
  const y = s === 'closed' ? h : s === 'peek' ? h - peek : s === 'mid' ? h * .42 : 0;
  sheet.style.transform = `translateY(${y}px)`;
}
{
  let sy = 0, st = 0, drag = false;
  const g = $('#grab');
  const start = e => { drag = true; sy = e.clientY; st = new DOMMatrix(getComputedStyle(sheet).transform).m42; sheet.classList.add('drag'); g.setPointerCapture(e.pointerId); };
  g.addEventListener('pointerdown', start); $('#sheetMain').addEventListener('pointerdown', e => { if (!e.target.closest('button')) start(e); });
  addEventListener('pointermove', e => { if (!drag) return; const y = Math.max(0, st + e.clientY - sy); sheet.style.transform = `translateY(${y}px)`; });
  addEventListener('pointerup', e => {
    if (!drag) return; drag = false; sheet.classList.remove('drag'); const dy = e.clientY - sy, h = sheet.offsetHeight, y = st + dy;
    if (Math.abs(dy) < 6) return;
    setSheet(y < h * .35 ? 'full' : 'closed');
  });
}

/* ============ مراحل التجربة ============ */
const show = (sel, on) => $(sel).classList.toggle('off', !on);
function toIntro() { mode = 'intro'; introT = 0; revealT = -1; show('#intro', true); show('#top', false); setSheet('closed'); $('#hud').classList.add('hide'); comet.visible = false; sel = 0; plotMat.uniforms.uSel.value = -1; routeMat.uniforms.uTail.value = 0; }
let featIdx = -1; const hudTxt = ['', ''];
function startFlight() {
  mode = 'flight'; flightT = 0; featIdx = -1; revealT = -1; sel = 0; plotMat.uniforms.uSel.value = -1; paused = false; setPlay();
  show('#intro', false); show('#top', false); setSheet('closed'); $('#hud').classList.remove('hide'); $('#feat').classList.add('off');
  routeMat.uniforms.uShow.value = 1; routeMat.uniforms.uTail.value = 0; comet.visible = true; flightSec = 0; segIdx = -1; altCur = 560;
  defaultOrbit(); Object.assign(orbitGoal, orbit);
}
function toLand() {
  mode = 'land'; WARP_DUR = 3.4; $('#hud').classList.add('hide'); comet.visible = false; show('#top', true); show('#intro', false);
  if (revealT < 0) startReveal();
  defaultOrbit(); Object.assign(orbitGoal, orbit); render(); welcome();
}
function descend() {
  show('#intro', false); $('#hud').classList.add('hide'); setSheet('closed'); revealT = -1; comet.visible = false;
  defaultOrbit(); Object.assign(orbitGoal, orbit);
  const [lx, lz] = [PC[0], PC[1]];
  warpFromP.set(lx - 2600, LAND_Y + 5200, lz + 3400); warpFromL.set(lx, LAND_Y, lz);
  camPos.copy(warpFromP); camLook.copy(warpFromL); warpT = 0; mode = 'warp'; WARP_DUR = 4;
  routeMat.uniforms.uShow.value = 0; routeMat.uniforms.uTail.value = 1;
}
let WARP_DUR = 3.4;
function goLandDirect() {
  show('#intro', false); $('#hud').classList.add('hide'); setSheet('closed'); revealT = -1;
  defaultOrbit(); Object.assign(orbitGoal, orbit);
  warpFromP.copy(camPos); warpFromL.copy(camLook); warpT = 0; mode = 'warp';
  routeMat.uniforms.uShow.value = 0; routeMat.uniforms.uTail.value = 1;
}
function setPlay() { $('#bPlay').innerHTML = ic(paused ? 'play' : 'pause'); $('#bPlay').setAttribute('aria-label', paused ? 'تشغيل' : 'إيقاف'); }
$('#bLand').addEventListener('click', goLandDirect);

$('#bReveal').addEventListener('click', () => { defaultOrbit(); Object.assign(orbitGoal, orbit); sel = 0; plotMat.uniforms.uSel.value = -1; render(); setSheet('closed'); startReveal(); });
$('#bPlay').addEventListener('click', () => { paused = !paused; setPlay(); });
$('#bGo').addEventListener('click', startFlight);
$('#skip').addEventListener('click', () => { flightSec = Math.max(flightSec, FLIGHT_DUR - 5.5); paused = false; setPlay(); });

$('#bShare').addEventListener('click', async () => { const d = { title: 'جواز الأرض الذكي', text: `أرضي رقم ${PROJECT.plot} في ${PROJECT.name}`, url: location.href }; try { if (navigator.share) await navigator.share(d); else { await navigator.clipboard.writeText(location.href); toast('تم نسخ الرابط ✓'); } } catch (e) { } });
$('#bAbout').addEventListener('click', () => { const M = $('#modal'); $('#mbox').innerHTML = `<div style="display:flex;gap:14px;align-items:center"><img src="${MEDIA.logo}" style="height:70px" alt=""><div><h3>إنجازات المستقبل العقارية</h3><span class="note">أراضٍ في البوسنة والهرسك لعملاء الخليج</span></div></div><p class="note" style="font-size:14px">تُضاف هنا نبذة عن إنجازات من المنصة: سنوات الخبرة، المشاريع المنجزة، وطريقة التسجيل والتوثيق.</p><button class="cta" id="mOk2">رجوع</button>`; M.classList.remove('hide'); $('#mbox').onclick = e => { if (e.target.id === 'mOk2') M.classList.add('hide'); }; });
$('#iChips').innerHTML = `<span class="chip">${ic('plane')}<b>${PROJECT.km}</b> كم من المطار</span><span class="chip">${ic('clock')}<b>${PROJECT.min}</b> دقيقة</span><span class="chip" style="border-color:rgba(47,191,113,.5);color:#7be3a9">${ic('grid')}<b>${PROJECT.available.length}</b> قطعة متاحة</span>`;
$('#tName').textContent = PROJECT.owner; $('#tPlace').textContent = 'الأرض ' + PROJECT.plot + ' · ' + PROJECT.name; $('#iName').textContent = PROJECT.name; $('#iPlace').textContent = PROJECT.place;

/* ============ شريط الطريق ============ */
{
  const tk = SEGS.slice(1).map((g, i) => `<i style="inset-inline-start:${SEG_T[i + 1] / FLIGHT_DUR * 100}%"></i>`).join('');
  const dirtA = SEG_T[SEGS.length - 1] / FLIGHT_DUR * 100;
  $('#ticks').innerHTML = tk; $('#rDirt').style.insetInlineStart = dirtA + '%'; $('#rDirt').style.width = (100 - dirtA) + '%';
}
const tFillEl = $('#tFill'), thumbEl = $('#thumb'); let trackW = 0, lastF = -1;
new ResizeObserver(() => { trackW = $('#track').clientWidth; lastF = -1; }).observe($('#track'));
function setTrack(f) { if (Math.abs(f - lastF) < 1e-4) return; lastF = f; tFillEl.style.transform = `scaleX(${f})`; thumbEl.style.transform = `translateX(${-f * trackW}px)` + ($('#track').classList.contains('drag') ? ' scale(1.25)' : ''); }
{
  const tr = $('#track');
  const at = e => { const r = tr.getBoundingClientRect(); return Math.min(1, Math.max(0, (r.right - e.clientX) / r.width)); };
  let wasPaused = false;
  const mv = e => { if (!scrub) return; flightSec = at(e) * FLIGHT_DUR; if (flightSec < FLIGHT_DUR - 3) revealT = -1; };
  tr.addEventListener('pointerdown', e => { scrub = true; wasPaused = paused; tr.setPointerCapture(e.pointerId); tr.classList.add('drag'); mv(e); });
  tr.addEventListener('pointermove', mv);
  const end = () => { if (!scrub) return; scrub = false; tr.classList.remove('drag'); paused = wasPaused; setPlay(); };
  tr.addEventListener('pointerup', end); tr.addEventListener('pointercancel', end);
}
function onSeg(i) {
  const g = SEGS[i];
  $('#rName').textContent = g.name; $('#rSub').textContent = `${g.sub} · ${g.km} كم`; $('#rType').textContent = g.kind === 'dirt' ? 'رملي ممهد' : g.kind === 'motorway' ? 'طريق سريع' : 'إسفلت';
  $('#rType').className = g.kind === 'dirt' ? 'dirt' : g.kind === 'motorway' ? 'mw' : ''; $('#tTip').textContent = g.name;
  if (scrub) return;
  const el = $('#feat'); el.classList.add('off'); clearTimeout(onSeg.h); onSeg.h = setTimeout(() => { $('#fIc').innerHTML = ic(g.i); $('#fT').textContent = g.t; $('#fS').textContent = g.s; el.classList.remove('off'); }, 260);
  if (navigator.vibrate && g.kind === 'dirt') try { navigator.vibrate(12); } catch (e) { }
}

/* ============ الحلقة ============ */
const resize = () => { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.fov = portrait() ? 62 : 50; camera.updateProjectionMatrix(); if (mode === 'land') setSheet(sheetState); };
addEventListener('resize', resize); resize();
let last = performance.now(), time = 0, viewOff = 0, tileTick = 1;
const v1 = new THREE.Vector3(), v2 = new THREE.Vector3();
function frame() {
  const now = performance.now(), dt = Math.min(.1, (now - last) / 1000); last = now; time += dt;
  routeMat.uniforms.uTime.value = time; plotMat.uniforms.uTime.value = time;
  let k = 1 - Math.exp(-dt * 2.6);
  if (mode === 'intro' || mode === 'load') { introT += dt; introPose(introT, wantPos, wantLook); if (mode === 'load' || introT > 2.5) { camPos.copy(wantPos); camLook.copy(wantLook); } routeMat.uniforms.uProg.value = 0; routeMat.uniforms.uShow.value = .0; }
  else if (mode === 'warp') {
    warpT = Math.min(1, warpT + dt / WARP_DUR); const e = ease(warpT);
    orbitPose(orbit, arrPos, arrLook);
    wantPos.lerpVectors(warpFromP, arrPos, e); if (WARP_DUR < 4) wantPos.y += Math.sin(Math.PI * e) * 900;
    wantLook.lerpVectors(warpFromL, arrLook, ss(0, .7, warpT)); k = 1 - Math.exp(-dt * 8);
    if (warpT > .8 && revealT < 0) startReveal();
    if (warpT >= 1) toLand();
  }
  else if (mode === 'flight') {
    if (!paused && !scrub) flightSec += dt;
    flightSec = Math.min(flightSec, FLIGHT_DUR); flightT = flightSec / FLIGHT_DUR;
    const st = distAtTime(flightSec), d = st.frac * RL;
    if (st.i !== segIdx) { segIdx = st.i; onSeg(segIdx); }
    routeMat.uniforms.uProg.value = Math.min(1, st.frac + .001);
    routeAt(d, v1); comet.position.set(v1.x, v1.y + 10, v1.z); comet.scale.setScalar(60 + 30 * Math.sin(time * 5) ** 2);
    altCur += (ALT[SEGS[segIdx].kind] - altCur) * (1 - Math.exp(-dt * (scrub ? 3 : .55)));
    const back = 340 + altCur * .5;
    routeAt(d - back, v2); wantPos.set(v2.x, Math.max(v2.y + altCur, H(v2.x, v2.z) + 160), v2.z);
    routeAt(d + 40 + altCur * .08, wantLook); wantLook.y = H(wantLook.x, wantLook.z);
    const e = ss(SEG_T[SEGS.length - 1] + SEGS[SEGS.length - 1].dur * .45, FLIGHT_DUR, flightSec); orbitPose(orbit, arrPos, arrLook);
    wantPos.lerp(arrPos, e); wantLook.lerp(arrLook, e);
    k = scrub ? 1 - Math.exp(-dt * 5) : flightSec < 2 ? 1 - Math.exp(-dt * 1.1) : 1 - Math.exp(-dt * 1.9);
    const left = 1 - st.frac, mT = '' + Math.max(0, Math.ceil(PROJECT.min * left)), kT = (G.routeKm * left).toFixed(1); if (mT !== hudTxt[0]) { hudTxt[0] = mT; $('#hMin').textContent = mT; } if (kT !== hudTxt[1]) { hudTxt[1] = kT; $('#hKm').textContent = kT; }
    setTrack(flightT);
    if (flightSec > FLIGHT_DUR - 1.8 && revealT < 0) startReveal();
    if (flightT >= 1 && !scrub && !paused) toLand();
  } else if (mode === 'land') {
    for (const key of ['az', 'el', 'r', 'tx', 'tz']) orbit[key] += (orbitGoal[key] - orbit[key]) * (1 - Math.exp(-dt * 6));
    orbitPose(orbit, wantPos, wantLook); k = 1 - Math.exp(-dt * 5);
    if (revealT >= 0 && revealT < 6 && performance.now() - lastTouch > 1500) orbitGoal.az += dt * .09;
    routeMat.uniforms.uShow.value = Math.max(0, routeMat.uniforms.uShow.value - dt); routeMat.uniforms.uTail.value = Math.min(1, routeMat.uniforms.uTail.value + dt); routeMat.uniforms.uProg.value = 1;
  }
  if (revealT >= 0) revealT += dt; plotMat.uniforms.uRT.value = revealT; ringMat.uniforms.uRT.value = revealT; outlineMat.uniforms.uRT.value = revealT;
  uploadOne(); tileTick += dt; if (tileTick > .25) { tileTick = 0; const fp = (mode === 'intro' || mode === 'load') ? [new THREE.Vector3(AIRX - 600, 0, AIRZ - 1500)] : [camLook.clone(), camera.position.clone()]; if (mode === 'flight') { for (const ah of [2.5, 5.5]) fp.push(routeAt(distAtTime(Math.min(FLIGHT_DUR, flightSec + ah)).frac * RL)); }  if (mode === 'warp') fp.push(arrLook.clone()); updateTiles(fp); }
  camPos.lerp(wantPos, k); camLook.lerp(wantLook, k);
  camera.position.copy(camPos); camera.lookAt(camLook);
  const wantOff = (mode === 'land' && !desk() && portrait()) ? (sheetState === 'mid' ? .24 : sheetState === 'peek' ? .1 : 0) : 0;
  viewOff += (wantOff - viewOff) * (1 - Math.exp(-dt * 5));
  const dx = (mode === 'land' && desk()) ? -210 : 0;
  if (viewOff > .002 || dx) camera.setViewOffset(innerWidth, innerHeight, dx, innerHeight * viewOff, innerWidth, innerHeight); else camera.clearViewOffset();
  sky.position.copy(camera.position);
  scene.fog.density = mode === 'land' ? .00004 : .000045;
  renderer.render(scene, camera); updateLabels();
  requestAnimationFrame(frame);
}

/* ============ التشغيل ============ */
(async () => {
  try {
    sBar.style.width = '8%';
    await loadScript('tex-big.js'); sBar.style.width = '55%';
    const tBig = await texFrom(TEX.big, mobile ? 4096 : 8192); scene.add(bigMesh(tBig)); delete TEX.big;
    await loadScript('tex-near.js'); sBar.style.width = '78%';
    const tNear = await texFrom(TEX.near, 4096);
    { const nm = rectMesh(G.near, HN, tNear, .035, (x, z) => inside(G.core, x, z, 40) ? 14 : 0); const fm = nm.material.onBeforeCompile; const mm = maskify(new THREE.MeshLambertMaterial()); const mk = mm.onBeforeCompile; nm.material.onBeforeCompile = sh => { fm(sh); mk(sh); }; scene.add(nm); } delete TEX.near;
    await loadScript('tex-core.js'); sBar.style.width = '92%';
    const tCore = await texFrom(TEX.core, 4096); scene.add(rectMesh(G.core, HC, tCore, .07)); delete TEX.core;
    buildPlotMesh(); buildRingMesh(); buildOutline(); buildTrees(); initLabels();
    sBar.style.width = '100%';
    frame();
    setTimeout(() => { $('#splash').style.opacity = 0; setTimeout(() => $('#splash').remove(), 900); descend(); }, 500);
  } catch (err) { $('#sTxt').textContent = 'تعذّر التحميل، حدّث الصفحة'; console.error(err); }
})();

let welcomed = false;
function welcome() { const mb = $('#menuBtn'); if (!welcomed) { welcomed = true; const w = $('#welcome'); setTimeout(() => w.classList.add('on'), 500); setTimeout(() => w.classList.remove('on'), 4600); setTimeout(() => mb.classList.add('on'), 1600); setTimeout(swipeHint, 5200); } else mb.classList.add('on'); }
$('#menuBtn').addEventListener('click', () => setSheet('full'));
$('#shClose').addEventListener('click', () => setSheet('closed'));

function swipeHint() { const h = $('#swipeHint'), hand = $('#shHand'); if (!h || performance.now() - lastTouch < 1200) return; h.classList.add('on'); const az0 = orbitGoal.az, t0 = performance.now(), D = 4200;
  const step = () => { const t = (performance.now() - t0) / D; if (t >= 1 || performance.now() - lastTouch < 300) { h.classList.remove('on'); hand.style.transform = ''; return; }
    const sw = Math.sin(t * Math.PI * 2 * 1.5) * Math.min(1, t * 6) * Math.min(1, (1 - t) * 6); hand.style.transform = `translateX(${sw * 60}px) rotate(${sw * -8}deg)`; orbitGoal.az = az0 - sw * .32; requestAnimationFrame(step); };
  requestAnimationFrame(step); }
}
