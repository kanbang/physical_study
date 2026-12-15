/* 仿真 19（力板 · 三配重自由结点 = 加权费马点）回归测试：
   重点：① M = argmin ΣW|M−P|（内点解）⇒ 三力闭合 ΣWᵢuᵢ=0；
        ② 张角只由配重比决定、与滑轮布局无关（余弦定理 / 拉密定理）；
        ③ 存在条件不是三角形不等式，而是 α_ij > θ_k（布局内角），
           等价于 W_k < |W_i u_i + W_j u_j|；等权时化为「各内角 < 120°」；
        ④ 越界 ⇒ 结点退化到滑轮处；⑤ 拖动松手后由势能梯度滑回平衡点。 */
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
const read = (d, p) => { const s = d.init(p); for (let i = 0; i < 240; i++) d.step(1/240, p, s); return {s, r: rows(d.id, p, s)} }
const LAYOUTS = ['even', 'iso', 'skew']
const DEG = Math.PI / 180
// 点在三角形内（三个叉积同号，含边界）
const inside = (P, M) => {
  const s = (a, b) => (b[0] - a[0]) * (M[1] - a[1]) - (b[1] - a[1]) * (M[0] - a[0])
  const s1 = s(P[0], P[1]), s2 = s(P[1], P[2]), s3 = s(P[2], P[0])
  const e = 1e-9
  return (s1 >= -e && s2 >= -e && s3 >= -e) || (s1 <= e && s2 <= e && s3 <= e)
}

test('仿真 19 已注册、契约完整，且 17/18 号场景原样保留', () => {
  assert.ok(defs.size >= 19, '仿真总数不应少于 19，实际 ' + defs.size)
  assert.ok(of('ringPulley'), '光滑圆环场景应保留')
  assert.ok(of('threeForce'), '三线汇交场景应保留')
  assert.equal(of('threeRopes'), undefined, '被否决的「三绳随动滑轮」场景应已移除')
  const d = of('forceGeometry')
  assert.ok(d, 'forceGeometry 未注册')
  for (const k of ['id','name','brief','rate','params','init','step','draw','rows','note','legend','tip','autoKey','manualKeys','sync','pointer'])
    assert.ok(d[k] !== undefined, 'forceGeometry 缺 ' + k)
  assert.ok(d.note.includes('加权费马点') && d.note.includes('拉密定理') && d.note.includes('θ_k'), 'note 应讲清装置、拉密与几何下界')
  assert.ok(d.note.includes('力板'), 'note 应说明这是竖直力板装置')
  assert.ok(d.note.includes('竖直下垂'), 'note 应讲清砝码沿重力方向竖直下垂（重力方向与图面一致）')
  assert.equal(d.params.length, 5)
  assert.deepEqual(d.params.map(q => q.k), ['W1','W2','W3','layout','auto'])
  assert.ok(d.params.find(q => q.k === 'layout').options.length >= 3, '应提供多种滑轮布局')
})

