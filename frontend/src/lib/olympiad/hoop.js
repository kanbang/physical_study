/* 演示 · 旋转圆环上的珠子（静力学/势能判据/对称破缺分岔）
   圆环半径 R 在竖直面内绕竖直直径以 ω 匀速转动；珠子质量 m、角 θ 从最低点量起。
   旋转系有效势：U_eff/(mgR) = −cosθ − ½λ sin²θ，λ = ω²R/g。
   平衡：sinθ(1−λcosθ)=0：
     λ≤1：θ=0 稳定（λ=1 为临界）；
     λ>1：θ=0 变为不稳定，出现对称的两个新稳定平衡 θ* = arccos(1/λ)。 */
import {COL, dot, label} from '../canvasUtils.js'
import {rad, deg, clamp, txt, cArrow, ring, panel} from '../olympiadKit.js'

const calc = p => {
  const lam = p.lam, th = rad(p.theta)
  const cs = Math.cos(th), sn = Math.sin(th)
  const U = -cs - 0.5 * lam * sn * sn            // U/(mgR)
  const dU = sn * (1 - lam * cs)                  // d(U/mgR)/dθ
  const d2U = cs - lam * (cs * cs - sn * sn)      // 二阶导（判稳）
  const stable = d2U > 1e-6
  const hasStar = lam > 1.0001
  const thStar = hasStar ? deg(Math.acos(1 / lam)) : null  // 0..90°
  return {lam, th, cs, sn, U, dU, d2U, stable, hasStar, thStar,
    Ft: -dU,                                      // 净切向力 / (mg)
    Umin: hasStar ? -(lam / 2 + 1 / (2 * lam)) : -1,
    Umax: 1,
    status: Math.abs(dU) < 1e-3 ? (stable ? '平衡（稳定）' : '平衡（不稳定）') : '非平衡'}
}

const geom = (W, H) => {
  const R = Math.min(W * 0.175, H * 0.30)
  return {cx: W * 0.24, cy: H * 0.51, R}
}

