/* 新增仿真 14/15 的回归测试：解析恒等式、单调性与选项判断、自动往返、拖拽契约、绘图不抛错。
   14 = 相似三角形（轻杆—弹簧—滑轮，BD）；15 = 等长双绳双球推转（A）。 */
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

test('两个新仿真已注册且插件契约完整', () => {
  assert.ok(defs.size >= 15, '仿真总数不应少于 15，实际 ' + defs.size)
  for (const id of ['simTri','doubleBall']) {
    const d = of(id)
    assert.ok(d, id + ' 未注册')
    for (const k of ['id','name','brief','rate','params','init','step','draw','rows','note','legend','tip','autoKey','manualKeys','sync','pointer'])
      assert.ok(d[k] !== undefined, id + ' 缺 ' + k)
    assert.ok(Array.isArray(d.params) && d.params.length >= 4)
    assert.ok(d.note.includes('答案') && d.note.length > 200, id + ' 讲解过短')
  }
})

test('仿真 14：力三角形相似比恒定、弹簧弹力不变、a 一直减 b 先增后减', () => {
  const d = of('simTri'), base = params('simTri')
  const read = phi => {
    const p = {...base, phi, auto:'manual'}, s = d.init(p)
    for (let i = 0; i < 240 * 3; i++) d.step(1/240, p, s)
    return {s, p, r: rows('simTri', p, s)}
  }
  const q0 = read(0)
  const c = num(q0.r['相似比 c = mg/h']), Fs = num(q0.r['弹簧弹力 F_s = cL'])
  assert.ok(Math.abs(c - base.mg / base.h) < 1e-3)
  assert.ok(Math.abs(Fs - c * base.L) < 1e-3)
  for (const phi of [0, 20, 37, 55, 75, 89]) {
    const {s, r} = read(phi)
    assert.ok(Math.abs(num(r['弹簧弹力 F_s = cL']) - Fs) < 1e-9, '弹力应恒定 → A 错')
    assert.ok(Math.abs(s.T / s.s - c) < 1e-3, 'T/s 应恒等于 mg/h')
    assert.ok(Math.abs(num(r['a 杆弹力 |N_a| = F_s cosφ/cosα']) - Fs * s.cs / s.ca) < 1e-3)
    assert.ok(Math.abs(num(r['b 杆弹力 |N_b| = F_s sin(α+φ)/cosα']) - Fs * Math.sin(s.al + s.th) / s.ca) < 1e-3)
  }
  const phis = [0,10,20,30,37,45,60,75,89]
  const na = phis.map(phi => num(read(phi).r['a 杆弹力 |N_a| = F_s cosφ/cosα']))
  const nb = phis.map(phi => num(read(phi).r['b 杆弹力 |N_b| = F_s sin(α+φ)/cosα']))
  assert.ok(na.every((v, i) => i === 0 || v < na[i-1]), 'Na 一直减小 → B 对 C 错')
  assert.equal(phis[nb.indexOf(Math.max(...nb))], 37, 'Nb 峰值应在 φ = 90°−α → D 对')
  assert.ok(nb[0] < Math.max(...nb) && nb[nb.length-1] < Math.max(...nb), 'Nb 先增后减')
  assert.equal(num(q0.r['峰值对应 φ = 90°−α']), 90 - base.alpha)
  assert.ok(Math.abs(num(q0.r['b 杆峰值 F_s/cosα']) - Fs / Math.cos(base.alpha * Math.PI/180)) < 1e-3)
  assert.ok(q0.r['判断 A：弹簧弹力变大'].includes('错误'))
  assert.ok(q0.r['判断 B / C：a 杆弹力'].includes('B 正确'))
  assert.ok(q0.r['判断 D：b 杆弹力'].includes('正确'))
})

