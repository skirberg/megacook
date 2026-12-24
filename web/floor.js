// The stream in 3D: the swarm at its desks in front, the game they are building behind. If this fails to load, the flat grid keeps working.
import * as THREE from '/three.js'
const F = document.getElementById('floor'), MC = window.MC, C = 16, R = 8
const WW = 14, WD = 6, ZW = -R / 2 - 2 - WD / 2, Z0 = ZW - WD / 2 - .6, Z1 = R / 2 + .6
const cv = document.createElement('canvas'); cv.className = 'gl'; F.prepend(cv)
const gl = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); gl.setPixelRatio(Math.min(devicePixelRatio, 2))
const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(28, 1, 1, 400), TILT = .7
const basic = o => new THREE.MeshBasicMaterial(o)
const inst = (g, m, n = 128) => { const x = new THREE.InstancedMesh(g, m, n); x.instanceMatrix.setUsage(THREE.DynamicDrawUsage); x.frustumCulled = false; sc.add(x); return x }
const plate = new THREE.Mesh(new THREE.BoxGeometry(WW, .24, WD), basic({ color: 0x1b2a22 })); plate.position.set(0, .12, ZW); sc.add(plate)
const slab = new THREE.Mesh(new THREE.PlaneGeometry(Math.max(C, WW) + 1.6, Z1 - Z0).rotateX(-Math.PI / 2), basic({ color: 0x0b0e0c })); slab.position.set(0, -.02, (Z0 + Z1) / 2); sc.add(slab)
const edge = new THREE.LineSegments(new THREE.EdgesGeometry(slab.geometry), new THREE.LineBasicMaterial({ color: 0x24302a })); edge.position.copy(slab.position); sc.add(edge)
const desk = inst(new THREE.BoxGeometry(.9, .14, .9), basic({}))
const mon = inst(new THREE.BoxGeometry(.64, .44, .07), basic({}))
const head = inst(new THREE.SphereGeometry(.17, 16, 12), basic({}))
const glow = inst(new THREE.PlaneGeometry(1.25, 1.25).rotateX(-Math.PI / 2), basic({ transparent: true, opacity: .1, blending: THREE.AdditiveBlending, depthWrite: false }))
// The game: a plate, a spiral obstacle tower, a beacon on top. Faint outlines show what is not built yet.
const NV = 260, vox = inst(new THREE.BoxGeometry(1, 1, 1), basic({}), NV), ghost = inst(new THREE.BoxGeometry(1, 1, 1), basic({ transparent: true, opacity: .07, color: 0x9fd8b6, depthWrite: false, blending: THREE.AdditiveBlending }), NV)
const V3 = [], PAL = [[0xff3b30, 0xffb000, 0x39ff88, 0x1d9bff, 0xff3df2], [0x00e5ff, 0xf4f6f2, 0xff3df2, 0xffe14d, 0x7c5cff], [0xff7a00, 0x39ff88, 0xf4f6f2, 0xff2d6f, 0x21d4fd]]
const pop = new Float32Array(NV), tint = new THREE.Color()
let built = 0, seedB = -1
function plan(b) {
  V3.length = 0; let s = b * 9301 + 49297; const rnd = () => (s = (s * 233280 + 12345) % 2147483647) / 2147483647, pal = PAL[b % 3], tw = 1 + b % 2
  const steps = 70, rad = 2.3, cx = [-WW / 4, WW / 4]
  for (let k = 0; k < steps; k++) for (let t = 0; t < tw; t++) { const a = k * .52 + t * Math.PI, c = tw == 2 ? cx[t] : 0; V3.push([c + Math.cos(a) * rad * (tw == 2 ? .75 : 1), .5 + k * .075, Math.sin(a) * Math.min(rad, 2.2) * .9, .62, .2, pal[(k + t) % 5]]) }
  for (let t = 0; t < tw; t++) for (let y = 0; y < 6; y++) V3.push([tw == 2 ? cx[t] : 0, .6 + y * .95, 0, .5, .95, y % 2 ? 0x2c3a33 : 0x3a4b42])
  for (let k = 0; k < 14; k++) { const x = (rnd() - .5) * (WW - 1), z = (rnd() - .5) * (WD - 1), h = 1 + Math.floor(rnd() * 3); for (let y = 0; y < h; y++) V3.push([x, .5 + y * .5, z, .44, .5, y == h - 1 ? pal[k % 5] : 0x54665b]) }
  for (let t = 0; t < tw; t++) V3.push([tw == 2 ? cx[t] : 0, 6.5, 0, .9, .9, 0xffb000])
  V3.length = Math.min(V3.length, NV); V3.sort((a, b) => a[1] - b[1])
  for (let k = 0; k < NV; k++) { const v = V3[k]; if (v) { d.position.set(v[0], v[1], ZW + v[2]); d.rotation.set(0, 0, 0); d.scale.set(v[3], v[4], v[3]); d.updateMatrix(); ghost.setMatrixAt(k, d.matrix) } else { d.scale.setScalar(0); d.updateMatrix(); ghost.setMatrixAt(k, d.matrix) } vox.setColorAt(k, tint.set(v ? v[5] : 0)) }
  ghost.instanceMatrix.needsUpdate = true; vox.instanceColor.needsUpdate = true
}
const NP = 700, com = inst(new THREE.BoxGeometry(.17, .17, .17), basic({}), NP), pa = new Int16Array(NP).fill(-1), pt = new Float32Array(NP), pv = new Float32Array(NP), pm = new Uint8Array(NP)
const COL = [0x39ff88, 0xff3df2, 0xffb000, 0x1d3bff, 0x0c0e0d].map(c => new THREE.Color(c)), RED = new THREE.Color(0xff3b30), col = new THREE.Color(), d = new THREE.Object3D()
for (let k = 0; k < NP; k++) com.setColorAt(k, COL[0])
const jump = new Float32Array(128), out = new Float32Array(128), px = i => i % C - C / 2 + .5, pz = i => Math.floor(i / C) - R / 2 + .5
let hover = -1, pn = 0, quake = 0, last = 0
const emit = (i, mode, v) => { const k = pn++ % NP; pa[k] = i; pt[k] = 0; pv[k] = v; pm[k] = mode }
// modes: 0 a commit flies to the game, 1 conflict (turns red and drops), 2 force push (red, from the game back to the desk)
MC.fx = k => { if (!MC.st) return; if (k != 13 && k != 7) quake = 1
  if (k > 12) for (let i = 0; i < 128; i++) if (MC.st.s[i] % 8 == 0 || k == 15) for (let j = 0; j < 3; j++) emit(i, k == 13 ? 0 : k == 14 ? (j ? 1 : 0) : 2, .9 + Math.random() * .9) }
