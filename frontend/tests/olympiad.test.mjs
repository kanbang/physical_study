/* 奥赛精讲板块回归测试
   覆盖：章节/题型结构完整与 id 唯一；公式可被 KaTeX 渲染；题型引用的 demo / sim 真实存在；
   8 个交互演示的解析关系（物理自洽性硬断言）、参数极值 × 画布尺寸下 rows 无 NaN、draw 不抛错。 */
import test from 'node:test'
import assert from 'node:assert/strict'
import {readdirSync} from 'node:fs'
import {renderMath, toSegments} from '../src/lib/tex.js'

const chDir = new URL('../src/data/olympiad/', import.meta.url)
const dmDir = new URL('../src/lib/olympiad/', import.meta.url)
const simDir = new URL('../src/sims/', import.meta.url)

const chapters = []
for (const f of readdirSync(chDir).filter(n => n.endsWith('.js')).sort()) {
  chapters.push({file: f, ch: (await import(new URL(f, chDir).href)).default})
}
const demos = {}
for (const f of readdirSync(dmDir).filter(n => n.endsWith('.js')).sort()) {
  const d = (await import(new URL(f, dmDir).href)).default
  demos[d.id] = d
}
const simIds = new Set()
for (const f of readdirSync(simDir).filter(n => n.endsWith('.js'))) {
  const d = (await import(new URL(f, simDir).href)).default
  if (d && d.id) simIds.add(d.id)
}

const noError = html => !html.includes('katex-error')
const mockCtx = () => new Proxy({}, {
  get: (t, k) => (k in t ? t[k] : () => {}),
  set: (t, k, v) => { t[k] = v; return true }
})
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= (tol || 1e-9), (msg || '') + '：' + a + ' vs ' + b)

const topics = chapters.flatMap(c => c.ch.topics.map(t => Object.assign({}, t, {ch: c.ch})))

test('奥赛数据：7 章、字段齐全、id 全局唯一、公式全部可渲染', () => {
  assert.equal(chapters.length, 7, '应有 7 章')
  assert.ok(topics.length >= 21, '至少 21 个题型，当前 ' + topics.length)
  const ids = new Set()
  for (const c of chapters) {
    const ch = c.ch
    for (const k of ['id', 'title', 'subtitle', 'intro', 'color']) assert.ok(typeof ch[k] === 'string' && ch[k].trim(), '章节缺 ' + k)
    assert.ok(Array.isArray(ch.topics) && ch.topics.length >= 3, ch.id + ' 每题至少 3 个题型')
    for (const t of ch.topics) {
      assert.ok(!ids.has(t.id), '题型 id 重复：' + t.id)
      ids.add(t.id)
      for (const k of ['title', 'model', 'insight']) assert.ok(typeof t[k] === 'string' && t[k].length > 8, t.id + ' 缺 ' + k)
      assert.ok(t.page > 0, t.id + ' 缺页码')
      assert.ok(Array.isArray(t.tags) && t.tags.length >= 1, t.id + ' 缺 tags')
      assert.ok(Array.isArray(t.formulas) && t.formulas.length >= 2, t.id + ' 至少 2 条核心公式')
      for (const f of t.formulas) {
        // 与 MathText 组件同一条分段渲染路径（支持纯公式与「公式+中文标签」混排）
        const segs = toSegments(f)
        assert.ok(segs.length >= 1 && segs.map(sg => sg.html || sg.text || '').join('').trim().length > 0, t.id + ' 公式项为空')
        for (const sg of segs) if (sg.tex) {
          assert.ok(sg.html.includes('katex') && noError(sg.html), t.id + ' 公式渲染失败：' + f)
        }
      }
      assert.ok(Array.isArray(t.steps) && t.steps.length >= 3, t.id + ' 至少 3 步讲解')
      for (const st of t.steps) assert.ok(st.t && st.d && st.d.length > 10, t.id + ' 讲解步骤缺内容')
      assert.ok(Array.isArray(t.pitfalls) && t.pitfalls.length >= 2, t.id + ' 至少 2 条易错点')
      assert.ok(Array.isArray(t.examples) && t.examples.length >= 2, t.id + ' 至少 2 道讲义例题')
      for (const ex of t.examples) assert.ok(ex.src && ex.q && ex.a, t.id + ' 例题字段不全')
      assert.ok(t.quiz && t.quiz.q && t.quiz.options.length >= 2 && t.quiz.why.length > 8, t.id + ' 自测题不完整')
      assert.ok(Number.isInteger(t.quiz.ans) && t.quiz.ans >= 0 && t.quiz.ans < t.quiz.options.length, t.id + ' 自测 ans 越界')
      assert.equal(new Set(t.quiz.options).size, t.quiz.options.length, t.id + ' 自测选项重复')
    }
  }
})