test('仿真 14：自动往返不越界、pointer 拖拽契约、极值参数与绘图', () => {
  const d = of('simTri'), p = {...params('simTri'), auto:'auto'}, s = d.init(p)
  let lo = 1e9, hi = -1e9
  for (let i = 0; i < 240 * 30; i++) { d.step(1/240, p, s); lo = Math.min(lo, s.phi); hi = Math.max(hi, s.phi) }
  assert.ok(lo >= -1e-6 && hi <= 89 + 1e-6 && hi > 80, '自动往返应覆盖到接近 89°')
  // 拖小球：down 命中后 move 应把 phi 写回 params（用确定初态保证命中）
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
    for (const [k, v] of Object.entries(rows('simTri', pp, ss)))
      if (/NaN|Infinity|undefined/.test(v)) { bad++; console.log('BAD', pp, k, v); break }
    try { d.draw(mockCtx(), 900, 560, ss, pp) } catch (e) { bad++; console.log('DRAW BAD', e.message) }
  }
  assert.equal(bad, 0, cases + ' 组极值参数中有 ' + bad + ' 组异常')
})

test('仿真 14：五步分步讲解可绘制、步骤标签可点击且不吞拖拽', () => {
  const d = of('simTri'), base = params('simTri')
  const sp = d.params.find(q => q.k === 'step')
  assert.ok(sp && sp.type === 'select' && sp.options.length === 5, '应有 5 步讲解下拉')
  assert.ok(sp.keepState, '切换步骤不应重置仿真状态')
  for (const step of ['1', '2', '3', '4', '5']) {
    for (const [mg, h, L, alpha, phi] of [[10, .6, .4, 53, 30], [20, .4, .55, 75, 89], [4, 1, .2, 20, 0]]) {
      const p = {...base, step, mg, h, L, alpha, phi, auto: 'manual'}, s = d.init(p)
      assert.doesNotThrow(() => d.draw(mockCtx(), 900, 560, s, p), 'step ' + step + ' @900×560')
      assert.doesNotThrow(() => d.draw(mockCtx(), 873, 420, s, p), 'step ' + step + ' @873×420')
    }
  }
  const p2 = {...base, auto: 'manual', phi: 0}, s2 = d.init(p2)
  for (const r of tabRects(900, 560)) {
    assert.equal(d.pointer('down', r.x + r.w / 2, r.y + r.h / 2, s2, p2, 900, 560), false, '点标签不应被当作拖拽')
    assert.equal(p2.step, r.k, '点标签应切换步骤')
  }
  const g = layout(900, 560, p2)
  assert.ok(d.pointer('down', g.ox + p2.L * g.sc, g.oy, s2, p2, 900, 560), '切步骤后仍能拖小球')
  d.pointer('up', 0, 0, s2, p2, 900, 560)
  assert.equal(s2.grab, null)
})

