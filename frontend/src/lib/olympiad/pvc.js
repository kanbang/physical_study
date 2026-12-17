/* 演示 · pV 图上的热力学循环：吸热段 / 放热段 / 净功面积与效率
   n = 1 mol 单原子理想气体（Cv = 3R/2，Cp = 5R/2，γ = 5/3）。
   ① 卡诺循环：A(V₁,T₁) 等温膨胀 → B；B→C 绝热膨胀到 T₂（V₃ = V₂(T₁/T₂)^{1/(γ−1)}）；
      C→D 等温压缩；D→A 绝热压缩。η = 1 − T₂/T₁（吸热只在等温膨胀段）。
   ② 矩形循环：两条等压线（水平）+ 两条等容线（竖直）：p₂ = nRT₁/V₁、p₁ = nRT₂/V₁；
      A→B 等压吸热 Q = nCp T₁(r−1)，D→A 等容吸热 Q = nCv(T₁−T₂)；B、C 两段放热。
      W_net = (p₂−p₁)(V₂−V₁) = nR(T₁−T₂)(r−1)；η = W/Q_in 必低于同温区卡诺效率。
   箭头沿顺时针（p–V 图正功方向），当前状态点随动画沿循环移动。 */
import {COL, line, dot} from '../canvasUtils.js'
import {TAU, clamp, txt, cArrow, ring, panel} from '../olympiadKit.js'

const Rt = 8.314, CV = 1.5 * Rt, CP = 2.5 * Rt, GAM = 5 / 3
const V1 = 0.010          // m³
const M = 36              // 每段采样点数

const legPts = (kind, a, b, extra) => {
  const out = []
  for (let i = 0; i <= M; i++) {
    const u = i / M
    if (kind === 'iso') {
      const T = extra.T, V = a.V + (b.V - a.V) * u
      out.push({V, P: 1 * Rt * T / V})
    } else if (kind === 'adi') {
      const V = a.V + (b.V - a.V) * u
      out.push({V, P: a.P * Math.pow(a.V / V, GAM)})
    } else {
      out.push({V: a.V + (b.V - a.V) * u, P: a.P + (b.P - a.P) * u})
    }
  }
  return out
}

const calc = p => {
  const Th = p.Th, Tc = Math.min(p.Tc, p.Th - 40), r = p.r
  const V2 = V1 * r
  let legs, Vmax, Pmax, names, Tcorners
  if (p.cycle === 'rect') {
    const P2 = Rt * Th / V1, P1 = Rt * Tc / V1
    const A = {V: V1, P: P2}, B = {V: V2, P: P2}, C = {V: V2, P: P1}, D = {V: V1, P: P1}
    legs = [
      {name: '等压吸热', kind: 'bar', q: CP * (Th * r - Th), pts: legPts('lin', A, B)},
      {name: '等容放热', kind: 'bar', q: CV * (Tc * r - Th * r), pts: legPts('lin', B, C)},
      {name: '等压放热', kind: 'bar', q: CP * (Tc - Tc * r), pts: legPts('lin', C, D)},
      {name: '等容吸热', kind: 'bar', q: CV * (Th - Tc), pts: legPts('lin', D, A)}
    ]
    Vmax = V2; Pmax = P2
    names = [A, B, C, D]; Tcorners = [Th, Th * r, Tc * r, Tc]
  } else {
    const kk = Math.pow(Th / Tc, 1 / (GAM - 1))
    const V3 = V2 * kk, V4 = V1 * kk
    const A = {V: V1, P: Rt * Th / V1}, B = {V: V2, P: Rt * Th / V2}
    const C = {V: V3, P: Rt * Tc / V3}, D = {V: V4, P: Rt * Tc / V4}
    const Qh = Rt * Th * Math.log(r), Qc = Rt * Tc * Math.log(r)
    legs = [
      {name: '等温吸热', kind: 'iso', q: Qh, pts: legPts('iso', A, B, {T: Th})},
      {name: '绝热膨胀', kind: 'adi', q: 0, pts: legPts('adi', B, C)},
      {name: '等温放热', kind: 'iso', q: -Qc, pts: legPts('iso', C, D, {T: Tc})},
      {name: '绝热压缩', kind: 'adi', q: 0, pts: legPts('adi', D, A)}
    ]
    Vmax = V3; Pmax = A.P
    names = [A, B, C, D]; Tcorners = [Th, Th, Tc, Tc]
  }
  const Qin = legs.reduce((s, l) => s + Math.max(0, l.q), 0)
  const Qout = legs.reduce((s, l) => s + Math.max(0, -l.q), 0)
  const W = Qin - Qout
  const eta = W / Qin, etaC = 1 - Tc / Th
  // 平铺采样点用于动画
  let total = 0
  for (const l of legs) total += l.pts.length
  let u = Math.floor(((p._t * 0.42) % 1 + 1) % 1 * total), cur = {V: legs[0].pts[0].V, P: legs[0].pts[0].P}, li = 0
  for (let i = 0; i < legs.length; i++) {
    if (u < legs[i].pts.length) { cur = legs[i].pts[u]; li = i; break }
    u -= legs[i].pts.length
  }
  return {cycle: p.cycle, Th, Tc, r, V1, V2, legs, Qin, Qout, W, eta, etaC, Vmax, Pmax, names, Tcorners, cur, li,
    dS: -Qin / Th + Qout / Tc}
}

