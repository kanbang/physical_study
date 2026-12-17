/* 演示 · 刚体定轴摆动：能量法与相图
   细杆（绕一端）/ 圆环（绕边缘点）/ 圆盘（绕边缘点）：θ'' = −(g/ℓ_eff) sinθ，
   ℓ_eff = I/(m d)：杆 2L/3；圆环 2R；圆盘 3R/2。
   精确周期 T = 4K(k)/ω0，k = sin(θm/2)，ω0=√(g/ℓ_eff)；小角 T0=2π/ω0。
   相图：ω = ±ω0√(2(cosθ − cosθm))，分界线 ω = ±2ω0 cos(θ/2)。 */
import {COL, line, dot, label, agmK, rk4} from '../canvasUtils.js'
import {rad, deg, clamp, txt, ring, panel} from '../olympiadKit.js'

const G = 9.8
const SHAPES = {
  rod: {name: '匀质细杆（绕一端）', leff: 2 * 1.2 / 3},
  hoop: {name: '匀质圆环（绕边缘点）', leff: 2 * 1.2},
  disk: {name: '匀质圆盘（绕边缘点）', leff: 1.5 * 1.2}
}
const N = 240
const cache = new Map()

function integrate(shape, ampDeg) {
  const key = shape + ':' + ampDeg
  if (cache.has(key)) return cache.get(key)
  const w0 = Math.sqrt(G / SHAPES[shape].leff)
  const thm = rad(ampDeg), k = Math.sin(thm / 2)
  const T = 4 * agmK(k) / w0
  const dt = T / N
  let st = [thm, 0], th = [thm], om = [0]
  const f = s => [s[1], -(w0 * w0) * Math.sin(s[0])]
  for (let i = 0; i < N; i++) {
    st = rk4(f, st, dt)
    th.push(st[0]); om.push(st[1])
  }
  const out = {T, T0: 2 * Math.PI / w0, w0, th, om}
  cache.set(key, out)
  return out
}

const calc = p => {
  const shape = SHAPES[p.shape] ? p.shape : 'rod'
  const sh = SHAPES[shape]
  const ampDeg = Math.max(2, p.amp)
  const {T, T0, w0, th, om} = integrate(shape, ampDeg)
  const t = ((p._t % T) + T) % T
  const u = t / T * N, i = Math.min(N - 1, Math.floor(u)), f = u - i
  const theta = th[i] * (1 - f) + th[i + 1] * f
  const omega = om[i] * (1 - f) + om[i + 1] * f
  const thm = rad(ampDeg)
  const E = 1 - Math.cos(thm)                 // 总能 / (mgℓ)
  const ke = 0.5 * (omega / w0) ** 2
  return {shape, sh, ampDeg, T, T0, w0, theta, omega, thm, E, ke, frac: T / T0,
    tArr: th, oArr: om, N, phase: u}
}

const geom = (W, H) => {
  const sc = Math.min((H - 150) / (2 * 1.2 * 1.15), (W * 0.33) / 2.4)
  return {px: W * 0.235, py: 72, sc, L: 1.2 * sc}
}

