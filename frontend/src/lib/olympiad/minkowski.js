/* 演示 · 洛伦兹变换时空图（Minkowski 图）
   S′ 系相对 S 系以 β 沿 x 正向运动：x′=γ(x−βct)，ct′=γ(ct−βx)。
   S′ 系的 x′ 轴：ct=βx（斜率 β）；ct′ 轴：x=βct。
   杆在 S′ 中静止，固有长 L₀=1（沿 x′ 从 −0.5 到 0.5，t′=0）；
   在 S 系中同时测长 L=L₀/γ；在 S 内两端同时性差 cΔt=γβL₀（图上的橙色与蓝色粗线不重合）。 */
import {COL, line, dot, label} from '../canvasUtils.js'
import {TAU, clamp, txt} from '../olympiadKit.js'

const calc = p => {
  const b = p.beta, g = 1 / Math.sqrt(1 - b * b)
  const L0 = 1, L = L0 / g
  // 杆在 S′ 中同时(t′=0)的两端事件，在 S 中的坐标 (ct, x)
  const E1 = {x: -0.5 * g, ct: -0.5 * g * b}
  const E2 = {x: 0.5 * g, ct: 0.5 * g * b}
  // S 中同时(ct=0)的杆两端
  const S1 = {x: -0.5 / g, ct: 0}
  const S2 = {x: 0.5 / g, ct: 0}
  // S′ 原点时钟走固有时 1（ct′=1）
  const B = {x: g * b, ct: g}
  return {b, g, L0, L, E1, E2, S1, S2, B, dct: g * b * L0,
    ratio: g, brk: Math.sqrt((1 - b) / (1 + b))}
}

const geom = (W, H) => {
  const sc = Math.min((W - 120) / 6.7, (H - 84) / 4.9)
  return {sc, ox: W * 0.47, oy: H * 0.70}
}

