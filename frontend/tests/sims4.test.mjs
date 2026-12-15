/* 仿真 16（绳—弹簧—滑轮拉力版）回归测试：
   与轻杆版 simTri 数值规律完全相同 + 绳特有的"始终受拉"约束。 */
import test from 'node:test'
import assert from 'node:assert/strict'
import {readdirSync} from 'node:fs'
import {layout, tabRects} from '../src/lib/triLab.js'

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

test('仿真 16 已注册且插件契约完整', () => {
  assert.ok(defs.size >= 16, '仿真总数不应少于 16，实际 ' + defs.size)
  const d = of('ropeTri')
  assert.ok(d, 'ropeTri 未注册')
  for (const k of ['id','name','brief','rate','params','init','step','draw','rows','note','legend','tip','autoKey','manualKeys','sync','pointer'])
    assert.ok(d[k] !== undefined, 'ropeTri 缺 ' + k)
  assert.ok(d.note.includes('绳') && d.note.length > 200, '讲解过短')
  assert.ok(Array.isArray(d.params) && d.params.length >= 4)
})

test('仿真 16：力三角形相似比恒定、弹簧弹力不变、Ta 一直减 Tb 先增后减', () => {
  const d = of('ropeTri'), base = params('ropeTri')
  const read = phi => {
    const p = {...base, phi, auto:'manual'}, s = d.init(p)
    for (let i = 0; i < 240 * 3; i++) d.step(1/240, p, s)
    return {s, p, r: rows('ropeTri', p, s)}
  }
  const q0 = read(0)
  const c = num(q0.r['相似比 c = mg/h']), Fs = num(q0.r['弹簧弹力 F_s = cL'])
  assert.ok(Math.abs(c - base.mg / base.h) < 1e-3)
  assert.ok(Math.abs(Fs - c * base.L) < 1e-3)
  for (const phi of [0, 20, 37, 55, 75, 89]) {
    const {s, r} = read(phi)
    assert.ok(Math.abs(num(r['弹簧弹力 F_s = cL']) - Fs) < 1e-9, '弹力应恒定（弹簧自锁）')
    assert.ok(Math.abs(s.T / s.s - c) < 1e-3, 'T/s 应恒等于 mg/h')
    assert.ok(Math.abs(num(r['绳 a 拉力 T_a = F_s cosφ/cosα']) - Fs * s.cs / s.ca) < 1e-3)
    assert.ok(Math.abs(num(r['绳 b 拉力 T_b = F_s sin(α+φ)/cosα']) - Fs * Math.sin(s.al + s.th) / s.ca) < 1e-3)
  }
  const phis = [0,10,20,30,37,45,60,75,89]
  const ta = phis.map(phi => num(read(phi).r['绳 a 拉力 T_a = F_s cosφ/cosα']))
  const tb = phis.map(phi => num(read(phi).r['绳 b 拉力 T_b = F_s sin(α+φ)/cosα']))
  assert.ok(ta.every((v, i) => i === 0 || v < ta[i-1]), 'T_a 一直减小')
  assert.equal(phis[tb.indexOf(Math.max(...tb))], 37, 'T_b 峰值应在 φ = 90°−α')
  assert.ok(tb[0] < Math.max(...tb) && tb[tb.length-1] < Math.max(...tb), 'T_b 先增后减')
  assert.equal(num(q0.r['峰值对应 φ = 90°−α']), 90 - base.alpha)
  assert.ok(Math.abs(num(q0.r['绳 b 峰值 F_s/cosα']) - Fs / Math.cos(base.alpha * Math.PI/180)) < 1e-3)
})

test('仿真 16：与轻杆版数值完全一致 + 两绳始终受拉', () => {
  const rope = of('ropeTri'), rod = of('simTri')
  const rp = params('ropeTri'), op = params('simTri')
  for (const phi of [0, 15, 30, 45, 60, 75, 89]) {
    const s = {...rp, phi, auto:'manual'}, r = rope.init(s)
    const t = {...op, phi, auto:'manual'}, o = rod.init(t)
    assert.ok(Math.abs(r.Fs - o.Fs) < 1e-12, '弹簧弹力应与杆版相同')
    assert.ok(Math.abs(r.T - o.T) < 1e-12, '绳拉力 T 应与杆版相同')
    assert.ok(Math.abs(r.Ta - o.Na) < 1e-12, '绳 a 拉力应与 a 杆力相同')
    assert.ok(Math.abs(r.Tb - o.Nb) < 1e-12, '绳 b 拉力应与 b 杆力相同')
    // 绳只能受拉：全程非负
    assert.ok(r.Ta >= -1e-9 && r.Tb >= -1e-9, '绳拉力必须 ≥ 0，φ=' + phi)
  }
})

