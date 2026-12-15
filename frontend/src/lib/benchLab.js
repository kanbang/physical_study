// 仿真 20「相似三角形演示台」的画布绘制与几何核
//
// 母律（四种场景完全共用）：
//   小球 M 受三力：重力 mg（竖直向下 ∥ P→O）、绳拉力 T（沿 M→P ∥ MP）、
//   第三边 OM 的弹力（沿 O→M ∥ OM，均为“推”）。
//   静止 ⇒ 三力首尾相接闭合，力三角形与几何三角形 △MPO 同向相似：
//     T / MP = mg / h = F_om / OM = c = mg / h
//   OM 多长决定第三边力多大；OM 靠什么固定，只决定“它为什么不变”：
//     轻杆   两端铰接的二力杆，L 固定，受压推球；
//     圆弧槽 光滑圆弧槽（圆环），半径 L 固定，槽壁沿半径推球；
//     弹簧   压缩弹簧：F_s = k(L₀−L) 与 F_s = cL 联立 ⇒ L* = kL₀/(k+c)，与 φ 无关（自锁）；
//     支架   压缩弹簧 + 双杆支架 a、b（原题）：O 点再把 F_s 拆到 a、b 两杆，
//             N_a = F_s·cosφ/cosα（一直减小）
//             N_b = F_s·sin(α+φ)/cosα（先增后减，峰在 φ = 90°−α，峰值 F_s/cosα）
import {COL, frame, line, arrow, dot, plot, fmtNum} from './canvasUtils.js'

const rad = d => d * Math.PI / 180
const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
const INK = '#17223c', INK2 = '#4c5872', INK3 = '#6d7893', MUTE = '#8a95ad'
const PURPLE = '#7a4fc4'

export const MODES = {
  rod: {
    n: '轻杆（两端铰接 · 受压）', sym: 'N', gl: 'N（杆）', mem: '轻杆 L',
    leg: 'T : MP = mg : h = N : OM = c',
    c1: 'OM = L 固定 ⇒ 杆力 N = c·L 恒定',
    c2: 'T = c·MP：φ↑ ⇒ MP↓ ⇒ T 一直减小'
  },
  ring: {
    n: '光滑圆弧槽（半径 L）', sym: 'N', gl: 'N（槽）', mem: '槽半径 L',
    leg: 'T : MP = mg : h = N : OM = c',
    c1: 'OM = L 固定 ⇒ 槽法向 N = c·L 恒定',
    c2: '与 17 号圆环同律：T = c·MP 随 φ 减小'
  },
  spring: {
    n: '压缩弹簧（自锁）', sym: 'F_s', gl: 'F_s', mem: '弹簧',
    leg: 'T : MP = mg : h = F_s : OM = c',
    c1: '自锁 L* = kL₀/(k+mg/h)，与 φ 无关',
    c2: 'F_s = c·L* 恒定；T = c·MP 随 φ 减小'
  },
  bracket: {
    n: '压缩弹簧 + 双杆支架（原题）', sym: 'F_s', gl: 'F_s', mem: '弹簧',
    leg: 'T : MP = mg : h = F_s : OM = c',
    c1: 'N_a = F_s·cosφ/cosα（一直减小）',
    c2: 'N_b = F_s·sin(α+φ)/cosα（先增后减）'
  }
}