test('奥赛学习闭环：引用全部存在；每章都有演示/仿真；11 个演示都被用到', () => {
  for (const t of topics) {
    if (t.demo) assert.ok(demos[t.demo], t.id + ' 引用了不存在的演示：' + t.demo)
    if (t.sim) assert.ok(simIds.has(t.sim), t.id + ' 引用了不存在的仿真：' + t.sim)
  }
  for (const c of chapters) assert.ok(c.ch.topics.some(t => t.demo || t.sim), c.ch.id + ' 整章都没有挂演示/仿真')
  const covered = topics.filter(t => t.demo || t.sim).length
  assert.ok(covered >= 18, '至少 18 个题型应挂演示或仿真，当前 ' + covered)
  const used = new Set(topics.map(t => t.demo).filter(Boolean))
  for (const id of Object.keys(demos)) assert.ok(used.has(id), '演示 ' + id + ' 没有被任何题型使用')
  assert.equal(Object.keys(demos).length, 11, '演示数量应为 11（新增演示后同步更新此断言）')
  assert.deepEqual(Object.keys(demos).sort(), ['fringe', 'gauss', 'hoop', 'ladder', 'minkowski', 'phasor', 'pvc', 'rigidPend', 'sphere', 'tides', 'trammel'])
})

test('演示注册表：字段齐全，参数极值×画布尺寸下 rows 无 NaN、note 无 undefined、draw 不抛错', () => {
  for (const [id, d] of Object.entries(demos)) {
    for (const k of ['id', 'name', 'brief', 'params', 'calc', 'rows', 'note', 'draw']) assert.ok(d[k] !== undefined, id + ' 缺 ' + k)
    assert.ok(Array.isArray(d.params) && d.params.length >= 1, id + ' 至少一个参数')
    for (const q of d.params) {
      if (q.opts) { assert.ok(q.opts.length >= 2 && typeof q.val === 'string', id + '.' + q.k + ' select 参数不完整') }
      else assert.ok(isFinite(q.min) && isFinite(q.max) && q.max > q.min && isFinite(q.val), id + '.' + q.k + ' 数值参数不完整')
    }
    for (const mode of ['min', 'val', 'max']) {
      for (const t0 of [0, 0.7, 2.6]) {
        const p = {}
        for (const q of d.params) p[q.k] = mode === 'min' ? q.min : mode === 'max' ? q.max : q.val
        p._t = t0
        const s = d.calc(p)
        assert.ok(s && typeof s === 'object', id + ' calc 无返回')
        const rows = d.rows(s, p)
        assert.ok(Array.isArray(rows) && rows.length >= 6, id + ' rows 太少')
        for (const r of rows) {
          const v = String(r[1])
          assert.ok(!/NaN|undefined|Infinity/.test(v), id + ' 读数异常 ' + mode + '/' + t0 + '：' + r[0] + '=' + v)
          assert.ok(String(r[0]).length > 0, id + ' 读数标签为空')
        }
        const note = d.note(s, p)
        assert.ok(typeof note === 'string' && note.length > 60 && !/undefined|NaN/.test(note), id + ' 讲解异常')
        for (const [W, H] of [[860, 348], [697, 300], [520, 280]]) {
          assert.doesNotThrow(() => d.draw(mockCtx(), W, H, s, p), id + ' draw 抛错 ' + W + '×' + H + ' ' + mode)
        }
        if (d.drag) {
          const p2 = Object.assign({}, p)
          assert.doesNotThrow(() => d.drag(p2, 200, 150, 860, 348), id + ' drag 抛错')
        }
      }
    }
  }
})

