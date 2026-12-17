/* 演示 · 均匀带电体内部的线性回复力（高斯定理 → 简谐振动 / 空腔匀强场）
   ① 均匀带电球体（体密度 ρ）内部：∮E·dS = ρ·(4/3)πr³/ε₀ ⇒ E = ρr/(3ε₀) 与 r 正比向外；
      对 −q 检验电荷 F = −k r，k = qρ/(3ε₀)，ω = √(k/m) —— 线性回复力 ⇒ 二维椭圆轨道（三维简谐振动），
      周期与振幅无关（等时性）。
   ② 无限长均匀带电柱体截面内：E = ρr/(2ε₀) ⇒ k = qρ/(2ε₀)，ω 比球体大 √(3/2)
      （差在 Gaussian 面面积 4πr² 与 2πrl）。
   ③ 挖去球形空腔（半径 a、球心偏移 d）的均匀带电球：叠加「整球 + 密度 −ρ 的偏心负球」得腔内
      E = ρd/(3ε₀) 为匀强场 ⇒ 检验电荷匀加速，无回复力、不振动（这是复赛爱考的反例）。
   数值：R = 0.10 m，ρ = 1 μC/m³，q = 1 nC，m = 1 mg ⇒ 球体 T ≈ 1.02 s、柱体 T ≈ 0.84 s。 */
import {COL, line, dot, frame} from '../canvasUtils.js'
import {TAU, clamp, txt, cArrow, ring, panel} from '../olympiadKit.js'

const R = 0.10, Q = 1e-9, M = 1e-6, EPS = 8.854187817e-12
const DCAV = 0.38, ACAV = 0.34      // 空腔中心偏移、空腔半径（单位 R）
const TMAX = 0.790                  // 腔内抛物线段的无量纲时长 τ = ω_s t（粒子在 t 末到达腔壁，随即循环重放）

const calc = p => {
  const mode = p.shape || 'sphere'
  const rho = p.rho * 1e-6
  const amp = mode === 'cavity' ? 0 : p.amp
  const ks = Q * rho / (3 * EPS), kc = Q * rho / (2 * EPS)
  const k = mode === 'cylinder' ? kc : ks
  const omega = Math.sqrt(k / M), T = TAU / omega
  // 空腔：E = ρd/(3ε₀) 匀强，a = qE/m 恒定
  const Ecav = rho * DCAV * R / (3 * EPS), acav = Q * Ecav / M
  let x = 0, y = 0, v = 0, F = 0, phi = 0, tau = 0
  if (mode === 'cavity') {
    tau = ((p._t * 0.55) % TMAX + TMAX) % TMAX
    const x0 = DCAV - 0.30, y0 = -0.06, vx = 0.95, vy = 0.15
    x = (x0 + vx * tau - 0.5 * DCAV * tau * tau) * R
    y = (y0 + vy * tau) * R
    v = Math.hypot(vx - DCAV * tau, vy) * R * omega
    F = Q * Ecav
  } else {
    phi = (p._t * omega) % TAU
    x = amp * R * Math.cos(phi)
    y = amp * R * 0.85 * Math.sin(phi)
    v = amp * R * omega * Math.hypot(Math.sin(phi), 0.85 * Math.cos(phi))
    F = k * Math.hypot(x, y)
  }
  return {mode, rho, k, omega, T, amp, x, y, v, F, phi, tau, Ecav, acav,
    ks, kc, Fcav: Q * Ecav, Tcyl: TAU / Math.sqrt(kc / M)}
}

/* 均匀带电球（可带空腔）或柱内的 E 场（任意点，R 单位，仅方向/相对大小有意义） */
function eField(ux, uy, mode, rho) {
  if (mode === 'cylinder') return {ex: rho * ux / (2 * EPS), ey: rho * uy / (2 * EPS)}
  const base = rho / (3 * EPS)
  if (mode !== 'cavity') return {ex: base * ux, ey: base * uy}
  const dx = ux - DCAV, dy = uy, r = Math.hypot(dx, dy)
  if (r < ACAV) return {ex: base * DCAV, ey: 0}
  const a3 = ACAV * ACAV * ACAV
  return {ex: base * (ux - a3 * dx / (r * r * r)), ey: base * (uy - a3 * dy / (r * r * r))}
}