const draw = (ctx, W, H, s, p) => {
  ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H)
  const {sc, ox, oy} = geom(W, H)
  const X = x => ox + x * sc
  const Y = ct => oy - ct * sc

  const clipL = ox - 3.25 * sc, clipT = oy - 3.55 * sc, clipW = 6.5 * sc, clipH = 4.85 * sc
  // 背景区域
  ctx.save(); ctx.fillStyle = '#fbfcff'; ctx.fillRect(clipL, clipT, clipW, clipH)
  ctx.strokeStyle = '#e8edf6'; ctx.lineWidth = 1; ctx.strokeRect(clipL, clipT, clipW, clipH); ctx.restore()

  // 光锥 ct=±x
  ctx.save()
  ctx.beginPath(); ctx.rect(clipL, clipT, clipW, clipH); ctx.clip()
  ctx.strokeStyle = '#e3e9f3'; ctx.lineWidth = 1.3; ctx.setLineDash([5, 4])
  ctx.beginPath(); ctx.moveTo(X(-3.2), Y(-3.2)); ctx.lineTo(X(3.2), Y(3.2))
  ctx.moveTo(X(-3.2), Y(3.2)); ctx.lineTo(X(3.2), Y(-3.2)); ctx.stroke()
  ctx.restore()
  txt(ctx, '光锥 ct=±x', X(2.35), Y(2.62), {c: '#b9c6dd', size: 9.5, align: 'center'})

  // S 轴
  line(ctx, X(-3.15), Y(0), X(3.12), Y(0), '#4c5872', 1.8)
  line(ctx, X(0), Y(-1.35), X(0), Y(3.45), '#4c5872', 1.8)
  txt(ctx, 'x', X(3.16), Y(0) - 6, '#4c5872', 12, 'center')
  txt(ctx, 'ct', X(0) - 14, Y(3.40), '#4c5872', 12)
  // S′ 轴（蓝）
  const x2 = 2.9
  line(ctx, X(-x2), Y(-x2 * s.b), X(x2), Y(x2 * s.b), COL.blue, 1.8)
  line(ctx, X(-1.0 * s.b), Y(-1.0), X(3.25 * s.b), Y(3.25), COL.blue, 1.8)
  txt(ctx, "x′", X(x2) + 6, Y(x2 * s.b) - 4, COL.blue, 12)
  txt(ctx, "ct′", X(3.25 * s.b) + 6, Y(3.25) - 2, COL.blue, 12)
  // 单位刻度
  const tick = (px, py, dx, dy, col) => {
    ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 1.4
    ctx.beginPath(); ctx.moveTo(px - dx, py - dy); ctx.lineTo(px + dx, py + dy); ctx.stroke(); ctx.restore()
  }
  for (const sg of [1, -1]) {
    const tx = sg * s.g, tct = sg * s.g * s.b
    if (Math.abs(tx) < 3.1 && Math.abs(tct) < 3.3) {
      tick(X(tx), Y(tct), 0.035 * sc, 0.06 * sc, COL.blue)
      if (sg > 0) txt(ctx, '1', X(tx) + 4, Y(tct) + 15, {c: COL.blue, size: 9})
    }
  }
  // ct′ 轴刻度 ct′=1
  tick(X(s.g * s.b), Y(s.g), 0.06 * sc, -0.035 * sc, COL.blue)
  txt(ctx, '1', X(s.g * s.b) + 8, Y(s.g) + 15, {c: COL.blue, size: 9})
  const tx1 = s.g, tct1 = s.g * s.b

  // 杆的世界面：x′=±0.5
  ctx.save()
  ctx.beginPath(); ctx.rect(clipL, clipT, clipW, clipH); ctx.clip()
  const linePts = sg => {
    const pts = []
    for (let k = -5; k <= 10; k++) {
      const cp = k / 10 // ct′
      const xp = sg * 0.5
      pts.push([s.g * (xp + s.b * cp), s.g * (cp + s.b * xp)])
    }
    return pts
  }
  const P1 = linePts(-0.5), P2 = linePts(0.5)
  ctx.beginPath()
  P1.forEach((q, i) => i ? ctx.lineTo(X(q[0]), Y(q[1])) : ctx.moveTo(X(q[0]), Y(q[1])))
  for (let i = P2.length - 1; i >= 0; i--) ctx.lineTo(X(P2[i][0]), Y(P2[i][1]))
  ctx.closePath()
  ctx.fillStyle = 'rgba(47,86,204,.09)'; ctx.fill()
  ctx.strokeStyle = '#9fb7ef'; ctx.lineWidth = 1.3
  for (const P of [P1, P2]) {
    ctx.beginPath(); P.forEach((q, i) => i ? ctx.lineTo(X(q[0]), Y(q[1])) : ctx.moveTo(X(q[0]), Y(q[1]))); ctx.stroke()
  }
  ctx.restore()

  // 时钟：S′ 原点世界线（ct′ 轴）从 O 到 B=(γβ, γ) 加粗
  line(ctx, X(0), Y(0), X(s.B.x), Y(s.B.ct), COL.blue, 3.4)
  // S 系同时(t=0)的杆：橙色粗线（在 x 轴上）
  line(ctx, X(s.S1.x), Y(0), X(s.S2.x), Y(0), COL.orange, 5)
  // S′ 同时(t′=0 即 x′ 轴)的杆：蓝色粗线
  line(ctx, X(s.E1.x), Y(s.E1.ct), X(s.E2.x), Y(s.E2.ct), '#2f56cc', 4.2)

  // 端点事件
  dot(ctx, X(s.E1.x), Y(s.E1.ct), 4.5, COL.blue)
  dot(ctx, X(s.E2.x), Y(s.E2.ct), 4.5, COL.blue)
  txt(ctx, "E₁", X(s.E1.x) - 20, Y(s.E1.ct) + 16, {c: COL.blue, size: 10})
  txt(ctx, "E₂", X(s.E2.x) + 6, Y(s.E2.ct) - 6, {c: COL.blue, size: 10})

  // 钟事件 B 与同时性投影
  const bx = X(s.B.x), by = Y(s.B.ct)
  ctx.save(); ctx.strokeStyle = '#9fb2d8'; ctx.lineWidth = 1.1; ctx.setLineDash([4, 4])
  ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(X(0), by); ctx.stroke(); ctx.restore()
  ctx.save(); ctx.strokeStyle = '#9fb2d8'; ctx.lineWidth = 1.1
  ctx.beginPath(); ctx.moveTo(X(0), by); ctx.lineTo(X(0) - 5, by); ctx.stroke(); ctx.restore()
  txt(ctx, 'ct=γ=' + s.g.toFixed(2), X(0) - 7, by + 4, {c: '#5470a8', size: 9.5, align: 'right'})
  dot(ctx, bx, by, 4.5, COL.blue)
  txt(ctx, "B（Δt′=1）", bx + 8, by + 3, {c: COL.blue, size: 9.5})

  // 标注
  txt(ctx, 'S′ 同时 L₀=1（蓝粗线）', X(0) - 10, Y(s.E2.ct) - 4, {c: COL.blue, size: 10, align: 'right'})
  txt(ctx, 'S 同时：L=1/γ=' + s.L.toFixed(3) + '（橙粗线）', X(s.S2.x) + 16, Y(0) + 18, {c: COL.orange, size: 10})
  txt(ctx, 'S′ 系参考系沿 x 正向以 β=' + s.b.toFixed(2) + 'c 运动', 16, 22, {c: '#6d7893', size: 11, bold: true})
  txt(ctx, 'γ = ' + s.g.toFixed(3) + '  ·  β = ' + s.b.toFixed(2) + '  ·  L = L₀/γ = ' + s.L.toFixed(4) + '  ·  Δt = γΔτ = ' + s.g.toFixed(4),
    16, 40, {c: '#8a95ad', size: 10.5})
}