test('仿真 16：自动往返不越界、pointer 拖拽契约、极值参数与绘图', () => {
  const d = of('ropeTri'), p = {...params('ropeTri'), auto:'auto'}, s = d.init(p)
  let lo = 1e9, hi = -1e9
  for (let i = 0; i < 240 * 30; i++) { d.step(1/240, p, s); lo = Math.min(lo, s.phi); hi = Math.max(hi, s.phi) }
  assert.ok(lo >= -1e-6 && hi <= 89 + 1e-6 && hi > 80, '自动往返应覆盖到接近 89°')
  const pm = {...p, auto:'manual', phi:0}, sm = d.init(pm)
  const g = layout(900, 560, pm)
  const hit = d.pointer('down', g.ox + pm.L * g.sc, g.oy, sm, pm, 900, 560)
  assert.ok(hit, 'φ=0 时小球应能被命中')
  if (hit) {
    d.pointer('move', g.ox + 0.18 * g.sc, g.oy - 0.30 * g.sc, sm, pm, 900, 560)
    assert.ok(pm.phi > 0 && pm.phi <= 89, '拖拽应更新 phi，实际 ' + pm.phi)
    d.pointer('up', 0, 0, sm, pm, 900, 560)
    assert.equal(sm.grab, null)
  }
  let bad = 0, cases = 0
  for (const mg of [4,20]) for (const h of [.4,1]) for (const L of [.2,.55]) for (const alpha of [20,75]) {
    const pp = {...p, mg, h, L, alpha, auto:'auto'}, ss = d.init(pp); cases++
    for (let i = 0; i < 240 * 12; i++) d.step(1/240, pp, ss)
    for (const [k, v] of Object.entries(rows('ropeTri', pp, ss)))
      if (/NaN|Infinity|undefined/.test(v)) { bad++; console.log('BAD', pp, k, v); break }
    try { d.draw(mockCtx(), 900, 560, ss, pp) } catch (e) { bad++; console.log('DRAW BAD', e.message) }
  }
  assert.equal(bad, 0, cases + ' 组极值参数中有 ' + bad + ' 组异常')
})

test('仿真 16：五步分步讲解可绘制、步骤标签可点击且不吞拖拽', () => {
  const d = of('ropeTri'), base = params('ropeTri')
  const sp = d.params.find(q => q.k === 'step')
  assert.ok(sp && sp.type === 'select' && sp.options.length === 5, '应有 5 步讲解下拉')
  for (const step of ['1', '2', '3', '4', '5']) {
    for (const [mg, h, L, alpha, phi] of [[10, .6, .4, 53, 30], [20, .4, .55, 75, 89], [4, 1, .2, 20, 0]]) {
      const p = {...base, step, mg, h, L, alpha, phi, auto: 'manual'}, s = d.init(p)
      assert.doesNotThrow(() => d.draw(mockCtx(), 900, 560, s, p), 'step ' + step + ' @900×560')
      assert.doesNotThrow(() => d.draw(mockCtx(), 873, 420, s, p), 'step ' + step + ' @873×420')
    }
  }
  const p2 = {...base, auto: 'manual', phi: 0}, s2 = d.init(p2)
  const r3 = tabRects(900, 560).find(r => r.k === '3')
  assert.equal(d.pointer('down', r3.x + r3.w / 2, r3.y + r3.h / 2, s2, p2, 900, 560), false)
  assert.equal(p2.step, '3')
  const g = layout(900, 560, p2)
  assert.ok(d.pointer('down', g.ox + p2.L * g.sc, g.oy, s2, p2, 900, 560), '切步骤后仍能拖小球')
  d.pointer('up', 0, 0, s2, p2, 900, 560)
})
