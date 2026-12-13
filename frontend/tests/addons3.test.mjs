/* 新增内容包 05/06 的回归测试：字段、公式渲染、答案数值、装配层自动收集。
   两道题：p19 轻杆—弹簧—滑轮动态平衡（BD）、p20 等长双绳双球推转（A）。 */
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

test('装配层自动收集全部扩展题目，p19/p20 在位且 id 唯一', () => {
  const ids = merged.problems.map(p => p.id)
  assert.ok(merged.problems.length >= 6, '扩展题目不应少于 6，实际 ' + merged.problems.length)
  for (const id of ['p15','p16','p17','p18','p19','p20']) assert.ok(ids.includes(id), '缺少 ' + id)
  assert.equal(new Set(ids).size, ids.length)
})

test('两道新题字段齐全，且不含会被 {{ }} 转义成字面文本的 HTML 标签', () => {
  for (const id of ['p19','p20']) {
    const p = P(id)
    assert.ok(p, id + ' 未被收集')
    for (const k of ['id','level','dom','title','text','trap']) assert.ok(String(p[k] || '').trim(), id + ' 缺 ' + k)
    assert.ok(Array.isArray(p.hints) && p.hints.length >= 3)
    assert.ok(Array.isArray(p.solution) && p.solution.length >= 8, id + ' 讲解步骤太少')
    assert.equal(p.answers.length, 5)
    for (const f of [p.text, p.trap, ...p.hints, ...p.solution, ...p.answers.map(a => a.label)]) {
      assert.ok(!/<[a-z/]/i.test(f), id + ' 含 HTML 标签：' + f.slice(0, 60))
    }
  }
})

test('两道新题所有公式渲染无 katex-error', () => {
  for (const id of ['p19','p20']) {
    const p = P(id)
    for (const f of [p.text, p.trap, ...p.hints, ...p.solution]) {
      const html = toSegments(f).map(s => s.html || '').join('')
      assert.ok(!html.includes('katex-error'), id + ' 公式报错：' + f.slice(0, 80))
    }
  }
})

test('数值核验：p19 相似三角形（Fs 恒定 / Na 单调减 / Nb 峰值在 90°−α）', () => {
  const mg = 10, h = .6, L = .4, alpha = 53 * Math.PI / 180
  const c = mg / h, Fs = c * L
  const at = deg => {
    const th = deg * Math.PI / 180
    const s = Math.sqrt(L ** 2 + h ** 2 - 2 * h * L * Math.sin(th))
    return {s, T: c * s, Na: Fs * Math.cos(th) / Math.cos(alpha),
            Nb: Fs * Math.sin(alpha + th) / Math.cos(alpha)}
  }
  const got = P('p19').answers.map(a => a.value)
  assert.ok(Math.abs(got[0] - Fs) < .01)
  assert.ok(Math.abs(got[1] - at(0).T) < .01)
  assert.ok(Math.abs(got[2] - at(0).Na) < .01)
  assert.equal(got[3], 90 - 53)
  assert.ok(Math.abs(got[4] - at(90).Nb) < .01)
  // 相似比恒等式与单调性
  for (const d of [0, 15, 30, 37, 60, 89]) {
    const q = at(d)
    assert.ok(Math.abs(q.T / q.s - c) < 1e-9, 'T/s 应恒等于 mg/h')
    assert.ok(Math.abs(Fs / L - c) < 1e-9, 'Fs/L 应恒等于 mg/h')
  }
  const seq = [0, 15, 30, 45, 60, 75, 89].map(at)
  assert.ok(seq.every((q, i) => i === 0 || q.Na < seq[i-1].Na), 'Na 应一直减小 → B 对 C 错')
  const nbs = [0,10,20,30,37,45,60,75,89].map(d => at(d).Nb)
  const peak = Math.max(...nbs)
  assert.ok(Math.abs(peak - Fs / Math.cos(alpha)) < 1e-9)
  assert.ok(nbs.indexOf(peak) === 4, 'Nb 峰值应在 φ = 90°−α = 37° → D 对')
  assert.ok(nbs[0] < peak && nbs[nbs.length-1] < peak, 'Nb 先增后减')
})

test('数值核验：p20 刚体转动（T 一直减 / N 与 F 一直增 / 末态 O₂ 与 O 等高）', () => {
  const mg = 10, l = 1, R = .2
  const d = Math.sqrt(l * l - R * R), beta = Math.asin(R / l), pmax = Math.PI / 2 - beta
  const at = psi => {
    const cos = Math.cos(psi), sin = Math.sin(psi)
    const T = mg * l * cos / d
    const N = mg / d * (d * sin + R * cos)
    const F = 2 * mg * sin
    const O2y = -d * cos + R * sin
    return {T, N, F, O2y, v: d * sin / l}
  }
  const got = P('p20').answers.map(a => a.value)
  assert.ok(Math.abs(got[0] - at(0).T) < .01)
  assert.ok(Math.abs(got[1] - at(pmax).T) < .01)
  assert.ok(Math.abs(got[2] - at(pmax).N) < .01)
  assert.ok(Math.abs(got[3] - at(pmax).F) < .01)
  assert.ok(Math.abs(got[4] - beta * 180 / Math.PI) < .01)
  // 末态 O₂ 与悬点 O 等高
  assert.ok(Math.abs(at(pmax).O2y) < 1e-12)
  // 三个解析恒等式
  for (const psi of [0, .2, .5, .9, pmax]) {
    const q = at(psi)
    assert.ok(Math.abs(q.N - mg * l * Math.sin(psi + beta) / d) < 1e-9)
    assert.ok(Math.abs(q.F - (q.N + mg * Math.sin(psi) - q.T * R / l)) < 1e-9, 'A 球 u 方向平衡应闭合')
    assert.ok(Math.abs(q.F - 2 * mg * Math.sin(psi)) < 1e-9)
  }
  const seq = [0, .2, .4, .6, .8, 1.0, pmax].map(at)
  assert.ok(seq.every((q, i) => i === 0 || q.T < seq[i-1].T), 'T 应一直减小 → A 对 D 错')
  assert.ok(seq.every((q, i) => i === 0 || q.N > seq[i-1].N), 'N 应一直增大 → B 错')
  assert.ok(seq.every((q, i) => i === 0 || q.F > seq[i-1].F), 'F 应一直增大 → C 错')
  assert.ok(Math.abs(seq[0].T - seq[seq.length-1].N) < 1e-9, '末态 N 与初态 T 同为 mgl/d')
})