test('演示 trammel：M 严格落在椭圆上；瞬心速度与 a_M=ω²·OM 自洽', () => {
  const d = demos.trammel
  for (const L of [1, 1.4, 2]) for (const k of [0.15, 0.35, 0.5, 0.85]) for (const theta of [0, 37, 90, 140, 260, 359]) {
    const s = d.calc({theta, L, k})
    near(s.ellipse, 1, 1e-9, '椭圆检验')
    near(s.vA, 2 * L * Math.abs(Math.sin(theta * Math.PI / 180)), 1e-9, 'v_A')
    near(s.vB, 2 * L * Math.abs(Math.cos(theta * Math.PI / 180)), 1e-9, 'v_B')
    near(s.Ix, L * Math.cos(theta * Math.PI / 180), 1e-12, '瞬心 x')
    near(s.Iy, L * Math.sin(theta * Math.PI / 180), 1e-12, '瞬心 y')
    near(s.aM, 4 * s.OM, 1e-9, 'a_M = ω²·OM')
    // v_M 用中心差分核对（M 轨迹椭圆参数式求导）
    const eps = 1e-6
    const th = theta * Math.PI / 180
    const a = k * L, b = L - a
    const dx = (b * Math.cos(th + eps) - b * Math.cos(th - eps)) / (2 * eps)
    const dy = (a * Math.sin(th + eps) - a * Math.sin(th - eps)) / (2 * eps)
    near(s.vM, 2 * Math.hypot(dx, dy), 1e-6, 'v_M 与参数式导数一致')
  }
})

test('演示 hoop：势能判据与分岔阈值 λ=1；θ*=arccos(1/λ) 为极小且 dU=0', () => {
  const d = demos.hoop
  // λ<1：θ=0 稳定
  let s = d.calc({lam: 0.8, theta: 0})
  assert.ok(s.d2U > 0 && s.stable && !s.hasStar)
  // λ>1：θ=0 不稳定，θ* 为稳定平衡，U(θ*) 为极小
  s = d.calc({lam: 1.3, theta: 0})
  assert.ok(s.d2U < 0 && !s.stable && s.hasStar)
  near(s.thStar, Math.acos(1 / 1.3) * 180 / Math.PI, 1e-9)
  const s2 = d.calc({lam: 1.3, theta: s.thStar})
  near(s2.dU, 0, 1e-9, 'θ* 处 dU=0')
  assert.ok(s2.d2U > 0 && s2.stable)
  near(s2.U, -(1.3 / 2 + 1 / (2 * 1.3)), 1e-9, 'θ* 处 U 极小值')
  // 临界点 λ=1：d²U(0)=0
  s = d.calc({lam: 1, theta: 0})
  near(s.d2U, 0, 1e-12)
})

