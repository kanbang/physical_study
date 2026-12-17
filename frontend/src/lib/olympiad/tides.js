/* 演示 · 潮汐力场（非惯性系中的引力梯度）
   卫星以圆轨道绕地球（半径 d·R⊕，d 以地球半径为单位）：
   在随卫星公转、以相同角速度转动的本地系中，均匀引力被惯性力抵消，只剩线性潮汐场：
     a_x = +2Ω²x（径向拉伸）， a_y = −Ω²y（切向压缩）， a_z = −Ω²z（法向压缩），Ω² = GM/(dR)³ = g/d³。
   环上检验粒子（初始半径 r₀ 的圆）按线性化方程演化：
     x = x₀ cosh(√2 τ),  y = y₀ cos τ，  τ = Ω t。
   演示把 τ 从 0 循环到 0.85，观察圆被拉成沿径向的长椭圆。 */
import {COL, line, dot, label} from '../canvasUtils.js'
import {TAU, clamp, txt, cArrow, ring, panel} from '../olympiadKit.js'

const G = 9.8
const RE = 6371e3
const TAU_MIN = 84.3 // 贴地圆轨道周期（分钟）

const calc = p => {
  const d = p.d
  const tau = ((p._t * 0.22) % 1) * 0.85
  const stretch = Math.cosh(Math.SQRT2 * tau)
  const squeeze = Math.cos(tau)
  const tidal = 1 / (d * d * d)          // GM/r³ ÷ g ？ 即 Ω²/g 当 d 以 R⊕ 为单位时 = 1/d³
  const omega = Math.sqrt(tidal)          // Ω / √(g/R⊕)
  const periodMin = TAU_MIN * Math.pow(d, 1.5)
  return {d, tau, stretch, squeeze, tidal, omega, periodMin,
    ax: 2 * tidal * G, ay: -tidal * G,   // m/s²
    status: tau < 0.02 ? '初始圆（t=0）' : '被潮汐拉伸'}
}

const draw = (ctx, W, H, s, p) => {
  ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H)

  // ---- 左：地球 + 轨道示意 ----
  const Wl = Math.max(150, W * 0.32)
  const ecx = Wl * 0.47, ecy = H * 0.52
  const rE = Math.min(Wl * 0.22, H * 0.15)
  const orbR = Math.min(Wl * 0.43, H * 0.40)
  // 地球
  ctx.save()
  const grd = ctx.createLinearGradient ? ctx.createLinearGradient(ecx - rE, ecy - rE, ecx + rE, ecy + rE) : null
  ctx.fillStyle = grd || '#bfd3f7'
  ctx.beginPath(); ctx.arc(ecx, ecy, rE, 0, TAU); ctx.fill()
  ctx.strokeStyle = '#8fb0e8'; ctx.lineWidth = 1.5; ctx.stroke()
  ctx.restore()
  label(ctx, '地球', ecx - 12, ecy + 4, '#5470a8', 11)
  // 轨道弧（虚线）
  ctx.save()
  ctx.strokeStyle = '#cfd8ea'; ctx.lineWidth = 1.4; ctx.setLineDash([4, 4])
  ctx.beginPath(); ctx.arc(ecx, ecy, orbR, 0, TAU); ctx.stroke(); ctx.restore()
  // 卫星位置（示意，非严格等比）
  const satX = ecx + orbR, satY = ecy
  line(ctx, ecx, ecy, satX, satY, '#d97633', 1.4, [4, 4])
  ctx.save()
  ctx.strokeStyle = '#8fb0e8'; ctx.lineWidth = 1.2
  ctx.beginPath(); ctx.arc(ecx, ecy, orbR * 0.55, -0.5, 0.5); ctx.stroke(); ctx.restore()
  txt(ctx, 'd = ' + s.d.toFixed(1) + ' R⊕', (ecx + satX) / 2 - 16, ecy - 8, {c: '#d97633', size: 10.5})
  dot(ctx, satX, satY, 6, '#d97633')
  ring(ctx, satX, satY, 6, '#fff', 1.5)
  label(ctx, '卫星', satX - 12, satY + 22, '#d97633', 10.5)
  txt(ctx, '轨道示意（非等比）', 12, H - 14, {c: '#a2abc0', size: 9.5})
  // 分隔
  line(ctx, Wl, 24, Wl, H - 24, '#e8edf6', 1)

  // ---- 右：本地潮汐场 ----
  const cx = Wl + (W - Wl) * 0.50, cy = H * 0.51
  const hs = Math.min((W - Wl) * 0.38, H * 0.36)

  // 坐标轴
  line(ctx, cx - hs - 14, cy, cx + hs + 16, cy, '#c8d2e6', 1.4)
  line(ctx, cx, cy - hs - 16, cx, cy + hs + 12, '#c8d2e6', 1.4)
  cArrow(ctx, cx + hs - 2, cy, cx + hs + 22, cy, '#8a95ad', 1.4, 7)
  cArrow(ctx, cx, cy - hs + 2, cx, cy - hs - 22, '#8a95ad', 1.4, 7)
  txt(ctx, 'x', cx + hs + 26, cy + 5, {c: '#6d7893', size: 10.5})
  txt(ctx, 'y（切向）', cx + 8, cy - hs - 12, {c: '#6d7893', size: 10})

  // 潮汐力场箭头（线性场 (2x, −y)，画在网格点上；长度饱和显示）
  const step = hs / 3.2
  for (let ix = -3; ix <= 3; ix++) {
    for (let iy = -3; iy <= 3; iy++) {
      if (ix === 0 && iy === 0) continue
      const x = ix * step, y = iy * step
      const fx = 2 * x, fy = -y
      const mag = Math.hypot(fx, fy)
      if (mag < 1e-6) continue
      const len = clamp(mag / (2 * hs) * hs * 0.62, 5, hs * 0.34)
      const ux = fx / mag, uy = fy / mag
      const col = fx * x > 0 ? '#d97633' : '#2f56cc' // 径向向外=拉伸(橙)，横向向内=压缩(蓝)
      ctx.save(); ctx.globalAlpha = 0.55
      cArrow(ctx, cx + x, cy + y, cx + x + ux * len, cy + y + uy * len, col, 1.5, 6)
      ctx.restore()
    }
  }

  // 初始圆（虚线）与当前形变后的粒子环
  const r0 = hs * 0.34
  ctx.save()
  ctx.strokeStyle = '#b9c6dd'; ctx.lineWidth = 1.4; ctx.setLineDash([4, 4])
  ctx.beginPath(); ctx.arc(cx, cy, r0, 0, TAU); ctx.stroke(); ctx.restore()

  const NP = 48
  ctx.save()
  ctx.beginPath()
  for (let i = 0; i <= NP; i++) {
    const a = i / NP * TAU
    const x = cx + r0 * Math.cos(a) * s.stretch
    const y = cy - r0 * Math.sin(a) * s.squeeze
    i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)
  }
  ctx.closePath()
  ctx.fillStyle = 'rgba(217,118,51,.10)'; ctx.fill()
  ctx.strokeStyle = '#d97633'; ctx.lineWidth = 2.2; ctx.stroke()
  ctx.restore()
  // 粒子点
  for (let i = 0; i < NP; i += 3) {
    const a = i / NP * TAU
    const x = cx + r0 * Math.cos(a) * s.stretch
    const y = cy - r0 * Math.sin(a) * s.squeeze
    dot(ctx, x, y, 2.6, '#d97633')
  }
  // 形变方向标注（径向拉伸箭头）
  const xr = r0 * s.stretch
  cArrow(ctx, cx - xr - 1, cy, cx - xr - 15, cy, '#d97633', 2, 7)
  cArrow(ctx, cx + xr + 1, cy, cx + xr + 15, cy, '#d97633', 2, 7)
  txt(ctx, '径向被拉开（+2Ω²x）', cx - hs - 4, cy + hs + 30, {c: '#d97633', size: 10})
  txt(ctx, '切向被压缩（−Ω²y）', cx + hs + 6, cy + hs + 30, {c: '#2f56cc', size: 10, align: 'right'})
  txt(ctx, 'τ = Ωt = ' + s.tau.toFixed(2) + '  （径向 ×' + s.stretch.toFixed(2) + '，切向 ×' + s.squeeze.toFixed(2) + '）',
    cx - hs - 2, 24, {c: '#6d7893', size: 10.5})
}

