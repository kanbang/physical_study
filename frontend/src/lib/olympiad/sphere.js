/* 演示 · 单球面折射：傍轴成像与球差
   球面半径 R、顶点在原点、曲率中心 C=(R,0)（向右凸）；左侧 n₁=1，右侧 n₂=n；物点 (−u,0)。
   傍轴：n/v + 1/u = (n−1)/R ⇒ v = n / ((n−1)/R − 1/u)，横向放大率 m = −v/(n u)。
   边缘光线：从物点打到球面高度 h 处按 Snell 定律折射，交光轴于 x_m(h)；定量比较 x_m(hmax) 与 v 得球差。 */
import {COL, line, dot, label} from '../canvasUtils.js'
import {rad, clamp, txt, ring, panel} from '../olympiadKit.js'

const fmt = (v, d) => !isFinite(v) ? '∞' : Number(v.toFixed(d === undefined ? 3 : d)).toString()

function traceRay(h, u, R, n) {
  const xS = R - Math.sqrt(Math.max(0, R * R - h * h))
  const P = {x: xS, y: h}
  // 入射方向（物点 → P）
  let dx = P.x + u, dy = P.y
  const dl = Math.hypot(dx, dy)
  dx /= dl; dy /= dl
  // 外法向（指向入射介质/左侧）
  const Nx = (P.x - R) / R, Ny = P.y / R
  const cosi = -(dx * Nx + dy * Ny)
  const eta = 1 / n
  const sin2t = eta * eta * Math.max(0, 1 - cosi * cosi)
  const cost = Math.sqrt(Math.max(0, 1 - sin2t))
  let rx = eta * dx + (eta * cosi - cost) * Nx
  let ry = eta * dy + (eta * cosi - cost) * Ny
  const rl = Math.hypot(rx, ry) || 1
  rx /= rl; ry /= rl
  const t = Math.abs(ry) > 1e-9 ? -P.y / ry : Infinity
  const xc = isFinite(t) ? P.x + rx * t : Infinity
  return {h, P, dx, dy, rx, ry, t, xc, cosi}
}

const calc = p => {
  const u = p.u, R = p.R, n = p.n
  const inv = (n - 1) / R - 1 / u
  const v = Math.abs(inv) > 1e-9 ? n / inv : Infinity
  const m = isFinite(v) ? -v / (n * u) : NaN
  const f = R / (n - 1)
  const Hmax = 0.72 * R
  const hs = [-0.72, -0.46, -0.20, 0.20, 0.46, 0.72].map(k => k * Hmax)
  const rays = hs.map(h => traceRay(h, u, R, n))
  const edge = traceRay(Hmax, u, R, n)
  const vEdge = edge.xc
  return {u, R, n, v, m, f, Hmax, rays, vEdge, dv: isFinite(v) && isFinite(vEdge) ? v - vEdge : NaN,
    real: isFinite(v) && v > 0, kind: !isFinite(v) ? '不成像（出射平行光）' : v > 0 ? '实像（倒立）' : '虚像（正立）'}
}

const geom = (W, H, s) => {
  const R = s.R
  const xmin = Math.min(-s.u - 0.35 * R, s.v < 0 ? s.v - 0.35 * R : -s.u - 0.35 * R)
  let xmax = Math.max(1.45 * R, s.v > 0 && isFinite(s.v) ? Math.min(s.v + 0.5 * R, s.u + 6.5 * R) : 1.65 * R)
  if (s.v > 0 && s.v + 0.5 * R > s.u + 6.5 * R) xmax = s.u + 6.5 * R
  const ys = s.Hmax + 0.28 * R
  const sc = Math.min((W - 104) / (xmax - xmin), (H - 96) / (2 * ys))
  const ox = 52 + (-xmin) * sc, oy = H * 0.52
  return {sc, ox, oy, xmin, xmax, ys, X: x => ox + x * sc, Y: y => oy - y * sc}
}

