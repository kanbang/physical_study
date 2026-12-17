/* 演示 · 无限梯形电阻网络（自相似 / 递推到极限）
   单元：串联 R₁，再并联到地 R₂，重复无穷多次。输入电阻满足 R∞ = R₁ + (R₂ ∥ R∞)，
   即 R∞² − R₁R∞ − R₁R₂ = 0 ⇒ R∞ = (R₁ + √(R₁²+4R₁R₂))/2。
   有限 n 级：R_n = R₁ + (R₂ ∥ R_{n−1})，R_0=∞（末端开路）；逐步逼近 R∞。 */
import {COL, line, dot, label, fmtNum} from '../canvasUtils.js'
import {resistor as res2, txt, cArrow, panel, clamp} from '../olympiadKit.js'

const calc = p => {
  const r1 = p.R1, r2 = p.R2, n = Math.max(1, Math.round(p.n))
  const Rinf = (r1 + Math.sqrt(r1 * r1 + 4 * r1 * r2)) / 2
  const Rk = [Infinity]
  for (let k = 1; k <= n; k++) {
    const prev = Rk[k - 1]
    const par = isFinite(prev) ? (r2 * prev) / (r2 + prev) : r2
    Rk.push(r1 + par)
  }
  const Rn = Rk[n]
  // U=1V 时各节点电压/电流（从输入端向右逐级分压）
  const V = [1], Ik = [], Jk = []
  for (let k = 1; k <= n; k++) {
    const Rsub = Rk[n - k + 1]
    const I = V[k - 1] / Rsub
    const Vk = V[k - 1] * (Rsub - r1) / Rsub
    Ik.push(I); Jk.push(Vk / r2); V.push(Vk)
  }
  return {r1, r2, n, Rinf, Rn, Rk, V, Ik, Jk,
    err: Math.abs(Rn - Rinf) / Rinf, I: 1 / Rn,
    taps: Jk.reduce((a, b) => a + b, 0)}
}

const draw = (ctx, W, H, s, p) => {
  ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H)
  const n = s.n
  const x0 = 42, xEnd = Math.max(220, W * 0.60)
  const yT = 96, yB = H - 96
  const cw = (xEnd - x0) / n

  // 上下导轨
  line(ctx, x0, yB, xEnd, yB, '#8a95ad', 2.2)
  ctx.save()
  ctx.strokeStyle = '#b9c6dd'; ctx.lineWidth = 1.2
  ctx.beginPath(); ctx.moveTo(x0, yT); ctx.lineTo(x0 + cw, yT); ctx.stroke()
  ctx.restore()
  // 输入端子
  dot(ctx, x0, yT, 4.5, '#4c5872'); dot(ctx, x0, yB, 4.5, '#4c5872')
  label(ctx, '+', x0 - 13, yT + 4, COL.red, 13)
  label(ctx, '−', x0 - 11, yB + 5, COL.blue, 15)
  txt(ctx, 'U = 1 V', x0 - 8, yT - 26, {c: '#6d7893', size: 10})

  for (let k = 1; k <= n; k++) {
    const xL = x0 + (k - 1) * cw, xN = x0 + k * cw
    const xm = (xL + xN) / 2
    // 串联电阻 R1
    res2(ctx, xL + 2, yT, xN - 6, yT, COL.blue)
    if (k === 1) txt(ctx, 'R₁=' + s.r1, xm - 14, yT - 10, {c: COL.blue, size: 10})
    // 竖直支路：R2 到地
    res2(ctx, xN, yT + 4, xN, yB - 4, COL.orange)
    if (k === 1) txt(ctx, 'R₂=' + s.r2, xN + 10, (yT + yB) / 2, {c: COL.orange, size: 10})
    dot(ctx, xN, yT, 2.6, '#4c5872')
    dot(ctx, xN, yB, 2.6, '#8a95ad')
    // 节点电压 V_k（上杆上方）
    txt(ctx, 'V' + k + '=' + fmtNum(s.V[k], 3), xN, yT - 34, {c: '#6d7893', size: 9.5, align: 'center'})
    // 电流箭头（串联段，按电流大小给粗细/透明度）
    const fracI = clamp(s.Ik[k - 1] / (s.I || 1e-9), 0, 1)
    if (fracI > 0.015) {
      ctx.save(); ctx.globalAlpha = 0.35 + 0.65 * fracI
      cArrow(ctx, xL + cw * 0.42, yT - 1, xL + cw * 0.62, yT - 1, '#c04a2f', 1 + 2.2 * fracI, 6)
      ctx.restore()
    }
    // 竖支路电流
    const fracJ = clamp(s.Jk[k - 1] / (s.I || 1e-9), 0, 1)
    if (fracJ > 0.015) {
      ctx.save(); ctx.globalAlpha = 0.35 + 0.65 * fracJ
      cArrow(ctx, xN + 1, yT + (yB - yT) * 0.16, xN + 1, yT + (yB - yT) * 0.30, '#c04a2f', 1 + 2.2 * fracJ, 6)
      ctx.restore()
    }
  }

  txt(ctx, '无限梯形网络：每级「串 R₁ → 并 R₂ 到地」', 18, 24, {c: '#6d7893', size: 11.5, bold: true})
  txt(ctx, '自相似：R∞ = R₁ + (R₂ ∥ R∞)  ⇒  R∞ = [R₁ + √(R₁² + 4R₁R₂)] / 2 = ' + fmtNum(s.Rinf, 4) + ' Ω',
    18, 46, {c: '#4c5872', size: 11})
  txt(ctx, '输入电流 I = U/R_n = ' + fmtNum(s.I, 4) + ' A   ·   有限 ' + n + ' 级 R_n = ' + fmtNum(s.Rn, 4) + ' Ω', 18, H - 20,
    {c: '#8a95ad', size: 10.5})

  // 右侧：R_k 逼近 R∞ 的折线图
  const B = {x: Math.max(xEnd + 26, W * 0.665), y: 66, w: Math.max(120, W * 0.29), h: Math.max(140, H - 140)}
  panel(ctx, B.x, B.y, B.w, B.h)
  const Rmax = Math.max(s.Rinf * 1.25, s.Rk[1] * 1.05)
  const px = k => B.x + 8 + (k - 1) / Math.max(1, n - 1) * (B.w - 16)
  const py = r => B.y + B.h - 14 - (r / Rmax) * (B.h - 28)
  // R∞ 虚线
  ctx.save(); ctx.strokeStyle = '#f0a35e'; ctx.lineWidth = 1.4; ctx.setLineDash([5, 4])
  ctx.beginPath(); ctx.moveTo(B.x + 6, py(s.Rinf)); ctx.lineTo(B.x + B.w - 6, py(s.Rinf)); ctx.stroke(); ctx.restore()
  txt(ctx, 'R∞=' + fmtNum(s.Rinf, 3), B.x + 8, py(s.Rinf) - 5, {c: '#d97633', size: 9.5})
  // 折线
  ctx.save()
  ctx.strokeStyle = COL.blue; ctx.lineWidth = 2; ctx.beginPath()
  for (let k = 1; k <= n; k++) {
    const x = px(k), y = py(s.Rk[k])
    k === 1 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
  }
  ctx.stroke(); ctx.restore()
  for (let k = 1; k <= n; k++) {
    const x = px(k), y = py(s.Rk[k])
    dot(ctx, x, y, k === n ? 4.5 : 3, k === n ? '#d97633' : COL.blue)
    txt(ctx, String(k), x, B.y + B.h + 12, {c: '#a2abc0', size: 8.5, align: 'center'})
  }
  txt(ctx, 'R_k（Ω） vs 级数 k', B.x + 4, B.y - 8, {c: '#8a95ad', size: 10})
  txt(ctx, '误差 ' + (s.err * 100).toFixed(2) + '%', B.x + B.w - 6, B.y + 16, {c: '#8a95ad', size: 9.5, align: 'right'})
}

