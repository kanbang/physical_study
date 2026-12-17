/* 演示 · RLC 串联交流电路：旋转相量与谐振曲线
   设 u = U_m cos(ωt)，Z = R + i(ωL − 1/(ωC))，I_m = U_m/|Z|，阻抗角 θ = atan2(X, R)（电压超前电流 θ）。
   相量：I 沿 φ_i = φ − θ；U_R 沿 I；U_L 超前 I 90°；U_C 滞后 I 90°；四者和恒为 U（大小 U_m，方向 φ）。
   右图：I_m(ω) 曲线，峰值在 ω0=1/√(LC)，Q=ω0L/R，半功率带宽 Δω=ω0/Q。 */
import {COL, dot, label} from '../canvasUtils.js'
import {rad, deg, clamp, txt, cArrow, panel} from '../olympiadKit.js'

const U = 10

const calc = p => {
  const w = p.w, R = p.R, L = p.L, C = p.C * 1e-6
  const w0 = 1 / Math.sqrt(L * C)
  const XL = w * L, XC = 1 / (w * C), X = XL - XC
  const Z = Math.hypot(R, X)
  const I = U / Z
  const theta = Math.atan2(X, R)
  const UR = I * R, UL = I * XL, UC = I * XC
  const Q = w0 * L / R
  const ratio = w / w0
  const state = ratio < 0.98 ? '容性（电压滞后电流）' : ratio > 1.02 ? '感性（电压超前电流）' : '谐振附近（U_L≈U_C 抵消）'
  return {w, R, L, C, w0, XL, XC, X, Z, I, theta, UR, UL, UC, Q, ratio, state,
    phi: p._t * 1.05 + 0.3,
    loss: Math.abs(X) < 1e-9 ? 0 : Math.atan2(Math.abs(X), R)}
}