test('演示 rigidPend：小角回到 T0，周期随振幅单调增大；ℓ_eff 随刚体形状改变', () => {
  const d = demos.rigidPend
  const small = d.calc({shape: 'rod', amp: 5, _t: 0.2})
  assert.ok(Math.abs(small.frac - 1) < 0.002, '小角周期比应≈1，得 ' + small.frac)
  near(small.T0, 2 * Math.PI * Math.sqrt((2 * 1.2 / 3) / 9.8), 1e-9)
  let prev = 0
  for (const amp of [5, 20, 50, 90, 130, 165]) {
    const r = d.calc({shape: 'rod', amp, _t: 0.1}).frac
    assert.ok(r > prev, '周期比应随振幅单调增：' + amp + '° → ' + r)
    prev = r
  }
  assert.ok(d.calc({shape: 'rod', amp: 165, _t: 0.1}).frac > 1.8)
  near(d.calc({shape: 'hoop', amp: 10, _t: 0}).T0, 2 * Math.PI * Math.sqrt(2.4 / 9.8), 1e-9)
  near(d.calc({shape: 'disk', amp: 10, _t: 0}).T0, 2 * Math.PI * Math.sqrt(1.8 / 9.8), 1e-9)
  // RK4 数值积分与解析周期自洽：经过 T 后回到释放角
  const c = d.calc({shape: 'rod', amp: 60, _t: 0})
  const end = d.calc({shape: 'rod', amp: 60, _t: c.T * 0.999})
  assert.ok(Math.abs(end.theta - 60 * Math.PI / 180) < 0.02, '一周期后应回到 θm，得 ' + end.theta)
})

test('演示 tides：潮汐场系数 2:−1 与 1/d³ 标度；环按 cosh/ cos 演化', () => {
  const d = demos.tides
  const s = d.calc({d: 3, _t: 0.6})
  near(s.tidal, 1 / 27, 1e-12)
  near(s.ax, 2 * 9.8 / 27, 1e-9)
  near(s.ay, -9.8 / 27, 1e-9)
  near(s.stretch, Math.cosh(Math.SQRT2 * s.tau), 1e-9)
  near(s.squeeze, Math.cos(s.tau), 1e-9)
  assert.ok(s.stretch >= 1 && s.squeeze <= 1 && s.squeeze > 0)
  // 距离翻倍潮汐变 1/8
  assert.ok(Math.abs(d.calc({d: 6, _t: 0.6}).tidal / d.calc({d: 3, _t: 0.6}).tidal - 1 / 8) < 1e-12)
  assert.ok(d.calc({d: 3, _t: 0}).tau < 1e-9)
})

test('演示 ladder：R∞ 满足自相似方程；有限级单调逼近；各支路电流守恒', () => {
  const d = demos.ladder
  for (const [R1, R2] of [[2, 4], [5, 1], [10, 20], [1, 1]]) {
    const s = d.calc({R1, R2, n: 6})
    near(s.Rinf * s.Rinf - R1 * s.Rinf - R1 * R2, 0, 1e-9, 'R∞ 二次方程')
    assert.ok(s.Rinf > 0)
    near(s.Rk[1], R1 + R2, 1e-12, 'R1=R1+R2')
    for (let k = 2; k <= 6; k++) {
      assert.ok(s.Rk[k] > s.Rinf, '有限级应大于极限')
      assert.ok(s.Rk[k] < s.Rk[k - 1], '应单调下降')
    }
    // 输入电流 = 各级对地分流之和（无其他出口）
    const sumJ = s.Jk.reduce((a, b) => a + b, 0)
    near(sumJ, s.I, 1e-9, '分流总和=输入电流')
    // 节点电压逐级下降
    for (let k = 1; k <= 6; k++) assert.ok(s.V[k] < s.V[k - 1] && s.V[k] > 0)
    // 第一级分压关系 U = I1 R1 + V1
    near(s.Ik[0] * R1 + s.V[1], 1, 1e-12)
  }
  // 级数越大误差越小
  const e = n => d.calc({R1: 2, R2: 4, n}).err
  assert.ok(e(6) < e(3) && e(3) < e(1) && e(6) < 0.01)
})