const draw = (ctx, W, H, s, p) => {
  ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H)
  const g = geom(W, H, s)
  const {X, Y, sc} = g
  const R = s.R

  // 玻璃区域（弧右侧淡蓝）
  const ext = Math.min(0.96 * R, s.Hmax + 0.24 * R)
  ctx.save()
  ctx.beginPath()
  for (let i = 0; i <= 40; i++) {
    const h = ext - (i / 40) * 2 * ext
    const xs = R - Math.sqrt(Math.max(0, R * R - h * h))
    const px = X(xs), py = Y(h)
    i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)
  }
  ctx.lineTo(X(g.xmax + 0.5), Y(-ext))
  ctx.lineTo(X(g.xmax + 0.5), Y(ext))
  ctx.closePath()
  ctx.fillStyle = 'rgba(47,86,204,.055)'; ctx.fill()
  ctx.restore()

  // 光轴
  line(ctx, X(g.xmin), Y(0), X(g.xmax), Y(0), '#c8d2e6', 1.4, [6, 4])
  txt(ctx, 'n₁ = 1（空气）', X(g.xmin) + 6, Y(0) - 10, {c: '#98a3b8', size: 10})
  txt(ctx, 'n₂ = ' + s.n.toFixed(2), W - 74, 26, {c: COL.blue, size: 11, bold: true})

  // 球面弧
  ctx.save()
  ctx.beginPath()
  const a0 = Math.asin(Math.min(1, (s.Hmax + 0.16 * R) / R))
  ctx.arc(X(R), Y(0), R * sc, Math.PI - a0, Math.PI + a0, false)
  ctx.strokeStyle = COL.blue; ctx.lineWidth = 3.4; ctx.stroke()
  ctx.restore()
  // 曲率中心 C 与一条法线
  const hp = 0.46 * s.Hmax
  const xp = R - Math.sqrt(R * R - hp * hp)
  line(ctx, X(R), Y(0), X(xp), Y(hp), '#e3c2a4', 1.2, [4, 4])
  dot(ctx, X(R), Y(0), 3.2, '#8a95ad')
  label(ctx, 'C', X(R) + 5, Y(0) + 15, '#8a95ad', 10.5)
  dot(ctx, X(0), Y(0), 2.6, '#8a95ad')
  label(ctx, 'O', X(0) - 12, Y(0) + 15, '#8a95ad', 10.5)
  // 半径标注
  txt(ctx, 'OC = R = ' + R.toFixed(2) + ' m', X(R * 0.55), Y(0) + 84, {c: '#a2abc0', size: 9.5, align: 'center'})

  // 物点
  const ox = X(-s.u), oy = Y(0)
  dot(ctx, ox, oy, 5.5, COL.orange)
  ring(ctx, ox, oy, 5.5, '#fff', 1.4)
  label(ctx, '物点', ox - 4, oy + 22, COL.orange, 11, 'center')
  // 物距标注
  ctx.save(); ctx.strokeStyle = '#e8c4a8'; ctx.lineWidth = 1.2
  ctx.beginPath(); ctx.moveTo(ox, oy + 34); ctx.lineTo(X(0), oy + 34); ctx.stroke(); ctx.restore()
  txt(ctx, 'u=' + s.u.toFixed(2) + 'm', (ox + X(0)) / 2, oy + 48, {c: '#c08a5a', size: 9.5, align: 'center'})

  // 光线
  const yEdge = s.Hmax + 0.9 * R
  s.rays.forEach((r, i) => {
    const edgeRay = Math.abs(r.h) > 0.9 * s.Hmax
    const col = edgeRay ? '#d97633' : '#7f9bdc'
    const xP = X(r.P.x), yP = Y(r.P.y)
    // 入射段
    line(ctx, ox, oy, xP, yP, col, edgeRay ? 1.7 : 1.3)
    // 出射段：求与绘图区边界交点
    const tEnd = r.t > 0 && isFinite(r.t) ? Math.min(r.t, (g.xmax - r.P.x) / (Math.abs(r.rx) > 1e-9 ? r.rx : 1e-9)) : (g.xmax - r.P.x) / Math.max(1e-6, r.rx)
    if (r.t > 0 && isFinite(r.xc)) {
      const ex = X(r.xc), ey = Y(0)
      line(ctx, xP, yP, ex, ey, col, edgeRay ? 1.8 : 1.4)
      // 延伸一小段
      const t2 = Math.min(0.55 * R / Math.max(1e-6, Math.abs(r.rx)), (g.xmax - r.xc) / Math.max(1e-6, r.rx))
      if (t2 > 0.01) line(ctx, ex, ey, X(r.xc + r.rx * t2), Y(r.ry * t2), col, edgeRay ? 1.5 : 1.1)
      if (edgeRay && r.h > 0) {
        ring(ctx, ex, ey, 4.2, '#d97633', 1.6)
        label(ctx, '边缘交点', ex - 4, ey - 16, '#d97633', 9.5, 'center')
      }
    } else {
      // 虚像：出射发散，反向延长虚线交轴
      const tx = g.xmax - 0.05 * R
      const ty = r.P.y + r.ry / Math.max(1e-9, r.rx) * (tx - r.P.x)
      line(ctx, xP, yP, X(tx), Y(clamp(ty, -yEdge, yEdge) * 0.98), col, edgeRay ? 1.5 : 1.2)
      if (isFinite(r.xc)) line(ctx, xP, yP, X(r.xc), Y(0), col, 1.1, [4, 4])
    }
  })

  // 像点（傍轴）
  if (isFinite(s.v) && s.v > g.xmin && s.v < g.xmax) {
    const ix = X(s.v), iy = Y(0)
    if (s.v > 0) {
      dot(ctx, ix, iy, 6.5, COL.green)
      label(ctx, '像点（傍轴）', ix, iy + (s.v > s.u ? -16 : 24), COL.green, 10.5, 'center')
    } else {
      ring(ctx, ix, iy, 6, COL.green, 2)
      label(ctx, '虚像（傍轴）', ix, iy - 16, COL.green, 10.5, 'center')
    }
  }

  txt(ctx, '单球面折射：n/v + 1/u = (n−1)/R', 18, 24, {c: '#6d7893', size: 11, bold: true})
  txt(ctx, '橙色 = 边缘光线（0.72R），蓝紫 = 近轴光线；球差使边缘光线比傍轴像点更靠近球面', 18, H - 16, {c: '#8a95ad', size: 10})
  const info = !isFinite(s.v) ? 'v = ∞（出射平行光）' : 'v = ' + fmt(s.v, 3) + ' m，m = ' + fmt(s.m, 3)
  txt(ctx, info, 18, 44, {c: '#4c5872', size: 11})
}