const draw = (ctx, W, H, s, p) => {
  ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H)
  const {cx, cy, R} = geom(W, H)

  // 转轴（竖直直径）与旋转指示
  ctx.save()
  ctx.strokeStyle = '#c8d2e6'; ctx.lineWidth = 2; ctx.setLineDash([6, 5])
  ctx.beginPath(); ctx.moveTo(cx, cy - R - 26); ctx.lineTo(cx, cy + R + 18); ctx.stroke()
  ctx.restore()
  txt(ctx, '转轴 ω', cx + 5, cy - R - 14, {c: '#8a95ad', size: 10.5})
  // 旋转小箭头（椭圆弧）
  ctx.save()
  ctx.strokeStyle = '#8a95ad'; ctx.lineWidth = 1.4
  ctx.beginPath(); ctx.ellipse ? ctx.ellipse(cx, cy - R - 22, 26, 7, 0, 0.15, Math.PI - 0.3) : ctx.arc(cx, cy - R - 22, 22, 0.2, Math.PI - 0.2)
  ctx.stroke(); ctx.restore()
  cArrow(ctx, cx - 26, cy - R - 26, cx - 31, cy - R - 21, '#8a95ad', 1.4, 6)

  // 圆环
  ctx.save()
  ctx.strokeStyle = COL.blue; ctx.lineWidth = 3
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke()
  ctx.strokeStyle = '#dbe4f7'; ctx.lineWidth = 6; ctx.globalAlpha = 0.5
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke()
  ctx.restore()
  dot(ctx, cx, cy, 3, '#8a95ad')
  label(ctx, 'O', cx - 12, cy + 4, '#8a95ad', 11)
  txt(ctx, 'θ=0（最低）', cx - 34, cy + R + 30, {c: '#8a95ad', size: 10})
  txt(ctx, 'θ=180°（最高）', cx - 38, cy - R - 34, {c: '#8a95ad', size: 10})

  // 珠子的位置：从最低点量 θ
  const bx = cx + R * s.sn, by = cy + R * s.cs
  // 角度弧
  ctx.save()
  ctx.strokeStyle = '#d97633'; ctx.lineWidth = 1.4
  ctx.beginPath()
  const a0 = Math.PI / 2, a1 = Math.PI / 2 - s.th
  ctx.arc(cx, cy, Math.min(28, R * 0.32), a1, a0, false)
  ctx.stroke(); ctx.restore()
  txt(ctx, 'θ', cx + Math.min(30, R * 0.34) * Math.sin(s.th / 2) + 6, cy + Math.min(30, R * 0.34) * Math.cos(s.th / 2) + 4, {c: '#d97633', size: 11})

  // 力箭头：重力 mg（红）、离心 mω²R sinθ（橙，水平向外）、净切向力 F_t（绿，沿切线）
  const bxp = bx, byp = by
  const gl = 34
  cArrow(ctx, bxp, byp, bxp, byp + gl, COL.red, 2.2, 8)
  label(ctx, 'mg', bxp + 6, byp + gl + 2, COL.red, 10.5)
  const cf = clamp(30 * s.lam * Math.abs(s.sn), 0, 62)
  if (cf > 3) {
    const dir = s.sn >= 0 ? 1 : -1
    cArrow(ctx, bxp, byp, bxp + dir * cf, byp, '#d97633', 2.2, 8)
    label(ctx, 'mω²R sinθ', bxp + dir * cf - (dir < 0 ? 62 : -4), byp - 6, '#d97633', 9.5)
  }
  if (Math.abs(s.Ft) > 0.02) {
    // 切线方向：θ 增大方向为 e_θ=(cosθ, −sinθ)（canvas 坐标）
    const ex = Math.cos(s.th), ey = -Math.sin(s.th)
    const fl = clamp(Math.abs(s.Ft) * 46, 6, 54) * Math.sign(s.Ft)
    cArrow(ctx, bxp, byp, bxp + ex * fl, byp + ey * fl, COL.green, 2.4, 8)
    label(ctx, 'F切', bxp + ex * fl + 6, byp + ey * fl, COL.green, 10)
  }

  // 珠子
  dot(ctx, bx, by, 12, 'rgba(217,118,51,.18)')
  dot(ctx, bx, by, 6.5, '#d97633')
  ring(ctx, bx, by, 6.5, '#fff', 1.5)

  // 右侧：有效势能曲线
  const B = {x: W * 0.56, y: 46, w: Math.max(140, W * 0.40), h: Math.max(150, H - 112)}
  panel(ctx, B.x, B.y, B.w, B.h)
  const lam = s.lam
  const ymin = Math.min(-1.25, -(lam / 2 + 1 / (2 * lam)) - 0.30)
  const ymax = 1.25
  const X = v => B.x + 8 + (v / 360) * (B.w - 16)
  const Y = v => B.y + B.h - 10 - (v - ymin) / (ymax - ymin) * (B.h - 22)
  // 网格 & 坐标
  ctx.save()
  ctx.strokeStyle = '#eef2f9'; ctx.lineWidth = 1
  for (const a of [0, 90, 180, 270, 360]) {
    ctx.beginPath(); ctx.moveTo(X(a), B.y + 4); ctx.lineTo(X(a), B.y + B.h - 4); ctx.stroke()
  }
  ctx.strokeStyle = '#dfe6f2'
  ctx.beginPath(); ctx.moveTo(X(0), Y(0)); ctx.lineTo(X(360), Y(0)); ctx.stroke()
  ctx.restore()
  for (const a of [0, 90, 180, 270, 360]) txt(ctx, a + '°', X(a), B.y + B.h + 14, {c: '#98a3b8', size: 9.5, align: 'center'})
  txt(ctx, 'U_eff / (mgR)', B.x + 4, B.y - 8, {c: '#8a95ad', size: 10})
  txt(ctx, '= −cosθ − ½λ sin²θ', B.x + 78, B.y - 8, {c: '#a2abc0', size: 10})
  // 曲线
  ctx.save()
  ctx.beginPath()
  for (let d = 0; d <= 360; d += 2) {
    const t = rad(d), u = -Math.cos(t) - 0.5 * lam * Math.sin(t) ** 2
    const px = X(d), py = Y(u)
    d ? ctx.lineTo(px, py) : ctx.moveTo(px, py)
  }
  ctx.strokeStyle = COL.blue; ctx.lineWidth = 2.2; ctx.stroke()
  ctx.restore()
  // 平衡点标记
  const eqs = [[0, -1], [180, 1]]
  if (s.hasStar) eqs.push([s.thStar, -(lam / 2 + 1 / (2 * lam))], [360 - s.thStar, -(lam / 2 + 1 / (2 * lam))])
  for (const [d, u] of eqs) {
    const px = X(d), py = Y(u)
    const t = rad(d), d2 = Math.cos(t) - lam * Math.cos(2 * t)
    dot(ctx, px, py, 4.2, d2 > 0 ? COL.green : COL.red)
    if (s.hasStar && Math.abs(d - s.thStar) < 1e-6) {
      ctx.save(); ctx.strokeStyle = '#9fb2d8'; ctx.lineWidth = 1; ctx.setLineDash([3, 3])
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, B.y + B.h - 10); ctx.stroke(); ctx.restore()
      txt(ctx, 'θ*', px + 4, py - 6, COL.green, 10)
    }
  }
  // 当前点
  const cx2 = X(p.theta), cy2 = Y(s.U)
  ctx.save(); ctx.strokeStyle = '#d97633'; ctx.lineWidth = 1; ctx.setLineDash([3, 3])
  ctx.beginPath(); ctx.moveTo(cx2, cy2); ctx.lineTo(cx2, B.y + B.h - 10); ctx.stroke(); ctx.restore()
  dot(ctx, cx2, cy2, 10, 'rgba(217,118,51,.18)')
  dot(ctx, cx2, cy2, 5.5, '#d97633')
  txt(ctx, '当前', cx2 - 8, cy2 + 22, {c: '#d97633', size: 10, align: 'right'})
  txt(ctx, '● 稳定  ● 不稳定', B.x + B.w - 8, B.y + B.h - 8, {c: '#98a3b8', size: 9.5, align: 'right'})
}

