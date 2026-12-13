/* 新增内容包 07/08 的回归测试：装配层自动收集、字段与公式渲染、8 道题全部数值独立复算。
   p21 传送带 / p22 磁通电荷量 / p23 旋转圆环(奥赛) / p24 霍曼转移(奥赛)
   p25 正交场摆线(奥赛) / p26 绝热膨胀 / p27 牛顿环 / p28 软绳滑落(奥赛) */
import test from 'node:test'
import assert from 'node:assert/strict'
import {readdirSync} from 'node:fs'
import {collectAddons} from '../src/data/mergeAddons.js'
import {toSegments} from '../src/lib/tex.js'

const addonDir = new URL('../src/data/addons/', import.meta.url)
const files = {}
for (const f of readdirSync(addonDir).filter(n => n.endsWith('.js')).sort()) {
  files[f] = await import(new URL(f, addonDir).href)
}
const merged = collectAddons(files, m => { throw new Error('装配层不应告警: ' + m) })
const P = id => merged.problems.find(p => p.id === id)
const NEW = ['p21','p22','p23','p24','p25','p26','p27','p28']
const OLY = ['p23','p24','p25','p28']
const vals = id => P(id).answers.map(a => a.value)
const close = (a, b, tol = .01) => Math.abs(a - b) <= Math.max(Math.abs(b) * tol, .02)
const match = (id, arr) => {
  const got = vals(id)
  assert.equal(got.length, arr.length, id + ' 答案个数不符')
  arr.forEach((v, i) => assert.ok(close(got[i], v), id + ' 第 ' + (i + 1) + ' 空：' + got[i] + ' 应为 ' + v))
}

test('装配层自动收集 p21–p28，id 唯一，奥赛标记齐全', () => {
  const ids = merged.problems.map(p => p.id)
  assert.ok(merged.problems.length >= 14, '扩展题目不应少于 14，实际 ' + merged.problems.length)
  for (const id of NEW) assert.ok(ids.includes(id), '缺少 ' + id)
  assert.equal(new Set(ids).size, ids.length)
  assert.equal(new Set(ids.filter(id => OLY.includes(id))).size, 4)
  assert.deepEqual(merged.problems.filter(p => p.olympiad).map(p => p.id).sort(), [...OLY].sort())
})

test('8 道新题字段齐全，无字面 HTML 标签，公式渲染无 katex-error', () => {
  for (const id of NEW) {
    const p = P(id)
    assert.ok(p, id + ' 未被收集')
    for (const k of ['id','level','dom','title','text','trap']) assert.ok(String(p[k] || '').trim(), id + ' 缺 ' + k)
    assert.equal(p.level, '高中', id + ' 应为高中')
    assert.ok(['力学','电磁','热学','光学','近代','方法'].includes(p.dom), id + ' dom 非法')
    assert.ok(Array.isArray(p.hints) && p.hints.length >= 3, id + ' 提示太少')
    assert.ok(Array.isArray(p.solution) && p.solution.length >= 8, id + ' 讲解步骤太少')
    assert.equal(p.answers.length, 5, id + ' 应有 5 个定量空')
    for (const a of p.answers) {
      assert.ok(String(a.label || '').trim() && String(a.unit || '').trim())
      assert.ok(Number.isFinite(a.value) && a.tol > 0)
    }
    for (const f of [p.text, p.trap, ...p.hints, ...p.solution, ...p.answers.map(a => a.label)]) {
      assert.ok(!/<[a-z/]/i.test(f), id + ' 含 HTML 标签：' + f.slice(0, 60))
      const html = toSegments(f).map(s => s.html || '').join('')
      assert.ok(!html.includes('katex-error'), id + ' 公式报错：' + f.slice(0, 80))
    }
  }
})

