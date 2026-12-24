// One fixed 3D world behind the page. Top: the office, the game, and every game it ever shipped on the horizon.
// Scroll and the camera drops through the floor into the four things that run it.
import * as T from 'three'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { InteractionManager } from 'three/examples/jsm/interaction/InteractionManager.js'
const $ = i => document.getElementById(i), MC = window.MC, B = window.BUILD, C = 16, R = 8, HQ = location.search.includes('hq')
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, mix = (a, b, k) => a + (b - a) * k, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = k => (k = cl(k), k * k * (3 - 2 * k))
const cv = document.createElement('canvas'); cv.className = 'gl'; cv.setAttribute('content', 'drawable'); const HTML3D = cv.content === 'drawable'; document.body.prepend(cv)
const gl = new T.WebGLRenderer({ canvas: cv, powerPreference: 'high-performance' }), sc = new T.Scene(), cam = new T.PerspectiveCamera(34, 1, .5, 220)
sc.background = new T.Color(0x07080a); sc.fog = new T.Fog(0x07080a, 34, 105)
let dpr = Math.min(devicePixelRatio, 2), bloomOn = true
const rt = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 4 }), comp = new EffectComposer(gl, rt), bloom = new UnrealBloomPass(new T.Vector2(4, 4), .34, .5, 1)
comp.addPass(new RenderPass(sc, cam)); comp.addPass(bloom); comp.addPass(new OutputPass)
sc.add(new T.HemisphereLight(0xcfe8dc, 0x0a0d0b, 1.1)); const key = new T.DirectionalLight(0xffffff, 1.5); key.position.set(-6, 14, 9); sc.add(key)
const fill = new T.PointLight(0x39ff88, 20, 26, 1.6); fill.position.set(0, 3.2, -5); sc.add(fill); const back = new T.DirectionalLight(0x9dffc8, 2.2); back.position.set(0, 9, -34); back.target.position.set(0, 5, -16); sc.add(back, back.target)
const basic = o => new T.MeshBasicMaterial(o), std = o => new T.MeshStandardMaterial({ roughness: .55, ...o }), box = (x, y, z) => new T.BoxGeometry(x, y, z)
const inst = (g, m, n = 128, p = sc) => { const x = new T.InstancedMesh(g, m, n); x.instanceMatrix.setUsage(T.DynamicDrawUsage); x.frustumCulled = false; p.add(x); return x }
const d = new T.Object3D, col = new T.Color, put = (m, i, x, y, z, s = 1, rx = 0) => { d.position.set(x, y, z); d.rotation.set(rx, 0, 0); d.scale.setScalar(s); d.updateMatrix(); m.setMatrixAt(i, d.matrix) }
const rand = s => () => (s = (s * 48271) % 2147483647) / 2147483647
// ---- the office
const WW = 14, WD = 6, ZW = -9, slab = new T.Mesh(box(18.4, .5, 17.6), std({ color: 0x101412, roughness: .35, metalness: .3 })); slab.position.set(0, -.27, -4); sc.add(slab)
const plate = new T.Mesh(box(WW, .24, WD), std({ color: 0x1d3026, roughness: .5 })); plate.position.set(0, .12, ZW); sc.add(plate)
const desk = inst(box(.92, .1, .8), std({ color: 0xffffff })), mon = inst(box(.66, .46, .06), basic({})), body = inst(new T.CapsuleGeometry(.15, .16, 4, 10), std({ color: 0xffffff })), head = inst(new T.SphereGeometry(.15, 18, 14), std({ color: 0xffffff }))
const glow = inst(new T.PlaneGeometry(1.5, 1.5).rotateX(-Math.PI / 2), basic({ transparent: true, opacity: .07, blending: T.AdditiveBlending, depthWrite: false }))
const NV = 260, vox = inst(box(1, 1, 1), std({ roughness: .4 }), NV), ghost = inst(box(1, 1, 1), basic({ transparent: true, opacity: .028, color: 0x9fd8b6, depthWrite: false, blending: T.AdditiveBlending }), NV)
const PAL = [[0xff3b30, 0xffb000, 0x39ff88, 0x1d9bff, 0xff3df2], [0x00e5ff, 0xf4f6f2, 0xff3df2, 0xffe14d, 0x7c5cff], [0xff7a00, 0x39ff88, 0xf4f6f2, 0xff2d6f, 0x21d4fd]]
const pop = new Float32Array(NV); let V3 = [], built = 0, seedB = -1
function plan(b) {
  const v = []; let s = b * 9301 + 49297; const rnd = () => (s = (s * 233280 + 12345) % 2147483647) / 2147483647, pal = PAL[b % 3], tw = 1 + b % 2, cx = [-WW / 4, WW / 4], turn = .4 + rnd() * .35
  for (let k = 0; k < 70; k++) for (let t = 0; t < tw; t++) { const a = k * turn + t * Math.PI, c = tw == 2 ? cx[t] : 0; v.push([c + Math.cos(a) * 2.3 * (tw == 2 ? .75 : 1), .5 + k * .075, Math.sin(a) * 1.98, .62, .2, pal[(k + t) % 5]]) }
  for (let t = 0; t < tw; t++) for (let y = 0; y < 6; y++) v.push([tw == 2 ? cx[t] : 0, .6 + y * .95, 0, .5, .95, y % 2 ? 0x2c3a33 : 0x3a4b42])
  for (let k = 0; k < 14; k++) { const x = (rnd() - .5) * (WW - 1), z = (rnd() - .5) * (WD - 1), h = 1 + Math.floor(rnd() * 3); for (let y = 0; y < h; y++) v.push([x, .5 + y * .5, z, .44, .5, y == h - 1 ? pal[k % 5] : 0x54665b]) }
  for (let t = 0; t < tw; t++) v.push([tw == 2 ? cx[t] : 0, 6.5, 0, .9, .9, 0xffb000])
  return v.slice(0, NV).sort((a, b) => a[1] - b[1])
}
function setPlan(b) { V3 = plan(b); for (let k = 0; k < NV; k++) { const v = V3[k]; d.rotation.set(0, 0, 0); if (v) { d.position.set(v[0], v[1], ZW + v[2]); d.scale.set(v[3], v[4], v[3]) } else d.scale.setScalar(0); d.updateMatrix(); ghost.setMatrixAt(k, d.matrix); vox.setColorAt(k, col.set(v ? v[5] : 0)) } ghost.instanceMatrix.needsUpdate = vox.instanceColor.needsUpdate = true }
// ---- every shipped game stays on the horizon. nobody edits this: it is drawn from the build number.
const SK = 40; let sky = null, skyN = -1
function skyline(b) { const n = Math.min(SK, b - 1); if (n == skyN) return; skyN = n; if (sky) { sc.remove(sky); sky.dispose() } if (n < 1) return; const all = []
  for (let k = 0; k < n; k++) { const id = b - 1 - k, r = rand(id * 7919 + 13), side = k % 2 ? 1 : -1, x = side * (11 + (k >> 1) % 7 * 5.4 + r() * 2), z = -15 - Math.floor(k / 14) * 9 - r() * 5; for (const v of plan(id)) all.push([x + v[0] * .72, v[1] * (1 + r() * .02) - .5, z + v[2] * .72, v[3] * .72, v[4], v[5]]) }
  sky = inst(box(1, 1, 1), std({ roughness: .5, emissive: 0xffffff, emissiveIntensity: 0 }), all.length); all.forEach((v, i) => { d.position.set(v[0], v[1], v[2]); d.rotation.set(0, 0, 0); d.scale.set(v[3], v[4], v[3]); d.updateMatrix(); sky.setMatrixAt(i, d.matrix); sky.setColorAt(i, col.set(v[5])) }) }