/* ---------- 基础绘制工具（兼容测试桩：不依赖 roundRect / measureText） ---------- */
function txt(ctx, t, x, y, color, size, align, weight) {
  ctx.save()
  ctx.fillStyle = color || INK2
  ctx.font = (weight ? weight + ' ' : '') + (size || 10) + 'px system-ui,"Microsoft YaHei",sans-serif'
  ctx.textAlign = align || 'left'
  ctx.fillText(t, x, y)
  ctx.restore()
}
function rrect(ctx, x, y, w, h, r) {
  const rr = Math.max(0, Math.min(r, w / 2, h / 2))
  ctx.beginPath()
  ctx.moveTo(x + rr, y)
  ctx.lineTo(x + w - rr, y); ctx.quadraticCurveTo(x + w, y, x + w, y + rr)
  ctx.lineTo(x + w, y + h - rr); ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h)
  ctx.lineTo(x + rr, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - rr)
  ctx.lineTo(x, y + rr); ctx.quadraticCurveTo(x, y, x + rr, y)
  ctx.closePath()
}
function zigzag(ctx, x1, y1, x2, y2, amp, n, color, lw) {
  const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1
  const ux = dx / len, uy = dy / len, nx = -uy, ny = ux
  ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineJoin = 'round'
  ctx.beginPath(); ctx.moveTo(x1, y1)
  for (let i = 1; i < n; i++) {
    const t = i / n, sg = (i % 2 ? 1 : -1)
    ctx.lineTo(x1 + dx * t + nx * amp * sg, y1 + dy * t + ny * amp * sg)
  }
  ctx.lineTo(x2, y2); ctx.stroke(); ctx.restore()
}
// 边的标签：沿边的法向、放在远离参考点（重心）的一侧，避免压在边线/内部
function edgeLabel(ctx, x1, y1, x2, y2, cx, cy, text, color, off, size, weight) {
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2
  let px = -(y2 - y1), py = (x2 - x1)
  const L = Math.hypot(px, py) || 1
  px /= L; py /= L
  if ((mx - cx) * px + (my - cy) * py < 0) { px = -px; py = -py }
  txt(ctx, text, mx + px * off, my + py * off + 3.3, color, size || 10.5, 'center', weight || 650)
}
// 白描边打底的箭头：重力竖直箭头会与竖直的杆/弹簧重合，白边让它始终读得出
function casingArrow(ctx, x1, y1, x2, y2, color, lw, head) {
  line(ctx, x1, y1, x2, y2, '#ffffff', (lw || 2) + 3)
  arrow(ctx, x1, y1, x2, y2, color, lw || 2, head || 6.5)
}

/* ---------- 几何与解析量 ---------- */
export function benchCalc(deg, p) {
  const mode = MODES[p.member] ? p.member : 'rod'
  const phi = clamp(Number(deg) || 0, 0, 89)
  const th = rad(phi)
  const mg = Math.max(0.5, Number(p.mg) || 10)
  const h = Math.max(0.2, Number(p.h) || 0.6)
  const alphaDeg = clamp(Number(p.alpha) || 53, 10, 80)
  const alpha = rad(alphaDeg)
  const c = mg / h                              // 相似比 mg/h，恒定
  const k = Math.max(1, Number(p.k) || 70)
  const L0 = Math.max(0.05, Number(p.L0) || 0.5)
  const Lrod = Math.max(0.05, Number(p.L) || 0.4)
  const isSpring = mode === 'spring' || mode === 'bracket'
  const Lm = isSpring ? (k * L0 / (k + c)) : Lrod   // 第三边 OM：定长或自锁
  const s = Math.sqrt(Lm * Lm + h * h - 2 * h * Lm * Math.sin(th))
  const T = c * s
  const Fm = c * Lm                             // 第三边力（杆力/槽法向/弹簧弹力）
  const ca = Math.cos(alpha)
  const Na = Fm * Math.cos(th) / ca
  const Nb = Fm * Math.sin(alpha + th) / ca
  return {
    mode, phi, th, h, mg, c, k, L0, alpha, alphaDeg, Lm, s, T,
    Fm, Fs: Fm, Na, Nb, ca,
    peak: 90 - alphaDeg,
    Mx: Lm * Math.cos(th), My: Lm * Math.sin(th)
  }
}

/* ---------- 画布分区 ---------- */
export function benchLayout(W, H, q) {
  const panelW = Math.max(236, Math.min(316, W * 0.355))
  const panelX = W - panelW - 12
  const leftW = panelX - 6
  const ox = Math.max(96, Math.min(140, leftW * 0.28))
  const reserve = q.mode === 'ring' ? q.Lm : 0.20   // O 下方留白：圆环半径 / 支架
  const scV = (H - 92) / (q.h + reserve)
  // 圆弧槽要整圈留在左侧区域（左右都不能出界）
  const scH = Math.min((leftW - ox - 36) / Math.max(q.Lm, 0.22),
                       q.mode === 'ring' ? (ox - 14) / Math.max(q.Lm, 0.1) : Infinity)
  const sc = Math.max(50, Math.min(scV, scH))
  const oy = H - 10 - reserve * sc
  const gy = oy + reserve * sc
  const Px = ox, Py = oy - q.h * sc
  const mx = ox + q.Mx * sc, my = oy - q.My * sc
  const py = 46, ph = H - 58, bx = panelX + 14, bw = panelW - 28
  return {panelW, panelX, leftW, ox, oy, gy, sc, Px, Py, mx, my, py, ph, bx, bw,
          X: x => ox + x * sc, Y: y => oy - y * sc}
}