test('仿真 19：网格硬断言 — 内点解三力闭合、张角 = 余弦定理、360°、拉密、位置在三角形内', () => {
  const d = of('forceGeometry'), base = params('forceGeometry')
  let inner = 0, vertex = 0, worstF = 0, worstA = 0, worstSum = 0, worstLami = 0
  for (const W1 of [2,4,6,10,14,20]) for (const W2 of [2,4,6,10,14,20])
   for (const W3 of [2,4,6,10,14,18,20]) for (const layout of LAYOUTS) {
    const p = {...base, W1, W2, W3, layout, auto:'manual'}
    const s = d.init(p)
    assert.ok(s.W.every((v,i) => v >= 2 - 1e-12 && v <= 20 + 1e-12), '配重应被钳在 [2,20]')
    if (s.at !== null) {
      vertex++
      // 顶点最优的充要条件：该配重 ≥ 顶点处另两力的合力
      assert.ok(s.W[s.at] >= s.T[s.at] - 1e-9, '退化时必有 W_k ≥ T_k')
      // 与实现约定一致：at 取第一个满足 W_k ≥ T_k 的下标
      const sat = [0,1,2].filter(k => s.W[k] >= s.T[k] - 1e-9)
      assert.ok(sat.length >= 1, '退化分支应至少有一个 k 满足 W_k ≥ T_k')
      assert.equal(s.at, sat[0], 'at 应与首个满足条件的下标一致')
      // 结点精确落在该滑轮上
      const P = s.P[s.at]
      assert.ok(Math.hypot(s.M[0] - P[0], s.M[1] - P[1]) < 1e-9, '退化结点应落在滑轮处')
      continue
    }
    inner++
    // 1) 三力闭合
    const F = Math.hypot(...s.F)
    worstF = Math.max(worstF, F)
    assert.ok(F < 1e-9, '内点解必须 ΣWᵢuᵢ=0，实际 ' + F.toExponential(2) + ' ' + JSON.stringify([W1,W2,W3,layout]))
    // 2) 存在判据：每个 k 都有 W_k < T_k 且 α_ij > θ_k
    for (let k = 0; k < 3; k++) {
      assert.ok(s.W[k] < s.T[k] + 1e-9, '内点解要求 W_k < T_k')
      const ij = (k + 1) % 3   // M→P_k 时 α_ij（i,j 为除 k 外的两项）趋于 θ_k
      assert.ok(s.deg[ij] > s.th[k]*180/Math.PI - 1e-9,
        '内点解要求 α > θ_k（张角应大于布局内角）k=' + k)
    }
    // 3) 几何实测张角 = 余弦定理值
    for (let i = 0; i < 3; i++) {
      const e = Math.abs(s.deg[i] - s.theory[i])
      worstA = Math.max(worstA, e)
      assert.ok(e < 1e-7, '张角应与余弦定理一致 ' + e.toExponential(2))
    }
    // 4) 三个张角铺满 360°
    const sum = s.deg[0] + s.deg[1] + s.deg[2]
    worstSum = Math.max(worstSum, Math.abs(sum - 360))
    assert.ok(Math.abs(sum - 360) < 1e-7, '三张角之和应为 360°')
    // 5) 拉密定理
    const l = [s.W[0]/Math.sin(s.deg[1]*DEG), s.W[1]/Math.sin(s.deg[2]*DEG), s.W[2]/Math.sin(s.deg[0]*DEG)]
    assert.ok(l.every(v => v > 0 && isFinite(v)), '拉密比应为有限正数')
    worstLami = Math.max(worstLami, Math.max(...l) - Math.min(...l))
    // 6) 平衡点在三角形内部
    assert.ok(inside(s.P, s.M), '内点解应落在三角形内 ' + JSON.stringify([W1,W2,W3,layout,s.M]))
  }
  assert.ok(inner >= 200 && vertex >= 100, '应同时覆盖内点与退化分支，实际 ' + inner + '/' + vertex)
  assert.ok(worstF < 1e-9, '最大闭合残差 ' + worstF)
  assert.ok(worstA < 1e-7, '张角与余弦定理最大偏差 ' + worstA)
  assert.ok(worstSum < 1e-7, '夹角和最大偏离 ' + worstSum)
  assert.ok(worstLami < 1e-7, '拉密比最大散布 ' + worstLami)
})

