// 仿真 14/16 共用画布：相似三角形的「分步讲解」渲染器
//
// 设计原则：一步只讲一件事。
//   左侧始终是同一套装置，当前步骤相关的部分高亮、其余淡出；
//   右侧是「讲解卡」：① 装置 ② 小球（力三角形相似） ③ 弹簧自锁 ④ O 点受力 ⑤ 规律与答案。
//   讲解卡顶部标签可点击（tabAt），也可用参数区「讲解步骤」下拉切换。
// 画法纪律：竖直正视；杆/绳力方向即对 O 点的真实受力方向（a 沿 a 杆延长线向右下、b 竖直向上），
// 不再把 a、b 的箭头画反；文字做减法，数值主要放在讲解卡与下方读数区。
import {COL, frame, line, arrow, label, dot, plot, fmtNum} from './canvasUtils.js'

const rad = d => d * Math.PI / 180
const PURPLE = '#7a4fc4'
const INK = '#17223c', INK2 = '#4c5872', INK3 = '#6d7893', MUTE = '#8a95ad'

export const STEP_TABS = [
  {k: '1', n: '①装置'},
  {k: '2', n: '②小球'},
  {k: '3', n: '③自锁'},
  {k: '4', n: '④O点'},
  {k: '5', n: '⑤规律'}
]

/* ---------- 基础绘制工具（全部兼容测试桩 mockCtx：不依赖 roundRect / measureText） ---------- */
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
function txt(ctx, t, x, y, color, size, align, weight) {
  ctx.save()
  ctx.fillStyle = color || INK2
  ctx.font = (weight ? weight + ' ' : '') + (size || 11) + 'px system-ui,"Microsoft YaHei",sans-serif'
  ctx.textAlign = align || 'left'
  ctx.fillText(t, x, y)
  ctx.restore()
}
function mat(ctx, t, x, y, color, size, align) {
  ctx.save()
  ctx.fillStyle = color || INK
  ctx.font = 'italic ' + (size || 12) + 'px Georgia,"Times New Roman",serif'
  ctx.textAlign = align || 'left'
  ctx.fillText(t, x, y)
  ctx.restore()
}
function withA(ctx, a, fn) {
  if (!(a > 0.02)) return
  ctx.save(); ctx.globalAlpha = Math.min(1, a)
  try { fn() } finally { ctx.restore() }
}
function textW(ctx, t, size) {
  ctx.save(); ctx.font = size + 'px system-ui'
  const m = ctx.measureText ? ctx.measureText(t) : null
  ctx.restore()
  return (m && isFinite(m.width) && m.width > 0) ? m.width : t.length * size * 0.62
}
function chip(ctx, t, x, y, color, size, align) {
  const fs = size || 10
  const w = textW(ctx, t, fs)
  const x0 = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x
  rrect(ctx, x0 - 4, y - fs - 2.5, w + 8, fs + 6.5, 4)
  ctx.save(); ctx.fillStyle = 'rgba(255,255,255,.93)'; ctx.fill()
  ctx.strokeStyle = '#e6ecf7'; ctx.lineWidth = 0.8; ctx.stroke(); ctx.restore()
  txt(ctx, t, x0, y, color || INK2, fs, 'left')
  return w
}

/* ---------- 画布分区与几何 ---------- */
export function layout(W, H, p) {
  const panelW = Math.max(236, Math.min(316, W * 0.355))
  const panelX = W - panelW - 12
  const leftW = panelX - 6
  const ox = Math.max(92, Math.min(132, leftW * 0.235))
  const topSafe = 50
  const hh = Math.max(0.30, (Number(p.h) || 0.6) + 0.20)
  const scV = (H - topSafe - 38) / hh
  const scH = (leftW - ox - 60) / Math.max(0.2, Number(p.L) || 0.4)
  const sc = Math.max(70, Math.min(scV, scH))
  const oy = H - 10 - 0.20 * sc
  const gy = oy + 0.20 * sc
  const py = 46, ph = H - 58
  const bx = panelX + 14, bw = panelW - 28
  return {panelW, panelX, leftW, ox, oy, sc, gy, py, ph, bx, bw, X: x => ox + x * sc, Y: y => oy - y * sc}
}
export function tabRects(W, H) {
  const panelW = Math.max(236, Math.min(316, W * 0.355))
  const panelX = W - panelW - 12
  const py = 46
  const x0 = panelX + 10, y0 = py + 8, tw = (panelW - 20 - 16) / 5, th = 22
  return STEP_TABS.map((t, i) => ({k: t.k, n: t.n, x: x0 + i * (tw + 4), y: y0, w: tw, h: th}))
}
export function tabAt(W, H, x, y) {
  for (const r of tabRects(W, H)) {
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return r.k
  }
  return null
}

