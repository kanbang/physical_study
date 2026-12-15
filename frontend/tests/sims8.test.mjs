/* 仿真 20「相似三角形 · 三合一演示台」回归测试：
   母律 = 力三角形与几何三角形 △MPO 同向相似（c = mg/h），四种 OM 约束共用同一组力；
   - 三力矢量逐点闭合（物理自洽性硬断言）
   - 轻杆 / 圆弧槽：OM 定长；弹簧 / 支架：L* = kL₀/(k+c) 自锁，F_s = cL* 恒定
   - T = c·MP 随 φ 严格递减；支架模式 N_a 递减、N_b 先增后减（峰在 φ = 90°−α）
   - 自动往返、拖拽扣球、极值参数绘图不抛错 */
import test from 'node:test'
import assert from 'node:assert/strict'
import {readdirSync} from 'node:fs'

const simDir = new URL('../src/sims/', import.meta.url)
const defs = new Map()
for (const f of readdirSync(simDir).filter(n => n.endsWith('.js')).sort()) {
  const d = (await import(new URL(f, simDir).href)).default
  defs.set(d.id, d)
}
const {benchCalc, benchLayout, MODES} = await import('../src/lib/benchLab.js')

const d = defs.get('simBench')
const base = {}
if (d) for (const q of d.params) base[q.k] = q.val
const num = v => parseFloat(String(v))
const rowsOf = (p, s) => Object.fromEntries(d.rows(s, p))
const read = (over, phi) => {
  const p = {...base, ...over, phi, auto: 'manual'}
  const s = d.init(p)
  return {p, s, q: benchCalc(phi, p), r: rowsOf(p, s)}
}
const mockCtx = () => new Proxy({}, {
  get: (t, k) => (k in t ? t[k] : () => {}),
  set: (t, k, v) => { t[k] = v; return true }
})
const MODE_KEYS = ['rod', 'ring', 'spring', 'bracket']

test('仿真 20 已注册：字段齐全、四种场景可选、note 讲明母律', () => {
  assert.ok(d, 'simBench 未注册')
  for (const k of ['id', 'name', 'brief', 'rate', 'params', 'init', 'step', 'draw', 'rows', 'note', 'legend', 'tip', 'autoKey', 'manualKeys', 'sync', 'pointer'])
    assert.ok(d[k] !== undefined, 'simBench 缺 ' + k)
  const pm = d.params.find(q => q.k === 'member')
  assert.equal(pm.type, 'select')
  assert.deepEqual(pm.options.map(o => o.v), MODE_KEYS)
  for (const kw of ['母律', '同向相似', '轻杆', '圆弧槽', '压缩弹簧', '自锁', '双杆支架'])
    assert.ok(d.note.includes(kw), 'note 应解释：' + kw)
  assert.ok(d.note.length > 500)
  // 条件参数：L / k,L0 / alpha 按场景显示
  const get = k => d.params.find(q => q.k === k)
  assert.equal(get('L').when({member: 'rod'}), true)
  assert.equal(get('L').when({member: 'spring'}), false)
  assert.equal(get('k').when({member: 'spring'}), true)
  assert.equal(get('k').when({member: 'bracket'}), true)
  assert.equal(get('k').when({member: 'ring'}), false)
  assert.equal(get('alpha').when({member: 'bracket'}), true)
  assert.equal(get('alpha').when({member: 'spring'}), false)
})

test('仿真 20：四种场景三力矢量逐点闭合、相似比 T/MP = F/OM = mg/h 恒定', () => {
  let worst = 0, cases = 0
  for (const member of MODE_KEYS) for (const mg of [4, 10, 20]) for (const h of [.55, .8, 1.2]) {
    const over = {member, mg, h}
    for (const phi of [0, 12, 37, 53, 70, 89]) {
      const {q} = read(over, phi)
      assert.ok(q.Lm > 0.05 && q.Lm < h, member + ' 必须 Lm < h，实际 ' + q.Lm + ' vs ' + h)
      assert.ok(q.s > 0 && q.Fm > 0 && q.T > 0)
      // 小球 M 受三力：mg(0,-mg)、T 沿 M→P、Fm 沿 O→M
      const fx = q.T * (0 - q.Mx) / q.s + q.Fm * q.Mx / q.Lm
      const fy = -q.mg + q.T * (q.h - q.My) / q.s + q.Fm * q.My / q.Lm
      const res = Math.hypot(fx, fy)
      worst = Math.max(worst, res); cases++
      assert.ok(res < 1e-9, member + ' φ=' + phi + ' 三力未闭合，残差 ' + res)
      assert.ok(Math.abs(q.c - mg / h) < 1e-12)
      assert.ok(Math.abs(q.T / q.s - q.c) < 1e-9, 'T/MP 应等于 c')
      assert.ok(Math.abs(q.Fm / q.Lm - q.c) < 1e-9, '第三边力/OM 应等于 c')
    }
  }
  assert.ok(cases === 4 * 3 * 3 * 6 && worst < 1e-9, cases + ' 组闭合误差最大 ' + worst)
})

