// You, cut out of your webcam and looming over the office. Everything here runs in this tab. No frame or sound is sent anywhere.
const $ = i => document.getElementById(i)
const YELL = ['BACK TO WORK', 'LOCK IN', 'COOK', 'I AM PAYING FOR THIS', 'SWARM IT', 'MEGACOOK', 'WHO ESCAPED', 'NO MORE CASINOS', 'SHIP IT']
export async function start({ T, sc, cv, MC, rect, dpr, mode, after }) {
  const want = { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' }; let cam
  try { cam = await navigator.mediaDevices.getUserMedia({ video: want, audio: true }) } catch (e) { cam = await navigator.mediaDevices.getUserMedia({ video: want }) }
  let seg, ac
  try {
    const v = document.createElement('video'); v.srcObject = new MediaStream(cam.getVideoTracks()); v.muted = v.playsInline = true; await v.play()
    const { FilesetResolver, ImageSegmenter } = await import(new URL('/vision/vision_bundle.mjs', location.href).href), files = await FilesetResolver.forVisionTasks('/vision')
    const make = delegate => ImageSegmenter.createFromOptions(files, { baseOptions: { modelAssetPath: '/vision/selfie.tflite', delegate }, runningMode: 'VIDEO', outputConfidenceMasks: true, outputCategoryMask: false })
    try { seg = await make('GPU') } catch { seg = await make('CPU') }
    const ar = v.videoWidth / v.videoHeight || 4 / 3, w = 256, h = Math.round(256 / ar), small = document.createElement('canvas'); small.width = w; small.height = h; const sg = small.getContext('2d', { willReadFrequently: true })
    const data = new Uint8Array(w * h), soft = new Float32Array(w * h), mask = new T.DataTexture(data, w, h, T.RedFormat); mask.unpackAlignment = 1; mask.magFilter = mask.minFilter = T.LinearFilter; mask.flipY = true
    const vt = new T.VideoTexture(v); vt.colorSpace = T.NoColorSpace; const pw = Math.min(13, 10.4 * ar), ph = pw / ar
    const mat = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { v: { value: vt }, m: { value: mask }, rim: { value: new T.Color(0x39ff88) }, loud: { value: 0 } }, vertexShader: 'varying vec2 u;void main(){u=vec2(1.-uv.x,uv.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'uniform sampler2D v,m;uniform vec3 rim;uniform float loud;varying vec2 u;void main(){float a=smoothstep(.38,.72,texture2D(m,u).r);a*=smoothstep(0.,.05,u.x)*smoothstep(0.,.05,1.-u.x);if(a<.01)discard;vec3 c=pow(texture2D(v,u).rgb,vec3(2.2))*1.08;c+=rim*a*(1.-a)*(1.6+loud*3.);gl_FragColor=vec4(c,a);\n#include <colorspace_fragment>\n}' })
    const you = new T.Mesh(new T.PlaneGeometry(pw, ph), mat); you.position.set(0, ph / 2 - .7, -4.7); you.renderOrder = 5; sc.add(you)
    // ears: how loud you are against your own room
    let an, buf, floor = .02, lastYell = 0, n = 0; if (cam.getAudioTracks().length) { ac = new AudioContext; await ac.resume(); an = ac.createAnalyser(); an.fftSize = 1024; buf = new Float32Array(1024); ac.createMediaStreamSource(new MediaStream(cam.getAudioTracks())).connect(an) }
    $('bn2').textContent = an ? 'yell. they can hear you' : 'no mic, so click them instead'; setTimeout(() => { $('bn2').textContent = '' }, 4500)
    let seen = -1, stamp = 0
    const tick = (t, dt) => {
      if (v.readyState > 1 && v.currentTime !== seen) { seen = v.currentTime; sg.drawImage(v, 0, 0, w, h); stamp = Math.max(stamp + 1, performance.now()); seg.segmentForVideo(small, stamp, r => { const ms = r.confidenceMasks, f = ms[ms.length - 1].getAsFloat32Array(); for (let i = 0; i < f.length && i < soft.length; i++) { soft[i] += (f[i] - soft[i]) * .65; data[i] = soft[i] * 255 } mask.needsUpdate = true }) }
      you.position.y = ph / 2 - .7 + Math.sin(t * .9) * .06
      if (an) { an.getFloatTimeDomainData(buf); let s = 0; for (const x of buf) s += x * x; const l = Math.sqrt(s / buf.length); if (l < floor * 2) floor += (Math.max(.008, l) - floor) * .01; const k = Math.min(1, l / Math.max(.16, floor * 5)); mat.uniforms.loud.value = k; $('vu').style.transform = `scaleX(${k})`
        if (k >= 1 && t - lastYell > .7) { lastYell = t; const c = MC.yell(3); n += c; MC.word(YELL[Math.floor(Math.random() * YELL.length)], ['#ff3b30', '#39ff88', '#ffb000'][Math.floor(t) % 3], 900) } }
    }
    mode(true, tick); $('mebar').hidden = false
    // ---- the clip: ten seconds of you, 4:5, with the bill on it
    const rec = document.createElement('canvas'); rec.width = 1080; rec.height = 1350; const g = rec.getContext('2d'), SEC = 10; let mr = null, end = 0, url
    const paint = () => { const k = dpr(), ww = Math.min(rect.w, rect.h * .8), hh = ww / .8, x = rect.x + (rect.w - ww) / 2, y = rect.y + (rect.h - hh) / 2; g.fillStyle = '#07080a'; g.fillRect(0, 0, 1080, 1350); g.drawImage(cv, x * k, y * k, ww * k, hh * k, 0, 0, 1080, 1350)
      g.textBaseline = 'top'; g.fontStretch = 'expanded'; g.font = '900 62px A'; g.fillStyle = '#ffb000'; g.textAlign = 'right'; g.fillText($('bill').textContent, 1040, 44); g.textAlign = 'left'; g.fillStyle = '#f4f6f2'; g.fillText($('pc').textContent, 40, 44); g.font = '700 26px M'; g.fillStyle = '#39ff88'; g.fillText(location.host, 40, 1290); g.textAlign = 'right'; g.fillStyle = '#c4cac1'; g.fillText('128 agents. I am the boss.', 1040, 1290)
      const left = end - performance.now(); $('clip').textContent = `REC ${Math.max(0, Math.ceil(left / 1000))}`; if (left <= 0 && mr.state == 'recording') mr.stop() }
    $('clip').onclick = () => { if (mr && mr.state == 'recording') return mr.stop(); const type = ['video/mp4;codecs=avc1.4D0028,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'].find(x => MediaRecorder.isTypeSupported(x)), parts = []
      paint2(); const str = new MediaStream([...rec.captureStream(30).getVideoTracks(), ...cam.getAudioTracks()]); mr = new MediaRecorder(str, { mimeType: type, videoBitsPerSecond: 8e6 }); mr.ondataavailable = e => e.data.size && parts.push(e.data)
      mr.onstop = () => { after(null); $('clip').textContent = 'CLIP IT'; const mp4 = type.includes('mp4'), blob = new Blob(parts, { type: type.split(';')[0] }), file = new File([blob], 'megacook.' + (mp4 ? 'mp4' : 'webm'), { type: blob.type }); url && URL.revokeObjectURL(url); url = URL.createObjectURL(blob); $('cv').src = url; $('cd').showModal(); $('cs').href = url; $('cs').download = file.name
        const can = navigator.canShare && navigator.canShare({ files: [file] }); $('cx').textContent = can ? 'SHARE IT' : 'POST ON X'; $('cx').onclick = () => { const text = `I run 128 AI agents now. The bill is ${$('bill').textContent}.`; can ? navigator.share({ files: [file], text: text + ' ' + location.origin }).catch(() => {}) : ($('cs').click(), open('https://x.com/intent/post?text=' + encodeURIComponent(text) + '&url=' + encodeURIComponent(location.origin), '_blank', 'noopener')) } }
      end = performance.now() + SEC * 1000; after(paint); mr.start(500) }
    const paint2 = () => { g.fillStyle = '#07080a'; g.fillRect(0, 0, 1080, 1350) }
    return { stop() { if (mr && mr.state == 'recording') { mr.onstop = null; mr.stop() } after(null); mode(false, null); sc.remove(you); mat.dispose(); vt.dispose(); mask.dispose(); seg.close(); ac && ac.close(); cam.getTracks().forEach(x => x.stop()); $('mebar').hidden = true; $('clip').textContent = 'CLIP IT' } }
  } catch (e) { cam.getTracks().forEach(x => x.stop()); seg && seg.close(); ac && ac.close(); throw e }
}
