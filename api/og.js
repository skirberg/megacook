import { ImageResponse } from '@vercel/og'
const C = ['#39ff88', '#ff3df2', '#ffb000', '#1d3bff', '#1a1d1a']
const el = (style, children) => ({ type: 'div', props: { style: { display: 'flex', ...style }, children } })
export async function GET(req) {
  let d = { h: [1, 0, 0], s: Array(128).fill(0) }
  try { d = await (await fetch(new URL('/api/s', req.url))).json() } catch {}
  const s = d.s || [], h = d.h || [1, 0, 0]
  return new ImageResponse(el({ width: '100%', height: '100%', background: '#07080a', color: '#f4f6f2', flexDirection: 'column', padding: 44, justifyContent: 'space-between' }, [
    el({ justifyContent: 'space-between', alignItems: 'flex-end' }, [
      el({ flexDirection: 'column' }, [el({ fontSize: 30, color: '#8a9088' }, `MEGACOOK  BUILD #${h[0]}`), el({ fontSize: 170, fontWeight: 700, lineHeight: 1 }, `${(h[1] / 3000).toFixed(1)}%`)]),
      el({ flexDirection: 'column', alignItems: 'flex-end' }, [el({ fontSize: 30, color: '#8a9088' }, 'THE BILL'), el({ fontSize: 84, fontWeight: 700, color: '#ffb000' }, '$' + Math.floor(h[2] / 100).toLocaleString('en-US'))]),
    ]),
    el({ flexWrap: 'wrap', width: 1112, gap: 6 }, s.slice(0, 128).map(x => el({ width: 30, height: 30, background: C[x % 8] || C[4] }, []))),
    el({ fontSize: 34 }, '128 agents. One build. Everyone is the boss.'),
  ]), { width: 1200, height: 630, headers: { 'cache-control': 'public, s-maxage=60, stale-while-revalidate=600' } })
}