const draw = (ctx, W, H, s, p) => {
  ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H)

  // ---- 左：旋转相量图 ----
  const ox = W * 0.255, oy = H * 0.52
  const Rmax = Math.min(W * 0.20, H * 0.34)
  const vmax = Math.max(U, s.UR, s.UL, s.UC, 1e-6)
  const sc = Rmax / vmax
  // 坐标十字
  ctx.save()
  ctx.strokeStyle = '#eef2f9'; ctx.lineWidth = 1
  ctx.beginPath(); ctx.moveTo(ox - Rmax - 14, oy); ctx.lineTo(ox + Rmax + 14, oy)
  ctx.moveTo(ox, oy - Rmax - 14); ctx.lineTo(ox, oy + Rmax + 14); ctx.stroke()
  ctx.restore()
  txt(ctx, '相量图（坐标轴固定，整体以 ωt 同步旋转）', 18, 24, {c: '#8a95ad', size: 10.5})

  const phiI = s.phi - s.theta
  const P = (mag, ang) => [ox + mag * sc * Math.cos(ang), oy - mag * sc * Math.sin(ang)]
  const [ux, uy] = P(U, s.phi)
  const [rX, rY] = P(s.UR, phiI)
  const [lX, lY] = P(s.UL, phiI + Math.PI / 2)
  const [cX, cY] = P(s.UC, phiI - Math.PI / 2)
  // 辅助：U_R 端点 → U 端点（= U_L+U_C 合矢量）虚线
  ctx.save()
  ctx.strokeStyle = '#b9c6dd'; ctx.lineWidth = 1.2; ctx.setLineDash([4, 4])
  ctx.beginPath(); ctx.moveTo(rX, rY); ctx.lineTo(ux, uy); ctx.stroke()
  ctx.restore()
  // U 矢量（深色）
  cArrow(ctx, ox, oy, ux, uy, '#1b2b52', 2.8, 9)
  // U_L、U_C
  if (s.UL > 0.01) cArrow(ctx, ox, oy, lX, lY, COL.blue, 2.2, 8)
  if (s.UC > 0.01) cArrow(ctx, ox, oy, cX, cY, '#d97633', 2.2, 8)
  // U_R
  cArrow(ctx, ox, oy, rX, rY, COL.red, 2.4, 8)
  // 当前电流方向（与 U_R 同向的细箭头）
  cArrow(ctx, ox, oy, ox + Rmax * 0.34 * Math.cos(phiI), oy - Rmax * 0.34 * Math.sin(phiI), COL.green, 1.6, 7)
  txt(ctx, 'I', ox + Rmax * 0.40 * Math.cos(phiI) - 3, oy - Rmax * 0.40 * Math.sin(phiI) + 4, {c: COL.green, size: 11, bold: true})

  // 矢量标签
  const lp = (mag, ang, name, col) => {
    const r = mag * sc + 15
    const x = ox + r * Math.cos(ang), y = oy - r * Math.sin(ang)
    const align = Math.cos(ang) > 0.25 ? 'left' : Math.cos(ang) < -0.25 ? 'right' : 'center'
    txt(ctx, name, x, y + (Math.sin(ang) > 0.25 ? -3 : 10), {c: col, size: 10, align})
  }
  lp(U, s.phi, 'U=' + U.toFixed(1) + 'V', '#1b2b52')
  lp(s.UR, phiI, 'U_R=' + s.UR.toFixed(2) + 'V', COL.red)
  if (s.UL > 0.05) lp(s.UL, phiI + Math.PI / 2, 'U_L=' + s.UL.toFixed(2) + 'V', COL.blue)
  if (s.UC > 0.05) lp(s.UC, phiI - Math.PI / 2, 'U_C=' + s.UC.toFixed(2) + 'V', '#d97633')
  // 相位角弧（U 与 I 之间）
  const rr = Math.min(46, Rmax * 0.45)
  ctx.save()
  ctx.strokeStyle = '#9fb2d8'; ctx.lineWidth = 1.3
  ctx.beginPath()
  const a1 = -s.phi, a2 = -phiI
  ctx.arc(ox, oy, rr, Math.min(a1, a2), Math.max(a1, a2), false)
  ctx.stroke(); ctx.restore()
  txt(ctx, 'φ=' + deg(s.theta).toFixed(1) + '°', ox + rr * 0.78 * Math.cos((a1 + a2) / 2) + 2, oy + rr * 0.78 * Math.sin((a1 + a2) / 2) + 3,
    {c: '#6d7893', size: 10})

  // 左下：数值摘要
  txt(ctx, 'X = X_L − X_C = ' + s.X.toFixed(1) + ' Ω   |Z| = ' + s.Z.toFixed(1) + ' Ω', 18, H - 44, {c: '#6d7893', size: 10.5})
  txt(ctx, 'I_m = U_m/|Z| = ' + s.I.toFixed(3) + ' A   cosφ = R/|Z| = ' + (s.R / s.Z).toFixed(3), 18, H - 26, {c: '#6d7893', size: 10.5})

  // ---- 右：电流幅频响应 ----
  const B = {x: Math.max(ox + Rmax + 30, W * 0.545), y: 52, w: Math.max(160, W * 0.415), h: Math.max(150, H - 118)}
  panel(ctx, B.x, B.y, B.w, B.h)
  const wmax = Math.max(2.4 * s.w0, s.w * 1.15)
  const Imax = U / s.R
  const X = v => B.x + 10 + v / wmax * (B.w - 20)
  const Y = v => B.y + B.h - 16 - v / (Imax * 1.08) * (B.h - 30)
  // 半功率区
  const half = Imax / Math.SQRT2
  let wL = null, wR = null
  for (let i = 1; i <= 1200; i++) {
    const ww = i / 1200 * wmax
    const ii = U / Math.hypot(s.R, ww * s.L - 1 / (ww * s.C))
    if (ii >= half) { if (wL === null) wL = ww; wR = ww }
  }
  if (wL !== null) {
    ctx.save(); ctx.fillStyle = 'rgba(13,130,102,.07)'
    ctx.fillRect(X(wL), B.y + 4, Math.max(1, X(wR) - X(wL)), B.h - 8); ctx.restore()
  }
  // 网格 + 轴
  ctx.save(); ctx.strokeStyle = '#eef2f9'; ctx.lineWidth = 1
  for (const f of [0.25, 0.5, 0.75, 1]) {
    ctx.beginPath(); ctx.moveTo(B.x + 6, Y(Imax * f)); ctx.lineTo(B.x + B.w - 6, Y(Imax * f)); ctx.stroke()
  }
  ctx.strokeStyle = '#c8d2e6'; ctx.lineWidth = 1.2
  ctx.beginPath(); ctx.moveTo(B.x + 8, B.y + B.h - 16); ctx.lineTo(B.x + B.w - 8, B.y + B.h - 16); ctx.stroke()
  ctx.restore()
  // 谐振垂线
  ctx.save(); ctx.strokeStyle = '#f0a35e'; ctx.lineWidth = 1.4; ctx.setLineDash([5, 4])
  ctx.beginPath(); ctx.moveTo(X(s.w0), B.y + 8); ctx.lineTo(X(s.w0), B.y + B.h - 16); ctx.stroke(); ctx.restore()
  txt(ctx, 'ω₀=' + s.w0.toFixed(0), X(s.w0) + 4, B.y + B.h - 20, {c: '#d97633', size: 9.5})
  // 曲线
  ctx.save(); ctx.beginPath()
  for (let i = 1; i <= 220; i++) {
    const ww = i / 220 * wmax
    const ii = U / Math.hypot(s.R, ww * s.L - 1 / (ww * s.C))
    const x = X(ww), y = Y(ii)
    i === 1 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
  }
  ctx.strokeStyle = COL.blue; ctx.lineWidth = 2.2; ctx.stroke(); ctx.restore()
  // 当前工作点
  const cx2 = X(s.w), cy2 = Y(s.I)
  ctx.save(); ctx.strokeStyle = '#9fb2d8'; ctx.lineWidth = 1; ctx.setLineDash([3, 3])
  ctx.beginPath(); ctx.moveTo(cx2, cy2); ctx.lineTo(cx2, B.y + B.h - 16); ctx.stroke(); ctx.restore()
  dot(ctx, cx2, cy2, 9, 'rgba(217,118,51,.18)'); dot(ctx, cx2, cy2, 5, '#d97633')
  txt(ctx, 'I_m（A）', B.x + 4, B.y - 8, {c: '#8a95ad', size: 10})
  txt(ctx, 'ω（rad/s）', B.x + B.w - 8, B.y + B.h + 12, {c: '#8a95ad', size: 9.5, align: 'right'})
  txt(ctx, 'Imax=' + Imax.toFixed(2), B.x + B.w - 6, Y(Imax) - 4, {c: '#98a3b8', size: 9, align: 'right'})
  txt(ctx, '当前 ω=' + s.w.toFixed(0) + '，ω/ω₀=' + s.ratio.toFixed(2), B.x + 8, B.y + 16, {c: '#6d7893', size: 9.5})
}