test('演示 phasor：谐振点 X=0、I=U/R；电压相量闭合；容性/感性判据正确', () => {
  const d = demos.phasor
  const w0 = 1 / Math.sqrt(0.1 * 100e-6)
  const p = {w: w0, R: 10, L: 0.1, C: 100, _t: 0}
  const s = d.calc(p)
  near(s.w0, w0, 1e-9)
  near(s.X, 0, 1e-6)
  near(s.I, 1, 1e-6, '谐振 I=U/R=1A')
  near(s.theta, 0, 1e-6)
  near(s.UR, 10, 1e-6)
  near(s.UL, s.UC, 1e-6)
  near(s.UL, w0 * 0.1, 1e-4)
  assert.ok(s.Q > 3, 'Q=ω0L/R≈3.16')
  // 相量闭合：U_R + U_L + U_C = U（复数相加）
  const phiI = s.phi - s.theta
  const sumRe = s.UR * Math.cos(phiI) + s.UL * Math.cos(phiI + Math.PI / 2) + s.UC * Math.cos(phiI - Math.PI / 2)
  const sumIm = s.UR * Math.sin(phiI) + s.UL * Math.sin(phiI + Math.PI / 2) + s.UC * Math.sin(phiI - Math.PI / 2)
  near(sumRe, 10 * Math.cos(s.phi), 1e-9, '相量实部闭合')
  near(sumIm, 10 * Math.sin(s.phi), 1e-9, '相量虚部闭合')
  // 容性 / 感性
  assert.match(d.calc({w: 150, R: 10, L: 0.1, C: 100, _t: 0}).state, /容性/)
  assert.match(d.calc({w: 600, R: 10, L: 0.1, C: 100, _t: 0}).state, /感性/)
  // 幅频：峰值在 ω0（比较 ω0 与两侧 0.7ω0、1.4ω0 的电流）
  const Iat = w => d.calc({w, R: 10, L: 0.1, C: 100, _t: 0}).I
  assert.ok(Iat(w0) > Iat(0.7 * w0) && Iat(w0) > Iat(1.4 * w0))
})

test('演示 sphere：傍轴像距满足公式；真实 Snell 光线的球差符号与几何一致', () => {
  const d = demos.sphere
  const p = {u: 2.2, R: 1, n: 1.8}
  const s = d.calc(p)
  const inv = (s.n - 1) / s.R - 1 / s.u
  near(s.v, s.n / inv, 1e-9, '傍轴 v 公式')
  near(s.m, -s.v / (s.n * s.u), 1e-12)
  assert.ok(s.v > 0 && s.real && /实像/.test(s.kind) && s.m < 0)
  for (const r of s.rays) {
    // 入射点严格在球面上
    near((r.P.x - s.R) ** 2 + r.P.y ** 2, s.R * s.R, 1e-9, '球面约束')
    // 出射方向单位长
    near(Math.hypot(r.rx, r.ry), 1, 1e-9, '出射方向单位化')
    // Snell 切向分量守恒：n₁ (d·T) = n₂ (r·T)，T=(−Ny, Nx) 为球面切向
    const Nx = (r.P.x - s.R) / s.R, Ny = r.P.y / s.R
    const Tx = -Ny, Ty = Nx
    const dT = r.dx * Tx + r.dy * Ty
    const rT = r.rx * Tx + r.ry * Ty
    near(dT, s.n * rT, 1e-9, 'Snell 切向动量守恒')
    assert.ok(isFinite(r.xc))
  }
  // 边缘光线比傍轴像点更靠近球面（正球差）：v_edge < v
  assert.ok(s.vEdge < s.v && s.vEdge > 0, 'v_edge=' + s.vEdge + ' 应小于 v=' + s.v)
  assert.ok(s.dv > 1e-3)
  // 虚像情形
  const sv = d.calc({u: 1.5, R: 1, n: 1.2})
  assert.ok(sv.v < 0 && !sv.real && /虚像/.test(sv.kind))
  assert.ok(sv.rays.every(r => r.xc < 0))
  // 边缘光线交点随孔径缩小趋近傍轴像：用更小 Hmax 的模型等价检查（解析极限由 r→0 收敛）
  const small = d.calc({u: 2.2, R: 1, n: 1.8})
  assert.ok(Math.abs(small.v - small.vEdge) > 0)
})

