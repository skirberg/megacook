import React from 'react'
import { registerRoot, Composition, AbsoluteFill, Sequence, OffthreadVideo, staticFile, useCurrentFrame, interpolate, Easing, delayRender, continueRender } from 'remotion'
const FPS = 30, G = '#39ff88', O = '#ffb000', R = '#ff3b2f', BG = '#07080a', FG = '#f4f5f0'
const h = delayRender('fonts')
Promise.all([['A', 'a.woff2', { weight: '100 900', stretch: '75% 150%' }], ['M', 'm.woff2', { weight: '100 800' }]].map(([n, f, d]) => new FontFace(n, `url(${staticFile(f)})`, d).load().then(x => document.fonts.add(x)))).then(() => continueRender(h))
const A = (w, st) => ({ fontFamily: 'A', fontWeight: w, fontStretch: st + '%' })
const Clip = ({ from, rate = 1, cap, color = FG, n }) => {
  const f = useCurrentFrame(), s = interpolate(f, [0, 14], [1.06, 1], { extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) }), y = interpolate(f, [2, 12], [70, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) })
  return <AbsoluteFill style={{ background: BG }}>
    <OffthreadVideo src={staticFile('site.webm')} startFrom={Math.round(from * FPS)} playbackRate={rate} muted style={{ width: '100%', height: '100%', transform: `scale(${s})` }} />
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 190, background: 'linear-gradient(transparent,#000d 55%)' }} />
    <div style={{ position: 'absolute', left: 36, bottom: 30, transform: `translateY(${y}px)`, display: 'flex', alignItems: 'flex-end', gap: 18 }}>
      <span style={{ fontFamily: 'M', fontWeight: 600, fontSize: 18, color: BG, background: color, padding: '4px 9px', marginBottom: 12 }}>{n}</span>
      <span style={{ ...A(900, 125), fontSize: 58, lineHeight: .95, color, letterSpacing: -1, maxWidth: 1000 }}>{cap}</span>
    </div>
  </AbsoluteFill>
}
const Card = ({ lines, foot, cols }) => {
  const f = useCurrentFrame()
  return <AbsoluteFill style={{ background: BG, justifyContent: 'center', padding: '0 70px' }}>
    {lines.map((l, i) => { const o = interpolate(f, [i * 9, i * 9 + 6], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }), x = interpolate(f, [i * 9, i * 9 + 10], [-40, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) })
      return <div key={i} style={{ ...A(900, 125), fontSize: l.length > 22 ? 84 : 118, lineHeight: .92, color: cols[i] || FG, opacity: o, transform: `translateX(${x}px)`, letterSpacing: -2 }}>{l}</div> })}
    {foot && <div style={{ fontFamily: 'M', fontWeight: 500, fontSize: 26, color: '#9aa39b', marginTop: 34, opacity: interpolate(f, [lines.length * 9 + 6, lines.length * 9 + 14], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) }}>{foot}</div>}
    <div style={{ position: 'absolute', left: 70, top: 54, display: 'flex', gap: 12, alignItems: 'center' }}><span style={{ ...A(900, 150), fontSize: 26, color: FG }}>MEGACOOK</span><span style={{ fontFamily: 'M', fontWeight: 700, fontSize: 15, background: R, color: FG, padding: '2px 7px', opacity: f % 30 < 20 ? 1 : .4 }}>LIVE</span></div>
  </AbsoluteFill>
}
const S = [
  [66, <Card lines={['128 AI AGENTS', 'ARE BUILDING', 'A GAME.']} cols={[G, FG, FG]} foot="you are the boss. so is everyone else." />],
  [130, <Clip from={9.3} n="01" cap="THEY STOPPED WORKING. YELL." />],
  [150, <Clip from={15.0} rate={1.15} n="02" color={G} cap="TYPE ANYTHING. THEY DO THE GIT THING." />],
  [185, <Clip from={21.6} n="03" color={R} cap="SWARM TOO HARD AND THE STREAM DIES." />],
  [70, <Clip from={37.6} rate={1.6} n="04" color={O} cap="ONE PROMPT A DAY. 20 SECONDS." />],
  [120, <Clip from={44.6} n="04" color={O} cap="RARER WORDS, BETTER HABITS, HIGHER SCORE." />],
  [100, <Card lines={['THE BILL', 'ONLY GOES UP.']} cols={[O, FG]} foot="megacooking.vercel.app · formally proved in Lean 4 for no reason" />],
]
const total = S.reduce((a, s) => a + s[0], 0)
const Main = () => { let at = 0; return <AbsoluteFill style={{ background: BG }}>{S.map(([d, el], i) => { const s = <Sequence key={i} from={at} durationInFrames={d}>{el}</Sequence>; at += d; return s })}</AbsoluteFill> }
registerRoot(() => <Composition id="megacook" component={Main} durationInFrames={total} fps={FPS} width={1280} height={720} />)