test('数值核验：p21 传送带（Q = f·Δs相对，能量账闭合）', () => {
  const v0 = 4, vb = 2, mu = .2, m = 1, g = 10
  const a = mu * g, f = mu * m * g, t = (v0 - vb) / a
  const s1 = v0 * t - .5 * a * t * t, s2 = vb * t, ds = s1 - s2
  const Q = f * ds, dEk = .5 * m * (v0 ** 2 - vb ** 2)
  match('p21', [t, s1, s2, Q, dEk])
  assert.ok(Math.abs(dEk - (Q + f * s2)) < 1e-12, '物块动能 = 生热 + 电机吸收')
  assert.ok(Math.abs(f * s1 - dEk) < 1e-12, '摩擦力对物块做功 = 动能变化')
  assert.ok(Q !== f * s1 && Q !== dEk, '热量不等于物块位移乘摩擦力，也不等于动能减少量')
})

test('数值核验：p22 磁通电荷量（q = ΔΦ/R 与快慢无关，Q ∝ 1/Δt）', () => {
  const S = .2, R = .5, B = .4, dt = 2
  const dPhi = S * B, eps = dPhi / dt, I = eps / R, q = I * dt, Q = I * I * R * dt
  match('p22', [eps, I, q, Q, dPhi / R])
  assert.ok(Math.abs(q - dPhi / R) < 1e-12)
  const fast = .2, qFast = (dPhi / fast / R) * fast, QFast = (dPhi / fast) ** 2 / R * fast
  assert.ok(Math.abs(qFast - q) < 1e-12, '快 10 倍电荷量不变')
  assert.ok(Math.abs(QFast / Q - 10) < 1e-9, '快 10 倍焦耳热变 10 倍')
  assert.ok(Math.abs(Q - dPhi ** 2 / (R * dt)) < 1e-12)
})

test('数值核验：p23 旋转圆环（分岔条件与 N = mω²R）', () => {
  const R = .5, m = .1, g = 10, wc = Math.sqrt(g / R)
  const at = w => ({
    th: w > wc ? Math.acos(g / (w * w * R)) * 180 / Math.PI : 0,
    N: m * w * w * R
  })
  match('p23', [wc, at(6).th, at(6).N, at(4).th, at(8).th])
  for (const w of [6, 8, 10]) {
    const c = g / (w * w * R), th = at(w).th * Math.PI / 180
    assert.ok(Math.abs(Math.cos(th) - c) < 1e-9, '平衡条件 cosθ = g/(ω²R)')
    const Nfull = m * g * Math.cos(th) + m * w * w * R * Math.sin(th) ** 2
    assert.ok(Math.abs(Nfull - m * w * w * R) < 1e-9, '法向力应化简为 mω²R')
  }
  assert.ok(at(4).th === 0 && at(wc).th === 0, 'ω ≤ ω_c 只有最低点解')
})

test('数值核验：p24 霍曼转移（活力公式 + 角动量 + 比能三点闭合）', () => {
  const GM = 4e14, r1 = 8e6, r2 = 1.6e7, a = (r1 + r2) / 2
  const v1 = Math.sqrt(GM / r1)
  const vp = Math.sqrt(GM * (2 / r1 - 1 / a)), va = Math.sqrt(GM * (2 / r2 - 1 / a))
  const t = Math.PI * Math.sqrt(a ** 3 / GM)
  match('p24', [v1, vp, va, vp - v1, t])
  assert.ok(Math.abs(vp * r1 - va * r2) < 1e-3, '转移轨道角动量守恒')
  assert.ok(Math.abs(vp / va - r2 / r1) < 1e-9)
  const eps = -GM / (2 * a)
  assert.ok(Math.abs(.5 * vp ** 2 - GM / r1 - eps) < 1e-3)
  assert.ok(Math.abs(.5 * va ** 2 - GM / r2 - eps) < 1e-3)
  assert.ok(Math.abs(t - Math.PI * Math.sqrt(a ** 3 / GM)) < 1e-9)
})

