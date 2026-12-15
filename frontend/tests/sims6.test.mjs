/* 仿真 18（三线汇交 · 双定滑轮配重）回归测试：
   装置自洽性 + 合力定律 + 变化规律。逐点硬断言三力矢量闭合（画布/数学坐标一致），
   余弦定理合力公式、三角形不等式上下界、拉密定理，以及单调性、等大特例与方向律。 */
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
const mockCtx = () => new Proxy({}, {
  get: (t, k) => (k in t ? t[k] : () => {}),
  set: (t, k, v) => { t[k] = v; return true }
})
const read = (d, p) => { const s = d.init(p); for (let i = 0; i < 240 * 2; i++) d.step(1/240, p, s); return {s, r: rows(d.id, p, s)} }

test('仿真 18 已注册、契约完整，且 17 号光滑圆环场景保留', () => {
  assert.ok(defs.size >= 18, '仿真总数不应少于 18，实际 ' + defs.size)
  assert.ok(of('ringPulley'), '用户要求保留的光滑圆环场景应存在')
  assert.equal(of('threeRopes'), undefined, '不自洽的旧三绳构造应已移除')
  const d = of('threeForce')
  assert.ok(d, 'threeForce 未注册')
  for (const k of ['id','name','brief','rate','params','init','step','draw','rows','note','legend','tip','autoKey','manualKeys','sync','pointer'])
    assert.ok(d[k] !== undefined, 'threeForce 缺 ' + k)
  assert.ok(d.note.includes('余弦定理') && d.note.includes('拉密定理') && d.note.length > 900, '讲解应覆盖合力定律')
  assert.equal(d.params.length, 6)
})

test('仿真 18：2500 组三力矢量闭合、余弦定理、三角形不等式与拉密定理', () => {
  const d = of('threeForce'), base = params('threeForce')
  let worst = 0, inRange = 0, lami = 0, cases = 0
  for (const WA of [4,8,10,15,20]) for (const WB of [4,8,10,15,20])
   for (const d0 of [.3,.55,.7,1.0]) for (const h of [.15,.3,.7,1.2,1.6]) for (const x of [-.6,-.25,0,.25,.6]) {
    const p = {...base, WA, WB, d:d0, h, x, auto:'manual'}
    const s = d.init(p); cases++
    // 三力矢量（数学坐标 y 向上）：W_A u_a + W_B u_b + F ≡ 0
    const ex = WA * s.ua[0] + WB * s.ub[0] + s.F[0]
    const ey = WA * s.ua[1] + WB * s.ub[1] + s.F[1]
    worst = Math.max(worst, Math.hypot(ex, ey), Math.abs(s.FM - s.law))
    assert.ok(Math.hypot(ex, ey) < 1e-10, '三力应闭合 ' + JSON.stringify(p))
    assert.ok(Math.abs(s.FM - s.law) < 1e-10, '余弦定理合力公式应成立')
    // 合力方向：F 与两绳合力 R 等大反向
    assert.ok(Math.abs(s.R[0] + s.F[0]) < 1e-10 && Math.abs(s.R[1] + s.F[1]) < 1e-10)
    if (s.FM >= s.lo - 1e-9 && s.FM <= s.hi + 1e-9) inRange++
    // 拉密定理：W_A/sinβ = W_B/sinα = |F|/sinγ，α/β 为 F 与两绳的反夹角
    const sinG = Math.sin(s.gam)
    const sinA = Math.abs((-s.ua[0]) * s.F[1] - (-s.ua[1]) * s.F[0]) / (s.FM || 1)  // |(-u_a)×F|/|F|
    const sinB = Math.abs((-s.ub[0]) * s.F[1] - (-s.ub[1]) * s.F[0]) / (s.FM || 1)
    if (sinG > 1e-6 && sinA > 1e-6 && sinB > 1e-6)
      lami = Math.max(lami, Math.abs(WA / sinB - WB / sinA), Math.abs(WA / sinB - s.FM / sinG))
  }
  assert.equal(cases, 2500)
  assert.equal(inRange, 2500, '全部组合都应满足 |WA−WB| ≤ |F| ≤ WA+WB')
  assert.ok(worst < 1e-10, '最大闭合/公式误差 ' + worst)
  assert.ok(lami < 1e-9, '拉密定理最大误差 ' + lami)
})

