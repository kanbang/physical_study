// 仿真 17 · 光滑圆环 + O 正上方定滑轮 + 测力计牵引：力三角形 ∽ △MPO
//
// 物理自洽性（本场景取代原先不自洽的「三绳恒定配重」构造）：
//   小珠套在固定的光滑圆环上，环只给径向法向力 N（可双向，不做功）；
//   一根轻绳一端系小珠、跨过 O 正上方的光滑定滑轮 P，自由端由弹簧测力计缓慢牵引，
//   故绳张力 T 由准静态平衡决定、可随位置变化。
//   小珠仅受三力：mg 竖直向下（∥ PO）、T 沿 M→P（∥ MP）、N 沿径向 O→M（∥ OM），
//   方向恰为 △MPO 的三边 ⇒ 力三角形 ∽ △MPO，相似比 c = mg/h 恒定。
//   于是 T = (mg/h)·MP 一直减小，N = (mg/h)·R 恒定 —— 竞赛里「环的支持力与位置无关」。
//   圆环本身就是约束 M 走圆弧的实体，不需要弹簧自锁，也不需要随 φ 转动的随动滑轮。
import {COL,frame,line,arrow,label,dot,plot,fmtNum} from "../lib/canvasUtils.js"

const rad = d => d * Math.PI / 180
const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
const TEAL = '#128f8a'

// 解析量：三力矢量 mg + T + N = 0，且各力方向分别平行于 △MPO 三边
const calc = (deg, p) => {
  const th = rad(deg), cs = Math.cos(th), sn = Math.sin(th)
  const c = p.mg / p.h                                   // 相似比，恒定
  const s = Math.sqrt(p.R ** 2 + p.h ** 2 - 2 * p.h * p.R * sn)  // MP 绳段长
  return {c, s, T: c * s, N: c * p.R, th, cs, sn,
          Mx: p.R * cs, My: p.R * sn}
}
const view = (W, H, p) => {
  const ox = Math.min(150, W * .18), oy = H - 86
  const sc = Math.min((W - 330) / (p.R + .55), (H - 150) / (p.h + .35))
  return {ox, oy, sc, X: x => ox + x * sc, Y: y => oy - y * sc}
}