export default {
  id: 'ladder',
  name: '无限梯形电阻网络 · 自相似方程',
  brief: '有限 n 级逐级逼近 R∞=(R₁+√(R₁²+4R₁R₂))/2；看节点电压与电流如何向右衰减',
  params: [
    {k: 'R1', label: '串联电阻 R₁', min: 1, max: 10, step: 0.5, val: 2, unit: 'Ω'},
    {k: 'R2', label: '并联（到地）电阻 R₂', min: 1, max: 20, step: 0.5, val: 4, unit: 'Ω'},
    {k: 'n', label: '有限级数 n', min: 1, max: 6, step: 1, val: 3, unit: '级'}
  ],
  calc,
  rows(s) {
    const vk = s.V.slice(1).map(v => fmtNum(v, 3)).join(', ')
    return [
      ['R∞（自相似极限）', fmtNum(s.Rinf, 4) + ' Ω'],
      ['有限 ' + s.n + ' 级 R_n', fmtNum(s.Rn, 4) + ' Ω'],
      ['相对误差 |R_n−R∞|/R∞', (s.err * 100).toFixed(2) + '%'],
      ['输入电流（U=1V）', fmtNum(s.I, 4) + ' A'],
      ['节点电压 V₁…V_n', vk + ' V'],
      ['各级对地分流 J₁…J_n', s.Jk.map(v => fmtNum(v, 3)).join(', ') + ' A'],
      ['各级分压比 V_k/V_{k−1}', s.Ik.map((_, i) => fmtNum(s.V[i + 1] / s.V[i], 3)).join(', ')],
      ['R∞ 的极限方程', 'R∞² − R₁R∞ − R₁R₂ = 0']
    ]
  },
  note(s) {
    return `<b>自相似是唯一需要的方程：</b>无限网络去掉最前面一节，剩下的部分与原来<b>完全一样</b>，所以从输入端看进去仍是 R∞。于是 R∞ = R₁ + (R₂ ∥ R∞)，乘开就是一元二次方程，取正根即得闭式。
    <br><b>有限 n 级为什么收敛：</b>从末端开路（R₀=∞）开始逐级递推 R_k = R₁ + (R₂ ∥ R_{k−1})，每加一级误差按比例缩小；当前 n=${s.n} 误差 ${(s.err * 100).toFixed(2)}%。右侧折线图就是 R_k 单调趋于虚线 R∞。
    <br><b>顺带看电流分布：</b>节点电压 V_k 逐级分压、对地分流 J_k 逐级衰减（读数区列出每一项），这就是「无限」所以在有限级处截断误差很小的物理原因。`
  },
  draw
}
