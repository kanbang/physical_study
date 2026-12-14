/* 仿真 17（三绳相似三角形 · 无弹簧配重绳版）回归测试：
   相似比恒定、配重绳恒力、T/Ta 递减、Tb 先增后减、与弹簧版数值等价、拖拽与绘图。 */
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

test('仿真 17 已注册且插件契约完整', () => {
  assert.ok(defs.size >= 17, '仿真总数不应少于 17，实际 ' + defs.size)
  const d = of('threeRopes')
  assert.ok(d, 'threeRopes 未注册')
  for (const k of ['id','name','brief','rate','params','init','step','draw','rows','note','legend','tip','autoKey','manualKeys','sync','pointer'])
    assert.ok(d[k] !== undefined, 'threeRopes 缺 ' + k)
  assert.ok(d.note.includes('弹簧') && d.note.includes('绳') && d.note.length > 200, '讲解过短')
  assert.ok(Array.isArray(d.params) && d.params.length >= 4)
})

test('仿真 17：相似比恒定、配重绳恒力、Ta 递减、Tb 先增后减', () => {
  const d = of('threeRopes'), base = params('threeRopes')
  const read = phi => {
    const p = {...base, phi, auto:'manual'}, s = d.init(p)
    for (let i = 0; i < 240 * 3; i++) d.step(1/240, p, s)
    return {s, p, r: rows('threeRopes', p, s)}
  }
  const q0 = read(0)
  const c = num(q0.r['相似比 c = mg/h']), W = num(q0.r['配重绳张力 W = cL'])
  assert.ok(Math.abs(c - base.mg / base.h) < 1e-3)
  assert.ok(Math.abs(W - c * base.L) < 1e-3)
  for (const phi of [0, 20, 37, 55, 75, 89]) {
    const {s, r} = read(phi)
    assert.ok(Math.abs(num(r['配重绳张力 W = cL']) - W) < 1e-9, '配重绳张力应恒定')
    assert.ok(Math.abs(s.T / s.s - c) < 1e-3, 'T/s 应恒等于 mg/h')
    assert.ok(Math.abs(num(r['绳 a 拉力 T_a = W cosφ/cosα']) - W * s.cs / s.ca) < 1e-3)
    assert.ok(Math.abs(num(r['绳 b 拉力 T_b = W sin(α+φ)/cosα']) - W * Math.sin(s.al + s.th) / s.ca) < 1e-3)
  }
  const phis = [0,10,20,30,37,45,60,75,89]
  const T = phis.map(phi => read(phi).s.T)
  const ta = phis.map(phi => num(read(phi).r['绳 a 拉力 T_a = W cosφ/cosα']))
  const tb = phis.map(phi => num(read(phi).r['绳 b 拉力 T_b = W sin(α+φ)/cosα']))
  assert.ok(T.every((v, i) => i === 0 || v < T[i-1]), '绳 MP 拉力 T 一直减小')
  assert.ok(ta.every((v, i) => i === 0 || v < ta[i-1]), 'T_a 一直减小')
  assert.equal(phis[tb.indexOf(Math.max(...tb))], 37, 'T_b 峰值应在 φ = 90°−α')
  assert.ok(tb[0] < Math.max(...tb) && tb[tb.length-1] < Math.max(...tb), 'T_b 先增后减')
  assert.equal(num(q0.r['峰值 φ = 90°−α']), 90 - base.alpha)
})

test('仿真 17：与弹簧绳版/杆版数值等价（配重 W 顶替 Fs）', () => {
  const three = of('threeRopes'), rope = of('ropeTri'), rod = of('simTri')
  const tp = params('threeRopes'), rp = params('ropeTri'), op = params('simTri')
  for (const phi of [0, 15, 30, 45, 60, 75, 89]) {
    const s = {...tp, phi, auto:'manual'}, r = three.init(s)
    const pr = {...rp, phi, auto:'manual'}, q = rope.init(pr)
    const po = {...op, phi, auto:'manual'}, o = rod.init(po)
    assert.ok(Math.abs(r.W - q.Fs) < 1e-12 && Math.abs(r.W - o.Fs) < 1e-12, 'W 应等于弹簧弹力 Fs')
    assert.ok(Math.abs(r.T - q.T) < 1e-12 && Math.abs(r.T - o.T) < 1e-12, '绳 MP 拉力应一致')
    assert.ok(Math.abs(r.Ta - q.Ta) < 1e-12 && Math.abs(r.Ta - o.Na) < 1e-12, '绳 a 拉力应一致')
    assert.ok(Math.abs(r.Tb - q.Tb) < 1e-12 && Math.abs(r.Tb - o.Nb) < 1e-12, '绳 b 拉力应一致')
  }
})

test('仿真 17：自动往返、拖拽、极值参数与绘图', () => {
  const d = of('threeRopes'), p = {...params('threeRopes'), auto:'auto'}, s = d.init(p)
  let lo = 1e9, hi = -1e9
  for (let i = 0; i < 240 * 30; i++) { d.step(1/240, p, s); lo = Math.min(lo, s.phi); hi = Math.max(hi, s.phi) }
  assert.ok(lo >= -1e-6 && hi <= 89 + 1e-6 && hi > 80, '自动往返应覆盖到接近 89°')
  const pm = {...p, auto:'manual', phi:0}, sm = d.init(pm)
  const hit = d.pointer('down', 335, 480, sm, pm, 900, 560)
  assert.ok(hit, 'φ=0 时小球应能被命中')
  if (hit) {
    d.pointer('move', 300, 400, sm, pm, 900, 560)
    assert.ok(pm.phi > 0 && pm.phi <= 89, '拖拽应更新 phi，实际 ' + pm.phi)
    d.pointer('up', 0, 0, sm, pm, 900, 560)
    assert.equal(sm.grab, null)
  }
  let bad = 0, cases = 0
  for (const mg of [4,20]) for (const h of [.4,1]) for (const L of [.2,.55]) for (const alpha of [20,75]) {
    const pp = {...p, mg, h, L, alpha, auto:'auto'}, ss = d.init(pp); cases++
    for (let i = 0; i < 240 * 12; i++) d.step(1/240, pp, ss)
    for (const [k, v] of Object.entries(rows('threeRopes', pp, ss)))
      if (/NaN|Infinity|undefined/.test(v)) { bad++; console.log('BAD', pp, k, v); break }
    try { d.draw(mockCtx(), 900, 560, ss, pp) } catch (e) { bad++; console.log('DRAW BAD', e.message) }
  }
  assert.equal(bad, 0, cases + ' 组极值参数中有 ' + bad + ' 组异常')
})