const draw = (ctx, W, H, s, p) => {
  ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H)
  const {px, py, sc, L} = geom(W, H)

  // 天花板
  ctx.save()
  ctx.strokeStyle = '#8a95ad'; ctx.lineWidth = 2
  ctx.beginPath(); ctx.moveTo(px - 46, py); ctx.lineTo(px + 46, py); ctx.stroke()
  ctx.strokeStyle = '#c8d2e6'; ctx.lineWidth = 1.2
  for (let i = -42; i <= 42; i += 8) { ctx.beginPath(); ctx.moveTo(px + i, py); ctx.lineTo(px + i - 6, py - 8); ctx.stroke() }
  ctx.restore()

  const ex = Math.sin(s.theta), ey = Math.cos(s.theta) // 从悬点指向质心方向（canvas：y 向下）
  const cx0 = px + L * ex, cy0 = py + L * ey

  // 摆幅虚线弧
  ctx.save()
  ctx.strokeStyle = '#dfe7fb'; ctx.lineWidth = 1.3; ctx.setLineDash([5, 5])
  const rr = Math.min(92, L * 1.08)
  ctx.beginPath(); ctx.arc(px, py, rr, Math.PI / 2 - s.thm, Math.PI / 2 + s.thm); ctx.stroke()
  ctx.restore()
  // 竖直参考线
  line(ctx, px, py, px, py + L * 1.18, '#e8edf6', 1.2, [4, 4])

  if (s.shape === 'rod') {
    ctx.save(); ctx.lineCap = 'round'
    line(ctx, px, py, cx0, cy0, '#fff', 8)
    line(ctx, px, py, cx0, cy0, COL.blue, 4)
    ctx.restore()
    dot(ctx, cx0, cy0, 4, COL.blue)
    label(ctx, '质心', cx0 + 8, cy0 + 14, '#6d7893', 10)
  } else if (s.shape === 'hoop') {
    ctx.save()
    ctx.strokeStyle = '#dbe4f7'; ctx.lineWidth = 7
    ctx.beginPath(); ctx.arc(cx0, cy0, L, 0, Math.PI * 2); ctx.stroke()
    ctx.strokeStyle = COL.blue; ctx.lineWidth = 3
    ctx.beginPath(); ctx.arc(cx0, cy0, L, 0, Math.PI * 2); ctx.stroke()
    ctx.restore()
    dot(ctx, cx0, cy0, 3.5, COL.blue)
    label(ctx, '质心', cx0 + 7, cy0 + 4, '#6d7893', 10)
  } else {
    ctx.save()
    ctx.fillStyle = 'rgba(47,86,204,.12)'; ctx.strokeStyle = COL.blue; ctx.lineWidth = 3
    ctx.beginPath(); ctx.arc(cx0, cy0, L * 0.86, 0, Math.PI * 2); ctx.fill(); ctx.stroke()
    ctx.restore()
    dot(ctx, cx0, cy0, 3.5, COL.blue)
    label(ctx, '质心', cx0 + 7, cy0 + 4, '#6d7893', 10)
  }

  // 悬点 & 摆角弧
  ring(ctx, px, py, 5, '#4c5872', 2)
  ctx.save(); ctx.strokeStyle = '#d97633'; ctx.lineWidth = 1.5
  const aA = Math.PI / 2 - s.theta; ctx.beginPath(); ctx.arc(px, py, 26, Math.min(aA, Math.PI / 2), Math.max(aA, Math.PI / 2), false); ctx.stroke(); ctx.restore()
  txt(ctx, 'θ', px + 14 * Math.sin(s.theta / 2) + 4, py + 30 * Math.cos(s.theta / 2), {c: '#d97633', size: 11})
  txt(ctx, s.sh.name, 18, 24, {c: '#4c5872', size: 11.5, bold: true})
  txt(ctx, 'ℓ_eff = I/(md) = ' + s.sh.leff.toFixed(2) + ' m', 18, H - 16, {c: '#8a95ad', size: 10.5})
  txt(ctx, '当前：θ=' + deg(s.theta).toFixed(1) + '°，ω=' + s.omega.toFixed(2) + ' rad/s', 18, 42, {c: '#8a95ad', size: 10.5})
  // 能量条
  const bw = 110, bx = 18, by = H - 46
  txt(ctx, '动能占比 ' + (s.ke / s.E * 100).toFixed(0) + '%', bx, by - 8, {c: '#6d7893', size: 10})
  ctx.save()
  ctx.fillStyle = '#eef2f9'; ctx.fillRect(bx, by, bw, 8)
  ctx.fillStyle = COL.green; ctx.fillRect(bx, by, clamp(s.ke / s.E, 0, 1) * bw, 8)
  ctx.restore()

  // 相图
  const B = {x: W * 0.52, y: 44, w: Math.max(140, W * 0.44), h: Math.max(160, H - 104)}
  panel(ctx, B.x, B.y, B.w, B.h)
  const thmS = s.thm
  const wcur = Math.sqrt(2 * (1 - Math.cos(thmS)))
  const ymaxN = clamp(1.35 * wcur, 0.9, 2.6)
  const X = a => B.x + 8 + (a + Math.PI) / (2 * Math.PI) * (B.w - 16)
  const Y = w => B.y + B.h / 2 - (w / ymaxN) * (B.h / 2 - 12)
  ctx.save()
  ctx.beginPath(); ctx.rect(B.x + 3, B.y + 3, B.w - 6, B.h - 6); ctx.clip()
  // 网格
  for (const a of [-180, -90, 0, 90, 180]) {
    line(ctx, X(rad(a)), B.y + 6, X(rad(a)), B.y + B.h - 6, a === 0 ? '#e3e9f3' : '#f1f5fb', 1)
  }
  line(ctx, B.x + 6, Y(0), B.x + B.w - 6, Y(0), '#e3e9f3', 1)
  // 一组能量轨道
  for (const amp of [20, 50, 85, 120, 155]) {
    const tm = rad(amp)
    for (const sg of [1, -1]) {
      ctx.beginPath()
      let started = false
      for (let d = -amp; d <= amp; d += 2) {
        const t = rad(d), w = sg * Math.sqrt(Math.max(0, 2 * (Math.cos(t) - Math.cos(tm))))
        const px2 = X(t), py2 = Y(w)
        started ? ctx.lineTo(px2, py2) : ctx.moveTo(px2, py2)
        started = true
      }
      ctx.strokeStyle = '#e3e9f3'; ctx.lineWidth = 1.3; ctx.stroke()
    }
  }
  // 分界线 ω=±2ω0 cos(θ/2)
  for (const sg of [1, -1]) {
    ctx.beginPath()
    for (let d = -180; d <= 180; d += 3) {
      const t = rad(d), w = sg * 2 * Math.cos(t / 2)
      const px2 = X(t), py2 = Y(w)
      d === -180 ? ctx.moveTo(px2, py2) : ctx.lineTo(px2, py2)
    }
    ctx.strokeStyle = '#f0c9a8'; ctx.lineWidth = 1.5; ctx.setLineDash([5, 4]); ctx.stroke(); ctx.setLineDash([])
  }
  // 当前轨道
  for (const sg of [1, -1]) {
    ctx.beginPath()
    let started = false
    for (let d = -s.ampDeg; d <= s.ampDeg; d += 1.5) {
      const t = rad(d), w = sg * Math.sqrt(Math.max(0, 2 * (Math.cos(t) - Math.cos(thmS))))
      const px2 = X(t), py2 = Y(w)
      started ? ctx.lineTo(px2, py2) : ctx.moveTo(px2, py2)
      started = true
    }
    ctx.strokeStyle = '#9fb7ef'; ctx.lineWidth = 2; ctx.stroke()
  }
  // 拖尾 + 当前点
  const iNow = Math.floor(s.phase)
  for (let j = 22; j >= 1; j--) {
    const idx = iNow - j + 1
    if (idx < 0) continue
    ctx.fillStyle = `rgba(217,118,51,${0.05 + 0.022 * (22 - j)})`
    ctx.beginPath(); ctx.arc(X(s.tArr[idx]), Y(s.oArr[idx] / s.w0), 2.6, 0, Math.PI * 2); ctx.fill()
  }
  const cx2 = X(s.theta), cy2 = Y(s.omega / s.w0)
  dot(ctx, cx2, cy2, 9, 'rgba(217,118,51,.18)')
  dot(ctx, cx2, cy2, 5, '#d97633')
  ctx.restore()
  // 标注
  txt(ctx, '相图：横轴 θ，纵轴 ω/ω₀', B.x + 4, B.y - 8, {c: '#8a95ad', size: 10})
  for (const a of [-180, -90, 0, 90, 180]) txt(ctx, a + '°', X(rad(a)), B.y + B.h + 14, {c: '#98a3b8', size: 9.5, align: 'center'})
  txt(ctx, '+' + ymaxN.toFixed(1), B.x + 4, B.y + 15, {c: '#a2abc0', size: 9})
  txt(ctx, '分界线', B.x + B.w - 42, Y(2 * 0.72), {c: '#c98a55', size: 9.5})
  txt(ctx, 'T/T₀ = ' + s.frac.toFixed(4), B.x + B.w - 8, B.y + 15, {c: COL.blue, size: 11, align: 'right', bold: true})
}