test('数值核验：p25 正交场摆线（漂移系 + 电场做功 = 最大动能）', () => {
  const E = 1000, B = .01, q = 1.6e-19, m = 1.67e-27
  const w = q * B / m, vd = E / B, vm = 2 * vd, r = vd / w, h = 2 * r, T = 2 * Math.PI / w
  match('p25', [w, vd, vm, h, T])
  assert.ok(Math.abs(r - m * E / (q * B * B)) < 1e-12, '回旋半径 = mE/(qB²)')
  assert.ok(Math.abs(q * E * h - .5 * m * vm ** 2) < 1e-20, '电场做功应等于最大动能')
  assert.ok(Math.abs(vm - 2 * vd) < 1e-9 && Math.abs(h - 2 * r) < 1e-12)
  assert.ok(vm / 3e8 < .001, '非相对论近似成立')
})

test('数值核验：p26 单原子气体绝热膨胀（pV^γ、ΔU = −W）', () => {
  const p1 = 1e5, V1 = 1e-3, V2 = 8e-3, gam = 5 / 3
  const p2 = p1 * (V1 / V2) ** gam, Tr = (V1 / V2) ** (gam - 1)
  const W = (p1 * V1 - p2 * V2) / (gam - 1), Wiso = p1 * V1 * Math.log(V2 / V1)
  match('p26', [p2, Tr, W, -W, Wiso])
  assert.ok(Math.abs(p2 * V2 / (p1 * V1) - Tr) < 1e-12, '状态方程与 TV^(γ−1) 应一致')
  assert.ok(Math.abs((p2 * V2 - p1 * V1) / (gam - 1) + W) < 1e-9, 'ΔU = −W')
  assert.ok(Math.abs(8 ** gam - 32) < 1e-9, '(1/8)^(5/3) = 1/32')
  assert.ok(Wiso > W, '等温线下面积更大')
})

test('数值核验：p27 牛顿环（r² ∝ k，浸液 r ∝ 1/√n）', () => {
  const R = 2, lam = 589.3e-9, n = 4 / 3
  const rk = k => Math.sqrt(k * lam * R) * 1000
  const rLight = k => Math.sqrt((k - .5) * lam * R) * 1000
  match('p27', [rk(5), rLight(5), rk(1), rk(5) / Math.sqrt(n), 5 * lam / 2 * 1e6])
  assert.ok(Math.abs(rk(5) - Math.sqrt(5) * rk(1)) < 1e-9, 'r_k ∝ √k')
  assert.ok(Math.abs(Math.sqrt(5 * lam * R / n) * 1000 - rk(5) / Math.sqrt(n)) < 1e-9)
  assert.ok(Math.abs((rk(5) / 1000) ** 2 / (2 * R) * 1e6 - 5 * lam / 2 * 1e6) < 1e-3, 'r² = 2Rd 与膜厚条件一致')
  assert.ok(rLight(5) < rk(5), '同级明环在暗环内侧')
})

test('数值核验：p28 软绳滑落（能量法，x₀ 越大末速越小）', () => {
  const L = 1, m = .2, g = 10
  const at = x0 => {
    const v = Math.sqrt(g * (L - x0 * x0 / L))
    const Ui = -(m / L) * g * x0 * x0 / 2, Uf = -m * g * L / 2
    return {v, Ek: .5 * m * v ** 2, dU: Ui - Uf, xc: x0 / 2}
  }
  const q = at(.2)
  match('p28', [q.v, q.Ek, q.dU, q.xc, at(.5).v])
  assert.ok(Math.abs(q.Ek - q.dU) < 1e-12, '机械能守恒：动能 = 势能减少')
  assert.ok(at(.5).v < q.v, '初态垂下越长，末速反而越小')
  assert.ok(Math.abs(q.v ** 2 - g * (L - .2 ** 2 / L)) < 1e-12)
  assert.ok(Math.abs(q.Ek - (m / L) * g * (L * L - .2 ** 2) / 2) < 1e-12)
})
