import { ImageResponse } from '@vercel/og'
const el = (style, children) => ({ type: 'div', props: { style: { display: 'flex', ...style }, children } })
/** The share card: a render of the office with the live numbers set on it. */
export async function GET(req) {
  const get = p => fetch(new URL(p, req.url)), [st, pic, font] = await Promise.all([get('/api/s').then(r => r.json()).catch(() => 0), get('/share.jpg').then(r => r.arrayBuffer()), get('/condensed.woff').then(r => r.arrayBuffer())])
  const h = (st && st.h) || [1, 0, 0]
  return new ImageResponse(el({ width: 1200, height: 630, position: 'relative', color: '#fff', fontFamily: 'C', background: '#c8402b' }, [
    { type: 'img', props: { src: `data:image/jpeg;base64,${Buffer.from(pic).toString('base64')}`, width: 1200, height: 630, style: { position: 'absolute', left: 0, top: 0 } } },
    el({ position: 'absolute', left: 48, top: 34, flexDirection: 'column', fontSize: 68, lineHeight: 1.04 }, [el({}, `128 agents are building game ${h[0]}.`), el({}, `It's ${(h[1] / 3000).toFixed(1)}% done.`), el({}, `The bill is $${Math.floor(h[2] / 100).toLocaleString('en-US')}.`)]),
  ]), { width: 1200, height: 630, fonts: [{ name: 'C', data: font }], headers: { 'cache-control': 'public, s-maxage=60, stale-while-revalidate=600' } })
}