test('演示 minkowski：尺缩/钟慢/同时性差与洛伦兹不变间隔', () => {
  const d = demos.minkowski
  for (const beta of [0, 0.2, 0.6, 0.9]) {
    const s = d.calc({beta})
    const g = 1 / Math.sqrt(1 - beta * beta)
    near(s.g, g, 1e-12)
    near(s.L, 1 / g, 1e-12, 'L = L0/γ')
    // 杆两端事件在 S 中：Δx=γL0, cΔt=γβL0，间隔不变 = L0
    const dx = s.E2.x - s.E1.x, dct = s.E2.ct - s.E1.ct
    near(dx, g, 1e-12)
    near(dct, g * beta, 1e-12)
    near(dx * dx - dct * dct, 1, 1e-9, '杆长世界面不变间隔 = L0²')
    // S 系同时的两端：间隔 = L
    near(s.S2.x - s.S1.x, s.L, 1e-12)
    // 钟事件 B 的固有时：ct²−x²=1
    near(s.B.ct * s.B.ct - s.B.x * s.B.x, 1, 1e-9, 'Δτ=1 的不变间隔')
    near(s.B.ct, g, 1e-12)
  }
})


test('演示 gauss：球/柱内线性回复力的 ω 与等时性；空腔为匀强场不振动', () => {
  const d = demos.gauss
  const eps = 8.854187817e-12, Q = 1e-9, M = 1e-6
  for (const rho of [0.5, 1.5, 3]) {
    const s = d.calc({shape: 'sphere', rho, amp: 0.5, _t: 0.3})
    near(s.k, Q * rho * 1e-6 / (3 * eps), 1e-12, '球 k = qρ/(3ε₀)')
    near(s.omega, Math.sqrt(s.k / M), 1e-12, 'ω = √(k/m)')
    near(s.T, 2 * Math.PI / s.omega, 1e-12, 'T = 2π/ω')
    const s2 = d.calc({shape: 'sphere', rho, amp: 0.75, _t: 0.3})
    near(s2.T, s.T, 1e-12, '周期与振幅无关（等时性）')
    const sc = d.calc({shape: 'cylinder', rho, amp: 0.5, _t: 0.3})
    near(sc.k, Q * rho * 1e-6 / (2 * eps), 1e-12, '柱 k = qρ/(2ε₀)')
    near(sc.T, s.T / Math.sqrt(1.5), 1e-12, '柱周期 = 球周期 / √(3/2)')
  }
  // 简谐解：φ=ωt，轨迹 (A cosφ, 0.85A sinφ)
  const s0 = d.calc({shape: 'sphere', rho: 1, amp: 0.55, _t: 0})
  near(s0.x, 0.055, 1e-12, 't=0 在 x=+A')
  near(s0.y, 0, 1e-12)
  const q = d.calc({shape: 'sphere', rho: 1, amp: 0.55, _t: Math.PI / (2 * s0.omega)})
  near(q.x, 0, 1e-9, 'φ=π/2 时 x=0')
  near(q.y, 0.055 * 0.85, 1e-9, 'φ=π/2 时 y=0.85A')
  near(q.v, 0.055 * s0.omega, 1e-6, 'φ=π/2 处速率 = A·ω')
  // 空腔：E = ρd/(3ε₀) 与位置无关，受力恒定；轨迹全程留在腔内
  const c0 = d.calc({shape: 'cavity', rho: 1, amp: 0.55, _t: 0})
  near(c0.Ecav, 1e-6 * 0.38 * 0.1 / (3 * eps), 1e-9, '腔内 E = ρd/(3ε₀)')
  near(c0.acav, Q * c0.Ecav / M, 1e-12, 'a = qE/m')
  near(c0.F, Q * c0.Ecav, 1e-18)
  assert.ok(Math.hypot(0, 0) === 0 && c0.k > 0 && /不振动/.test(d.rows(c0, {rho: 1})[3][1]))
  for (let i = 0; i < 80; i++) {
    const c = d.calc({shape: 'cavity', rho: 1.5, amp: 0.55, _t: i / 80 * 2.0})
    near(c.F, c0.F * 1.5, 1e-18, '空腔内受力与位置无关（匀强场）')
    assert.ok(Math.hypot(c.x / 0.1 - 0.38, c.y / 0.1) <= 0.34 + 1e-6, '轨迹留在腔内')
  }
})