/* ---------- 主绘制 ---------- */
export function drawBench(ctx, W, H, s, p) {
  frame(ctx, W, H)
  const q = benchCalc(s && s.phi !== undefined ? s.phi : p.phi, p)
  const G = benchLayout(W, H, q)
  const {ox, oy, gy, sc, Px, Py, mx, my, panelW, panelX, py, ph, bx, bw, leftW} = G
  const M = MODES[q.mode]
  const isRod = q.mode === 'rod'
  const isRing = q.mode === 'ring'
  const isSpring = q.mode === 'spring' || q.mode === 'bracket'
  const isBrk = q.mode === 'bracket'

  /* ============ 顶部标题 ============ */
  txt(ctx, '相似三角形演示台 · 力三角形 ∽ △MPO', 18, 22, INK, 13, 'left', 650)
  txt(ctx, M.n + ' · φ = ' + fmtNum(q.phi, 1) + '° · 拖小球或点「自动演示」', 18, 40, MUTE, 10.2)

  /* ============ 地面 / 支撑 ============ */
  let ax = 0, ay = 0, wallX = 0
  if (isBrk) {
    const tanA = Math.max(0.05, Math.tan(q.alpha))
    const wA = Math.max(0.06, Math.min(0.27, (ox - 26) / sc, (oy - 70) / (sc * tanA)))
    wallX = ox - wA * sc
    ax = wallX
    ay = oy - wA * tanA * sc
  }
  const floorX0 = isBrk ? wallX - 10 : 8
  line(ctx, floorX0, gy, leftW - 6, gy, '#c9d3e6', 2.2)
  for (let x = floorX0 + 8; x < leftW - 10; x += 14) line(ctx, x, gy, x - 6, gy + 6, '#dfe6f2', 1)

  // 固定支架：轻杆/弹簧用立柱托住轴 O；圆弧槽不画柱；支架模式画墙 + a、b 两杆
  if (isBrk) {
    const wTop = Math.min(ay - 16, gy - 90)
    line(ctx, wallX, wTop, wallX, gy, '#4c5872', 4.2)
    for (let yy = wTop + 8; yy < gy - 4; yy += 13) line(ctx, wallX, yy, wallX - 9, yy + 6, '#c3ccdc', 1.2)
    line(ctx, ox, oy, ax, ay, '#46526b', 4)
    line(ctx, ox, oy, ox, gy, '#46526b', 4)
    dot(ctx, ax, ay, 3.6, '#4c5872')
    dot(ctx, ox, gy, 3.6, '#4c5872')
  } else if (!isRing) {
    line(ctx, ox, oy, ox, gy, '#46526b', 4)
    line(ctx, ox - 10, gy, ox + 10, gy, '#4c5872', 3)
    dot(ctx, ox, gy, 3.2, '#4c5872')
  }

  // 定滑轮 P（支架 + 轮缘 + 轮轴）
  const rW = 9
  line(ctx, Px - 26, Py - 22, Px + 26, Py - 22, '#4c5872', 3)
  for (let i = 0; i < 6; i++) line(ctx, Px - 22 + i * 9, Py - 22, Px - 27 + i * 9, Py - 29, '#c3ccdc', 1)
  line(ctx, Px - rW - 2.5, Py - 22, Px - rW - 2.5, Py, '#7d889e', 1.6)
  line(ctx, Px + rW + 2.5, Py - 22, Px + rW + 2.5, Py, '#7d889e', 1.6)
  ctx.save(); ctx.fillStyle = '#fff'; ctx.strokeStyle = '#4c5872'; ctx.lineWidth = 2
  ctx.beginPath(); ctx.arc(Px, Py, rW, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore()
  dot(ctx, Px, Py, 2, '#4c5872')

  // 几何边 PO（高 h，红色虚线，对应重力边）
  line(ctx, ox, oy, Px, Py, '#dc9ea2', 1.3, [4, 4])

  /* ============ 第三边 OM：按模式切换画法 ============ */
  if (isRod) {
    line(ctx, ox, oy, mx, my, '#46526b', 4.4)
    dot(ctx, ox, oy, 3.4, '#46526b')
  } else if (isRing) {
    const R = q.Lm * sc
    ctx.save()
    ctx.strokeStyle = '#e6ebf3'; ctx.lineWidth = 7
    ctx.beginPath(); ctx.arc(ox, oy, R, 0, Math.PI * 2); ctx.stroke()
    ctx.strokeStyle = '#8b99b0'; ctx.lineWidth = 2.2
    ctx.beginPath(); ctx.arc(ox, oy, R, 0, Math.PI * 2); ctx.stroke()
    ctx.restore()
    dot(ctx, ox, oy, 3.4, '#46526b')
  } else {
    const len = Math.hypot(mx - ox, my - oy) || 1
    const amp = Math.min(8, Math.max(4, len * 0.055))
    zigzag(ctx, ox, oy, mx, my, amp, 10, COL.green, 2)
    dot(ctx, ox, oy, 3.4, '#46526b')
  }

  /* ============ 绳 M → 滑轮轮缘（切线）+ 包角弧 + 自由端 ============ */
  const dxPM = Px - mx, dyPM = Py - my
  const dMP = Math.hypot(dxPM, dyPM) || 1
  const uxR = dxPM / dMP, uyR = dyPM / dMP            // M→P
  const n1x = -uyR, n1y = uxR                        // 入绳切点径向（P→切点）
  const dOut = {x: -0.52, y: 0.854}                  // 自由端斜向下（远离小球一侧）
  const n2x = -dOut.y, n2y = dOut.x
  const T1x = Px + n1x * rW, T1y = Py + n1y * rW
  const T2x = Px + n2x * rW, T2y = Py + n2y * rW
  const th1 = Math.atan2(n1y, n1x), th2 = Math.atan2(n2y, n2x)
  let wrap = ((th1 - th2) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2)
  if (!(wrap > 0.05)) wrap = Math.PI * 2 - 0.05
  line(ctx, mx, my, T1x, T1y, COL.blue, 2)
  ctx.save(); ctx.strokeStyle = COL.blue; ctx.lineWidth = 2
  ctx.beginPath(); ctx.arc(Px, Py, rW, th1, th1 - wrap, true); ctx.stroke(); ctx.restore()
  const fEndX = T2x + dOut.x * 30, fEndY = T2y + dOut.y * 30
  arrow(ctx, T2x, T2y, fEndX, fEndY, COL.blue, 2, 6.5)
  txt(ctx, 'F = T', fEndX - 1, fEndY + 12, COL.blue, 9.3, 'center', 600)

  /* ============ 重力箭头（白描边） + 小球 ============ */
  const lenG = 18 + 14 * (q.mg / 20)
  casingArrow(ctx, mx, my, mx, my + lenG, COL.red, 2.2, 7)
  txt(ctx, 'mg', mx + 9, my + lenG + 3, COL.red, 10, 'left', 600)

  ctx.save(); ctx.fillStyle = '#fff2e4'; ctx.strokeStyle = COL.orange; ctx.lineWidth = 2.2
  ctx.beginPath(); ctx.arc(mx, my, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore()
  dot(ctx, mx, my, 2.5, COL.orange)
  if (s && (s.grab === 'm' || s.hover === 'm')) {
    ctx.save(); ctx.strokeStyle = COL.orange; ctx.lineWidth = 2
    ctx.setLineDash(s.grab === 'm' ? [] : [4, 3])
    ctx.beginPath(); ctx.arc(mx, my, 16, 0, Math.PI * 2); ctx.stroke(); ctx.restore()
  }

  /* ============ 装置标注 ============ */
  const cxD = (ox + Px + mx) / 3, cyD = (oy + Py + my) / 3
  txt(ctx, 'O', ox - 16, oy + 15, INK, 11, 'left', 600)
  txt(ctx, 'P', Px + 15, Py - 6, INK3, 10.5)
  txt(ctx, 'M', mx + 12, my + 4, INK, 11, 'left', 600)
  txt(ctx, 'h', ox - 7, (oy + Py) / 2 + 4, COL.red, 9.8, 'right', 600)
  edgeLabel(ctx, mx, my, Px, Py, cxD, cyD, 'T', COL.blue, 12, 10.5)
  edgeLabel(ctx, ox, oy, mx, my, cxD, cyD, M.mem, INK3, isSpring ? 18 : 15, isSpring ? 9.3 : 9.6, 600)
  if (isBrk) {
    const mxa = (ox + ax) / 2, mya = (oy + ay) / 2
    txt(ctx, 'a', mxa + Math.sin(q.alpha) * 13 + 2, mya - Math.cos(q.alpha) * 13 + 4, COL.orange, 10.5, 'left', 650)
    txt(ctx, 'b', ox + 8, (oy + gy) / 2 + 4, PURPLE, 10.5, 'left', 650)
    ctx.save(); ctx.strokeStyle = '#b9c5da'; ctx.lineWidth = 1.2
    ctx.beginPath(); ctx.arc(ox, oy, 24, Math.PI, Math.PI + q.alpha, false); ctx.stroke(); ctx.restore()
    const ta = Math.PI + q.alpha / 2
    txt(ctx, 'α', ox + Math.cos(ta) * 35, oy + Math.sin(ta) * 35 + 4, MUTE, 10, 'center')
  }

  /* ============ 右侧：讲解与规律卡 ============ */
  rrect(ctx, panelX, py, panelW, ph, 11)
  ctx.save(); ctx.fillStyle = '#fbfcff'; ctx.fill()
  ctx.strokeStyle = '#e8edf6'; ctx.lineWidth = 1; ctx.stroke(); ctx.restore()

  txt(ctx, '力三角形 ∽ 几何三角形 △MPO', bx, py + 17, INK, 11.5, 'left', 650)
  txt(ctx, 'c = mg/h = ' + fmtNum(q.c, 2) + ' N/m（相似比恒定）', bx, py + 31, MUTE, 9.6)

  const triTop = py + 40
  const triH = clamp(ph * 0.33, 64, 120)
  const triBottom = triTop + triH
  const capY = triBottom + 21
  const curveTop = capY + 10
  const cy2 = py + ph - 7, cy1 = cy2 - 13, legendY = cy1 - 14
  const curveH = Math.max(40, (legendY - 13) - curveTop)

  // ---- 几何三角形（顶点 O、P、M）与力三角形叠合 ----
  const triW = Math.max(80, bw - 96)
  const spanY = q.h
  const kTri = Math.min((triW - 28) / Math.max(q.Mx, 0.06 * q.h), (triH - 16) / spanY)
  const wUse = Math.max(0, q.Mx) * kTri, hUse = spanY * kTri
  const tx0 = bx + (triW - wUse) / 2
  const tyB = triTop + (triH - hUse) / 2 + hUse
  const SO = {x: tx0, y: tyB}
  const SP = {x: tx0, y: tyB - q.h * kTri}
  const SM = {x: tx0 + q.Mx * kTri, y: tyB - q.My * kTri}
  ctx.save(); ctx.strokeStyle = '#e9eef7'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.lineJoin = 'round'
  ctx.beginPath(); ctx.moveTo(SM.x, SM.y); ctx.lineTo(SP.x, SP.y); ctx.lineTo(SO.x, SO.y); ctx.closePath(); ctx.stroke(); ctx.restore()
  const tipLen = (a, b) => Math.hypot(b.x - a.x, b.y - a.y)
  const headOf = (a, b) => clamp(tipLen(a, b) * 0.32, 3, 6.8)
  arrow(ctx, SM.x, SM.y, SP.x, SP.y, COL.blue, 2.2, headOf(SM, SP))
  arrow(ctx, SP.x, SP.y, SO.x, SO.y, COL.red, 2.2, headOf(SP, SO))
  arrow(ctx, SO.x, SO.y, SM.x, SM.y, COL.green, 2.2, headOf(SO, SM))
  const cxs = (SO.x + SP.x + SM.x) / 3, cys = (SO.y + SP.y + SM.y) / 3
  edgeLabel(ctx, SM.x, SM.y, SP.x, SP.y, cxs, cys, 'T', COL.blue, 11, 10.5)
  edgeLabel(ctx, SP.x, SP.y, SO.x, SO.y, cxs, cys, 'mg', COL.red, 11, 10.5)
  edgeLabel(ctx, SO.x, SO.y, SM.x, SM.y, cxs, cys, M.sym, COL.green, 11, 10.2)

  // 实时三力数值（右列，与边同色）
  const vx = bx + bw, v1 = triTop + triH * 0.30, dv = Math.max(14, triH * 0.20)
  txt(ctx, 'T = ' + fmtNum(q.T, 2) + ' N', vx, v1, COL.blue, 9.8, 'right', 650)
  txt(ctx, 'mg = ' + fmtNum(q.mg, 2) + ' N', vx, v1 + dv, COL.red, 9.8, 'right', 650)
  txt(ctx, M.sym + ' = ' + fmtNum(q.Fm, 2) + ' N', vx, v1 + 2 * dv, COL.green, 9.8, 'right', 650)

  // 相似关系式
  txt(ctx, M.leg, bx + bw / 2, capY, INK3, 9.4, 'center', 600)

  // ---- 规律曲线：本模式涉及的各力随 φ 的走势 ----
  const Bc = {x: bx, y: curveTop, w: bw, h: curveH}
  const aT = [], aF = [], aNa = [], aNb = []
  let ymax = 1e-6
  for (let i = 0; i <= 60; i++) {
    const d = 89 * i / 60, qq = benchCalc(d, p)
    aT.push([d, qq.T]); aF.push([d, qq.Fm])
    ymax = Math.max(ymax, qq.T, qq.Fm)
    if (isBrk) {
      aNa.push([d, qq.Na]); aNb.push([d, qq.Nb])
      ymax = Math.max(ymax, qq.Na, qq.Nb)
    }
  }
  ymax *= 1.12
  const SER = [{pts: aT, c: COL.blue, lw: 2.1}, {pts: aF, c: COL.green, lw: 2}]
  if (isBrk) SER.push({pts: aNa, c: COL.orange, lw: 2}, {pts: aNb, c: PURPLE, lw: 2})
  // 横轴左右各留一点空：φ=0 的当前点不再压住 y 轴刻度文字
  plot(ctx, Bc, SER, -4, 93, 0, ymax, '', '')
  const PX = v => Bc.x + 6 + (v + 4) / 97 * (Bc.w - 12)
  const PY = v => Bc.y + Bc.h - 6 - v / ymax * (Bc.h - 12)
  if (isBrk && q.peak > 0 && q.peak < 89) {
    line(ctx, PX(q.peak), Bc.y + 4, PX(q.peak), Bc.y + Bc.h - 4, '#d9c8f0', 1.1, [3, 3])
  }
  dot(ctx, PX(q.phi), PY(q.T), 3.1, COL.blue)
  dot(ctx, PX(q.phi), PY(q.Fm), 2.8, COL.green)
  if (isBrk) {
    dot(ctx, PX(q.phi), PY(q.Na), 3.1, COL.orange)
    dot(ctx, PX(q.phi), PY(q.Nb), 3.1, PURPLE)
  }

  // 图例行：左曲线名，右提示
  let lx = bx + 2
  const items = [['T', COL.blue], [M.gl, COL.green]]
  if (isBrk) items.push(['N_a', COL.orange], ['N_b', PURPLE])
  for (const [nm, cc] of items) {
    dot(ctx, lx + 3, legendY - 3.2, 3.2, cc)
    txt(ctx, nm, lx + 9, legendY, INK2, 9.2)
    lx += 12 + nm.length * 5.9 + 9
  }
  txt(ctx, isBrk ? '峰 ' + fmtNum(q.peak, 0) + '°' : 'φ 0 → 90°', bx + bw, legendY, MUTE, 9.2, 'right')

  // 结论两行
  txt(ctx, M.c1, bx + bw / 2, cy1, INK2, 9.3, 'center', 600)
  txt(ctx, M.c2, bx + bw / 2, cy2, INK3, 9.3, 'center')
}
