/* 仿真 17（光滑圆环 · 定滑轮—测力计）回归测试：
   装置物理自洽性是重点：三力矢量必须逐点闭合，不能靠随动滑轮/魔法恒力凑受力。
   覆盖相似比恒定、N 恒定、T 递减、极值参数、拖拽与绘图。 */
import test from 'node:test'
import assert from 'node:assert/strict'
import {readdirSync} from 'node:fs'

const simDir = new URL('../src/sims/', import.meta.url)
const defs = new Map()
for (const f of readdirSync(simDir).filter(n => n.endsWith('.js')).sort()) {
  const d = (await import(new URL(f, simDir).href)).default
  defs.set(d.id, d)
}
const of = id => defs.get(id)
const params = id => {
  const p = {}
  for (const q of of(id).params) p[q.k] = q.val
  return p
}
const rows = (id, p, s) => Object.fromEntries(of(id).rows(s, p))
const num = v => parseFloat(String(v))
const rad = d => d * Math.PI / 180
const mockCtx = () => new Proxy({}, {
  get: (t, k) => (k in t ? t[k] : () => {}),
  set: (t, k, v) => { t[k] = v; return true }
})

test('仿真 17 已注册且插件契约完整', () => {
  assert.ok(defs.size >= 17, '仿真总数不应少于 17，实际 ' + defs.size)
  assert.equal(of('threeRopes'), undefined, '不自洽的旧三绳构造应已移除')
  const d = of('ringPulley')
  assert.ok(d, 'ringPulley 未注册')
  for (const k of ['id','name','brief','rate','params','init','step','draw','rows','note','legend','tip','autoKey','manualKeys','sync','pointer'])
    assert.ok(d[k] !== undefined, 'ringPulley 缺 ' + k)
  assert.ok(d.note.includes('光滑圆环') && d.note.includes('测力计') && d.note.length > 400, '讲解过短')
  assert.ok(Array.isArray(d.params) && d.params.length >= 4)
})

test('仿真 17：三力矢量逐点闭合（装置物理自洽性硬断言）', () => {
  const d = of('ringPulley'), base = params('ringPulley')
  let worst = 0, cases = 0
  for (const mg of [4,10,20]) for (const h of [.65,.9,1.2]) for (const R of [.2,.4,.55]) {
    const p = {...base, mg, h, R}
    for (const phi of [0,15,30,45,60,75,89]) {
      const s = d.init({...p, phi, auto:'manual'})
      // mg 向下、T 沿 M→P、N 沿 O→M 向外；P 在 O 正上方 (0,h)
      const ux = (0 - s.Mx) / s.s, uy = (h - s.My) / s.s
      const nx = s.Mx / R, ny = s.My / R
      const fx = s.T * ux + s.N * nx
      const fy = -mg + s.T * uy + s.N * ny
      worst = Math.max(worst, Math.hypot(fx, fy)); cases++
      assert.ok(Math.hypot(fx, fy) < 1e-10, 'mg + T + N 应闭合，φ=' + phi + ' p=' + JSON.stringify(p))
    }
  }
  assert.ok(cases === 189 && worst < 1e-10, cases + ' 组闭合误差最大 ' + worst)
})

test('仿真 17：相似比恒定、N 恒定、T 一直减小、φ=90° 端点', () => {
  const d = of('ringPulley'), base = params('ringPulley')
  const read = phi => {
    const p = {...base, phi, auto:'manual'}, s = d.init(p)
    for (let i = 0; i < 240 * 3; i++) d.step(1/240, p, s)
    return {s, p, r: rows('ringPulley', p, s)}
  }
  const q0 = read(0)
  const c = num(q0.r['相似比 c = mg/h']), N = num(q0.r['环的法向 N = (mg/h)·R'])
  assert.ok(Math.abs(c - base.mg / base.h) < 1e-3)
  assert.ok(Math.abs(N - c * base.R) < 1e-3, 'N 应等于 (mg/h)R')
  for (const phi of [0, 20, 37, 55, 75, 89]) {
    const {s, r} = read(phi)
    assert.ok(Math.abs(s.T / s.s - c) < 1e-3, 'T/s 应恒等于 mg/h')
    assert.ok(Math.abs(num(r['绳拉力 T = (mg/h)·s']) - c * s.s) < 1e-3)
    assert.ok(Math.abs(num(r['环的法向 N = (mg/h)·R']) - N) < 1e-9, 'N 应与 φ 无关')
    assert.ok(Math.abs(s.s - Math.hypot(base.R * s.cs, base.h - base.R * s.sn)) < 1e-9, 'MP 应为几何距离')
  }
  const phis = [0,10,20,30,37,45,60,75,89]
  const T = phis.map(phi => read(phi).s.T)
  assert.ok(T.every((v, i) => i === 0 || v < T[i-1]), 'T 一直减小')
  assert.equal(num(q0.r['φ=90° 时 MP']), Number((base.h - base.R).toFixed(4)))
  assert.ok(Math.abs(num(q0.r['φ=90° 时 T']) - c * (base.h - base.R)) < 1e-3)
  assert.ok(Math.abs(num(q0.r['初态 T₀（φ=0）']) - c * Math.hypot(base.R, base.h)) < 1e-3)
})

test('仿真 17：自动往返、拖拽、极值参数与绘图', () => {
  const d = of('ringPulley'), p = {...params('ringPulley'), auto:'auto'}, s = d.init(p)
  let lo = 1e9, hi = -1e9
  for (let i = 0; i < 240 * 30; i++) { d.step(1/240, p, s); lo = Math.min(lo, s.phi); hi = Math.max(hi, s.phi) }
  assert.ok(lo >= -1e-6 && hi <= 89 + 1e-6 && hi > 80, '自动往返应覆盖到接近 89°')
  const pm = {...p, auto:'manual', phi:0}, sm = d.init(pm)
  // W=900,H=560 时 view: ox=150, oy=474, sc=328 → φ=0 小珠在 (281,474)
  const hit = d.pointer('down', 281, 474, sm, pm, 900, 560)
  assert.ok(hit, 'φ=0 时小珠应能被命中')
  if (hit) {
    d.pointer('move', 250, 420, sm, pm, 900, 560)
    assert.ok(pm.phi > 0 && pm.phi <= 89, '拖拽应更新 phi，实际 ' + pm.phi)
    d.pointer('up', 0, 0, sm, pm, 900, 560)
    assert.equal(sm.grab, null)
  }
  let bad = 0, cases = 0
  for (const mg of [4,20]) for (const h of [.65,1.2]) for (const R of [.2,.55]) {
    const pp = {...p, mg, h, R, auto:'auto'}, ss = d.init(pp); cases++
    assert.ok(h - R > 0, '滑轮必须在圆环外，h > R')
    for (let i = 0; i < 240 * 12; i++) d.step(1/240, pp, ss)
    for (const [k, v] of Object.entries(rows('ringPulley', pp, ss)))
      if (/NaN|Infinity|undefined/.test(v)) { bad++; console.log('BAD', pp, k, v); break }
    try { d.draw(mockCtx(), 900, 560, ss, pp) } catch (e) { bad++; console.log('DRAW BAD', e.message) }
  }
  assert.equal(bad, 0, cases + ' 组极值参数中有 ' + bad + ' 组异常')
})