const draw = (ctx, W, H, s, p) => {
  ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H)
  const WL = Math.max(230, W * 0.55)
  const bx = WL * 0.50, by = H * 0.54
  const Rb = Math.min(WL * 0.35, H * 0.325)
  const sc = Rb             // 1 R 单位 = Rb 像素

  // ---- 左：带电体截面 ----
  ctx.save()
  ctx.beginPath(); ctx.arc(bx, by, Rb, 0, TAU)
  ctx.fillStyle = '#eef2fb'; ctx.fill()
  ctx.strokeStyle = '#9fb0d4'; ctx.lineWidth = 2; ctx.stroke()
  ctx.restore()
  // 空腔挖白
  if (s.mode === 'cavity') {
    const cx = bx + DCAV * sc, cy = by
    ctx.save()
    ctx.beginPath(); ctx.arc(cx, cy, ACAV * sc, 0, TAU)
    ctx.fillStyle = '#ffffff'; ctx.fill()
    ctx.strokeStyle = '#9fb0d4'; ctx.lineWidth = 1.6; ctx.stroke()
    ctx.restore()
    txt(ctx, '空腔', cx, cy + ACAV * sc + 14, {c: '#8a95ad', size: 9.5, align: 'center'})
  }
  // 场箭头网格（E 的真实叠加场：球/柱径向向外，空腔腔内匀强）
  const e0 = s.rho * R / (3 * EPS)
  for (let ix = -3; ix <= 3; ix++) {
    for (let iy = -3; iy <= 3; iy++) {
      const ux = ix * 0.30, uy = iy * 0.30
      if (Math.hypot(ux, uy) > 0.95) continue
      const e = eField(ux, uy, s.mode, s.rho)
      const mag = Math.hypot(e.ex, e.ey)
      if (mag < 1e-12) continue
      const len = clamp(mag / e0, 0.06, 1.1) * 0.27 * sc
      const inCav = s.mode === 'cavity' && Math.hypot(ux - DCAV, uy) < ACAV
      const px = bx + ux * sc, py = by - uy * sc
      ctx.save(); ctx.globalAlpha = inCav ? 0.9 : 0.52
      cArrow(ctx, px, py, px + e.ex / mag * len, py - e.ey / mag * len, inCav ? COL.orange : '#6d86c4', 1.4, 5.5)
      ctx.restore()
    }
  }

  // 轨迹（虚线）
  ctx.save()
  ctx.strokeStyle = s.mode === 'cavity' ? '#e2a87c' : '#b9c6dd'
  ctx.lineWidth = 1.4; ctx.setLineDash([4, 4])
  if (s.mode === 'cavity') {
    ctx.beginPath()
    for (let i = 0; i <= 40; i++) {
      const t = TMAX * i / 40
      const px = bx + (DCAV - 0.30 + 0.95 * t - 0.5 * DCAV * t * t) * sc
      const py = by - (-0.06 + 0.15 * t) * sc
      i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)
    }
    ctx.stroke()
  } else {
    ctx.beginPath()
    ctx.ellipse ? ctx.ellipse(bx, by, Math.max(2, s.amp * sc), Math.max(2, 0.85 * s.amp * sc), 0, 0, TAU)
      : ctx.arc(bx, by, s.amp * sc, 0, TAU)
    ctx.stroke()
  }
  ctx.restore()

  // 检验电荷 −q 与受力箭头
  const qx = bx + s.x / R * sc, qy = by - s.y / R * sc
  if (s.mode === 'cavity') {
    const L = 0.30 * sc
    cArrow(ctx, qx - 4, qy, qx - 4 - L, qy, COL.orange, 2.2, 8)
  } else {
    const rr = Math.hypot(s.x, s.y)
    if (rr > 1e-6) {
      const L = clamp(rr / R, 0.05, 1) * 0.50 * sc
      cArrow(ctx, qx, qy, qx - s.x / rr * L, qy + s.y / rr * L, COL.orange, 2.2, 8)
    }
  }
  ring(ctx, qx, qy, 6.5, COL.orange, 2.2)
  txt(ctx, '−q', qx + 10, qy - 9, {c: COL.orange, size: 11, bold: true})

  // 标题与说明
  const title = s.mode === 'cylinder' ? '无限长均匀带电柱体（横截面）' : s.mode === 'cavity' ? '挖去球形空腔的均匀带电球（截面）' : '均匀带电球体（截面）'
  txt(ctx, title, 12, 20, {c: '#39465e', size: 12, bold: true})
  txt(ctx, 'ρ = ' + p.rho.toFixed(2) + ' μC/m³ · R = 0.10 m · q = 1 nC · m = 1 mg', 12, 36, {c: '#8a95ad', size: 9.5})
  const foot = s.mode === 'cavity' ? '腔内 E = ρd/(3ε₀) 匀强 ⇒ 匀加速，不振动'
    : s.mode === 'cylinder' ? 'E = ρr/(2ε₀) ⇒ F = −kr，k = qρ/(2ε₀)，椭圆轨道'
      : 'E = ρr/(3ε₀) ⇒ F = −kr，k = qρ/(3ε₀)，椭圆轨道'
  txt(ctx, foot, 12, H - 12, {c: '#6d7893', size: 10})
  // 分隔
  line(ctx, WL, 16, WL, H - 16, '#e8edf6', 1)

  // ---- 右：F–r 关系 ----
  const px0 = WL + 14, py0 = 14, pw = W - px0 - 14, ph = H - 28
  panel(ctx, px0, py0, pw, ph)
  // 图例（纵向三行，任何画布宽度都不挤）
  const leg = [['球体（内部）F ∝ r', '#2f56cc', s.mode === 'sphere'], ['柱体（截面）F ∝ r，更陡', '#0d8266', s.mode === 'cylinder'], ['空腔：F 恒定（匀强场）', COL.orange, s.mode === 'cavity']]
  leg.forEach((it, i) => {
    const lx = px0 + 12, ly = py0 + 13 + i * 14
    line(ctx, lx, ly, lx + 13, ly, it[1], it[2] ? 2.6 : 1.4, it[2] ? null : [3, 3])
    txt(ctx, it[0], lx + 17, ly + 3.5, {c: it[2] ? it[1] : '#8a95ad', size: 9.5, bold: it[2]})
  })
  const gx0 = px0 + 34, gx1 = px0 + pw - 14
  const gy0 = py0 + 68, gy1 = py0 + ph - 24
  const Fmax = Math.max(s.kc * R, s.Fcav) * 1.18
  const X = v => gx0 + v * (gx1 - gx0)
  const Y = f => gy1 - clamp(f / Fmax, 0, 1.1) * (gy1 - gy0)
  // 轴
  line(ctx, gx0, gy1, gx1 + 6, gy1, '#aeb9cd', 1.4)
  line(ctx, gx0, gy1, gx0, gy0 - 6, '#aeb9cd', 1.4)
  cArrow(ctx, gx1, gy1, gx1 + 14, gy1, '#8a95ad', 1.4, 6)
  cArrow(ctx, gx0, gy0, gx0, gy0 - 14, '#8a95ad', 1.4, 6)
  txt(ctx, 'r / R', gx1 + 2, gy1 + 17, {c: '#6d7893', size: 10, align: 'right'})
  txt(ctx, '|F| / N', gx0 + 4, gy0 - 12, {c: '#6d7893', size: 10})
  txt(ctx, '0', gx0 - 8, gy1 + 5, {c: '#8a95ad', size: 9.5, align: 'right'})
  txt(ctx, '1', X(1), gy1 + 16, {c: '#8a95ad', size: 9.5, align: 'center'})
  // 三条特征线
  line(ctx, X(0), Y(0), X(1), Y(s.ks * R), s.mode === 'sphere' ? COL.blue : '#c5d0e6', s.mode === 'sphere' ? 2.4 : 1.3, s.mode === 'sphere' ? null : [3, 3])
  line(ctx, X(0), Y(0), X(1), Y(s.kc * R), s.mode === 'cylinder' ? '#0d8266' : '#c3ddd4', s.mode === 'cylinder' ? 2.4 : 1.3, s.mode === 'cylinder' ? null : [3, 3])
  line(ctx, X(0), Y(s.Fcav), X(1), Y(s.Fcav), s.mode === 'cavity' ? COL.orange : '#f0d6c2', s.mode === 'cavity' ? 2.4 : 1.3, s.mode === 'cavity' ? null : [3, 3])
  // 当前工作点
  const rn = Math.hypot(s.x, s.y) / R
  const mx = X(clamp(rn, 0, 1)), my = Y(s.F)
  dot(ctx, mx, my, 5, COL.orange); ring(ctx, mx, my, 5, '#fff', 1.2)
  txt(ctx, 'r = ' + (rn * R * 100).toFixed(1) + ' cm', mx + 10, my + 16, {c: '#6d7893', size: 9.5})
}