test('仿真 19：核心规律 — 等权 120°、张角与布局无关、临界 T₃、θ₃ 是张角下界', () => {
  const d = of('forceGeometry'), base = params('forceGeometry')
  // 规律一：等大砝码 ⇒ 三张角恒 120°（第一费马点），与布局无关
  for (const W of [2,6,10,20]) for (const layout of LAYOUTS) {
    const {s, r} = read(d, {...base, W1:W, W2:W, W3:W, layout, auto:'manual'})
    assert.equal(s.at, null, '等权且各内角 < 120° 时应有内点解')
    s.deg.forEach(v => assert.ok(Math.abs(v - 120) < 1e-7, '等权张角应为 120°，实际 ' + v))
    // 2R = W/sin60°
    assert.ok(Math.abs(num(r['拉密比 W₁/sinα₂₃']) - 2*W/Math.sqrt(3)) < 2e-3)
    assert.ok(r['实测张角 α₁₂/α₂₃/α₃₁'].startsWith('120'))
  }
  // 规律二：同一配重、换布局 ⇒ 张角完全不变（力决定几何，布局只决定位置）
  for (const W of [[6,8,10],[10,10,14],[12,7,9],[4,9,11]]) {
    const outs = LAYOUTS.map(layout => read(d, {...base, W1:W[0], W2:W[1], W3:W[2], layout, auto:'manual'}))
    outs.forEach(o => assert.equal(o.s.at, null, '这组配重应三种布局都可行'))
    for (let i = 0; i < 3; i++) {
      const vals = outs.map(o => o.s.deg[i])
      assert.ok(Math.max(...vals) - Math.min(...vals) < 1e-7,
        '张角必须与布局无关 i=' + i + ' ' + JSON.stringify(vals))
    }
    // 而平衡位置确实随布局改变
    const ds = outs.map(o => o.s.M)
    const spread = Math.max(...ds.map(a => Math.max(...ds.map(b => Math.hypot(a[0]-b[0], a[1]-b[1])))))
    assert.ok(spread > 0.05, '换布局时平衡点位置应改变，实际散布 ' + spread)
  }
  // 规律三：W₃↑ ⇒ α₁₂ 单调减，且接近临界时趋于布局内角 θ₃（张角下界）
  let prev = 999
  for (let k = 20; k <= 86; k++) {          // W₃ = 4.0 … 17.2（整数步避免浮点累加误差）
    const W3 = k / 5
    const {s} = read(d, {...base, W1:10, W2:10, W3, auto:'manual'})
    if (s.at === null) { assert.ok(s.deg[0] < prev + 1e-9, 'α₁₂ 应随 W₃ 减小'); prev = s.deg[0] }
  }
  assert.ok(prev > 59 && prev < 64, '接近临界时 α₁₂ 应趋于布局内角 60°，实际 ' + prev)
  // 规律四：临界配重 T₃ = √(W₁²+W₂²+2W₁W₂cosθ₃)，且 θ₃ 正是 α₁₂ 的下界
  for (const layout of LAYOUTS) {
    const {s, r} = read(d, {...base, W1:10, W2:10, W3:10, layout, auto:'manual'})
    const th3 = s.th[2]
    const expect = Math.sqrt(100 + 100 + 200*Math.cos(th3))
    assert.ok(Math.abs(s.T[2] - expect) < 1e-9, 'T₃ 公式不符')
    assert.ok(Math.abs(num(r['内部平衡临界 W₃']) - expect) < 2e-3)
    // 恰好越过临界 ⇒ 退化；略低于临界 ⇒ 内点，且 α₁₂ → θ₃
    const over = read(d, {...base, W1:10, W2:10, W3:Math.min(20, expect + 0.6), layout, auto:'manual'})
    if (expect + 0.6 <= 20) {
      assert.equal(over.s.at, 2, '越过临界应退化到滑轮 3')
      assert.ok(over.r['平衡位置'].includes('滑轮 3'))
    }
    const near = read(d, {...base, W1:10, W2:10, W3:expect - 0.04, layout, auto:'manual'})
    if (expect - 0.04 >= 2) {
      assert.equal(near.s.at, null, '略低于临界应仍有内点解')
      assert.ok(Math.abs(near.s.deg[0] - th3*180/Math.PI) < 1.5,
        '趋近临界时 α₁₂ 应趋于布局内角 θ₃，实际 ' + near.s.deg[0] + ' vs ' + th3*180/Math.PI)
      assert.ok(near.s.deg[0] > th3*180/Math.PI - 1e-9, 'α₁₂ 不得低于 θ₃')
    }
  }
  // 规律五：越过三角形不等式（配重无法构成三角形）⇒ 一定退化
  for (const [a,b,c] of [[10,10,20],[4,9,20],[2,2,18]]) {
    const {s, r} = read(d, {...base, W1:a, W2:b, W3:c, auto:'manual'})
    assert.notEqual(s.at, null, JSON.stringify([a,b,c]) + ' 应退化')
    assert.ok(r['平衡位置'].includes('顶点'))
  }
})

