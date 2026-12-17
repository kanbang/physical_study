/* 演示 · 椭圆规（刚体运动学：基点法 / 瞬心 / 轨迹）
   物理：杆 AB 长 L，A 沿 x 轴、B 沿 y 轴，笔 M 在杆上 AM = kL。
   设杆与 x 轴夹角 θ：A=(Lcosθ,0), B=(0,Lsinθ)，
   M = A + k(B−A) = ((1−k)Lcosθ, kLsinθ) ⇒ 轨迹椭圆 x²/(1−k)²L² + y²/(kL)² = 1。
   速度瞬心 I=(Lcosθ, Lsinθ)（过 A 的竖直线与过 B 的水平线交点），v_A=ω·IA、v_B=ω·IB。 */
import {COL, line, dot, label} from '../canvasUtils.js'
import {rad, deg, txt, cArrow, ring} from '../olympiadKit.js'

const OMEGA = 2.0 // 驱动角速度（演示取恒定 2 rad/s，仅用于读数）

const calc = p => {
  const th = rad(p.theta), cs = Math.cos(th), sn = Math.sin(th)
  const L = p.L, k = p.k, a = k * L, b = L - a
  const Mx = b * cs, My = a * sn
  const Ax = L * cs, Bx = 0, By = L * sn
  const Ix = Ax, Iy = By
  const vA = OMEGA * L * Math.abs(sn)
  const vB = OMEGA * L * Math.abs(cs)
  const vM = OMEGA * Math.hypot(b * sn, a * cs)
  const OM = Math.hypot(Mx, My)
  const aM = OMEGA * OMEGA * OM
  return {th, cs, sn, L, k, a, b, Mx, My, Ax, By, Ix, Iy, vA, vB, vM, OM, aM,
    ellipse: (Mx * Mx) / (b * b) + (My * My) / (a * a)}
}

/* 杆两端 A、B 随 θ 在整个圆周上滑动（cosθ、sinθ 都会变号），
   所以导轨与椭圆必须按 ±1.08L 的对称范围布置，原点取画布中心，不能偏心。 */
const geom = (W, H, L) => {
  const span = 2.32 * L
  const sc = Math.min((W - 84) / span, (H - 60) / span)
  return {ox: W / 2, oy: H / 2, sc}
}

const draw = (ctx, W, H, s, p) => {
  ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H)
  const {ox, oy, sc} = geom(W, H, s.L)
  const X = x => ox + x * sc, Y = y => oy - y * sc

  // 导轨
  ctx.save()
  ctx.lineCap = 'round'
  line(ctx, X(-1.08 * s.L), Y(0), X(1.08 * s.L), Y(0), '#cfd8ea', 6)
  line(ctx, X(0), Y(-1.08 * s.L), X(0), Y(1.08 * s.L), '#cfd8ea', 6)
  ctx.restore()
  label(ctx, 'x', X(1.08 * s.L) + 6, Y(0) + 4, '#8a95ad', 11)
  label(ctx, 'y', X(0) + 8, Y(1.08 * s.L) - 2, '#8a95ad', 11)
  label(ctx, 'O', X(0) - 9, Y(0) + 15, '#8a95ad', 11)

  // 椭圆轨迹（虚线参考）
  ctx.save()
  ctx.strokeStyle = '#dfe7fb'; ctx.lineWidth = 1.5; ctx.setLineDash([5, 5])
  ctx.beginPath()
  for (let i = 0; i <= 120; i++) {
    const t = i / 120 * Math.PI * 2
    const x = X(s.b * Math.cos(t)), y = Y(s.a * Math.sin(t))
    i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)
  }
  ctx.stroke(); ctx.restore()

  // 瞬心辅助线（虚线）
  ctx.save()
  ctx.strokeStyle = '#f0c9a8'; ctx.lineWidth = 1.3; ctx.setLineDash([4, 4])
  ctx.beginPath(); ctx.moveTo(X(s.Ax), Y(0)); ctx.lineTo(X(s.Ix), Y(s.Iy)); ctx.stroke()
  ctx.beginPath(); ctx.moveTo(X(0), Y(s.By)); ctx.lineTo(X(s.Ix), Y(s.Iy)); ctx.stroke()
  ctx.restore()
  ring(ctx, X(s.Ix), Y(s.Iy), 5, '#d97633', 2)
  label(ctx, '瞬心 I', X(s.Ix) + 9, Y(s.Iy) + 18, '#d97633', 11)

  // 杆 AB
  ctx.save(); ctx.lineCap = 'round'
  line(ctx, X(s.Ax), Y(0), X(0), Y(s.By), '#ffffff', 7)
  line(ctx, X(s.Ax), Y(0), X(0), Y(s.By), COL.blue, 3.2)
  ctx.restore()

  // 滑块 A、B
  dot(ctx, X(s.Ax), Y(0), 5, COL.orange)
  dot(ctx, X(0), Y(s.By), 5, COL.orange)
  label(ctx, 'A', X(s.Ax), Y(0) + (s.cs >= 0 ? 20 : -10), COL.orange, 11, 'center')
  label(ctx, 'B', X(0) - 12, Y(s.By) - 4, COL.orange, 11, 'right')

  // 笔尖 M
  const mx = X(s.Mx), my = Y(s.My)
  dot(ctx, mx, my, 10, 'rgba(174,80,90,.16)')
  dot(ctx, mx, my, 6, COL.red)
  label(ctx, 'M（笔）· v_M', mx - 12, my - 8, COL.red, 12, 'right')

  // 速度箭头（绿色）
  const arrowLen = 0.34 * s.L * sc
  const unit = arrowLen / (OMEGA * s.L || 1)
  // v_A：x 减小方向（θ∈(0,π) 时向左）
  const signA = -Math.sign(s.sn) || 1
  if (s.vA > 0.02) cArrow(ctx, X(s.Ax), Y(0), X(s.Ax) + signA * s.vA * unit, Y(0), COL.green, 2.2, 8)
  // v_B：y 随 θ 增大 cosθ 变号
  const signB = Math.sign(s.cs) || 1
  if (s.vB > 0.02) cArrow(ctx, X(0), Y(s.By), X(0), Y(s.By) - signB * s.vB * unit, COL.green, 2.2, 8)
  // v_M = ω ẑ×(M−?) 对椭圆参数：v=(-bωsinθ, aωcosθ)
  const vx = -s.b * OMEGA * s.sn, vy = s.a * OMEGA * s.cs
  if (s.vM > 0.02) cArrow(ctx, mx, my, mx + vx * unit, my - vy * unit, COL.green, 2.2, 8)
  label(ctx, 'v_A', X(s.Ax) + signA * s.vA * unit * 0.5, Y(0) - 8, COL.green, 10, 'center')
  label(ctx, 'v_B', X(0) + 10, Y(s.By) - signB * s.vB * unit * 1.15 + (signB > 0 ? 10 : 2), COL.green, 10)

  // 图例说明
  txt(ctx, 'x_M² / (L−a)² + y_M² / a² = 1', W - 18, 26, {c: '#8a95ad', size: 11, align: 'right'})
  txt(ctx, 'θ = ' + s.th.toFixed(2) + ' rad  ·  ω = 2 rad/s（设）', 18, H - 16, {c: '#8a95ad', size: 10.5})
}