const rows = s => {
  const shape = s.mode === 'cylinder' ? '无限长均匀柱体（截面内）' : s.mode === 'cavity' ? '带球形空腔的均匀带电球' : '均匀带电球体（内部）'
  return [
    ['带电体', shape],
    ['内部电场 E(r)', s.mode === 'cylinder' ? 'E = ρr/(2ε₀) 与 r 正比'
      : s.mode === 'cavity' ? 'E = ρd/(3ε₀) = ' + s.Ecav.toFixed(1) + ' V/m（匀强）' : 'E = ρr/(3ε₀) 与 r 正比'],
    ['回复力系数 k', s.mode === 'cavity' ? '0（匀强场无回复力）' : s.k.toExponential(3) + ' N/m'],
    ['角频率 ω = √(k/m)', s.mode === 'cavity' ? '—（匀加速，不振动）' : s.omega.toFixed(3) + ' rad/s'],
    ['周期 T = 2π/ω', s.mode === 'cavity' ? '—（对照实心球 T = ' + s.T.toFixed(3) + ' s）' : s.T.toFixed(3) + ' s（与振幅无关）'],
    ['振幅 A', s.mode === 'cavity' ? '—' : (s.amp * R * 100).toFixed(1) + ' cm（' + s.amp.toFixed(2) + ' R）'],
    ['当前 |r| / R', (Math.hypot(s.x, s.y) / R).toFixed(3)],
    ['当前速率 v', s.v.toFixed(3) + ' m/s']
  ]
}