test('仿真 18：变化规律 — 对称、单调、γ=120° 等大特例、合力可小于分力', () => {
  const d = of('threeForce'), base = params('threeForce')
  // 规律一：等大配重且 x=0 ⇒ F 竖直向下、|F| = 2W cos(γ/2)，h↑ ⇒ γ↓ ⇒ |F| 严格增大
  let prev = -1
  for (const h of [.15,.2,.3,.45,.7,1.0,1.2,1.6]) {
    const {s, r} = read(d, {...base, h, x:0, auto:'manual'})
    assert.ok(Math.abs(s.theta) < 1e-8, '对称时 F 应竖直向下，实际 ' + s.theta)
    assert.ok(Math.abs(s.FM - 2 * base.WA * Math.cos(s.gam / 2)) < 1e-9, '等大配重合力公式')
    assert.ok(s.FM > prev, '|F| 应随 h 严格增大')
    prev = s.FM
    assert.ok(Math.abs(num(r['余弦定理 √(W_A²+W_B²+2W_AW_B cosγ)']) - s.FM) < 1e-3)
    assert.equal(num(r['合力上界 W_A + W_B']), base.WA + base.WB)
  }
  // 规律二：γ=90° ⇒ |F|=√2 W；γ=120° ⇒ |F|=W，三力等大互成 120°
  const h90 = base.d / Math.tan(45 * Math.PI / 180)
  const q90 = read(d, {...base, h:h90, x:0, auto:'manual'})
  assert.ok(Math.abs(q90.s.gam * 180 / Math.PI - 90) < 1e-6)
  assert.ok(Math.abs(q90.s.FM - Math.SQRT2 * base.WA) < 1e-9)
  const h120 = base.d / Math.tan(60 * Math.PI / 180)
  const q120 = read(d, {...base, h:h120, x:0, auto:'manual'})
  assert.ok(Math.abs(q120.s.gam * 180 / Math.PI - 120) < 1e-6)
  assert.ok(Math.abs(q120.s.FM - base.WA) < 1e-9, 'γ=120° 等大时 |F| = W')
  assert.ok(q120.r['等大配重且 γ=120°'].includes('等边'))
  // 规律三：大夹角时合力小于分力
  const qBig = read(d, {...base, h:.15, x:0, auto:'manual'})
  assert.ok(qBig.s.gam * 180 / Math.PI > 150 && qBig.s.FM < base.WA)
  assert.ok(qBig.r['与较小分力比较'].includes('合力小于分力'))
  // 规律四：配重不等时下界不可突破，且方向偏转随 x 单调变化
  const ths = []
  for (const x of [-.6,-.3,0,.3,.6]) {
    const {s, r} = read(d, {...base, WA:14, WB:6, h:.7, x, auto:'manual'})
    assert.ok(s.FM >= 8 - 1e-9, '|F| 不应低于 |WA−WB|')
    assert.ok(Math.abs(num(r['合力下界 |W_A − W_B|']) - 8) < 1e-9)
    ths.push(s.theta)
  }
  assert.ok(ths.every((v, i) => i === 0 || v > ths[i-1]), 'θ_F 应随 x 单调增大')
  assert.ok(Math.abs(ths[2]) > 5, '配重不等时 F 应明显偏离竖直方向')
})

test('仿真 18：自动往返、拖拽、极值参数与绘图', () => {
  const d = of('threeForce'), p = {...params('threeForce'), auto:'auto'}, s = d.init(p)
  let lo = 1e9, hi = -1e9
  for (let i = 0; i < 240 * 30; i++) { d.step(1/240, p, s); lo = Math.min(lo, s.h); hi = Math.max(hi, s.h) }
  assert.ok(lo >= .15 - 1e-6 && hi <= 1.6 + 1e-6 && hi > 1.5, '自动往返应覆盖到接近 1.6 m')
  const pm = {...p, auto:'manual', h:.7, x:0}, sm = d.init(pm)
  // W=900,H=560 时 view: ox=270, yTop=118, sc=210 ⇒ 结点 (270, 265)
  const hit = d.pointer('down', 270, 265, sm, pm, 900, 560)
  assert.ok(hit, '默认结点应能被命中')
  if (hit) {
    d.pointer('move', 330, 340, sm, pm, 900, 560)
    assert.ok(pm.x > 0 && pm.h > .7, '拖拽应更新 x 与 h，实际 ' + JSON.stringify({x:pm.x,h:pm.h}))
    d.pointer('up', 0, 0, sm, pm, 900, 560)
    assert.equal(sm.grab, null)
  }
  const syncP = {...p, h:.9}, syncS = d.init({...p, h:1.3, auto:'auto'})
  syncS.h = 1.3; d.sync(syncP, syncS)
  assert.equal(syncP.h, 1.3, '切手动时应把演示位置写回参数')
  let bad = 0, cases = 0
  for (const WA of [4,20]) for (const WB of [4,20]) for (const d0 of [.3,1])
   for (const h of [.15,1.6]) for (const x of [-.6,.6]) {
    const pp = {...p, WA, WB, d:d0, h, x, auto:'auto'}, ss = d.init(pp); cases++
    for (let i = 0; i < 240 * 6; i++) d.step(1/240, pp, ss)
    for (const [k, v] of Object.entries(rows('threeForce', pp, ss)))
      if (/NaN|Infinity|undefined/.test(v)) { bad++; console.log('BAD', pp, k, v); break }
    try { d.draw(mockCtx(), 900, 560, ss, pp) } catch (e) { bad++; console.log('DRAW BAD', e.message) }
  }
  assert.equal(bad, 0, cases + ' 组极值参数中有 ' + bad + ' 组异常')
})