test('仿真 19：自动扫 W₃、sync 写回、拖动松手滑回平衡点、极值参数无 NaN', () => {
  const d = of('forceGeometry'), p = {...params('forceGeometry'), auto:'auto'}, s = d.init(p)
  let lo = 1e9, hi = -1e9
  for (let i = 0; i < 240*30; i++) { d.step(1/240, p, s); lo = Math.min(lo, s.W3); hi = Math.max(hi, s.W3) }
  assert.ok(lo >= 2.2 - 1e-6 && lo < 3.5, '自动扫描应能到低端，实际 ' + lo)
  assert.ok(hi > 19 && hi <= 19.8 + 1e-6, '自动扫描应能到高端，实际 ' + hi)
  assert.ok(s.t > 25, 't 应累计')
  const sp = {...p, W3:5}; d.sync(sp, {...s, W3:13.4})
  assert.equal(sp.W3, 13.4, '切手动应把演示值写回参数')
  // 拖动：W=857,H=370 ⇒ cx=242.5, cy=223, Rt=97, rp=Rt·0.82≈79.5；
  // 「均衡」布局等权时平衡点 M≈(−0.3907, +0.0795) ⇒ 像素 (211.5, 216.7)
  const pm = {...p, auto:'manual', W1:10, W2:10, W3:10}, sm = d.init(pm)
  const M0 = sm.M.slice()
  assert.ok(d.pointer('hover', 211, 217, sm, pm, 857, 370), '平衡点处应命中自由小环')
  assert.ok(d.pointer('down', 211, 217, sm, pm, 857, 370), '应能抓住小环')
  assert.equal(sm.grab, 'm')
  d.pointer('move', 300, 190, sm, pm, 857, 370)
  assert.ok(Math.hypot(sm.M[0] - M0[0], sm.M[1] - M0[1]) > 0.15, '拖动后应偏离平衡点，实际 ' + sm.M)
  d.pointer('up', 0, 0, sm, pm, 857, 370)
  assert.equal(sm.grab, null)
  for (let i = 0; i < 240*8; i++) d.step(1/240, pm, sm)
  assert.ok(Math.hypot(sm.M[0] - M0[0], sm.M[1] - M0[1]) < 3e-3, '松手后应滑回平衡点，实际 ' + sm.M + ' vs ' + M0)
  assert.ok(Math.hypot(...sm.F) < 5e-3, '回到平衡后合力应趋于零')
  // 极值参数 × 布局 × 模式：读数与绘图都不得出 NaN
  let bad = 0, cases = 0
  for (const W1 of [2,20]) for (const W2 of [2,20]) for (const W3 of [2,10,20])
   for (const layout of LAYOUTS) for (const auto of ['auto','manual']) {
    const pp = {...p, W1, W2, W3, layout, auto}, ss = d.init(pp); cases++
    for (let i = 0; i < 240*3; i++) d.step(1/240, pp, ss)
    for (const [k,v] of Object.entries(rows('forceGeometry', pp, ss)))
      if (/NaN|Infinity|undefined/.test(v)) { bad++; console.log('BAD ROW', pp, k, v); break }
    for (const [w,h] of [[857,370],[960,420],[760,340]]) {
      try { d.draw(mockCtx(), w, h, ss, pp) } catch (e) { bad++; console.log('DRAW BAD', w, h, e.message) }
    }
  }
  assert.equal(bad, 0, cases + ' 组极值参数中有 ' + bad + ' 组异常')
})