test('仿真 20：轻杆/圆弧槽定长；弹簧/支架自锁 L*=kL₀/(k+c)、F_s 恒定；T 严格递减', () => {
  // 轻杆与圆弧槽：F = c·L，L = 滑块值
  for (const member of ['rod', 'ring']) for (const L of [.2, .4, .45]) {
    const over = {member, L}
    const r0 = read(over, 0), r37 = read(over, 37), r89 = read(over, 89)
    for (const rr of [r0, r37, r89]) {
      assert.ok(Math.abs(rr.q.Lm - L) < 1e-12, member + ' L 应固定')
      assert.ok(Math.abs(rr.q.Fm - rr.q.c * L) < 1e-10)
    }
    assert.ok(Math.abs(r37.q.Fm - r0.q.Fm) < 1e-12 && Math.abs(r89.q.Fm - r0.q.Fm) < 1e-12, '第三边力应恒定')
  }
  // 弹簧 / 支架：自锁
  for (const member of ['spring', 'bracket']) for (const k of [40, 70, 300]) for (const L0 of [.4, .5, .52]) {
    const over = {member, k, L0}
    const r0 = read(over, 0), r37 = read(over, 37), r89 = read(over, 89)
    const c = r0.q.c
    const Lstar = k * L0 / (k + c)
    for (const rr of [r0, r37, r89]) {
      assert.ok(Math.abs(rr.q.Lm - Lstar) < 1e-12, member + ' L* 应自锁')
      assert.ok(rr.q.Lm < L0, '压缩弹簧必须 L* < L₀')
      assert.ok(Math.abs(rr.q.Fm - c * Lstar) < 1e-10)
      assert.ok(Math.abs(rr.q.Fm - k * (L0 - rr.q.Lm)) < 1e-9, 'F_s 应同时满足胡克定律')
    }
    assert.ok(Math.abs(r89.q.Lm - r0.q.Lm) < 1e-12, 'L* 与 φ 无关')
    assert.ok(Math.abs(r89.q.Fm - r0.q.Fm) < 1e-12, 'F_s 与 φ 无关')
  }
  // T = c·MP 严格递减，φ=90° 极限读数 = c(h−L)
  for (const member of MODE_KEYS) {
    const phis = [0, 10, 20, 30, 45, 60, 75, 89]
    const T = phis.map(phi => read({member}, phi).q.T)
    assert.ok(T.every((v, i) => i === 0 || v < T[i - 1]), member + ' T 应一直减小：' + T.join(','))
    const r0 = read({member}, 0)
    assert.ok(Math.abs(num(r0.r['φ=90° 时 T（最小）']) - r0.q.c * (r0.q.h - r0.q.Lm)) < 1e-3)
    assert.ok(Math.abs(num(r0.r['初态 T₀（φ=0）']) - r0.q.c * Math.hypot(r0.q.Lm, r0.q.h)) < 1e-3)
  }
})

test('仿真 20：支架模式 N_a 递减、N_b 先增后减、峰在 φ=90°−α、峰值为 F_s/cosα', () => {
  for (const alpha of [30, 53, 70]) for (const mg of [6, 14]) {
    const over = {member: 'bracket', alpha, mg}
    const phis = [0, 5, 10, 20, 30, 37, 40, 50, 60, 70, 80, 89]
    const na = phis.map(phi => read(over, phi).q.Na)
    assert.ok(na.every((v, i) => i === 0 || v < na[i - 1]), 'N_a 应一直减小：' + na.join(','))
    const peak = 90 - alpha
    const qPeak = read(over, peak).q
    const peakV = qPeak.Fm / qPeak.ca
    assert.ok(Math.abs(qPeak.peak - peak) < 1e-9)
    assert.ok(Math.abs(qPeak.Nb - peakV) < 1e-9, 'N_b 在峰位应等于 F_s/cosα')
    // 峰两侧都更小
    for (const dd of [8, 15, 25].filter(v => peak - v >= 0)) {
      assert.ok(read(over, peak - dd).q.Nb < peakV - 1e-6, '峰左侧应更小')
      if (peak + dd <= 89) assert.ok(read(over, peak + dd).q.Nb < peakV - 1e-6, '峰右侧应更小')
    }
    if (peak === 37) {
      assert.ok(Math.abs(read(over, 60).q.Nb - read(over, 60).q.Fm * Math.sin((alpha + 60) * Math.PI / 180) / qPeak.ca) < 1e-12)
    }
    const r = read(over, 37).r
    assert.ok(Math.abs(num(r['b 杆峰值 F_s/cosα']) - peakV) < 1e-3)
    assert.ok(Math.abs(num(r['峰值位置 φ = 90°−α']) - peak) < 1e-9)
    assert.match(r['φ=90° 时 N_a / N_b'], /^0 N \/ /, 'N_a 在 90° 应为 0、N_b 应为 F_s')
    assert.ok(Math.abs(num(r['a 杆弹力 N_a = F_s cosφ/cosα']) - read(over, 37).q.Na) < 1e-3)
    assert.ok(Math.abs(num(r['b 杆弹力 N_b = F_s sin(α+φ)/cosα']) - read(over, 37).q.Nb) < 1e-3)
  }
})

