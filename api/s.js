import { spawn } from 'node:child_process'
import path from 'node:path'

// The rules live in the Lean program. This file only carries lines to it and keeps the office saved.
let p, buf = '', q = []
function lean() {
  if (p && p.exitCode === null) return p
  p = spawn(path.join(process.cwd(), 'bin/swarm'), [])
  buf = ''
  p.stdout.on('data', d => { buf += d; let i; while ((i = buf.indexOf('\n')) >= 0) { const l = buf.slice(0, i); buf = buf.slice(i + 1); const r = q.shift(); r && r(l) } })
  const dead = () => { p = null; q.splice(0).forEach(r => r('')) }
  p.on('exit', dead); p.on('error', dead); p.stdin.on('error', () => {})
  return p
}
const ask = l => new Promise(r => { q.push(r); try { lean().stdin.write(l + '\n') } catch { q.pop(); r('') } })
const ok = s => /^\d+( \d+){140,}$/.test(s)

let S = '', dirty = false, lastFlush = Date.now(), loaded, chain = Promise.resolve()
const seen = new Map(), hits = new Map()
// The daily ticket: word counts for today only, keyed by a hash of the word. The prompt itself is never kept.
let D = { day: 0, n: 0, w: {}, hist: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0] }, played = new Set()
const STOP = new Set('the and for with that this you your make build game add are but not from have into out all can get its will then them they our must should use using please just only dont'.split(' '))
const HAB = [/\b(don'?t|do not|no|not|never|only|without|nothing else)\b/, /\b(each|every|split|one agent|per|parallel|swarm|first|then|step|steps)\b/, /\b(git|commit|branch|save|push|merge|checkpoint)\b/, /\b(test|tests|prove|proof|verify|show me|screenshot|check|run it|demo)\b/]
const fnv = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(36) }
const today = () => { const d = Math.floor(Date.now() / 86400000); if (D.day !== d) { D = { day: d, n: 0, w: {}, hist: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0] }; played = new Set() } return D }
async function ticket(b, raw) {
  const d = today(), t = String(raw || '').toLowerCase().slice(0, 80)
  if (played.has(b)) return null
  const ws = [...new Set((t.match(/[a-z0-9]{3,}/g) || []).filter(w => !STOP.has(w)))].slice(0, 12).map(fnv)
  const rare = ws.length ? Math.round(100 * ws.reduce((a, w) => a + (d.n ? 1 - Math.min(d.w[w] || 0, d.n) / d.n : 1), 0) / ws.length * Math.min(ws.length, 5) / 5) : 0
  const hab = HAB.map(r => +r.test(t)), score = Math.min(1000, parseInt(await ask(`S ${rare} ${hab.reduce((a, x) => a + x, 0)}`)) || 0)
  const k = Math.min(9, Math.floor(score / 100)), below = d.hist.slice(0, k).reduce((a, x) => a + x, 0) + d.hist[k] / 2
  const out = { day: d.day, score, rare, hab, n: d.n + 1, pct: d.n ? Math.round(100 * below / d.n) : 100 }
  d.n++; d.hist[k]++; ws.forEach(w => { d.w[w] = (d.w[w] || 0) + 1 }); played.add(b); if (played.size > 50000) played = new Set()
  return out
}
const now = () => Math.floor(Date.now() / 1000)
const run = f => (chain = chain.then(f, f))
async function load() {
  try {
    const { head } = await import('@vercel/blob')
    const r = await fetch((await head('office2.txt')).url + '?t=' + Date.now(), { cache: 'no-store' })
    const t = r.ok ? (await r.text()).trim() : ''
    if (ok(t)) S = t
  } catch {}
  try {
    const { head } = await import('@vercel/blob')
    const r = await fetch((await head('daily.json')).url + '?t=' + Date.now(), { cache: 'no-store' })
    const j = r.ok ? await r.json() : null
    if (j && j.day === Math.floor(Date.now() / 86400000) && j.n > D.n) D = j
  } catch {}
}
async function flush(force) {
  if (!dirty || (!force && Date.now() - lastFlush < 300000)) return
  dirty = false; lastFlush = Date.now()
  try {
    const { put } = await import('@vercel/blob')
    await put('daily.json', JSON.stringify(D), { access: 'public', addRandomSuffix: false, allowOverwrite: true, cacheControlMaxAge: 60, contentType: 'application/json' })
    await put('office2.txt', S, { access: 'public', addRandomSuffix: false, allowOverwrite: true, cacheControlMaxAge: 60, contentType: 'text/plain' })
  } catch {}
}
process.on('SIGTERM', () => { flush(true) })
function bosses() { const t = now(); let n = 0; for (const [b, s] of seen) s + 60 < t ? seen.delete(b) : n++; return n }
function view() {
  const x = S.split(' ').map(Number), nv = x[139], n = bosses()
  return JSON.stringify({ h: x.slice(0, 11), s: x.slice(11, 139), v: nv, need: 3 + Math.floor(n / 4), n, d: [today().day, D.n], l: x.slice(141 + 2 * nv) })
}
const step = async line => { const r = await ask(line + (S ? ' ' + S : '')); if (ok(r)) S = r }
const json = (body, cache, status = 200) => new Response(body, { status, headers: { 'content-type': 'application/json', 'cache-control': cache } })

export async function GET() {
  await run(async () => { await (loaded ||= load()); await step('T ' + now()) })
  if (!S) return json('{"error":"the office is closed"}', 'no-store', 503)
  return json(view(), 'public, s-maxage=2, stale-while-revalidate=4')
}

export async function POST(req) {
  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim(), sec = now()
  const h = hits.get(ip); if (h && h[0] === sec && h[1] >= 12) return json('{"error":"slow down"}', 'no-store', 429)
  hits.set(ip, h && h[0] === sec ? [sec, h[1] + 1] : [sec, 1]); if (hits.size > 5000) hits.clear()
  let d; try { d = JSON.parse((await req.text()).slice(0, 200)) } catch { d = {} }
  const b = d.b | 0, k = d.k | 0, i = d.i | 0
  if (b > 0 && k === 7) {
    seen.set(b, sec)
    const r = await run(async () => { await (loaded ||= load()); const x = await ticket(b, d.t); if (x) { dirty = true; await flush(false) } return x })
    return r ? json(JSON.stringify(r), 'no-store') : json('{"error":"one ticket a day"}', 'no-store', 409)
  }
  if (!(b > 0 && k >= 0 && k <= 5 && i >= 0 && i < 128)) return json('{"error":"bad"}', 'no-store', 400)
  seen.set(b, sec); if (seen.size > 20000) seen.clear()
  await run(async () => { await (loaded ||= load()); await step(`A ${now()} ${b} ${k} ${i} ${bosses()}`); dirty = true; await flush(false) })
  if (!S) return json('{"error":"the office is closed"}', 'no-store', 503)
  return json(view(), 'no-store')
}