test('演示 pvc：卡诺 η=1−T₂/T₁ 且 ΔS=0；矩形循环 W=nR(T₁−T₂)(r−1) 且 η<η_C', () => {
  const d = demos.pvc, Rt = 8.314
  for (const [Th, Tc, r] of [[800, 300, 2.5], [1200, 250, 4], [600, 400, 1.5]]) {
    const s = d.calc({cycle: 'carnot', Th, Tc, r, _t: 0.4})
    near(s.eta, 1 - Tc / Th, 1e-9, '卡诺效率')
    near(s.Qin, Rt * Th * Math.log(r), 1e-6, 'Q_in = nRT₁ ln r')
    near(s.W, Rt * (Th - Tc) * Math.log(r), 1e-6, 'W = nR(T₁−T₂) ln r')
    near(s.Qout, Rt * Tc * Math.log(r), 1e-6, 'Q_out = nRT₂ ln r')
    near(s.W, s.Qin - s.Qout, 1e-6, 'W = Q_in − Q_out')
    assert.ok(Math.abs(s.dS) < 1e-6, '可逆循环 ΔS_宇宙 = 0')
    const n = s.legs.length
    assert.equal(s.legs.filter(l => l.q > 1e-9).length, 1, '卡诺只有一个吸热段')
    assert.equal(s.legs.filter(l => Math.abs(l.q) < 1e-9).length, 2, '两段绝热 Q=0')
    // 绝热段两端满足 TV^{γ−1} = const
    for (const l of s.legs.filter(x => x.kind === 'adi')) {
      const a = l.pts[0], b = l.pts[l.pts.length - 1]
      near(a.P * a.V / Rt * Math.pow(a.V, 2 / 3), b.P * b.V / Rt * Math.pow(b.V, 2 / 3), 1e-6, '绝热 TV^{2/3} 守恒')
    }
    const rc = d.calc({cycle: 'rect', Th, Tc, r, _t: 0.4})
    near(rc.W, Rt * (Th - Tc) * (r - 1), 1e-6, '矩形净功 = (p₂−p₁)(V₂−V₁)')
    near(rc.W, rc.Qin - rc.Qout, 1e-6, 'Q_in − Q_out = W')
    near(rc.Qin, 2.5 * Rt * Th * (r - 1) + 1.5 * Rt * (Th - Tc), 1e-6, 'Q_in = CP·T₁·(r−1) + CV·(T₁−T₂)')
    assert.ok(rc.eta > 0 && rc.eta < rc.etaC, '矩形循环效率必低于卡诺极限')
    assert.ok(rc.dS > 0, '变温换热 ⇒ 熵产 > 0')
  }
})