export default {
  id: 'minkowski',
  name: '洛伦兹变换 · 时空图（尺缩与同时性）',
  brief: 'x′、ct′ 轴同时向光锥倾斜；杆的固有长 L₀ 与 S 系同时测长 L=1/γ 是两条不同粗线',
  params: [
    {k: 'beta', label: '相对速度 β = v/c', min: 0, max: 0.92, step: 0.02, val: 0.60, unit: ''}
  ],
  calc,
  rows(s) {
    return [
      ['β = v/c', s.b.toFixed(2)],
      ['γ = 1/√(1−β²)', s.g.toFixed(4)],
      ['固有长度 L₀（在 S′ 同时量）', s.L0.toFixed(3)],
      ['S 系同时测长 L = L₀/γ', s.L.toFixed(4)],
      ['固有时 Δτ（S′ 同一地点）', '1.000'],
      ['S 系测得 Δt = γΔτ', s.g.toFixed(4)],
      ['杆两端在 S 系的同时性差 cΔt = γβL₀', s.dct.toFixed(3)],
      ['多普勒因子 √((1−β)/(1+β))', s.brk.toFixed(3)]
    ]
  },
  note(s) {
    return `<b>时空图怎么读：</b>横轴 x、纵轴 ct；S′ 系的 x′ 轴（同时线 t′=0）倾角 = arctan β，ct′ 轴（x′=0 的世界线）向 ct 轴倾斜同样的角——两轴<b>同时</b>向 45° 光锥靠拢，这就是「洛伦兹剪切」。
    <br><b>尺缩是一次「切片方向不同」：</b>蓝粗线是 S′ 系里同时（t′=0）的杆，长度 L₀=1；橙粗线是 S 系里同时（t=0）切同一根杆的世界面，长度只有 1/γ=${s.L.toFixed(3)}。两条线不是同一组事件——不是杆「真的变短了」，而是测量「同时」的定义随参考系变了。
    <br><b>钟慢：</b>沿 ct′ 轴走到刻度 1（固有时 1）的事件 B，在 S 系中读数 ct=γ=${s.g.toFixed(3)}（虚线投到 ct 轴），所以 Δt=γΔτ。数值随 β 拖动会精确满足这两个关系。`
  },
  draw
}