export default {
  id: 'hoop',
  name: '旋转圆环上的珠子 · 有效势能分岔',
  brief: 'λ=ω²R/g 越过 1 时，最低点由稳定变不稳定，长出两个对称新平衡 θ*=arccos(1/λ)',
  params: [
    {k: 'lam', label: 'λ = ω²R/g', min: 0.20, max: 4.00, step: 0.02, val: 1.30, unit: ''},
    {k: 'theta', label: '珠子位置角 θ（自最低点量）', min: 0, max: 360, step: 1, val: 40, unit: '°'}
  ],
  calc,
  rows(s) {
    const eq = s.lam <= 1
      ? 'θ=0 稳定（λ<1），θ=180° 不稳定'
      : `θ=0 不稳定；θ*=arccos(1/λ)=${s.thStar.toFixed(1)}° 稳定（±对称）`
    return [
      ['λ = ω²R/g', s.lam.toFixed(2)],
      ['ω / ω_c（ω_c=√(g/R)）', Math.sqrt(s.lam).toFixed(3)],
      ['U_eff / (mgR)', s.U.toFixed(4)],
      ['净切向力 / (mg) = −dU/dθ', s.Ft.toFixed(4)],
      ['d²U/dθ²（判稳）', s.d2U.toFixed(3) + (s.stable ? ' > 0' : ' < 0')],
      ['当前状态', s.status],
      ['平衡点', eq],
      ['φ=0° 处二阶导 1−λ', (1 - s.lam).toFixed(2) + (1 - s.lam > 0 ? '（稳定）' : '（不稳定）')]
    ]
  },
  note(s) {
    if (s.lam <= 1) return `<b>亚临界（ω ≤ √(g/R)）：</b>重力要珠子待在最低点，离心力在 θ=0 处为零、不能把它推上去。U_eff 在 θ=0 是唯一极小，<b>最低点稳定</b>。把 λ 调到 1 以上看分岔。`
    return `<b>超临界（ω > √(g/R)）：</b>最低点不再是极小——任何小偏移都会被离心力的水平分量「放大」推走（d²U/dθ²|_{θ=0}=1−λ&lt;0）。两股趋势（重力拉回最低、离心力甩向最大半径）在 <b>cosθ* = g/(ω²R)</b> 处重新平衡，长出一对±对称的稳定点。
    <br><b>手算三步：</b>① 写有效势 U=−mgRcosθ−½mω²R²sin²θ；② 求导 dU/dθ=mRsinθ(g−ω²Rcosθ)=0；③ 二阶导判稳得 1−λ。这就是「势能判据 + 对称破缺」的标准流程。`
  },
  draw,
  drag(p, x, y, W, H) {
    const {cx, cy, R} = geom(W, H)
    const dx = x - cx, dy = y - cy
    if (Math.hypot(dx, dy) > R * 1.45 || Math.hypot(dx, dy) < R * 0.35) return false
    const a = deg(Math.atan2(dx, dy)) // 自最低点量起（canvas y 向下）
    p.theta = ((a % 360) + 360) % 360
    return true
  }
}