export default {
  id:'ringPulley', name:'光滑圆环 · 定滑轮—测力计（相似三角形）',
  brief:'自动往返 / 拖小珠 / 三力闭合 / 环的支持力恒定', rate:1,
  tip:'拖橙色小珠沿光滑圆环滑动；绳另一端由弹簧测力计缓慢牵引，读数 T 随位置变化。点「自动演示」自动来回。',
  autoKey:'auto', manualKeys:['phi'],
  sync(p, s) { p.phi = Math.round(s.phi * 10) / 10 },
  legend:[{c:COL.blue,n:'绳拉力 T（测力计读数）'},{c:COL.red,n:'重力 mg'},
          {c:COL.green,n:'环的法向 N（恒定）'},{c:TEAL,n:'光滑圆环'}],
  note:`<b>一句话：</b>把小珠套在固定的光滑圆环上，用一根绳跨过圆心正上方的定滑轮、自由端接弹簧测力计<b>缓慢牵引</b>，就能得到一个完全真实、且力三角形与几何三角形 △MPO 相似的装置。
  <ol style="margin:6px 0 0;padding-left:20px">
    <li><b>三力方向恰好是三条边：</b>小珠只受重力 mg（竖直向下，平行于 PO）、绳拉力 T（沿 M→P，平行于 MP）、环的法向力 N（沿半径 O→M，平行于 OM）。三个方向分别平行于 △MPO 的三边，因此三力首尾相接构成的力三角形必与 △MPO 相似，相似比就是 <b>c = mg/h</b>（mg 与 h 都是定值）。</li>
    <li><b>两条结论直接读出来：</b>由 T/MP = N/OM = mg/h 得 <b>T = (mg/h)·MP</b> 随小球上滑（MP 变短）一直减小；<b>N = (mg/h)·R 与位置无关</b>，是水平的恒力线 —— 这正是竞赛中「光滑圆环对小球的支持力与位置无关」的经典结论。</li>
    <li><b>矢量闭合可逐点验算：</b>取随体坐标，三力矢量和 mg·(0,−1) + T·(P−M)/MP + N·(M−O)/R 恒为零；右下曲线与实时读数给出同一组数值，不存在额外漏算的支撑反力。</li>
    <li><b>为什么自由端不挂「恒定配重」：</b>若挂固定重量 W，平衡条件 W = (mg/h)·MP(φ) 只在某一个 φ 成立，小球无法全程准静态移动。所以这里用<b>弹簧测力计（或可调配重盘）缓慢牵引</b>，让张力由平衡条件决定 —— 与原题「缓慢推转」的准静态设定一致，而不是让配重自己变。</li>
    <li><b>与弹簧版的关键差别：</b>弹簧版靠弹簧自锁把 M 锁在长度 L 的圆弧上；本装置由<b>真实的圆环</b>提供这个约束，绳只需一根、滑轮只需一个且固定不动。相似比同为 mg/h，但不再需要任何随角度转动的机构。</li>
  </ol>
  <b>结论：</b>T 一直减小、N 恒定；力三角形相似法是装置几何的直接结果，不是人为凑出来的受力。`,
  params:[
    {k:'phi',label:'小珠位置角 φ',min:0,max:89,step:1,val:0,unit:'°'},
    {k:'mg',label:'小珠重力 mg',min:4,max:20,step:1,val:10,unit:'N'},
    {k:'h',label:'滑轮高度 OP = h',min:.65,max:1.2,step:.05,val:.9,unit:'m'},
    {k:'R',label:'圆环半径 OM = R',min:.2,max:.55,step:.05,val:.4,unit:'m'},
    {type:'select',k:'auto',label:'演示方式',options:[{v:'auto',n:'自动往返（推荐）'},{v:'manual',n:'手动拖 φ'}],val:'auto'}
  ],
  init(p) {
    const phi = clamp(Number(p.phi) || 0, 0, 89)
    const mode = p.auto || 'manual'
    const s = {t:0, phi, phi0:phi, lastAuto:mode,
               autoDir: mode === 'auto' ? (phi <= 45 ? 1 : -1) : 0,
               grab:null, hover:null, trace:[]}
    Object.assign(s, calc(phi, p))
    return s
  },
  step(dt, p, s) {
    s.t += dt
    const mode = p.auto || 'manual'
    if (mode !== s.lastAuto) {
      s.lastAuto = mode
      s.autoDir = mode === 'auto' ? (s.phi <= 45 ? 1 : -1) : 0
    }
    if (mode === 'auto') {
      s.phi += s.autoDir * 14 * dt
      if (s.phi >= 89) { s.phi = 89; s.autoDir = -1 }
      if (s.phi <= 0) { s.phi = 0; s.autoDir = 1 }
    } else {
      const target = clamp(Number(p.phi) || 0, 0, 89)
      s.phi += clamp(target - s.phi, -180 * dt, 180 * dt)
    }
    Object.assign(s, calc(s.phi, p))
    s.trace.push([s.Mx, s.My]); if (s.trace.length > 220) s.trace.shift()
  },
  pointer(kind, x, y, s, p, W, H) {
    const v = view(W, H, p)
    if (kind === 'up') { s.grab = null; return true }
    const near = Math.hypot(x - v.X(s.Mx), y - v.Y(s.My)) < 24
    if (kind === 'hover') { s.hover = near ? 'm' : null; return near }
    if (kind === 'down') {
      if (!near) return false
      s.grab = 'm'; s.hover = 'm'; p.auto = 'manual'
      return true
    }
    if (kind === 'move' && s.grab) {
      const px = (x - v.ox) / v.sc, py = (v.oy - y) / v.sc
      const deg = Math.atan2(py, px) * 180 / Math.PI
      p.phi = Math.round(clamp(deg, 0, 89) * 10) / 10
      s.phi = p.phi
      Object.assign(s, calc(s.phi, p))
      return true
    }
    return false
  },
  draw(ctx, W, H, s, p) {
    frame(ctx, W, H)
    const v = view(W, H, p), {ox, oy, sc} = v, X = v.X, Y = v.Y
    const g0 = calc(s.phi0, p)
    const px = ox, py = Y(p.h)               // 定滑轮 P 在 O 正上方
    const mx = X(s.Mx), my = Y(s.My)         // 小珠 M 在光滑圆环上

    // 光滑圆环（实体约束，可给双向径向法向力）
    ctx.save(); ctx.strokeStyle = '#dbe4f3'; ctx.lineWidth = 3
    ctx.beginPath(); ctx.arc(ox, oy, p.R * sc, 0, Math.PI * 2); ctx.stroke(); ctx.restore()
    ctx.save(); ctx.strokeStyle = '#eef2f9'; ctx.lineWidth = 1.2; ctx.setLineDash([3, 4])
    ctx.beginPath(); ctx.arc(ox, oy, p.R * sc, -rad(89), 0, false); ctx.stroke(); ctx.restore()
    for (let i = 0; i < s.trace.length; i += 6) dot(ctx, X(s.trace[i][0]), Y(s.trace[i][1]), 1.6, '#cbd5e8')
    ctx.save(); ctx.globalAlpha = .35
    dot(ctx, X(g0.Mx), Y(g0.My), 10, COL.grey); ctx.restore()
    label(ctx, 'M₀', X(g0.Mx) + 10, Y(g0.My) + 18, COL.grey, 10)

    // 圆心 O 与 OP 参考线（h 边）
    dot(ctx, ox, oy, 4.5, '#17223c')
    label(ctx, 'O', ox - 18, oy + 18, '#17223c', 12)
    line(ctx, ox, oy, px, py, '#e8edf6', 1, [3, 3])
    label(ctx, 'h = ' + fmtNum(p.h, 2) + ' m', ox - 52, (oy + py) / 2 + 30, '#8a95ad', 10)
    label(ctx, 'R = ' + fmtNum(p.R, 2) + ' m', ox - p.R * sc - 52, oy + 16, TEAL, 10)

    // 定滑轮 P 与支架
    ctx.save(); ctx.strokeStyle = '#4c5872'; ctx.lineWidth = 2
    ctx.beginPath(); ctx.arc(px, py - 8, 9, 0, Math.PI * 2); ctx.stroke(); ctx.restore()
    line(ctx, px - 30, py - 22, px + 30, py - 22, '#7d889e', 4)
    for (let i = 0; i < 8; i++) line(ctx, px - 28 + i * 8, py - 22, px - 34 + i * 8, py - 30, '#c3ccdc', 1)
    label(ctx, 'P', px + 14, py - 14, '#6d7893', 11)

    // 轻绳：M → P，再竖直向下到弹簧测力计
    line(ctx, mx, my, px, py, COL.blue, 2.2)
    const fx = px + 26, fy = Math.min(py + 48, H - 60)
    line(ctx, px + 8, py - 8, fx, py, '#8a95ad', 1.6)
    line(ctx, fx, py, fx, fy, '#8a95ad', 1.6)
    ctx.save(); ctx.strokeStyle = COL.blue; ctx.lineWidth = 1.8
    ctx.strokeRect(fx - 12, fy, 24, 26); ctx.restore()
    label(ctx, 'T = ' + fmtNum(s.T, 2) + ' N', fx + 18, fy + 8, COL.blue, 10)
    label(ctx, 'MP = ' + fmtNum(s.s, 3) + ' m', (mx + px) / 2 + 14, (my + py) / 2 + 10, COL.blue, 10)

    // 小珠 M
    ctx.save(); ctx.fillStyle = '#fff2e4'; ctx.strokeStyle = COL.orange; ctx.lineWidth = 2.4
    ctx.beginPath(); ctx.arc(mx, my, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore()
    dot(ctx, mx, my, 2.6, COL.orange)
    ctx.save(); ctx.strokeStyle = (s.grab === 'm' || s.hover === 'm') ? COL.orange : '#b9c5da'
    ctx.lineWidth = (s.grab === 'm' || s.hover === 'm') ? 2.5 : 1.4
    ctx.setLineDash(s.grab === 'm' ? [] : [4, 3]); ctx.beginPath(); ctx.arc(mx, my, 17, 0, Math.PI * 2); ctx.stroke(); ctx.restore()
    label(ctx, '↻ 拖我', mx + 20, my - 16, s.grab === 'm' ? COL.orange : '#9aa6bd', 10)

    // 三力箭头：T 沿 M→P、mg 竖直向下、N 沿 O→M 径向向外
    const Ls = q => Math.max(14, Math.min(60, q * 4))
    const dMP = Math.hypot(px - mx, py - my) || 1
    const uxT = (px - mx) / dMP, uyT = (py - my) / dMP
    arrow(ctx, mx, my, mx + uxT * Ls(s.T), my + uyT * Ls(s.T), COL.blue, 2)
    arrow(ctx, mx, my, mx, my + Ls(p.mg), COL.red, 2)
    arrow(ctx, mx, my, mx + s.cs * Ls(s.N), my - s.sn * Ls(s.N), COL.green, 2)
    label(ctx, 'T', mx + uxT * Ls(s.T) - 4, my + uyT * Ls(s.T) - 6, COL.blue, 10)
    label(ctx, 'mg', mx + 6, my + Ls(p.mg), COL.red, 10)
    label(ctx, 'N', mx + s.cs * Ls(s.N) + 4, my - s.sn * Ls(s.N) - 4, COL.green, 10)

    // 顶部信息区：四行，画布底部留空
    label(ctx, '光滑圆环 · 定滑轮—测力计（力三角形 ∽ △MPO）', 20, 24, '#17223c', 13)
    label(ctx, 'φ=' + fmtNum(s.phi, 1) + '°   T=' + fmtNum(s.T, 3) + ' N   N=' + fmtNum(s.N, 3) + ' N（恒定）', 20, 44, '#4c5872', 11)
    label(ctx, '相似比 c = mg/h = ' + fmtNum(s.c, 3) + ' N/m   MP = ' + fmtNum(s.s, 3) + ' m', 20, 62, '#4c5872', 11)
    label(ctx, 'mg ∥ PO   T ∥ MP   N ∥ OM · 圆环提供约束 · 无需弹簧与随动滑轮', 20, 82, '#6d7893', 10.5)

    // 右上：与 △MPO 相似的闭合力三角形
    const th = Math.min(100, H * .22), k = th / p.h
    const tx = W - 272, ty = Math.min(H * .52, th + 55)
    label(ctx, '力三角形 ∽ △MPO', tx - 34, ty - th - 26, '#6d7893', 11)
    label(ctx, 'mg/h = T/MP = N/R', tx - 34, ty - th - 10, '#8a95ad', 10)
    const e1 = [tx - p.R * s.cs * k, ty - (p.h - p.R * s.sn) * k]
    const e2 = [e1[0], e1[1] + p.h * k]
    arrow(ctx, tx, ty, e1[0], e1[1], COL.blue, 2)          // T（对应 MP）
    arrow(ctx, e1[0], e1[1], e2[0], e2[1], COL.red, 2)   // mg（对应 PO）
    arrow(ctx, e2[0], e2[1], tx, ty, COL.green, 2)       // N（对应 OM）

    // 右下：T(φ) 递减与 N 水平恒力线
    const B = {x:W - 286, y:Math.max(H - 176, H * .57), w:262, h:Math.min(126, H * .34)}, ts = [], ns = []
    for (let i = 0; i <= 60; i++) {
      const d = 89 * i / 60, q = calc(d, p)
      ts.push([d, q.T]); ns.push([d, q.N])
    }
    const ymax = Math.max(...ts.map(q => q[1]), ...ns.map(q => q[1]), 1) * 1.15
    plot(ctx, B, [{pts:ts, c:COL.blue}, {pts:ns, c:TEAL, dash:[4, 3]}], 0, 89, 0, ymax, 'φ / °', '力 / N')
    const px0 = q => B.x + 6 + q / 89 * (B.w - 12), py0 = q => B.y + B.h - 6 - q / ymax * (B.h - 12)
    dot(ctx, px0(s.phi), py0(s.T), 3.6, COL.blue)
    dot(ctx, px0(s.phi), py0(s.N), 3.2, TEAL)
    label(ctx, '蓝 T=(mg/h)MP  青 N=(mg/h)R 恒定', B.x + 4, B.y + B.h + 14, '#8a95ad', 10)
  },
  rows(s, p) {
    const T0 = s.c * Math.hypot(p.R, p.h)
    return [
      ['小珠位置角 φ', fmtNum(s.phi, 1) + ' °'],
      ['圆环半径 OM = R', fmtNum(p.R, 3) + ' m'],
      ['滑轮高度 OP = h', fmtNum(p.h, 3) + ' m'],
      ['相似比 c = mg/h', fmtNum(s.c, 4) + ' N/m（恒定）'],
      ['绳段长 MP = s', fmtNum(s.s, 4) + ' m'],
      ['绳拉力 T = (mg/h)·s', fmtNum(s.T, 4) + ' N'],
      ['初态 T₀（φ=0）', fmtNum(T0, 4) + ' N'],
      ['环的法向 N = (mg/h)·R', fmtNum(s.N, 4) + ' N（与 φ 无关）'],
      ['φ=90° 时 MP', fmtNum(p.h - p.R, 4) + ' m'],
      ['φ=90° 时 T', fmtNum(s.c * (p.h - p.R), 4) + ' N'],
      ['三力方向', 'mg ∥ PO，T ∥ MP，N ∥ OM'],
      ['三力矢量闭合', 'mg + T + N = 0'],
      ['T 随 φ', '一直减小'],
      ['N 随 φ', '恒定不变'],
      ['自由端挂恒定配重？', '只能在一个 φ 平衡，须用测力计或可调配重盘'],
      ['与弹簧版对照', '相似比同为 mg/h，圆弧约束改由圆环提供'],
      ['一句话结论', '光滑圆环的支持力与小球位置无关']
    ]
  }
}