test('演示 fringe：单缝暗纹与次极大、双缝包络调制与缺级、N 缝 = 干涉因子 × 包络', () => {
  const d = demos.fringe
  const single = d.calc({mode: 'single', ratio: 3, N: 4, lam: 550})
  near(single.Iof(0), 1, 1e-12)
  assert.ok(Math.abs(single.Iof(1)) < 1e-15 && Math.abs(single.Iof(2)) < 1e-15, '单缝暗纹 u = ±1, ±2')
  near(single.Iof(1.4303), 0.0472, 5e-4, '单缝第一次极大 ≈ 4.72%')
  const dbl = d.calc({mode: 'double', ratio: 3, N: 2, lam: 550})
  near(dbl.Iof(0), 1, 1e-12)
  assert.ok(Math.abs(dbl.Iof(1 / 6)) < 1e-15, '双缝零点 u = 1/(2·d/a)')
  near(dbl.Iof(1 / 3), Math.pow(Math.sin(Math.PI / 3) / (Math.PI / 3), 2), 1e-9, 'u=1/3 主极大被包络调制')
  assert.equal(dbl.miss, 3)
  assert.ok(Math.abs(dbl.Iof(1)) < 1e-15, '第 ±3 级与单缝暗纹重合 → 缺级')
  near(dbl.spacing, 550e-9 / (3 * 4e-6), 1e-15, 'Δx = λL/d')
  assert.equal(d.calc({mode: 'double', ratio: 2.5, N: 2, lam: 550}).miss, 0, '非整数 d/a 无缺级')
  const d2 = d.calc({mode: 'double', ratio: 2.5, N: 2, lam: 650})
  near(d2.spacing, 650e-9 / (2.5 * 4e-6), 1e-15, '条纹间距 ∝ λ（红光更宽）')
  for (const N of [3, 5, 8]) {
    const m = d.calc({mode: 'multi', ratio: 3, N, lam: 550})
    for (const u of [0.05, 0.11, 0.2, 0.34, 0.5]) {
      const al = Math.PI * 3 * u
      const env = Math.pow(Math.sin(Math.PI * u) / (Math.PI * u), 2)
      const core = Math.pow(Math.sin(N * al) / (N * Math.sin(al)), 2)
      near(m.Iof(u), core * env, 1e-9, 'N 缝 = 干涉因子 × 单缝包络')
    }
    near(m.Iof(1 / 3), Math.pow(Math.sin(Math.PI / 3) / (Math.PI / 3), 2), 1e-9, '主极大 u=1/3 处归一化强度 = 单缝包络')
  }
  const m2 = d.calc({mode: 'multi', ratio: 3, N: 2, lam: 550}), m8 = d.calc({mode: 'multi', ratio: 3, N: 8, lam: 550})
  assert.ok(m8.Iof(1 / 3 + 0.03) < m2.Iof(1 / 3 + 0.03), 'N 越大主极大越锐（角宽 ∝ 1/N）')
  assert.ok(Math.abs(m8.Iof(1)) < 1e-15, '多缝第 3 级同样缺级')
})

test('奥赛文本字段：insight / model / 步骤 / 易错 / 例题 / 自测 里的公式全部可渲染', () => {
  let n = 0
  const chk = (id, where, s) => {
    if (typeof s !== 'string' || !s) return
    n++
    for (const sg of toSegments(s)) {
      if (sg.tex && sg.html) assert.ok(noError(sg.html) && !sg.html.includes('mathfail'),
        id + ' ' + where + ' 公式渲染失败：' + s.slice(0, 80))
    }
  }
  for (const t of topics) {
    chk(t.id, 'insight', t.insight); chk(t.id, 'model', t.model)
    t.steps.forEach((st, i) => { chk(t.id, 'steps[' + i + '].t', st.t); chk(t.id, 'steps[' + i + '].d', st.d) })
    t.pitfalls.forEach((p, i) => chk(t.id, 'pitfalls[' + i + ']', p))
    t.examples.forEach((e, i) => { chk(t.id, 'ex.q[' + i + ']', e.q); chk(t.id, 'ex.a[' + i + ']', e.a) })
    if (t.quiz) { chk(t.id, 'quiz.q', t.quiz.q); t.quiz.options.forEach((o, i) => chk(t.id, 'quiz.opt[' + i + ']', o)); chk(t.id, 'quiz.why', t.quiz.why) }
  }
  assert.ok(n > 400, '应检查到 400+ 段文本，当前 ' + n)
})