export default {
  id: 'sphere',
  name: '单球面折射 · 傍轴成像与球差',
  brief: '公式给傍轴像点，真实光线按 Snell 追迹：边缘光线聚得更近——球差由此而来',
  params: [
    {k: 'u', label: '物距 u（从顶点量）', min: 1.2, max: 5.0, step: 0.05, val: 2.20, unit: 'm'},
    {k: 'R', label: '球面半径 R', min: 0.60, max: 1.60, step: 0.05, val: 1.00, unit: 'm'},
    {k: 'n', label: '玻璃折射率 n', min: 1.20, max: 2.00, step: 0.02, val: 1.80, unit: ''}
  ],
  calc,
  rows(s) {
    return [
      ['物距 u / 半径 R', s.u.toFixed(2) + ' m / ' + s.R.toFixed(2) + ' m'],
      ['折射率 n（n₁=1）', s.n.toFixed(2)],
      ['物方焦距 f = R/(n−1)', fmt(s.f, 3) + ' m'],
      ['傍轴像距 v = n/[(n−1)/R − 1/u]', fmt(s.v, 3) + ' m'],
      ['横向放大率 m = −v/(n u)', fmt(s.m, 3)],
      ['像的性质', s.kind],
      ['边缘光线（h=0.72R）交点 v_edge', fmt(s.vEdge, 3) + ' m'],
      ['球差 Δv = v − v_edge', fmt(s.dv, 3) + ' m'],
      ['近轴条件（孔径角）', 'h/R ≤ 0.72；h 越小，边缘交点越接近 v']
    ]
  },
  note(s) {
    return `<b>先算傍轴：</b>n/v + 1/u = (n−1)/R ⇒ v = n/[(n−1)/R − 1/u]；${s.real ? '当前 v>0，是倒立实像，放大率 m<0。' : '当前 v<0（或不成像），出射光发散，反向延长交于虚像点，m>0 正立。'}
    <br><b>再追真实光线：</b>从物点连到球面高度 h 处，用法线（连曲率中心 C）做 Snell 折射。球差就是「边缘光线交点 v_edge=${fmt(s.vEdge, 3)} m」与「傍轴像距 v=${fmt(s.v, 3)} m」的差 Δv=${fmt(s.dv, 3)} m：边缘光线总是聚得更近（正球面 + n₂>n₁），这就是<b>球差</b>。
    <br><b>为什么公式会失效：</b>单球面公式只保留 sinθ≈θ 的一阶项；孔径 h/R 越大，高阶项越大。把 h 沿着 0.72R→0.2R 看，边缘交点会逐步贴回傍轴像点——这就是「近轴」二字的全部含义。`
  },
  draw,
  drag(p, x, y, W, H) {
    const s = calc({u: p.u, R: p.R, n: p.n})
    const g = geom(W, H, s)
    const wx = (x - g.ox) / g.sc
    if (wx > -g.xmax && wx < 0) {
      p.u = Math.round(clamp(-wx, 1.2, 5.0) * 20) / 20
      return true
    }
    return false
  }
}