export default {
  id: 'tides',
  name: '潮汐力场 · 自由落体系里的引力梯度',
  brief: '随卫星转动的本地系里均匀引力被惯性力抵消，只剩 (+2Ω²x, −Ω²y)：径向拉开、切向压扁',
  params: [
    {k: 'd', label: '轨道半径 d（地球半径为单位）', min: 1.5, max: 8.0, step: 0.1, val: 3.0, unit: 'R⊕'}
  ],
  tick(p, dt) { p._t += dt },
  calc,
  rows(s) {
    return [
      ['轨道半径 d', s.d.toFixed(1) + ' R⊕'],
      ['轨道周期 T = 84.3·d^{3/2}', s.periodMin.toFixed(1) + ' min'],
      ['Ω²/g = (R⊕/r)³', s.tidal.toExponential(2)],
      ['径向潮汐加速度 +2Ω²x', s.ax.toFixed(4) + ' m/s²（每米 x）'],
      ['切向潮汐加速度 −Ω²y', s.ay.toFixed(4) + ' m/s²（每米 y）'],
      ['潮汐分量比 (x : y : z)', '+2 : −1 : −1'],
      ['当前 τ=Ωt', s.tau.toFixed(2)],
      ['粒子环伸长 / 压缩', '×' + s.stretch.toFixed(2) + ' / ×' + s.squeeze.toFixed(2)]
    ]
  },
  note(s) {
    return `<b>为什么是「梯度」而不是「引力」：</b>卫星中心的引力与公转离心力恰好抵消（自由落体），但离中心距离不为零的点受的引力方向/大小略不同，离心力也不同；两者一阶相减，均匀部分消失，只剩<b>线性潮汐场</b>：沿径向 +2Ω²x、横向 −Ω²y、法向 −Ω²z。这就是洛希极限、潮汐锁定与「意大利面化」的同一来源。
    <br><b>数量级：</b>d=${s.d.toFixed(1)} 时 Ω² = g(R⊕/r)³ ⇒ 潮汐系数 ${s.tidal.toExponential(2)} g/R⊕；d 越大潮汐以 <b>1/d³</b> 迅速减弱（距离翻倍，潮汐变 1/8）。
    <br><b>动画在算什么：</b>初始半径 r₀ 的圆形粒子环按 x=x₀cosh(√2τ)、y=y₀cos τ 演化——径向被指数拉开、切向被周期压缩，这便是潮汐形变（近地点的卫星会被撕成碎片）。`
  },
  draw
}