export default {
  id: 'phasor',
  name: 'RLC 串联 · 旋转相量与谐振曲线',
  brief: 'U_R、U_L、U_C 相量首尾合成总电压 U；改变 ω 看电流峰值与相位差如何变化',
  params: [
    {k: 'w', label: '电源角频率 ω', min: 50, max: 900, step: 5, val: 250, unit: 'rad/s'},
    {k: 'R', label: '电阻 R', min: 2, max: 50, step: 1, val: 10, unit: 'Ω'},
    {k: 'L', label: '电感 L', min: 0.02, max: 0.30, step: 0.01, val: 0.10, unit: 'H'},
    {k: 'C', label: '电容 C', min: 20, max: 300, step: 5, val: 100, unit: 'μF'}
  ],
  tick(p, dt) { p._t += dt },
  calc,
  rows(s) {
    return [
      ['感抗 X_L = ωL', s.XL.toFixed(2) + ' Ω'],
      ['容抗 X_C = 1/(ωC)', s.XC.toFixed(2) + ' Ω'],
      ['总电抗 X = X_L − X_C', s.X.toFixed(2) + ' Ω'],
      ['阻抗 |Z| = √(R²+X²)', s.Z.toFixed(2) + ' Ω'],
      ['电流幅值 I_m = U_m/|Z|', s.I.toFixed(4) + ' A（有效值 ' + (s.I / Math.SQRT2).toFixed(4) + ' A）'],
      ['阻抗角 φ = atan2(X,R)', deg(s.theta).toFixed(1) + '°（电压超前电流）'],
      ['各元件电压幅值 U_R / U_L / U_C', s.UR.toFixed(2) + ' / ' + s.UL.toFixed(2) + ' / ' + s.UC.toFixed(2) + ' V'],
      ['谐振角频率 ω₀ = 1/√(LC)', s.w0.toFixed(1) + ' rad/s'],
      ['ω / ω₀', s.ratio.toFixed(3) + '（' + s.state + '）'],
      ['品质因数 Q = ω₀L/R', s.Q.toFixed(2) + '（半功率带宽 Δω=ω₀/Q=' + (s.w0 / s.Q).toFixed(1) + ' rad/s）']
    ]
  },
  note(s) {
    return `<b>相量图怎么读：</b>取 U_R 与电流 I 同相（红），U_L 比 I 超前 90°（蓝），U_C 比 I 滞后 90°（橙）；三者首尾相加就是总电压 U（深色）。所以总电压与电流的夹角 φ=atan2(X_L−X_C, R) 完全由电抗之差决定。
    <br><b>当前是「${s.state}」：</b>ω/ω₀=${s.ratio.toFixed(2)}。${s.ratio > 1.02 ? 'ω 高于谐振：X_L>X_C，电路呈感性，电压超前电流。' : s.ratio < 0.98 ? 'ω 低于谐振：X_C>X_L，电路呈容性，电压滞后电流。' : 'ω≈ω₀：X_L=X_C，两者电压互相抵消，|Z| 最小 =R，电流达到峰值。'}
    <br><b>谐振峰值不是「元件电压」的峰值：</b>ω=ω₀ 时 U_L 与 U_C 各自可达 Q·U（当前 Q=${s.Q.toFixed(1)}），只是它们相位相反、加和为 0。把 ω 调到 ${s.w0.toFixed(0)} 附近看读数区 U_L、U_C 同时冲高而 U 不变。`
  },
  draw
}