const draw = (ctx, W, H, s, p) => {
  ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H)
  const nar = W < 660          // 窄画布（1100px 窗口）下压缩标题/图例/右栏
  const gx0 = 48, gx1 = W * (nar ? 0.60 : 0.635), gy0 = nar ? 46 : 34, gy1 = H - 42
  const X = V => gx0 + V / (s.Vmax * 1.08) * (gx1 - gx0)
  const Y = P => gy1 - P / (s.Pmax * 1.14) * (gy1 - gy0)

  // 标题 + 图例（图例紧跟在标题右侧，避免小画布上互相压字）
  const titleTxt = s.cycle === 'rect' ? (nar ? '矩形循环（等压+等容）' : '矩形循环（两等压 + 两等容）')
    : (nar ? '卡诺循环（等温+绝热）' : '卡诺循环（两等温 + 两绝热）')
  txt(ctx, titleTxt, 12, 18, {c: '#39465e', size: 12, bold: true})
  const lx0 = 12 + titleTxt.length * (nar ? 12.6 : 12.2) + 10, ly = 15
  const leg = nar ? [['吸热', COL.orange], ['放热', COL.blue], ['绝热', COL.green]]
    : [['吸热段', COL.orange], ['放热段', COL.blue], ['绝热段', COL.green]]
  leg.forEach((it, i) => {
    const x = lx0 + i * (nar ? 42 : 58)
    line(ctx, x, ly, x + 11, ly, it[1], 3)
    txt(ctx, it[0], x + 14, ly + 4, {c: '#6d7893', size: 9})
  })

  // 坐标轴
  line(ctx, gx0, gy1, gx1 + 8, gy1, '#aeb9cd', 1.5)
  line(ctx, gx0, gy0 - 8, gx0, gy1, '#aeb9cd', 1.5)
  cArrow(ctx, gx1, gy1, gx1 + (nar ? 8 : 18), gy1, '#8a95ad', 1.4, 7)
  cArrow(ctx, gx0, gy0 - 8, gx0, gy0 - 22, '#8a95ad', 1.4, 7)
  txt(ctx, 'V / L', gx1 + 4, gy1 + 31, {c: '#6d7893', size: 10, align: 'right'})
  txt(ctx, 'p / kPa', gx0 - 6, gy0 - 4, {c: '#6d7893', size: 10, align: 'right'})
  // 刻度：V1、Vmax；Pmax
  ctx.save(); ctx.strokeStyle = '#dde4f0'; ctx.lineWidth = 1; ctx.setLineDash([3, 4])
  ctx.beginPath()
  ctx.moveTo(X(s.V1), Y(s.Pmax * 1.02)); ctx.lineTo(X(s.V1), gy1)
  ctx.moveTo(X(s.Vmax), gy0); ctx.lineTo(X(s.Vmax), gy1)
  ctx.moveTo(gx0, Y(s.Pmax)); ctx.lineTo(X(s.Vmax), Y(s.Pmax))
  ctx.stroke(); ctx.restore()
  txt(ctx, 'V₁', X(s.V1), gy1 + 15, {c: '#8a95ad', size: 9.5, align: 'center'})
  txt(ctx, '0', gx0 - 7, gy1 + 5, {c: '#8a95ad', size: 9.5, align: 'right'})

  // 循环包围面积（净功）
  ctx.save()
  ctx.beginPath()
  let first = true
  for (const l of s.legs) for (const q of l.pts) {
    const px = X(q.V), py = Y(q.P)
    first ? ctx.moveTo(px, py) : ctx.lineTo(px, py)
    first = false
  }
  ctx.closePath()
  ctx.fillStyle = 'rgba(47,86,204,.10)'; ctx.fill()
  ctx.restore()

  // 各段曲线（按吸/放/绝热上色）+ 方向箭头
  for (const l of s.legs) {
    const col = l.kind === 'adi' ? COL.green : l.q > 0 ? COL.orange : COL.blue
    ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 2.8; ctx.lineJoin = 'round'
    ctx.beginPath()
    l.pts.forEach((q, i) => { const px = X(q.V), py = Y(q.P); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py) })
    ctx.stroke(); ctx.restore()
    // 段中点箭头（沿路径方向）
    const m = Math.round(l.pts.length * 0.5)
    const a = l.pts[m - 1], b = l.pts[Math.min(l.pts.length - 1, m + 1)]
    const ax = X(a.V), ay = Y(a.P), bx = X(b.V), by = Y(b.P)
    const dl = Math.hypot(bx - ax, by - ay) || 1
    const cx = X(l.pts[m].V), cy = Y(l.pts[m].P)
    cArrow(ctx, cx - (bx - ax) / dl * 10, cy - (by - ay) / dl * 10, cx + (bx - ax) / dl * 12, cy + (by - ay) / dl * 12, col, 2.2, 8)
  }

  // 角点标注：靠右边缘的点把标签放到左侧，避免被右侧面板盖住
  s.names.forEach((q, i) => {
    const px = X(q.V), py = Y(q.P)
    dot(ctx, px, py, 3.4, '#5a6782')
    const nearR = px > gx1 - 34
    txt(ctx, 'ABCD'[i] + ' ' + s.Tcorners[i].toFixed(0) + 'K', px + (nearR ? -7 : 7), py + (i < 2 ? -9 : 17),
      {c: '#5a6782', size: 9.5, align: nearR ? 'right' : 'left'})
  })

  // 当前状态点
  const cx = X(s.cur.V), cy = Y(s.cur.P)
  ring(ctx, cx, cy, 6, '#ffffff', 2.2); dot(ctx, cx, cy, 3.6, '#c33c42')

  // ---- 右：能量账本 ----
  const rx = W * (nar ? 0.62 : 0.662), rw = W - rx - (nar ? 10 : 14), ry = 14, rh = H - 28
  panel(ctx, rx, ry, rw, rh)
  txt(ctx, nar ? '能量账本' : '能量账本（单原子理想气体）', rx + 10, ry + 18, {c: '#39465e', size: nar ? 10.5 : 11, bold: true})
  line(ctx, rx + 10, ry + 26, rx + rw - 10, ry + 26, '#e8edf6', 1)
  const barMax = rw - (nar ? 64 : 88), rowGap = nar ? 30 : 38
  const rowsB = [['吸热 Q_in', s.Qin, COL.orange], ['净功 W_net', s.W, COL.blue], ['放热 Q_out', s.Qout, '#8a95ad']]
  rowsB.forEach((it, i) => {
    const y = ry + (nar ? 38 : 44) + i * rowGap
    const w = clamp(it[1] / s.Qin, 0, 1) * barMax
    txt(ctx, it[0], rx + 12, y, {c: '#6d7893', size: nar ? 9 : 10})
    ctx.save()
    ctx.fillStyle = '#f0f3fa'; ctx.fillRect(rx + 12, y + 6, barMax, 12)
    ctx.fillStyle = it[2]; ctx.globalAlpha = 0.85; ctx.fillRect(rx + 12, y + 6, Math.max(1, w), 12)
    ctx.restore()
    txt(ctx, it[1].toFixed(0) + ' J', rx + 12 + barMax, y + 15, {c: '#39465e', size: nar ? 8.5 : 10, bold: true})
  })
  // 效率对比（标签左对齐、数值右对齐，避免叠字）
  const ey = ry + (nar ? 38 : 44) + 3 * rowGap + (nar ? 2 : 10)
  txt(ctx, nar ? 'η = W/Q_in' : '实际 η = W/Q_in', rx + 12, ey, {c: '#6d7893', size: nar ? 9 : 10})
  txt(ctx, (s.eta * 100).toFixed(1) + '%', rx + rw - 10, ey, {c: COL.orange, size: nar ? 9.5 : 10.5, bold: true, align: 'right'})
  txt(ctx, nar ? '卡诺上限 η_C' : '卡诺极限 η_C', rx + 12, ey + (nar ? 16 : 19), {c: '#6d7893', size: nar ? 9 : 10})
  txt(ctx, (s.etaC * 100).toFixed(1) + '%', rx + rw - 10, ey + (nar ? 16 : 19), {c: COL.blue, size: nar ? 9.5 : 10.5, bold: true, align: 'right'})
  const sy0 = ey + (nar ? 34 : 44)
  txt(ctx, (nar ? '当前：' : '当前状态：') + s.legs[s.li].name, rx + 12, sy0, {c: '#5a6782', size: nar ? 8.5 : 9.5})
  txt(ctx, 'T = ' + (s.cur.P * s.cur.V / Rt).toFixed(0) + ' K', rx + 12, sy0 + (nar ? 14 : 16), {c: '#5a6782', size: nar ? 8.5 : 9.5})
  if (!nar) txt(ctx, '吸热段：' + s.legs.filter(l => l.q > 1e-9).map(l => l.name + ' ' + l.q.toFixed(0) + 'J').join('、'), rx + 12, ry + rh - 22, {c: COL.orange, size: 9.5})
}