test('仿真 20：读数键齐全、无 NaN；自动往返覆盖全程、拖小球写入 φ 并切手动', () => {
  for (const member of MODE_KEYS) {
    const {r} = read({member}, 37)
    for (const k of ['当前场景', '相似比 c = mg/h', '绳段 MP = s', '绳拉力 T = c·MP', '第三边力', '检验 T/MP'])
      assert.ok(Object.keys(r).some(x => x.includes(k)), member + ' 缺读数：' + k)
    for (const [k, v] of Object.entries(r)) assert.ok(!/NaN|Infinity|undefined/.test(String(v)), member + '.' + k + ' = ' + v)
    if (member === 'bracket') {
      for (const kw of ['弹簧自锁长度', '弹簧压缩量', 'N_a', 'N_b', '峰值位置', '原题选项判断'])
        assert.ok(Object.keys(r).some(x => x.includes(kw)), '支架读数缺：' + kw)
    } else if (member === 'spring') {
      assert.ok(Object.keys(r).some(x => x.includes('弹簧自锁长度')), '弹簧模式应有自锁读数')
    } else {
      assert.ok(!Object.keys(r).some(x => x.includes('弹簧自锁长度')), member + ' 不应有弹簧读数')
    }
  }
  // 自动往返
  const pa = {...base, member: 'rod', auto: 'auto'}, sa = d.init(pa)
  let lo = 1e9, hi = -1e9
  for (let i = 0; i < 240 * 16; i++) { d.step(1 / 240, pa, sa); lo = Math.min(lo, sa.phi); hi = Math.max(hi, sa.phi) }
  assert.ok(lo <= 0.05 && hi >= 88.8, '自动演示应覆盖 0↔89°，实际 ' + lo + '..' + hi)
  // 拖小球
  const pm = {...base, member: 'spring', auto: 'manual', phi: 0}, sm = d.init(pm)
  const g = benchLayout(900, 560, benchCalc(sm.phi, pm))
  assert.equal(d.pointer('down', g.mx, g.my, sm, pm, 900, 560), true, '应能抓住小球')
  assert.equal(pm.auto, 'manual')
  const T0 = sm.T
  assert.equal(d.pointer('move', g.ox + 120, g.oy - 140, sm, pm, 900, 560), true)
  assert.ok(sm.phi > 15 && sm.phi <= 89, '拖动应更新 φ，实际 ' + sm.phi)
  assert.ok(sm.T < T0, 'φ 增大后 T 应减小')
  assert.ok(Math.abs(sm.T - benchCalc(pm.phi, pm).T) < 1e-9, '拖后状态应与解析同步')
  d.pointer('up', 0, 0, sm, pm, 900, 560)
  assert.equal(sm.grab, null)
  assert.equal(d.pointer('down', 20, 20, sm, pm, 900, 560), false, '空白处按下不应抓住')
})

test('仿真 20：四场景 × 极值参数 × 多画布尺寸：rows 有限、draw 不抛错', () => {
  let bad = 0, draws = 0
  for (const member of MODE_KEYS) {
    const grid = member === 'rod' || member === 'ring'
      ? [{L: .2}, {L: .45}, {mg: 4, h: .55}, {mg: 20, h: 1.2}]
      : [{k: 40, L0: .52}, {k: 300, L0: .4}, {mg: 4, h: 1.2, k: 40, L0: .52}, {mg: 20, h: .55, k: 300, L0: .4}]
    for (const over of grid) for (const phi of [0, 37, 89]) {
      const p = {...base, member, ...over, phi, auto: 'manual'}
      const s = d.init(p)
      for (let i = 0; i < 240; i++) d.step(1 / 240, p, s)
      for (const [k, v] of Object.entries(rowsOf(p, s)))
        if (/NaN|Infinity|undefined/.test(String(v))) { bad++; console.log('BAD ROW', member, JSON.stringify(over), k, v) }
      for (const [W, H] of [[900, 560], [873, 420], [697, 352], [900, 310]]) {
        try { d.draw(mockCtx(), W, H, s, p); draws++ }
        catch (e) { bad++; console.log('DRAW ERR', member, W, H, e.message) }
      }
    }
  }
  assert.equal(bad, 0, '异常 ' + bad + ' 次')
  assert.ok(draws >= 4 * 4 * 3 * 4)
  // 自锁参数全域：L* 始终小于 h 与 L₀（滑块边界内）
  for (const mg of [4, 20]) for (const h of [.55, 1.2]) for (const k of [40, 300]) for (const L0 of [.4, .52]) {
    const q = benchCalc(89, {...base, member: 'spring', mg, h, k, L0})
    assert.ok(q.Lm < L0 && q.Lm < h && q.h - q.Lm > 0.03, '自锁长度越界：' + JSON.stringify({mg, h, k, L0, Lm: q.Lm}))
  }
  for (const member of MODE_KEYS) {
    const q = benchCalc(45, {...base, member})
    assert.ok(MODES[q.mode] && MODES[q.mode].sym)
  }
})