/* ---------- 主绘制 ---------- */
export function drawTriLab(ctx, W, H, s, p, mode, calc) {
  frame(ctx, W, H)
  const G = layout(W, H, p)
  const {ox, oy, sc, gy, panelX, panelW, py, ph, bx, bw, leftW} = G
  const X = G.X, Y = G.Y
  const isRod = mode === 'rod'
  const step = ['1', '2', '3', '4', '5'].includes(String(p.step)) ? String(p.step) : '1'
  const alpha = rad(Number(p.alpha) || 53)
  const phi = rad(Number(s.phi) || 0)
  const Lm = Number(p.L) || 0.4, hm = Number(p.h) || 0.6, mg = Number(p.mg) || 10
  const mx = X(s.Mx), my = Y(s.My)
  const Px = ox, Py = Y(hm), rW = 9
  const VA = isRod ? s.Na : s.Ta
  const VB = isRod ? s.Nb : s.Tb
  const LA = isRod ? 'N_a' : 'T_a', LB = isRod ? 'N_b' : 'T_b'
  const cA = COL.orange, cB = PURPLE
  const Fs = s.Fs

  // 支撑位置：轻杆版 a 杆上锚在左上方墙上；轻绳版绳 a 锚在 O 右下方地面
  let ax, ay, wallX = 0
  if (isRod) {
    const tanA = Math.max(0.05, Math.tan(alpha))
    const wA = Math.max(0.08, Math.min(0.27, (ox - 20) / sc, (oy - 64) / (sc * tanA)))
    wallX = ox - wA * sc
    ax = wallX; ay = oy - wA * tanA * sc
  } else {
    const dA = Math.max(0.10, Math.min(0.42,
      (leftW - 14 - ox) / (sc * Math.cos(alpha)),
      (gy - 6 - oy) / (sc * Math.sin(alpha))))
    ax = ox + dA * Math.cos(alpha) * sc
    ay = oy + dA * Math.sin(alpha) * sc
  }

  /* ============ 顶部标题 ============ */
  txt(ctx, isRod ? '相似三角形 · 轻杆—弹簧—定滑轮（分步讲解）' : '相似三角形 · 绳—弹簧—定滑轮（拉力版 · 分步讲解）',
    18, 22, INK, 13, 'left', 650)
  txt(ctx, 'φ = ' + fmtNum(s.phi, 1) + '°   ·   拖橙色小球 或 点「自动演示」', 18, 40, MUTE, 10.5)

  /* ============ 左侧装置（按步骤调亮/淡出） ============ */
  const dim = step === '2' ? 0.28 : step === '3' ? 0.26 : step === '4' ? 0.34 : 1
  const supA = step === '4' ? 0.9 : (step === '2' || step === '3') ? Math.max(0.22, dim) : 1

  // 地面
  withA(ctx, Math.max(0.28, dim), () => {
    line(ctx, (isRod ? wallX - 12 : 12), gy, leftW - 2, gy, '#c9d3e6', 2.2)
    for (let x = (isRod ? wallX - 2 : 20); x < leftW - 8; x += 14) line(ctx, x, gy, x - 6, gy + 6, '#dfe6f2', 1)
  })

  // 支撑：墙 + 两杆 / 两绳
  withA(ctx, supA, () => {
    if (isRod) {
      const wTop = Math.min(ay - 16, gy - 90)
      line(ctx, wallX, wTop, wallX, gy, '#4c5872', 4.2)
      for (let y = wTop + 8; y < gy - 4; y += 13) line(ctx, wallX, y, wallX - 9, y + 6, '#c3ccdc', 1.2)
      line(ctx, ox, oy, ax, ay, '#46526b', 4)
      line(ctx, ox, oy, ox, gy, '#46526b', 4)
      dot(ctx, ax, ay, 3.4, '#4c5872'); dot(ctx, ox, gy, 3.4, '#4c5872')
    } else {
      // 绳 b：O 竖直向上（被滑轮遮住一段，绕到支架后方）
      line(ctx, ox, oy, ox, Py - 20, cB, 2.2)
      // 绳 a：O 斜向右下到锚点
      line(ctx, ox, oy, ax, ay, cA, 2.2)
      line(ctx, ax - 9, ay, ax + 9, ay, '#4c5872', 2.6)
      for (let i = 0; i < 4; i++) line(ctx, ax - 7 + i * 5, ay, ax - 11 + i * 5, ay + 6, '#9aa6bd', 1)
      dot(ctx, ax, ay, 3, '#4c5872')
    }
  })

  // 滑轮 + 支架
  const pulA = step === '1' || step === '5' ? 1 : step === '2' ? 0.75 : 0.45
  withA(ctx, pulA, () => {
    line(ctx, Px - 26, Py - 22, Px + 26, Py - 22, '#4c5872', 3)
    for (let i = 0; i < 6; i++) line(ctx, Px - 22 + i * 9, Py - 22, Px - 27 + i * 9, Py - 29, '#c3ccdc', 1)
    line(ctx, Px - rW - 2.5, Py - 22, Px - rW - 2.5, Py, '#7d889e', 1.6)
    line(ctx, Px + rW + 2.5, Py - 22, Px + rW + 2.5, Py, '#7d889e', 1.6)
    ctx.save(); ctx.fillStyle = '#fff'; ctx.strokeStyle = '#4c5872'; ctx.lineWidth = 2
    ctx.beginPath(); ctx.arc(Px, Py, rW, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore()
    dot(ctx, Px, Py, 2, '#4c5872')
  })

  // 细绳 M → P（过轮缘）+ 自由端拉力 F
  const dMP = Math.hypot(Px - mx, Py - my) || 1
  const uxS = (Px - mx) / dMP, uyS = (Py - my) / dMP
  const strA = step === '2' ? 1 : step === '3' ? 0.35 : step === '4' ? 0.22 : 1
  withA(ctx, strA, () => {
    const ex = Px - uxS * rW, ey = Py - uyS * rW
    line(ctx, mx, my, ex, ey, COL.blue, 2)
    const exit = [-0.52, 0.854]
    const a1 = Math.atan2(ey - Py, ex - Px), a2 = Math.atan2(exit[1], exit[0])
    ctx.save(); ctx.strokeStyle = COL.blue; ctx.lineWidth = 2; ctx.beginPath()
    ctx.arc(Px, Py, rW, a1, a2 - Math.PI * 2, true); ctx.stroke(); ctx.restore()
    const s1x = Px + exit[0] * rW, s1y = Py + exit[1] * rW
    const f2x = s1x + exit[0] * 34, f2y = s1y + exit[1] * 34
    arrow(ctx, s1x, s1y, f2x, f2y, COL.blue, 2, 6)
    if (step === '1' || step === '5') txt(ctx, 'F = T', f2x - 3, f2y + 15, COL.blue, 10.5, 'center')
  })

  // 弹簧 O → M
  const sprA = step === '4' ? 0.5 : 1
  withA(ctx, sprA, () => {
    const dx = mx - ox, dy = my - oy, len = Math.hypot(dx, dy) || 1
    const ux = dx / len, uy = dy / len, nx = -uy, ny = ux
    const amp = Math.min(8, Math.max(4, len * 0.055))
    ctx.save(); ctx.strokeStyle = COL.green; ctx.lineWidth = 2; ctx.lineJoin = 'round'
    ctx.beginPath(); ctx.moveTo(ox, oy)
    const n = 10
    for (let i = 1; i < n; i++) {
      const t = i / n, sg = (i % 2 ? 1 : -1)
      ctx.lineTo(ox + dx * t + nx * amp * sg, oy + dy * t + ny * amp * sg)
    }
    ctx.lineTo(mx, my); ctx.stroke(); ctx.restore()
  })

  // 小球 M
  const ballA = step === '4' ? 0.35 : 1
  withA(ctx, ballA, () => {
    ctx.save(); ctx.fillStyle = '#fff2e4'; ctx.strokeStyle = COL.orange; ctx.lineWidth = 2.2
    ctx.beginPath(); ctx.arc(mx, my, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore()
    dot(ctx, mx, my, 2.5, COL.orange)
  })
  if (s.grab === 'm' || s.hover === 'm') {
    ctx.save(); ctx.strokeStyle = COL.orange; ctx.lineWidth = 2
    ctx.setLineDash(s.grab === 'm' ? [] : [4, 3])
    ctx.beginPath(); ctx.arc(mx, my, 16, 0, Math.PI * 2); ctx.stroke(); ctx.restore()
  }

  /* ============ 装置上的基础标注（分步骤做减法） ============ */
  const labelO = () => {
    if (step === '4') {
      ctx.save(); ctx.strokeStyle = '#2f56cc'; ctx.lineWidth = 1.6; ctx.globalAlpha = .55
      ctx.beginPath(); ctx.arc(ox, oy, 11, 0, Math.PI * 2); ctx.stroke(); ctx.restore()
      dot(ctx, ox, oy, 4.5, '#2f56cc')
      txt(ctx, 'O', ox - 16, oy + 16, INK, 12.5, 'left', 650)
    } else if (step === '1' || step === '2' || step === '3' || step === '5') {
      dot(ctx, ox, oy, 4, '#17223c')
      txt(ctx, 'O', ox - 15, oy + 16, INK, 12, 'left', 600)
    }
  }
  const labelP = () => { if (step === '1' || step === '2' || step === '5') txt(ctx, 'P', Px + 14, Py - 11, INK3, 11) }
  const labelM = () => {
    // 第 ② 步小球旁围着三力箭头与 F_s 标签，M 字会压叠 ⇒ 此步不标（讲解卡已写明“隔离小球 M”）
    if (step === '1' || step === '3' || step === '5') txt(ctx, 'M', mx + 14, my + 5, INK, 12, 'left', 600)
  }
  const labelAB = (a) => {
    if (!a) return
    withA(ctx, a, () => {
      if (isRod) {
        const mxa = (ox + ax) / 2, mya = (oy + ay) / 2
        txt(ctx, 'a', mxa + Math.sin(alpha) * 12 + 2, mya - Math.cos(alpha) * 12 + 4, cA, 11.5, 'left', 650)
        txt(ctx, 'b', ox + 9, (oy + gy) / 2 + 4, cB, 11.5, 'left', 650)
      } else {
        const mxa = (ox + ax) / 2, mya = (oy + ay) / 2
        txt(ctx, 'a', mxa + Math.sin(alpha) * 13 + 2, mya - Math.cos(alpha) * 13 + 4, cA, 11.5, 'left', 650)
        txt(ctx, 'b', ox - 9, (oy + Py - 20) / 2 + 4, cB, 11.5, 'right', 650)
      }
    })
  }
  const arcAlpha = (r, a) => {
    // 在 O 点标出 a 杆/绳与水平方向的夹角 α
    ctx.save(); ctx.strokeStyle = '#b9c5da'; ctx.lineWidth = 1.2
    ctx.beginPath()
    if (isRod) ctx.arc(ox, oy, r, Math.PI, Math.PI + alpha, false)
    else ctx.arc(ox, oy, r, 0, alpha, false)
    ctx.stroke(); ctx.restore()
    const t = isRod ? Math.PI + alpha / 2 : alpha / 2
    txt(ctx, 'α', ox + Math.cos(t) * (r + 11), oy + Math.sin(t) * (r + 11) + 4, MUTE, 10.5, 'round')
  }
  const labelHL = (a) => {
    if (!a) return
    withA(ctx, a, () => {
      // h
      if (isRod) line(ctx, ox, oy, ox, Py, '#c9d3e6', 1.2, [4, 4])
      const hmy = (oy + Py) / 2
      if (isRod) txt(ctx, 'h = ' + fmtNum(hm, 2) + ' m', ox - 8, hmy + 4, MUTE, 10, 'right')
      else txt(ctx, 'h = ' + fmtNum(hm, 2) + ' m', ox + 9, hmy + 4, MUTE, 10, 'left')
      // L
      const lmx = (ox + mx) / 2, lmy = (oy + my) / 2
      txt(ctx, 'L = ' + fmtNum(Lm, 2) + ' m', lmx + Math.sin(phi) * 18 + 4, lmy + Math.cos(phi) * 18 + 4, COL.green, 10, 'center')
    })
  }

  labelO(); labelP(); labelM()

  /* ============ 分步骤高亮与讲解 ============ */
  if (step === '1') {
    labelAB(1)
    labelHL(1)
    arcAlpha(isRod ? 30 : 26)
  } else if (step === '2') {
    // 三条边：MP 蓝（绳）、PO 红（虚线高 h）、OM 绿（弹簧）—— 对应三个力
    line(ctx, ox, oy, ox, Py, COL.red, 2.2, [5, 4])
    withA(ctx, 0.95, () => {
      const midSx = (mx + Px) / 2, midSy = (my + Py) / 2
      txt(ctx, 's', midSx - uyS * 14 + 4, midSy + uxS * 14 + 4, COL.blue, 11.5, 'center', 650)
      txt(ctx, 'h', ox - 9, (oy + Py) / 2 + 4, COL.red, 11.5, 'right', 650)
      const lmx = (ox + mx) / 2, lmy = (oy + my) / 2
      txt(ctx, 'L', lmx + Math.sin(phi) * 15 + 4, lmy + Math.cos(phi) * 15 + 4, COL.green, 11.5, 'center', 650)
    })
    // 小球 M 处三力（同一比例尺）
    const kf = Math.min(5, 46 / Math.max(mg, Fs || 0, s.T || 0, 1))
    const lenT = Math.max(0, Math.min(kf * s.T, dMP - 12))
    const lenG = Math.max(0, Math.min(kf * mg, gy - my - 8))
    const lenFs = Math.max(0, Math.min(kf * Fs, Lm * sc - 12))
    if (lenT > 4) {
      const tx = mx + uxS * lenT, ty = my + uyS * lenT
      arrow(ctx, mx, my, tx, ty, COL.blue, 2.2, 7)
      txt(ctx, 'T', tx + (-uyS) * 11, ty + uxS * 11 + 4, COL.blue, 11, 'center', 650)
    }
    if (lenG > 4) {
      const gx = mx, gyy = my + lenG
      arrow(ctx, mx, my, gx, gyy, COL.red, 2.2, 7)
      txt(ctx, 'mg', gx + 12, gyy + 2, COL.red, 11, 'center', 650)
    }
    if (lenFs > 4) {
      const fx = mx + Math.cos(phi) * lenFs, fy = my - Math.sin(phi) * lenFs
      arrow(ctx, mx, my, fx, fy, COL.green, 2.2, 7)
      txt(ctx, 'F_s', fx + Math.sin(phi) * 14, fy + Math.cos(phi) * 14 + 3, COL.green, 11, 'center', 650)
    }
  } else if (step === '3') {
    // 圆弧轨迹 + 初位置虚影 + 弹簧定长
    ctx.save(); ctx.strokeStyle = '#b9c5da'; ctx.lineWidth = 1.4; ctx.setLineDash([5, 5])
    ctx.beginPath(); ctx.arc(ox, oy, Lm * sc, -rad(89), 0, false); ctx.stroke(); ctx.restore()
    const m0x = X(Lm), m0y = oy
    ctx.save(); ctx.fillStyle = '#fff'; ctx.strokeStyle = '#aab6cc'; ctx.lineWidth = 1.6; ctx.setLineDash([3, 2])
    ctx.beginPath(); ctx.arc(m0x, m0y, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore()
    txt(ctx, 'M₀', m0x - 10, m0y + 22, MUTE, 10, 'right')
    const lmx = (ox + mx) / 2, lmy = (oy + my) / 2
    chip(ctx, 'L 恒定', lmx + Math.sin(phi) * 24, lmy + Math.cos(phi) * 24 + 4, COL.green, 10, 'center')
    labelAB(0.12)
  } else if (step === '4') {
    labelAB(0.55)
    // 三力汇交于 O（真实方向）：F_s 沿 M→O（左下）；a 沿杆/绳线向外（右下）；b 竖直向上
    const vals = [Fs || 0, Math.abs(VA) || 0, Math.abs(VB) || 0]
    const kf = 48 / Math.max(1e-6, ...vals)
    line(ctx, ox - 4, oy, ox + 66, oy, '#dbe3f0', 1, [3, 3])
    const put = (dx, dy, len, color, name, nx, ny) => {
      if (len < 5) return
      const tx = ox + dx * len, ty = oy + dy * len
      arrow(ctx, ox, oy, tx, ty, color, 2.4, 7.5)
      // 绳版里 a、b 力与绳共线：标签放箭头尖端侧向，避免压在绳上
      if (nx === undefined) txt(ctx, name, ox + dx * (len + 13), oy + dy * (len + 13) + 4, color, 11, 'center', 650)
      else txt(ctx, name, tx + nx * 16, ty + ny * 16 + 4, color, 11, 'center', 650)
    }
    put(-Math.cos(phi), Math.sin(phi), kf * Math.abs(Fs || 0), COL.green, 'F_s')
    put(Math.cos(alpha), Math.sin(alpha), kf * Math.abs(VA || 0), cA, LA, Math.sin(alpha), -Math.cos(alpha))
    put(0, -1, kf * Math.abs(VB || 0), cB, LB, 1, 0)
    // α 标在 N_a/T_a 与水平之间
    ctx.save(); ctx.strokeStyle = '#b9c5da'; ctx.lineWidth = 1.2
    ctx.beginPath(); ctx.arc(ox, oy, 24, 0, alpha, false); ctx.stroke(); ctx.restore()
    const ta = alpha / 2
    txt(ctx, 'α', ox + Math.cos(ta) * 36, oy + Math.sin(ta) * 36 + 4, MUTE, 10.5, 'center')
  } else if (step === '5') {
    labelAB(0.85)
  }

  /* ============ 右侧讲解卡（纵向自适应：小画布不溢出） ============ */
  rrect(ctx, panelX, py, panelW, ph, 11)
  ctx.save(); ctx.fillStyle = '#fbfcff'; ctx.fill()
  ctx.strokeStyle = '#e8edf6'; ctx.lineWidth = 1; ctx.stroke(); ctx.restore()

  // 步骤标签
  for (const r of tabRects(W, H)) {
    const on = r.k === step
    rrect(ctx, r.x, r.y, r.w, r.h, 6)
    ctx.save(); ctx.fillStyle = on ? '#eaf1ff' : '#f4f7fc'; ctx.fill()
    if (on) { ctx.strokeStyle = '#b9cdf5'; ctx.lineWidth = 1; ctx.stroke() }
    ctx.restore()
    txt(ctx, r.n, r.x + r.w / 2, r.y + 15, on ? '#2f56cc' : MUTE, 9.8, 'center', on ? 650 : 400)
  }

  // 标题
  const titles = {
    '1': '① 看清装置与变量',
    '2': '② 隔离小球：力三角形 ∽ △MPO',
    '3': '③ 弹簧被“锁”住：长度不变',
    '4': isRod ? '④ 隔离 O 点：求两杆的力' : '④ 隔离 O 点：求两绳的拉力',
    '5': '⑤ 规律曲线与答案'
  }
  txt(ctx, titles[step], bx, py + 54, INK, 13, 'left', 650)

  // 设计坐标以 H=420（ph=362）为基准，向下自适应压缩；y 为相对 py 的设计位置
  const vs = Math.max(0.66, Math.min(1, (ph - 78) / 228))
  const V = y => py + 70 + (y - 70) * vs
  const extra = Math.max(0, Math.min(50, ph - 312))
  let lastY = py + 70

  if (step === '1') {
    const lh = 18 * vs
    const lines = isRod ? [
      'O 点固定不动。a、b 是两根轻杆，',
      '两端都有光滑铰链 ⇒ 弹力沿杆。',
      '',
      '弹簧一端固定在 O，另一端连小球 M；',
      '此刻被压缩：推小球，也向左下推 O。',
      '',
      '细绳跨过 O 正上方的滑轮 P，',
      '手拉 F 缓慢移动 ⇒ 全程保持平衡。',
      '',
      '杆 a 与水平方向的夹角是 α。'
    ] : [
      'O 点固定不动。a、b 是两根轻绳，',
      '绳只能拉 ⇒ 拉力沿绳、指向锚点。',
      '',
      '弹簧一端固定在 O，另一端连小球 M；',
      '此刻被压缩：推小球，也向左下推 O。',
      '',
      '细绳跨过 O 正上方的滑轮 P，',
      '手拉 F 缓慢移动 ⇒ 全程保持平衡。',
      '',
      '绳 a 与水平方向的夹角是 α。'
    ]
    let yy = V(76)
    lines.forEach(t => { if (t) txt(ctx, t, bx, yy, INK2, 10.8); yy += lh })
    const lastLine = yy - lh
    // 彩色图例 + 变量行（尽量贴底，但不压住正文）
    const legendY = Math.max(lastLine + 24, Math.min(V(316), py + ph - 46))
    const items = [['T', COL.blue], ['mg', COL.red], ['F_s', COL.green], [LA, cA], [LB, cB]]
    let lx = bx + 2
    for (const [n, c] of items) {
      dot(ctx, lx + 3, legendY - 3, 3.6, c)
      txt(ctx, n, lx + 11, legendY, INK2, 10)
      lx += 12 + textW(ctx, n, 10) + 14
    }
    const varsY = legendY + 20
    txt(ctx, 'α = ' + fmtNum(p.alpha, 0) + '° · h = ' + fmtNum(hm, 2) + ' m · L = ' + fmtNum(Lm, 2) + ' m · φ: 0°→90°',
      bx, varsY, MUTE, 9.8)
    lastY = varsY
  } else if (step === '2') {
    // 闭合力三角形（与 △MPO 同向相似、同色对应）
    const yBase = V(150), hTri = 84 * vs, kp = hTri / hm
    const Ox = bx + 40, Oy = yBase
    const Ppx = Ox, Ppy = yBase - hTri
    const Mpx = Ox + s.Mx * kp, Mpy = yBase - s.My * kp
    const seg = (x1, y1, x2, y2, c) => {
      const len = Math.hypot(x2 - x1, y2 - y1)
      if (len < 2) return
      arrow(ctx, x1, y1, x2, y2, c, 2.2, Math.max(3.2, Math.min(7, len * 0.45)))
    }
    seg(Mpx, Mpy, Ppx, Ppy, COL.blue)   // T ↦ MP
    seg(Ppx, Ppy, Ox, Oy, COL.red)      // mg ↦ PO
    seg(Ox, Oy, Mpx, Mpy, COL.green)    // F_s ↦ OM
    // 三边标签
    txt(ctx, 'T', (Mpx + Ppx) / 2 + 15, (Mpy + Ppy) / 2 - 4, COL.blue, 11, 'center', 650)
    txt(ctx, 'mg', Ox - 10, (Ppy + Oy) / 2 + 4, COL.red, 11, 'right', 650)
    txt(ctx, 'F_s', (Ox + Mpx) / 2 + 4, (Oy + Mpy) / 2 + 17 * Math.max(0.72, vs), COL.green, 11, 'center', 650)
    // 公式与结论
    const y1 = V(180), y2 = V(202), y3 = V(222), y4 = V(244), y5 = V(265), y6 = V(290)
    mat(ctx, 'T / s = mg / h = F_s / L = c', bx, y1, INK, 13)
    txt(ctx, 'c = mg/h = ' + fmtNum(s.c, 2) + ' N/m（由 mg、h 决定，恒定）', bx, y2, INK2, 10.5)
    txt(ctx, '对应边同色 ⇒ 力三角形 ∽ △MPO', bx, y3, INK2, 10.5)
    txt(ctx, 'F_s = c·L = ' + fmtNum(Fs, 2) + ' N，只与 L 有关', bx, y4, COL.green, 10.8, 'left', 600)
    txt(ctx, 'T = c·s = ' + fmtNum(s.T, 2) + ' N（随 s 变）', bx, y5, COL.blue, 10.8)
    txt(ctx, '拖小球：三角形形状变，三边比 c 不变。', bx, y6, MUTE, 9.8)
    lastY = y6
  } else if (step === '3') {
    txt(ctx, '相似比 c = mg/h 是常数（由 mg、h 决定）', bx, V(77), INK, 11, 'left', 600)
    mat(ctx, 'F_s = c·L', bx + 6, V(100), COL.green, 13.5)
    mat(ctx, 'F_s = k(L₀ − L)', bx + 6, V(121), COL.green, 13.5)
    txt(ctx, '联立 ⇒ L = kL₀/(k + mg/h)，与 φ 无关', bx, V(142), INK2, 10.3)
    txt(ctx, '弹簧长度、压缩量、弹力全程不变', bx, V(160), INK2, 10.5)
    txt(ctx, '所以 A「弹簧弹力逐渐变大」×', bx, V(178), COL.red, 10.5, 'left', 650)
    txt(ctx, '小球沿以 O 为圆心、半径 L 的圆弧上升', bx, V(196), INK3, 10)
    const chartH = Math.max(54, 86 * vs + extra * 0.8)
    const Bc = {x: bx, y: V(208), w: bw, h: chartH}
    const ymax = Math.max(Fs * 1.9, 1)
    plot(ctx, Bc, [{pts: [[0, Fs], [89, Fs]], c: COL.green, lw: 2.4}], 0, 89, 0, ymax, '', '')
    const cx = q => Bc.x + 6 + q / 89 * (Bc.w - 12), cy = q => Bc.y + Bc.h - 6 - q / ymax * (Bc.h - 12)
    dot(ctx, cx(s.phi), cy(Fs), 3.8, COL.green)
    txt(ctx, 'F_s 恒为 ' + fmtNum(Fs, 2) + ' N', Bc.x + Bc.w - 6, Bc.y + 15, COL.green, 10, 'right', 600)
    txt(ctx, 'φ / °', Bc.x + Bc.w - 6, Bc.y + Bc.h - 6, MUTE, 8.8, 'right')
    lastY = Bc.y + Bc.h
  } else if (step === '4') {
    const Oy4 = V(152), Ox4 = bx + 76
    txt(ctx, isRod ? 'O 点三力：弹簧推力、a 杆力、b 杆力' : 'O 点三力：弹簧推力、绳 a 拉力、绳 b 拉力',
      bx, V(76), INK3, 10.5)
    // 水平参考 + α
    const aR = 24 * Math.max(vs, 0.85)
    line(ctx, Ox4 - 4, Oy4, Ox4 + Math.max(58, 62 * vs), Oy4, '#dbe3f0', 1, [3, 3])
    ctx.save(); ctx.strokeStyle = '#b9c5da'; ctx.lineWidth = 1.2
    ctx.beginPath(); ctx.arc(Ox4, Oy4, aR, 0, alpha, false); ctx.stroke(); ctx.restore()
    txt(ctx, 'α', Ox4 + Math.cos(alpha / 2) * (aR + 11), Oy4 + Math.sin(alpha / 2) * (aR + 11) + 4, MUTE, 10.5, 'center')
    // 同一比例尺
    const vmax = Math.max(1e-6, Math.abs(Fs || 0), Math.abs(VA || 0), Math.abs(VB || 0))
    const kf = (48 * vs) / vmax
    const lblOff = Math.max(9, 13 * vs)
    const putF = (dx, dy, v, color, name) => {
      const len = kf * Math.abs(v || 0)
      if (len < 5) return
      arrow(ctx, Ox4, Oy4, Ox4 + dx * len, Oy4 + dy * len, color, 2.4, 7)
      txt(ctx, name, Ox4 + dx * (len + lblOff), Oy4 + dy * (len + lblOff) + 4, color, 11, 'center', 650)
    }
    putF(-Math.cos(phi), Math.sin(phi), Fs, COL.green, 'F_s')
    putF(Math.cos(alpha), Math.sin(alpha), VA, cA, LA)
    putF(0, -1, VB, cB, LB)
    // 公式
    mat(ctx, LA + ' = F_s·cosφ / cosα', bx + 2, V(226), cA, 12.5)
    txt(ctx, 'φ↑ ⇒ cosφ↓ ⇒ ' + LA + ' 一直减小（B ✓ C ×）', bx + 2, V(243), INK2, 10.3)
    mat(ctx, LB + ' = F_s·sin(α+φ) / cosα', bx + 2, V(264), cB, 12.5)
    txt(ctx, 'α+φ = 90° 时最大 ⇒ φ = 90°−α', bx + 2, V(281), INK2, 10.3)
    const yPeak = V(299)
    txt(ctx, '峰值 ' + LB + ' = F_s/cosα = ' + fmtNum(Fs / s.ca, 2) + ' N', bx + 2, yPeak, cB, 10.3, 'left', 600)
    lastY = yPeak
  } else if (step === '5') {
    const Bc = {x: bx, y: V(68), w: bw, h: Math.max(56, 112 * vs)}
    let ymax = 1
    const sT = [], sA = [], sB = []
    for (let i = 0; i <= 60; i++) {
      const d = 89 * i / 60, q = calc(d, p)
      const a = isRod ? q.Na : q.Ta, b = isRod ? q.Nb : q.Tb
      sT.push([d, q.T]); sA.push([d, a]); sB.push([d, b])
      ymax = Math.max(ymax, q.T, a, b)
    }
    ymax *= 1.12
    plot(ctx, Bc, [
      {pts: sT, c: '#8fa8e6', lw: 1.4},
      {pts: sA, c: cA, lw: 2.1},
      {pts: sB, c: cB, lw: 2.1}
    ], 0, 89, 0, ymax, '', '')
    const px0 = q => Bc.x + 6 + q / 89 * (Bc.w - 12)
    const py0 = q => Bc.y + Bc.h - 6 - q / ymax * (Bc.h - 12)
    const peak = 90 - Number(p.alpha)
    if (peak > 0 && peak < 89) {
      line(ctx, px0(peak), Bc.y + 3, px0(peak), Bc.y + Bc.h - 3, '#d9c8f0', 1, [3, 3])
      txt(ctx, '峰', px0(peak) + 3, Bc.y + 13, cB, 9)
    }
    dot(ctx, px0(s.phi), py0(s.T), 3.2, '#8fa8e6')
    dot(ctx, px0(s.phi), py0(VA), 3.6, cA)
    dot(ctx, px0(s.phi), py0(VB), 3.6, cB)
    // 图例（一行：左三条曲线，右横轴与峰值）
    const ly = Bc.y + Bc.h + 13
    let lx = bx + 2
    for (const [n, c] of [['T', '#8fa8e6'], [LA, cA], [LB, cB]]) {
      dot(ctx, lx + 3, ly - 3, 3.4, c)
      txt(ctx, n, lx + 10, ly, INK2, 10)
      lx += 12 + textW(ctx, n, 10) + 16
    }
    txt(ctx, 'φ / ° · 峰 ' + fmtNum(peak, 0) + '°', bx + bw, ly, MUTE, 9.5, 'right')
    // 选项判定
    const yv = Math.max(V(216), ly + 16)
    const vstep = 20 * Math.max(0.8, vs)
    const verdict = (letter, text, ok, note) => {
      const y = yv + (letter.charCodeAt(0) - 65) * vstep
      txt(ctx, letter, bx, y, INK3, 11, 'left', 650)
      txt(ctx, text, bx + 14, y, INK, 10.8)
      const tx = bx + 14 + textW(ctx, text, 10.8) + 8
      txt(ctx, ok ? '✓' : '×', tx, y, ok ? '#0d8266' : COL.red, 12, 'left', 700)
      if (note) txt(ctx, note, tx + 18, y, ok ? '#0d8266' : MUTE, 9.8)
    }
    verdict('A', '弹簧弹力逐渐变大', false, '恒为 ' + fmtNum(Fs, 2) + ' N')
    verdict('B', isRod ? 'a 杆弹力一直减小' : '绳 a 拉力一直减小', true, '')
    verdict('C', isRod ? 'a 杆弹力先增后减' : '绳 a 拉力先增后减', false, '')
    verdict('D', isRod ? 'b 杆弹力先增后减' : '绳 b 拉力先增后减', true, '峰在 ' + fmtNum(peak, 0) + '°')
    const yEnd = V(300)
    txt(ctx, isRod ? '结论：B、D（弹簧定长 · a 一直减 · b 先增后减）'
                   : '规律同轻杆版：B、D（把压力换成拉力，大小不变）',
      bx, yEnd, '#0d8266', 10.3, 'left', 650)
    lastY = yEnd
  }

  // 讲解卡底部提示：只有剩得下才画
  if ((py + ph - 9) - lastY >= 16) txt(ctx, '点上方标签切换 · 拖小球看变化', bx, py + ph - 9, '#a2abc0', 9.5)
}