export default {
  id: 'trammel',
  name: '椭圆规 · 基点法与瞬心',
  brief: 'A 沿 x 轴、B 沿 y 轴滑动，杆上笔尖 M 画出椭圆；看瞬心、速度与向心加速度',
  params: [
    {k: 'theta', label: '杆与 x 轴夹角 θ', min: 0, max: 360, step: 1, val: 38, unit: '°'},
    {k: 'L', label: '杆长 L', min: 1.0, max: 2.0, step: 0.05, val: 1.4, unit: 'm'},
    {k: 'k', label: 'AM / AB', min: 0.10, max: 0.90, step: 0.02, val: 0.35, unit: ''}
  ],
  tick(p, dt) { p.theta = (p.theta + 34 * dt) % 360 },
  calc,
  rows(s) {
    return [
      ['θ', s.th.toFixed(3) + ' rad'],
      ['M 坐标', '(' + s.Mx.toFixed(3) + ', ' + s.My.toFixed(3) + ') m'],
      ['椭圆检验 x²/b²+y²/a²', s.ellipse.toFixed(4)],
      ['半轴 b=L−a / a', s.b.toFixed(3) + ' / ' + s.a.toFixed(3) + ' m'],
      ['瞬心 I 坐标', '(' + s.Ix.toFixed(3) + ', ' + s.Iy.toFixed(3) + ') m'],
      ['v_A = ω·L|sinθ|', s.vA.toFixed(3) + ' m/s'],
      ['v_B = ω·L|cosθ|', s.vB.toFixed(3) + ' m/s'],
      ['v_M = ω√(b²sin²θ+a²cos²θ)', s.vM.toFixed(3) + ' m/s'],
      ['a_M = ω²·OM（指向 O）', s.aM.toFixed(3) + ' m/s²'],
      ['轨迹类型', Math.abs(s.k - 0.5) < 0.02 ? '圆（k=0.5）' : '椭圆']
    ]
  },
  note(s) {
    const shape = Math.abs(s.k - 0.5) < 0.02
      ? '当前 AM/AB=0.5：长半轴 = 短半轴 = L/2，椭圆退化为<b>圆</b>——这就是椭圆规能画圆/椭圆的连续调节。'
      : `当前 AM/AB=${s.k.toFixed(2)}：长半轴 b=L−a=${s.b.toFixed(2)} m（沿 x），短半轴 a=${s.a.toFixed(2)} m（沿 y）。`
    return `<b>读图：</b>A 只能水平动、B 只能竖直动，所以过 A 作竖直线、过 B 作水平线，交点就是<b>瞬时速度中心 I</b>；整根杆此刻绕 I 以 ω 转动，v_A=ω·IA、v_B=ω·IB、v_M=ω·IM。${shape}
  <br><b>为什么是椭圆：</b>M=A+k(B−A) ⇒ x_M=(1−k)Lcosθ、y_M=kLsinθ，消去 θ 即得 x²/b²+y²/a²=1。
  <br><b>加速度要点：</b>参数式 x=bcosθ、y=asinθ 对时间求导两次得 a_M=−ω²(x, y)，即大小 ω²·OM、方向恒指向 O——这是向量形式做基点法的经典结果，比拆分量更快。`
  },
  draw
}