test('仿真 15：T₁=T₂ 一直减、N 与 F 一直增、末态 O₂ 与 O 等高', () => {
  const d = of('doubleBall'), base = params('doubleBall')
  const read = psi => {
    const p = {...base, psi, auto:'manual'}, s = d.init(p)
    for (let i = 0; i < 240 * 3; i++) d.step(1/240, p, s)
    return {s, p, r: rows('doubleBall', p, s)}
  }
  const q0 = read(0), dd = Math.sqrt(base.l ** 2 - base.R ** 2)
  const beta = Math.asin(base.R / base.l) * 180 / Math.PI
  assert.ok(Math.abs(num(q0.r['半顶角 β = arcsin(R/l)']) - beta) < 1e-3)
  assert.ok(Math.abs(num(q0.r['中线长 d = √(l²−R²)']) - dd) < 1e-3)
  assert.ok(Math.abs(num(q0.r['末态 ψ_max = 90°−β']) - (90 - beta)) < 1e-3)
  assert.ok(Math.abs(num(q0.r['初态 T₂(0) = mgl/d']) - base.mg * base.l / dd) < 1e-3)
  assert.equal(q0.s.F, 0, '初态推力应为 0')
  for (const psi of [0, 20, 40, 60, 78.463]) {
    const {s, r} = read(psi)
    assert.ok(Math.abs(s.T - base.mg * base.l * s.cs / s.d) < 1e-9)
    assert.ok(Math.abs(s.N - base.mg * base.l * Math.sin(s.th + s.beta) / s.d) < 1e-9)
    assert.ok(Math.abs(s.F - 2 * base.mg * s.sn) < 1e-9, '整体法 F = 2mg sinψ')
    assert.ok(Math.abs(s.F - (s.N + base.mg * s.sn - s.T * base.R / base.l)) < 1e-9, 'A 球 u 方向闭合')
  }
  const end = read(90)
  assert.ok(Math.abs(end.s.O2[1]) < 1e-9, '末态 O₂ 应与悬点 O 等高')
  assert.ok(Math.abs(end.s.psi + end.s.beta * 180 / Math.PI - 90) < 1e-6)
  assert.ok(Math.abs(end.s.N - base.mg * base.l / dd) < 1e-9)
  assert.ok(Math.abs(end.s.T - base.mg * base.R / dd) < 1e-9)
  assert.ok(Math.abs(end.s.F - 2 * base.mg * dd / base.l) < 1e-9)
  const seq = [0, .2, .5, .8, 1.1, end.s.pmax].map(psi => read(psi).s)
  assert.ok(seq.every((q, i) => i === 0 || q.T < seq[i-1].T), 'T 一直减小 → A 对 D 错')
  assert.ok(seq.every((q, i) => i === 0 || q.N > seq[i-1].N), 'N 一直增大 → B 错')
  assert.ok(seq.every((q, i) => i === 0 || q.F > seq[i-1].F), 'F 一直增大 → C 错')
  assert.ok(end.r['判断 A：OO₂ 拉力一直减小'].includes('正确'))
})

test('仿真 15：自动往返不越界、pointer 拖拽契约、极值参数与绘图', () => {
  const d = of('doubleBall'), p = {...params('doubleBall'), auto:'auto'}, s = d.init(p)
  let lo = 1e9, hi = -1e9
  for (let i = 0; i < 240 * 30; i++) { d.step(1/240, p, s); lo = Math.min(lo, s.psi); hi = Math.max(hi, s.psi) }
  assert.ok(lo >= -1e-6 && hi <= s.pmax + 1e-6 && hi > s.pmax - .1, '自动往返应到达末态角')
  const pm = {...p, auto:'manual', psi:0}, sm = d.init(pm)
  const hit = d.pointer('down', 300, 328, sm, pm, 900, 560)
  assert.ok(hit, 'ψ=0 时 B 球应能被命中')
  if (hit) {
    d.pointer('move', 380, 250, sm, pm, 900, 560)
    assert.ok(pm.psi > 0 && pm.psi <= 90, '拖拽应更新 psi，实际 ' + pm.psi)
    d.pointer('up', 0, 0, sm, pm, 900, 560)
    assert.equal(sm.grab, null)
  }
  let bad = 0, cases = 0
  for (const mg of [4,20]) for (const l of [.6,1.5]) for (const R of [.1,.35]) for (const mode of ['auto','manual']) {
    const pp = {...p, mg, l, R, auto:mode}, ss = d.init(pp); cases++
    for (let i = 0; i < 240 * 14; i++) d.step(1/240, pp, ss)
    for (const [k, v] of Object.entries(rows('doubleBall', pp, ss)))
      if (/NaN|Infinity|undefined/.test(v)) { bad++; console.log('BAD', pp, k, v); break }
    try { d.draw(mockCtx(), 900, 560, ss, pp) } catch (e) { bad++; console.log('DRAW BAD', e.message) }
  }
  assert.equal(bad, 0, cases + ' 组极值参数中有 ' + bad + ' 组异常')
})