function size() {
  const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; gl.setSize(w, h, false); cam.aspect = w / h
  const t = Math.tan(14 * Math.PI / 180), zc = (Z0 + Z1) / 2, D = 1.02 * Math.max((Math.max(C, WW) + 2.4) * 1.25 / (2 * t * cam.aspect), ((Z1 - Z0) * Math.sin(TILT) + 7.5 * Math.cos(TILT) + 1) / (2 * t))
  cam.position.set(0, D * Math.sin(TILT) + 1.6, D * Math.cos(TILT) + zc); cam.lookAt(0, 1.6, zc); cam.updateProjectionMatrix(); cam.updateMatrixWorld()
}
const put = (m, i, x, y, z, s = 1, rx = 0) => { d.position.set(x, y, z); d.rotation.set(rx, 0, 0); d.scale.setScalar(s); d.updateMatrix(); m.setMatrixAt(i, d.matrix) }
function frame(ms) {
  const st = MC.st, t = ms / 1000, dt = Math.min(.05, (ms - last) / 1000); last = ms
  if (st) {
    if (st.h[0] != seedB) { seedB = st.h[0]; plan(seedB); built = 0 }
    const want = Math.min(V3.length, Math.round(V3.length * Math.sqrt(st.h[1] / 300000))), hot = st.h[3] <= st.h[9]
    if (built < want && Math.random() < .5) pop[built++] = 1; else if (built > want) built -= Math.min(4, built - want)
    quake *= .92
    for (let k = 0; k < NV; k++) {
      const v = V3[k]; if (!v || k >= built) { d.scale.setScalar(0); d.updateMatrix(); vox.setMatrixAt(k, d.matrix); continue }
      pop[k] *= .88; d.position.set(v[0] + (Math.random() - .5) * quake * .3, v[1] + pop[k] * 2.5, ZW + v[2] + (Math.random() - .5) * quake * .3); d.rotation.set(0, pop[k] * 2, 0); d.scale.set(v[3], v[4], v[3]); d.updateMatrix(); vox.setMatrixAt(k, d.matrix)
    }
    for (let n = hot ? 2 : 1; n--;) { const i = Math.floor(Math.random() * 128); if (st.s[i] % 8 == 0 && Math.random() < .3) emit(i, 0, .4 + Math.random() * .3) }
    for (let i = 0; i < 128; i++) {
      const v = st.s[i], c = Math.min(v % 8, 4), lv = (v >> 3) % 8, x = px(i), z = pz(i), ph = i * 1.7
      jump[i] *= .86; out[i] += ((c == 2 ? 1 : 0) - out[i]) * .02
      const y = Math.abs(Math.sin(jump[i] * 3)) * jump[i]
      put(desk, i, x, .07 + y, z); desk.setColorAt(i, col.set(i == hover ? 0x3a4440 : 0x171c1a))
      const blink = c == 0 ? .72 + .28 * Math.sin(t * 9 + ph) : c == 2 ? (Math.sin(t * 7 + ph) > 0 ? 1 : .15) : 1
      put(mon, i, x, .42 + y, z - .22, 1, c == 3 ? -1.2 : -.12); mon.setColorAt(i, col.copy(COL[c]).multiplyScalar(blink))
      put(glow, i, x, .15, z); glow.setColorAt(i, col.copy(COL[c]).multiplyScalar(c == 4 ? 0 : blink))
      const bob = c == 1 ? .1 * Math.abs(Math.sin(t * 3 + ph)) : c == 0 ? .02 * Math.sin(t * 11 + ph) : 0, side = x < 0 ? -1 : 1
      put(head, i, x + side * out[i] * (.9 + .25 * Math.sin(t * 2 + ph)), .34 + y + bob, z + .24 + (c == 1 ? .16 : 0), c == 4 ? 0 : 1 + .22 * lv)
      head.setColorAt(i, col.set(lv == 3 ? 0xffb000 : c == 2 ? 0xffd27a : c == 3 ? 0x56605a : 0xf4f6f2))
    }
    for (let k = 0; k < NP; k++) {
      const i = pa[k]; if (i < 0) { put(com, k, 0, -9, 0, 0); continue }
      const p = pt[k] += pv[k] * dt; if (p >= 1) { pa[k] = -1; put(com, k, 0, -9, 0, 0); continue }
      const m = pm[k], q = m == 2 ? 1 - p : p, x0 = px(i), z0 = pz(i) - .22, tx = x0 * (WW / C) * .55, qq = m == 1 && p > .5 ? .5 : q, drop = m == 1 && p > .5 ? (p - .5) * 7 : 0
      put(com, k, x0 + (tx - x0) * qq, Math.max(.1, .75 + qq * 1.2 + Math.sin(qq * Math.PI) * 1.6 - drop), z0 + (ZW - z0) * qq, m ? 1.5 : 1.1)
      com.setColorAt(k, m == 2 || drop ? RED : COL[0])
    }
    for (const m of [desk, mon, head, glow, com]) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true }
    vox.instanceMatrix.needsUpdate = true
  }
  gl.render(sc, cam); requestAnimationFrame(frame)
}
const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -.25), p = new THREE.Vector3(), m2 = new THREE.Vector2()
function cell(e) {
  const r = cv.getBoundingClientRect(); m2.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(m2, cam)
  if (!ray.ray.intersectPlane(plane, p)) return -1
  const cx = Math.floor(p.x + C / 2), cz = Math.floor(p.z + R / 2); return cx < 0 || cx >= C || cz < 0 || cz >= R ? -1 : cz * C + cx
}
function screen3(x, y, z) { const r = cv.getBoundingClientRect(); p.set(x, y, z).project(cam); return [r.left + (p.x + 1) / 2 * r.width, r.top + (1 - p.y) / 2 * r.height] }
let down = false, swept = -1
cv.addEventListener('pointerdown', e => { down = e.pointerType == 'mouse'; swept = -1 })
addEventListener('pointerup', () => { down = false })
cv.addEventListener('pointermove', e => { hover = cell(e); if (down && hover >= 0 && hover != swept) { swept = hover; if (MC.hit(hover, e.clientX, e.clientY - 10, 1)) jump[hover] = .5 } })
cv.addEventListener('pointerleave', () => { hover = -1 })
cv.addEventListener('click', e => { let i = cell(e); if (i >= 0 && !MC.tool && MC.st && e.pointerType != 'mouse' && !'12'.includes(MC.st.s[i] % 8)) for (const o of [-1, 1, -C, C, -C - 1, -C + 1, C - 1, C + 1]) { const j = i + o; if (j >= 0 && j < 128 && Math.abs(j % C - i % C) < 2 && '12'.includes(MC.st.s[j] % 8)) { i = j; break } }
  if (i >= 0 && i != swept) { jump[i] = .5; MC.hit(i, e.clientX, e.clientY - 10) } })
setInterval(() => { if (document.hidden || !MC.st) return; const i = hover >= 0 ? hover : Math.floor(Math.random() * 128), r = cv.getBoundingClientRect(), [x, y] = screen3(px(i), .7, pz(i)); if (y > r.top + 40 && y < r.bottom - 30 && x < r.right - 240) MC.say(i, x, y) }, 3600)
new ResizeObserver(size).observe(cv); document.body.classList.add('on3d'); size(); requestAnimationFrame(frame)