// ---- commits
const NP = 600, pcs = inst(box(.16, .16, .16), basic({}), NP), pa = new Int16Array(NP).fill(-1), pt = new Float32Array(NP), pv = new Float32Array(NP), pm = new Uint8Array(NP); let pn = 0
const COL = [0x39ff88, 0xff3df2, 0xffb000, 0x2a49ff, 0x0c0e0d].map(c => new T.Color(c)), RED = new T.Color(0xff3b30), jump = new Float32Array(128), out = new Float32Array(128), px = i => i % C - 7.5, pz = i => Math.floor(i / C) - 3.5
for (let k = 0; k < NP; k++) pcs.setColorAt(k, COL[0])
const emit = (i, m, v) => { const k = pn++ % NP; pa[k] = i; pt[k] = 0; pv[k] = v; pm[k] = m }
let quake = 0, kick = 0, hover = -1, last = 0, down = false, swept = -1
MC.fx = k => { if (!MC.st) return; if (k == 7) kick = 1; else if (k != 13) quake = 1; if (k > 12) for (let i = 0; i < 128; i++) if (MC.st.s[i] % 8 == 0 || k == 15) for (let j = 0; j < 3; j++) emit(i, k == 13 ? 0 : k == 14 ? (j ? 1 : 0) : 2, .9 + Math.random() * .9) }
// ---- the boss. a box until it is you.
const boss = new T.Group, skin = std({ color: 0x46544d, roughness: .5, metalness: .2, emissive: 0x0b1a13 }), eyeM = basic({ color: new T.Color(0x39ff88).multiplyScalar(2) }), part = (g, m, x, y, z) => { const p = new T.Mesh(g, m); p.position.set(x, y, z); boss.add(p); return p }
part(box(6.4, 5.4, 5), skin, 0, 0, 0); const eyes = [part(box(1.25, .8, .2), eyeM, -1.45, .55, 2.55), part(box(1.25, .8, .2), eyeM, 1.45, .55, 2.55)], mouth = part(box(2.4, .24, .2), eyeM, 0, -1.35, 2.55)
part(box(.9, 2.3, 2.2), std({ color: 0x0b0d0c }), -3.6, .2, 0); part(box(.9, 2.3, 2.2), std({ color: 0x0b0d0c }), 3.6, .2, 0); const band = part(new T.TorusGeometry(3.65, .22, 10, 40, Math.PI), std({ color: 0xff3b30 }), 0, .9, 0); band.scale.y = .72; part(box(11, 4, 3.4), std({ color: 0x141917 }), 0, -5.2, -.6)
boss.scale.setScalar(.86); boss.position.set(0, 4, -16.5); sc.add(boss); const look = { x: 0, y: 0 }; addEventListener('pointermove', e => { look.x = e.clientX / innerWidth * 2 - 1; look.y = e.clientY / innerHeight * 2 - 1 })
// ---- words that live in the room, behind your head when you are in it
const wc = document.createElement('canvas'); wc.width = 2048; wc.height = 512; const wt = new T.CanvasTexture(wc); wt.colorSpace = T.SRGBColorSpace
const word = new T.Mesh(new T.PlaneGeometry(13, 3.25), new T.MeshBasicMaterial({ map: wt, transparent: true, depthWrite: false, fog: false })); word.visible = false; word.renderOrder = 4; sc.add(word); let wordT = 0, wordE = 0
MC.word = (t, c, ms) => { const g = wc.getContext('2d'); g.clearRect(0, 0, 2048, 512); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fontStretch = 'expanded'; let s = 420; do g.font = `900 ${s -= 10}px A`; while (g.measureText(t).width > 1990); g.lineWidth = 26; g.lineJoin = 'round'; g.strokeStyle = '#07080a'; g.strokeText(t, 1024, 266); g.fillStyle = c; g.fillText(t, 1024, 266); wt.needsUpdate = true; word.visible = true; wordT = performance.now(); wordE = wordT + ms }
// ---- under the floor. four layers, top to bottom, all of them live.
const L = i => -15 * i, layer = (i, w = 13, h = 9) => { const g = new T.Group; g.position.y = L(i); const m = new T.Mesh(box(w, .4, h), std({ color: 0x121715, roughness: .3, metalness: .4 })); m.position.y = -.2; const e = new T.LineSegments(new T.EdgesGeometry(m.geometry), new T.LineBasicMaterial({ color: 0x4f7a63 })); e.position.y = -.2; e.scale.setScalar(1.004); g.add(m, e); sc.add(g); return g }
const label = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; const re = () => { const g = c.getContext('2d'); g.clearRect(0, 0, w, h); draw(g, w, h); t.needsUpdate = true }; re(); return { t, re } }
const g1 = layer(1), panel = $('panel'), im = new InteractionManager; let screenM
if (HTML3D) { document.body.classList.add('html3d'); panel.setAttribute('drawable', ''); cv.append(panel); const tx = new T.HTMLTexture(panel), m = new T.ShaderMaterial({ uniforms: { t: { value: tx } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform sampler2D t;varying vec2 u;void main(){gl_FragColor=vec4(pow(texture2D(t,u).rgb,vec3(2.2)),1.);\n#include <colorspace_fragment>\n}' }); m.map = tx; screenM = new T.Mesh(new T.PlaneGeometry(9.6, 6), m); im.connect(gl, cam); im.add(screenM) }
else { const l = label(960, 600, (g, w, h) => { g.fillStyle = '#0b0e0c'; g.fillRect(0, 0, w, h); g.fillStyle = '#39ff88'; g.font = '700 30px M'; [...$('log').children].slice(-9).forEach((x, i) => g.fillText(x.textContent.slice(0, 48), 40, 80 + i * 56)) }); screenM = new T.Mesh(new T.PlaneGeometry(9.6, 6), new T.MeshBasicMaterial({ map: l.t, fog: false })); setInterval(l.re, 1200) }
screenM.position.set(0, 3.5, 0); screenM.rotation.x = -.06; g1.add(screenM); const bez = new T.Mesh(box(10, 6.4, .3), std({ color: 0x1b211e, metalness: .5 })); bez.position.set(0, 3.5, -.2); bez.rotation.x = -.06; const leg = new T.Mesh(box(1, 1, .6), bez.material); leg.position.set(0, .3, -.3); g1.add(bez, leg)
const g2 = layer(2), tw = [-4.6, 4.6].map((x, i) => { const b = new T.Mesh(box(2.4, i ? 4.4 : 1.7, 2.4), std({ color: i ? 0x232a27 : 0xf4f6f2 })); b.position.set(x, i ? 2.2 : .85, 0); g2.add(b); return b }), NW = 80, wire = inst(box(.26, .26, .26), basic({}), NW, g2), wp = new Float32Array(NW).fill(2), wd = new Uint8Array(NW); let wn = 0
for (let i = 0; i < 6; i++) { const b = new T.Mesh(box(1.8, .1, .05), basic({ color: new T.Color(0x39ff88).multiplyScalar(1.6) })); b.position.set(4.6, .9 + i * .55, 1.23); g2.add(b) }
MC.req = (ms, click) => { for (let j = 0; j < (click ? 14 : 5); j++) { const k = wn++ % NW; wp[k] = -j * .05; wd[k] = click ? 1 : 0 } $('ms').textContent = Math.round(ms) }
// the shaft: cables from the office floor down through every layer, carrying whatever the agents are doing
const NC = 44, cab = inst(box(.05, 90, .05), basic({ color: 0x16301f }), NC), pulse = inst(box(.13, .7, .13), basic({}), NC * 3), cx = [], cr = rand(77)
for (let i = 0; i < NC; i++) { const a = cr() * Math.PI * 1.3 + Math.PI * .85, q = 11 + cr() * 13; cx.push([Math.cos(a) * q * 1.25, Math.sin(a) * q * .7 - 4, 2 + cr() * 5, cr() * 60, cr() < .72 ? 0 : cr() < .5 ? 1 : 2]); put(cab, i, cx[i][0], -46, cx[i][1]) }
const g3 = layer(3, 15, 9); g3.scale.setScalar(.84); const bars = inst(box(.62, 1, .62), std({ roughness: .35 }), 128, g3), nums = label(1500, 900, (g, w, h) => { g.fillStyle = '#121715'; g.fillRect(0, 0, w, h); const s = MC.st; if (!s) return; g.fillStyle = '#4f7360'; g.font = '500 30px M'; const t = [...s.h, ...s.s].join(' '); for (let i = 0; i * 80 < t.length; i++) g.fillText(t.slice(i * 80, i * 80 + 80), 24, 46 + i * 44) }), num = new T.Mesh(new T.PlaneGeometry(15, 9).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: nums.t })); num.position.y = .01; g3.add(num)
const g4 = layer(4, 13, 9), slabs = B.names.map((n, i) => { const l = label(1024, 128, (g, w, h) => { g.fillStyle = '#0d1a13'; g.fillRect(0, 0, w, h); g.fillStyle = '#39ff88'; g.fillRect(0, 0, 14, h); g.font = '700 58px M'; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillText(n, 50, 66); g.textAlign = 'right'; g.fillText('✓', w - 34, 66) }), e = std({ color: 0x173524 }), f = new T.MeshBasicMaterial({ map: l.t }), m = new T.Mesh(box(8, 1, 1.5), [e, e, e, e, f, e]); g4.add(m); return [m, l] })
document.fonts.ready.then(() => { slabs.forEach(s => s[1].re()); nums.re() })
setInterval(() => { if (Math.abs(depth - 3) < 1.2) nums.re() }, 900)
// ---- camera
let W = 0, H = 0, depth = 0, bossOn = 0, stage = null, frames = 0, slowT = 0, fps = 60
const rect = { x: 0, y: 0, w: 1, h: 1 }, cur = { x: 0, y: 0, z: 40, lx: 0, ly: 0, lz: 0 }
function size() { W = cv.clientWidth; H = cv.clientHeight; gl.setPixelRatio(dpr); gl.setSize(W, H, false); comp.setPixelRatio(dpr); comp.setSize(W, H); bloom.setSize(W * dpr / 2, H * dpr / 2) }
const phone = () => W < 901
function camera(t, dt) {
  const s = $('floor').getBoundingClientRect(), hood = $('hood').getBoundingClientRect(), sec = hood.height / 4; depth = cl((innerHeight - hood.top) / Math.max(1, sec) - (phone() ? .15 : .1), 0, 4.0)
  const k = ease(depth), hx = phone() ? 0 : W * .4, hh = phone() ? innerHeight * .6 : H, y0 = s.top + scrollY
  rect.x = mix(s.left, hx, k); rect.y = mix(y0, 0, k); rect.w = mix(s.width, W - hx, k); rect.h = mix(s.height, hh, k)
  cam.aspect = rect.w / rect.h; const tf = Math.tan(17 * Math.PI / 180), fit = (w, h) => Math.max(w / (2 * tf * cam.aspect), h / (2 * tf))
  let p
  if (k < .001) { const D = bossOn ? fit(12.6, 15.4) : fit(18.4, 15.8), a = bossOn ? .3 : phone() ? .62 : .5; p = [0, 0, 0, 0, bossOn ? 3.9 : 2.1, bossOn ? -3 : -3.4]; p[1] = p[4] + D * Math.sin(a); p[2] = p[5] + D * Math.cos(a); if (!calm) { p[0] = Math.sin(t * .13) * 1.2 + look.x * 1.1; p[1] += Math.sin(t * .19) * .3 } p[2] -= kick * 5 }
  else { const i = cl(depth, 1, 4), f = i % 1, y = L(Math.floor(i) + ease((f - .25) / .5)), D = phone() ? fit(12.6, 9) : fit(13, 8.8); p = [Math.sin(t * .16 + depth * 1.3) * (calm ? 0 : 3.2), y + 2.6 + D * .24, D * .97, 0, y + 2.6, 0]; if (depth < 1) { const q = 1.6, D0 = fit(18.2, 14.6); p[1] = mix(q + D0 * .48, p[1], k); p[2] = mix(-3.4 + D0 * .87, p[2], k); p[4] = mix(q, p[4], k); p[5] = mix(-3.4, 0, k); p[0] *= k } }
  const a = 1 - Math.exp(-dt * (k > .001 ? 14 : 5)); ['x', 'y', 'z', 'lx', 'ly', 'lz'].forEach((n, i) => cur[n] += (p[i] - cur[n]) * a)
  const q = calm ? 0 : quake * .35; cam.position.set(cur.x + (Math.random() - .5) * q, cur.y + (Math.random() - .5) * q, cur.z); cam.lookAt(cur.lx, cur.ly, cur.lz)
  cam.setViewOffset(rect.w, rect.h, -rect.x, -rect.y, W, H); cam.updateMatrixWorld(); kick *= Math.exp(-dt * 3); quake *= Math.exp(-dt * 5)
}
const beat = [0, 0, 0]
function frame(ms) {
  requestAnimationFrame(frame); const st = MC.st, t = ms / 1000, raw = (ms - last) / 1000, dt = Math.min(.05, raw); last = ms; camera(t, dt)
  frames++; slowT += raw; if (frames == 50) { fps = Math.round(50 / slowT); $('fps').textContent = fps; if (!HQ && fps < 40 && document.hasFocus()) { if (dpr > 1.25) { dpr = Math.max(1, dpr - .5); size() } else if (bloomOn) bloomOn = false; else if (dpr > .75 && fps < 22) { dpr = .75; size() } } frames = slowT = 0 }
  const top = depth < 1.1, off = document.body.classList.contains('off')
  if (st && top) {
    if (st.h[0] != seedB) { seedB = st.h[0]; setPlan(seedB); built = 0; skyline(seedB) }
    const want = Math.min(V3.length, Math.round(V3.length * st.h[1] / 300000)), hot = st.h[3] <= st.h[9]
    if (built < want && (want - built > 20 || Math.random() < .5)) pop[built++] = 1; else if (built > want) built -= Math.min(4, built - want)
    for (let k = 0; k < NV; k++) { const v = V3[k]; if (!v || k >= built) { d.scale.setScalar(0); d.updateMatrix(); vox.setMatrixAt(k, d.matrix); continue } pop[k] *= .88; d.position.set(v[0] + (Math.random() - .5) * quake * .3, v[1] + pop[k] * 2.5, ZW + v[2] + (Math.random() - .5) * quake * .3); d.rotation.set(0, pop[k] * 2, 0); d.scale.set(v[3], v[4], v[3]); d.updateMatrix(); vox.setMatrixAt(k, d.matrix) }
    for (let n = hot ? 5 : 1; n--;) { const i = Math.floor(Math.random() * 128); if (st.s[i] % 8 == 0 && Math.random() < .35) emit(i, 0, .4 + Math.random() * .3) }
    for (let i = 0; i < 128; i++) {
      const v = st.s[i], c = Math.min(v % 8, 4), lv = (v >> 3) % 8, x = px(i), z = pz(i), ph = i * 1.7; jump[i] *= .86; out[i] += ((c == 2 ? 1 : 0) - out[i]) * .02
      const y = Math.abs(Math.sin(jump[i] * 3)) * jump[i], blink = c == 0 ? .78 + .3 * Math.sin(t * 9 + ph) : c == 2 ? (Math.sin(t * 7 + ph) > 0 ? 1.1 : .2) : c == 3 ? .7 : 1, dead = off ? .06 : 1
      put(desk, i, x, .1 + y, z - .1); desk.setColorAt(i, col.set(i == hover ? 0x6b7a72 : 0x2a322e)); put(mon, i, x, .46 + y, z - .3, 1, c == 3 ? -1.1 : -.14); mon.setColorAt(i, col.copy(COL[c]).multiplyScalar(blink * dead * (jump[i] > .1 ? 1.9 : .96))); put(glow, i, x, .17, z + .1); glow.setColorAt(i, col.copy(COL[c]).multiplyScalar(c == 4 ? 0 : blink * dead))
      const bob = c == 1 ? .1 * Math.abs(Math.sin(t * 3 + ph)) : c == 0 ? .02 * Math.sin(t * 11 + ph) : 0, sx = x + (x < 0 ? -1 : 1) * out[i] * (.95 + .25 * Math.sin(t * 2 + ph)), hz = z + .3 + (c == 1 ? .14 : 0), s = c == 4 ? 0 : 1 + .16 * lv, lean = c == 3 ? .5 : 0
      put(body, i, sx, .3 + y + bob * .6, hz, s, lean); body.setColorAt(i, col.set(lv == 3 ? 0xffb000 : lv ? 0xf4f6f2 : c == 2 ? 0xff8a00 : 0x4a5a52)); put(head, i, sx, (.3 + .33 * s) + y + bob, hz - lean * .3, s); head.setColorAt(i, col.set(c == 2 ? 0xffd9a0 : c == 3 ? 0x7c8780 : 0xffe9d6))
    }
    for (let k = 0; k < NP; k++) { const i = pa[k]; if (i < 0) { put(pcs, k, 0, -9, 0, 0); continue } const p = pt[k] += pv[k] * dt; if (p >= 1) { pa[k] = -1; put(pcs, k, 0, -9, 0, 0); continue }
      const m = pm[k], q = m == 2 ? 1 - p : p, x0 = px(i), z0 = pz(i) - .3, qq = m == 1 && p > .5 ? .5 : q, drop = m == 1 && p > .5 ? (p - .5) * 7 : 0; put(pcs, k, x0 + (x0 * .48 - x0) * qq, Math.max(.1, .75 + qq * 1.2 + Math.sin(qq * Math.PI) * 1.8 - drop), z0 + (ZW - z0) * qq, m ? 1.5 : 1); pcs.setColorAt(k, col.copy(m == 2 || drop ? RED : COL[0]).multiplyScalar(1.5)) }
    for (const m of [desk, mon, head, body, glow, pcs]) m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true; vox.instanceMatrix.needsUpdate = true
    const n = [0, 0, 0, 0, 0]; st.s.forEach(v => n[Math.min(v % 8, 4)]++); const mood = off ? RED : hot ? COL[0] : COL[n[1] > n[0] && n[1] >= n[2] ? 1 : n[2] > n[0] ? 2 : 0]; eyeM.color.lerp(col.copy(mood).multiplyScalar(off ? 1 : 1.9), .05); fill.color.lerp(mood, .05)
    if (!bossOn) { boss.rotation.y += (look.x * .45 - boss.rotation.y) * .08; boss.rotation.x += (.1 + look.y * .22 - boss.rotation.x) * .08; boss.position.y = (phone() ? 1.9 : 3.6) + Math.sin(t * .8) * .12; const bl = off ? .12 : t % 4.3 < .12 ? .1 : 1; eyes.forEach(e => e.scale.y = bl); const yap = word.visible ? 1 + 5 * Math.abs(Math.sin(t * 16)) : 1; mouth.scale.y += (yap - mouth.scale.y) * .4 }
  }
  boss.visible = !bossOn && depth < 1; if (stage) stage(t, dt)
  if (word.visible) { if (ms > wordE || depth > .5) word.visible = false; else { const z = 1 + .5 * Math.exp(-(ms - wordT) / 60); word.position.set(cur.x * .35, bossOn ? 7.9 : 5.1, bossOn ? -5.6 : -4.6); word.scale.setScalar(z); word.quaternion.copy(cam.quaternion); word.material.opacity = cl((wordE - ms) / 250) } }
  if (depth > .2) { for (let i = 0; i < NC * 3; i++) { const c = cx[i % NC], y = -((t * c[2] * (i % 2 ? 1 : -1) + c[3] + i * 7) % 68 + 68) % 68; put(pulse, i, c[0], y - 2, c[1]); pulse.setColorAt(i, col.copy(COL[c[4]]).multiplyScalar(1.5)) } pulse.instanceMatrix.needsUpdate = pulse.instanceColor.needsUpdate = true }
  back.intensity = depth > .5 ? 0 : 2.2; cab.visible = pulse.visible = depth > .2
  if (depth > .4) {
    for (let k = 0; k < NW; k++) { wp[k] += dt * .75; const p = wp[k], q = p < 1 ? p : 2 - p; if (p < 0 || p > 2) put(wire, k, 0, -50, 0, 0); else put(wire, k, mix(-4.4, 4.4, q), (p < 1 ? 1.6 : 1.1) + Math.sin(q * Math.PI) * (p < 1 ? 2.6 : 1), p < 1 ? .4 : -.4); wire.setColorAt(k, col.copy(COL[p < 1 ? (wd[k] ? 2 : 1) : 0]).multiplyScalar(1.6)) } wire.instanceMatrix.needsUpdate = wire.instanceColor.needsUpdate = true
    if (st) { for (let i = 0; i < 128; i++) { const v = st.s[i], h = .15 + Math.min(3.4, (v >> 6) / 60), c = v % 8; d.position.set(px(i) * .86, h / 2, pz(i) * 1.02); d.rotation.set(0, 0, 0); d.scale.set(1, h, 1); d.updateMatrix(); bars.setMatrixAt(i, d.matrix); bars.setColorAt(i, COL[Math.min(c, 4)]) } bars.instanceMatrix.needsUpdate = bars.instanceColor.needsUpdate = true }
    slabs.forEach(([m], i) => { const on = ease((depth - 3.1) * 2.2 - i * .1); m.position.set((i % 2 ? .35 : -.35) + (1 - on) * (i % 2 ? 14 : -14), .55 + i * (6.4 / slabs.length), 0); m.scale.y = 6 / slabs.length }); if (HTML3D) im.update()
  }
  [slab, plate, desk, mon, body, head, glow, vox, ghost, pcs].forEach(m => m.visible = top); if (sky) sky.visible = top; const near = phone() ? .56 : .9; [g1, g2, g3, g4].forEach((g, i) => g.visible = depth > .3 && Math.abs(depth - 1 - i) < near || i == 0 && depth > .3 && depth < 1)
  bloomOn || HQ ? comp.render() : gl.render(sc, cam); if (after) after()
}
let after = null
// ---- hands
const ray = new T.Raycaster, plane = new T.Plane(new T.Vector3(0, 1, 0), -.3), p3 = new T.Vector3, m2 = new T.Vector2
const cell = e => { if (depth > .3) return -1; m2.set(e.clientX / W * 2 - 1, 1 - e.clientY / H * 2); ray.setFromCamera(m2, cam); if (!ray.ray.intersectPlane(plane, p3)) return -1; const x = Math.floor(p3.x + 8), z = Math.floor(p3.z + 4); return x < 0 || x > 15 || z < 0 || z > 7 ? -1 : z * C + x }
const at = i => { p3.set(px(i), .8, pz(i)).project(cam); return [(p3.x + 1) / 2 * W, (1 - p3.y) / 2 * H] }
cv.addEventListener('pointerdown', e => { down = e.pointerType == 'mouse'; swept = -1 }); addEventListener('pointerup', () => { down = false }); cv.addEventListener('pointerleave', () => { hover = -1 })
cv.addEventListener('pointermove', e => { hover = cell(e); cv.style.cursor = hover < 0 ? '' : 'crosshair'; if (down && hover >= 0 && hover != swept) { swept = hover; if (MC.hit(hover, e.clientX, e.clientY - 10, 1)) jump[hover] = .5 } })
cv.addEventListener('click', e => { let i = cell(e); if (i < 0) { m2.set(e.clientX / W * 2 - 1, 1 - e.clientY / H * 2); ray.setFromCamera(m2, cam); if (depth < .3 && boss.visible && ray.intersectObject(boss, true).length) $('be').click(); return }
  if (!MC.tool && MC.st && e.pointerType != 'mouse' && !'12'.includes(MC.st.s[i] % 8)) for (const o of [-1, 1, -C, C, -C - 1, -C + 1, C - 1, C + 1]) { const j = i + o; if (j >= 0 && j < 128 && Math.abs(j % C - i % C) < 2 && '12'.includes(MC.st.s[j] % 8)) { i = j; break } }
  if (i != swept) { jump[i] = .5; MC.hit(i, e.clientX, e.clientY - 10) } })
/** A yell from anywhere: wake up to n agents that are not working. */
MC.yell = n => { if (!MC.st) return 0; const l = []; MC.st.s.forEach((v, i) => { if (v % 8 == 1 || v % 8 == 2) l.push(i) }); let k = 0; while (k < n && l.length) { const i = l.splice(Math.floor(Math.random() * l.length), 1)[0], [x, y] = at(i); jump[i] = .8; MC.hit(i, x, y, 0, 1); k++ } kick = Math.max(kick, .35); return k }
setInterval(() => { if (document.hidden || !MC.st || depth > .2) return; const i = hover >= 0 ? hover : Math.floor(Math.random() * 128), [x, y] = at(i); if (y > 60 && x < rect.x + rect.w - 240) MC.say(i, x, y) }, 3600)
$('py').onclick = () => { const n = MC.yell(3); $('pyn').textContent = n ? `${n} agent${n > 1 ? 's' : ''} heard that` : 'they are all working. suspicious' }
// ---- you
let live = null
$('be').onclick = async () => { if (live) { live.stop(); live = null; return } $('be').disabled = true; $('be').textContent = 'GETTING YOUR CHAIR'
  try { live = await (await import('./boss.js')).start({ T, sc, cv, cam, MC, rect, dpr: () => dpr, mode(on, fn) { bossOn = on ? 1 : 0; stage = fn; document.body.classList.toggle('me', !!on) }, after(fn) { after = fn } }) } catch (e) { live = null; $('bn2').textContent = e && e.name == 'NotAllowedError' ? 'no camera, no chair. allow it in the address bar and try again' : /NotFound|NotReadable|Overconstrained/.test(e && e.name) || !navigator.mediaDevices ? 'no camera found on this thing' : 'the cutout did not load. try that again'; setTimeout(() => { $('bn2').textContent = '' }, 5000) }
  $('be').disabled = false; $('be').textContent = live ? 'LEAVE' : 'BE THE BOSS' }
document.body.classList.add('on3d'); addEventListener('resize', size); size(); if (HQ) window.X3 = { get depth() { return depth }, get fps() { return fps }, HTML3D }; requestAnimationFrame(frame)