const rows = s => {
  const iso = s.cycle === 'rect'
  return [
    ['循环类型', iso ? '矩形：2 等压 + 2 等容' : '卡诺：2 等温 + 2 绝热'],
    [iso ? 'T₁（左上角）/ T₂（左下角）' : 'T₁（高温热源）/ T₂（低温热源）', s.Th.toFixed(0) + ' K / ' + s.Tc.toFixed(0) + ' K'],
    [iso ? 'V₂/V₁（等压膨胀比）' : 'V₂/V₁（等温膨胀比）', s.r.toFixed(2)],
    ['吸热 Q_in（只算吸热段）', s.Qin.toFixed(1) + ' J'],
    ['放热 Q_out', s.Qout.toFixed(1) + ' J'],
    ['净功 W_net = Q_in − Q_out', s.W.toFixed(1) + ' J'],
    ['效率 η = W_net / Q_in', (s.eta * 100).toFixed(2) + ' %'],
    ['卡诺极限 η_C = 1 − T₂/T₁', (s.etaC * 100).toFixed(2) + ' %（当前 ' + (s.eta <= s.etaC + 1e-9 ? '≤ η_C ✓' : '> η_C ✗') + '）']
  ]
}

const note = s => `<b>pV 图上只做三件事：</b>① 画循环、看方向——顺时针 W_net &gt; 0（面积）；② 分四段判吸放热：Q = ΔU + W 里 ΔU = nCvΔT（只看温度升还是降）、W = ∫p dV（只看体积涨还是缩）；③ 分母只放<b>吸热段</b>之和：η = W_net / Q_in。
  <br><b>当前循环的账：</b>Q_in = ${s.Qin.toFixed(0)} J，Q_out = ${s.Qout.toFixed(0)} J，W_net = ${s.W.toFixed(0)} J，η = ${(s.eta * 100).toFixed(1)}%${s.cycle === 'rect' ? '（矩形循环必有 η &lt; 同温区卡诺效率 ' + (s.etaC * 100).toFixed(1) + '%，因为吸热不全在最高温、放热不全在最低温）' : '（等于 1 − T₂/T₁，达到卡诺极限）'}。
  <br><b>熵账：</b>热源熵变 −Q_in/T₁ = ${(-s.Qin / s.Th).toFixed(2)} J/K，冷源 +Q_out/T₂ = ${(s.Qout / s.Tc).toFixed(2)} J/K，合计 ΔS_宇宙 = ${s.dS.toFixed(2)} J/K${Math.abs(s.dS) < 0.02 ? '（可逆循环 = 0 ✓，因为吸放热都恰好发生在 T₁、T₂）' : ' &gt; 0（矩形循环与恒温热源换热时温差有限，是真正的不可逆耗散，所以 η 必低于卡诺）'}。绝热段 Q = 0 且可逆 ⇒ 熵不变，这是「绝热可逆 = 等熵」的直接含义。
  <br><b>易错对照：</b>自由膨胀是 Q = W = 0 ⇒ ΔU = 0（理想气体 T 不变）但不可逆、熵增，不能套 pV^γ = 常数；而等温膨胀 T 不变、对外做功全靠吸热，ΔS = nR ln(V₂/V₁) &gt; 0。`

export default {
  id: 'pvc',
  name: 'pV 图循环 · 吸放热分段与效率账本',
  brief: '顺时针正功；效率分母只算吸热段：卡诺 η=1−T₂/T₁ 是上限，矩形循环必低于它',
  params: [
    {k: 'cycle', label: '循环类型', val: 'carnot', opts: [
      {v: 'carnot', n: '卡诺循环（2 等温 + 2 绝热）'},
      {v: 'rect', n: '矩形循环（2 等压 + 2 等容）'}
    ]},
    {k: 'Th', label: 'T₁（高温侧）', min: 500, max: 1200, step: 10, val: 800, unit: 'K'},
    {k: 'Tc', label: 'T₂（低温侧，自动保持 < T₁−40）', min: 250, max: 500, step: 10, val: 300, unit: 'K'},
    {k: 'r', label: 'V₂/V₁（膨胀比）', min: 1.5, max: 4, step: 0.1, val: 2.5}
  ],
  tick(p, dt) { p._t += dt },
  calc, rows, note, draw
}