const note = s => `<b>一眼看出会不会振：</b>均匀带电体内部的场如果 ∝ r（线性），检验电荷受的就是<b>线性回复力</b> F = −k r，是标准简谐振动，ω = √(k/m)、周期与振幅无关；如果内部是<b>匀强场</b>（如带空腔），就只有恒定加速度，根本不振动。
  <br><b>系数从哪来：</b>取同心高斯面，球 ∮E·dS = E·4πr² = ρ·(4/3)πr³/ε₀ ⇒ E = ρr/(3ε₀) ⇒ k = qρ/(3ε₀)；柱（取长 l 的同轴圆柱面，上下底面不贡献通量）E·2πrl = ρ·πr²l/ε₀ ⇒ E = ρr/(2ε₀) ⇒ k = qρ/(2ε₀)，所以同样 ρ 下柱体频率是球的 √(3/2) ≈ 1.225 倍（当前：球 T = ${s.T.toFixed(3)} s，柱 T = ${s.Tcyl.toFixed(3)} s）。
  <br><b>空腔为什么匀强：</b>用「整球（ρ）+ 偏心负球（−ρ）」叠加：腔内任一点 r 同时落在整球内与负球内，E = ρr/(3ε₀) − ρ(r−d)/(3ε₀) = ρd/(3ε₀)，只与两球心偏移 d 有关、与位置无关——所以检验电荷是匀加速（方向 −d，动画放慢演示）。
  <br><b>迁移到别的形状：</b>长方体、正三角形平面、偏心柱壳等不具球对称的区域，先由叠加/高斯定理把 E 在平衡点附近写到一阶（E ≈ M·r 的线性变换），再取 ω² 为矩阵 qM/m 的特征值；只要沿约束轨道的一维投影，就取对应方向的分量——步骤与这里球体完全一致。`

export default {
  id: 'gauss',
  name: '均匀带电体内部 · 线性回复力与空腔匀强场',
  brief: 'E ∝ r 就振（F = −kr，T 与振幅无关）；腔内 E = ρd/(3ε₀) 匀强 ⇒ 匀加速不振动',
  params: [
    {k: 'shape', label: '带电体形状', val: 'sphere', opts: [
      {v: 'sphere', n: '均匀带电球体（内部）'},
      {v: 'cylinder', n: '无限长均匀带电柱体（截面）'},
      {v: 'cavity', n: '挖球形空腔的带电球'}
    ]},
    {k: 'rho', label: '电荷体密度 ρ', min: 0.5, max: 3, step: 0.1, val: 1.0, unit: 'μC/m³'},
    {k: 'amp', label: '振幅 A（周期不变）', min: 0.2, max: 0.75, step: 0.02, val: 0.55, unit: 'R'}
  ],
  tick(p, dt) { p._t += dt },
  calc, rows, note, draw
}