export default {
  id: 'rigidPend',
  name: '刚体摆动 · 能量法与相图',
  brief: '细杆/圆环/圆盘绕定点摆动：精确周期 T=4K(k)/ω0 随振幅变大；相图上轨道被分界线限制',
  params: [
    {k: 'shape', label: '刚体形状', val: 'rod', opts: [{v: 'rod', n: '细杆（绕一端）'}, {v: 'hoop', n: '圆环（绕边缘点）'}, {v: 'disk', n: '圆盘（绕边缘点）'}]},
    {k: 'amp', label: '释放角 θm', min: 5, max: 170, step: 1, val: 50, unit: '°'}
  ],
  tick(p, dt) { p._t += dt },
  calc,
  rows(s) {
    return [
      ['形状 / 等效摆长 ℓ_eff', s.sh.name + ' / ' + s.sh.leff.toFixed(3) + ' m'],
      ['小角周期 T₀ = 2π√(ℓ/g)', s.T0.toFixed(4) + ' s'],
      ['精确周期 T = 4K(sin(θm/2))/ω₀', s.T.toFixed(4) + ' s'],
      ['周期比 T / T₀', s.frac.toFixed(4) + '（振幅越大周期越长）'],
      ['当前摆角 θ', deg(s.theta).toFixed(2) + '°'],
      ['当前角速度 ω', s.omega.toFixed(3) + ' rad/s'],
      ['动能 / 总机械能', (s.ke / s.E * 100).toFixed(1) + '%'],
      ['总能 / (mgℓ) = 1−cosθm', s.E.toFixed(4)]
    ]
  },
  note(s) {
    return `<b>单自由度能量法：</b>T+U = ½Iθ̇² + mgd(1−cosθ) = 恒定；对时间求导得 Iθ̈ = −mgd sinθ ⇒ θ̈ = −(g/ℓ_eff) sinθ。周期要用椭圆积分：<b>T = (2/π)K(sin(θm/2))·T₀</b>（演示里的 T 与竖式曲线按 RK4 数值积分逐点闭合）。
    <br><b>相图怎么看：</b>闭合轨道 = 来回摆动；最外侧虚线圈是<b>分界线</b>（恰好摆到最高点的临界，周期→∞）；分界线外侧是「转圈」运动。振幅越大，轨道越贴近分界线，周期比 T/T₀=${s.frac.toFixed(3)} 越大。
    <br><b>易错提醒：</b>周期与质量无关，但取决于<b>刚体的质量分布</b>——换成等半径圆环，ℓ_eff 从 2L/3 变成 2R，周期立刻不同。`
  },
  draw
}
