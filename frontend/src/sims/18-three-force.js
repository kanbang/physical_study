// 仿真 18 · 三线汇交：两个固定定滑轮 + 悬挂配重 + 弹簧测力计缓慢牵引
//
// 装置自洽性（承接 17-ring-pulley 的「装置审查」纪律）：
//   轻质小环 M 由三根轻绳汇交，自重忽略；
//   绳 a 跨过固定定滑轮 A 后竖直悬挂配重 W_A ⇒ T_a = W_A 恒定，方向沿 M→A；
//   绳 b 跨过固定定滑轮 B 后竖直悬挂配重 W_B ⇒ T_b = W_B 恒定，方向沿 M→B；
//   第三绳由弹簧测力计（或可调配重盘）缓慢牵引，力 F 由准静态平衡决定。
//   两个滑轮都固定在横梁上、不随 M 转动；支架反力由支架承担，不进入小环的隔离体。
//   小环无导轨、无圆环约束 ⇒ 恰好三力，没有第四个力。
//
// 数学坐标 y 向上：A=(-d,0)、B=(d,0)、M=(x,-h)，h>0。
//   u_a=(A-M)/|A-M|，u_b=(B-M)/|B-M|，γ=∠AMB=arccos(u_a·u_b)
//   R = W_A u_a + W_B u_b（两绳合力），F = -R（第三线），三力闭合 W_A u_a + W_B u_b + F = 0
//   |F| = √(W_A² + W_B² + 2 W_A W_B cos γ)  （余弦定理 / 平行四边形定则）
import {COL,frame,line,arrow,label,dot,plot,fmtNum} from "../lib/canvasUtils.js"

const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
const TEAL = '#128f8a', PURPLE = '#7d51c8'

// 全部解析量由几何 + 三力平衡给出；画布上 y 向下，绘图时需把矢量 y 取反
const calc = (x, h, p) => {
  const {WA, WB, d} = p
  const La = Math.hypot(d + x, h), Lb = Math.hypot(d - x, h)
  const ua = [(-d - x) / La, h / La], ub = [(d - x) / Lb, h / Lb]
  const cosG = clamp(ua[0] * ub[0] + ua[1] * ub[1], -1, 1)
  const gam = Math.acos(cosG)
  const Rx = WA * ua[0] + WB * ub[0], Ry = WA * ua[1] + WB * ub[1]
  const F = [-Rx, -Ry], FM = Math.hypot(F[0], F[1])
  const law = Math.sqrt(Math.max(0, WA ** 2 + WB ** 2 + 2 * WA * WB * cosG))
  return {x, h, La, Lb, ua, ub, cosG, gam, R:[Rx, Ry], F, FM, law,
          theta: Math.atan2(F[0], -F[1]) * 180 / Math.PI,   // 相对竖直向下的偏角
          lo: Math.abs(WA - WB), hi: WA + WB}
}
const view = (W, H, p) => {
  const yTop = 126, ox = W * .30
  const sc = clamp(Math.min((W - 330 - ox - 40) / Math.max(p.d, .3),
                            (H - yTop - 80) / Math.max(p.h, .2), 210), 60, 210)
  return {yTop, ox, sc, X: v => ox + v * sc, Y: v => yTop - v * sc, MY: v => yTop + v * sc}
}
// 画布矢量：数学 (vx,vy) → 画布 (vx,-vy)
const cv = u => [u[0], -u[1]]

export default {
  id:'threeForce', name:'三线汇交 · 双定滑轮配重（合力定律）',
  brief:'自动往返 / 拖结点 / 三力闭合 / 合力范围与单调性', rate:1,
  tip:'拖橙色小环改变结点位置；两条斜绳各跨过固定定滑轮悬挂配重，第三绳由弹簧测力计缓慢牵引。点「自动演示」自动上下往返。',
  autoKey:'auto', manualKeys:['h','x'],
  sync(p, s) { p.h = Math.round(s.h * 100) / 100; p.x = Math.round(s.x * 100) / 100 },
  legend:[{c:COL.blue,n:'绳 a 张力 T_a = W_A（恒定）'},{c:PURPLE,n:'绳 b 张力 T_b = W_B（恒定）'},
          {c:COL.red,n:'第三线 F（测力计读数）'},{c:TEAL,n:'两绳合力 R = −F'}],
  note:`<b>一句话：</b>把一个小环用三根轻绳拉住 —— 两根斜绳各跨过<b>固定</b>定滑轮悬挂配重（张力恒等于配重），第三根接弹簧测力计<b>缓慢牵引</b>，就得到一个真实可实现、且能完整演示「两个力的合力随夹角变化」的装置。
  <ol style="margin:6px 0 0;padding-left:20px">
    <li><b>三力都有真实来源：</b>小环自重忽略，只受 T_a = W_A（沿 M→A）、T_b = W_B（沿 M→B）与测力计的拉力 F。两个滑轮固定在横梁上，绳方向只由 M 与滑轮的<b>固定位置</b>决定；滑轮支架的支撑反力由支架承担，不属于小环的隔离体。没有导轨、没有圆环，因此恰好三个力，不存在漏算的第四个力。</li>
    <li><b>合力定律：</b>设两绳夹角 γ = ∠AMB，由平行四边形定则（余弦定理）得两绳合力与第三线大小 <b>|F| = √(W_A² + W_B² + 2W_AW_B cosγ)</b>，方向沿内角平分线一侧；第三线必须与之等大反向，即 <b>F = −R</b>，三力首尾相接成闭合力三角形。逐点验算 W_A u_a + W_B u_b + F ≡ 0。</li>
    <li><b>变化规律一 · 只认夹角：</b>两个分力恒定，|F| 只由 γ 决定，与结点的绝对位置无关；γ 越小 |F| 越大，<b>随 γ 严格单调递减</b>。结点下沉（h 增大）使 γ = 2 arctan(d/h) 变小，于是 |F| 一直增大并趋向上界；结点贴近横梁时 γ→180°，|F| 趋于下界。</li>
    <li><b>变化规律二 · 合力范围：</b><b>|W_A − W_B| ≤ |F| ≤ W_A + W_B</b>。两绳几乎同向时取上界，几乎反向时取下界；配重不等时第三线再怎么调也<b>不能为零</b>。等大配重 W 时 |F| = 2W cos(γ/2)，且 F 竖直向下、不偏转。</li>
    <li><b>变化规律三 · 合力可以小于分力：</b>γ &gt; 120° 后 |F| &lt; W，γ→180° 时 |F|→0。这打破「合力总比每个分力大」的直觉，是平行四边形定则最值得动手试的一点。</li>
    <li><b>变化规律四 · 方向律与经典特例：</b>由拉密定理 W_A/sinβ = W_B/sinα = |F|/sinγ，配重不等或结点左右偏移时 F 会偏离竖直方向（读数给出偏角 θ_F）。等大配重且 γ = 120° 时 |F| = W，三力等大互成 120°，力三角形为等边三角形；γ = 90° 时 |F| = √2 W。</li>
    <li><b>为什么第三线要用测力计：</b>若第三根绳也挂死配重 W，平衡条件 W = |F|(γ) 只对某一个 γ 成立，结点无法连续缓慢移动。这与 17 号「光滑圆环」用的是同一个准静态设定；区别在于<b>本装置不需要力三角形与几何三角形相似</b>，三个力由余弦定理与拉密定理直接解出，也不含任何随角度转动的随动机构。</li>
  </ol>
  <b>结论：</b>分力恒定、合力只看夹角；|F| 随 γ 严格递减、被 |W_A−W_B| 与 W_A+W_B 夹住、等大时沿角平分线，且大夹角下合力可以小于分力。`,
  params:[
    {k:'WA',label:'配重 A 重力 W_A',min:4,max:20,step:1,val:10,unit:'N'},
    {k:'WB',label:'配重 B 重力 W_B',min:4,max:20,step:1,val:10,unit:'N'},
    {k:'d',label:'滑轮半间距 OA = d',min:.3,max:1,step:.05,val:.7,unit:'m'},
    {k:'h',label:'结点下沉深度 h',min:.15,max:1.6,step:.05,val:.7,unit:'m'},
    {k:'x',label:'结点水平偏移 x',min:-.6,max:.6,step:.05,val:0,unit:'m'},
    {type:'select',k:'auto',label:'演示方式',options:[{v:'auto',n:'自动往返（推荐）'},{v:'manual',n:'手动拖结点'}],val:'auto'}
  ],
  init(p) {
    const x = clamp(Number(p.x) || 0, -.6, .6)
    const h = clamp(Number(p.h) || .7, .15, 1.6)
    const mode = p.auto || 'manual'
    const s = {t:0, x, h, h0:h, x0:x, lastAuto:mode,
               autoDir: mode === 'auto' ? (h <= .85 ? 1 : -1) : 0,
               grab:null, hover:null, trace:[]}
    Object.assign(s, calc(x, h, p))
    return s
  },
  step(dt, p, s) {
    s.t += dt
    const mode = p.auto || 'manual'
    if (mode !== s.lastAuto) {
      s.lastAuto = mode
      s.autoDir = mode === 'auto' ? (s.h <= .85 ? 1 : -1) : 0
    }
    if (mode === 'auto') {
      s.h += s.autoDir * .38 * dt
      if (s.h >= 1.6) { s.h = 1.6; s.autoDir = -1 }
      if (s.h <= .15) { s.h = .15; s.autoDir = 1 }
      s.x = clamp(Number(p.x) || 0, -.6, .6)
    } else {
      const th = clamp(Number(p.h) || .7, .15, 1.6), tx = clamp(Number(p.x) || 0, -.6, .6)
      s.h += clamp(th - s.h, -1.8 * dt, 1.8 * dt)
      s.x += clamp(tx - s.x, -1.8 * dt, 1.8 * dt)
    }
    Object.assign(s, calc(s.x, s.h, p))
    s.trace.push([s.x, s.h]); if (s.trace.length > 220) s.trace.shift()
  },
  pointer(kind, x, y, s, p, W, H) {
    const v = view(W, H, p)
    if (kind === 'up') { s.grab = null; return true }
    const near = Math.hypot(x - v.X(s.x), y - v.MY(s.h)) < 24
    if (kind === 'hover') { s.hover = near ? 'm' : null; return near }
    if (kind === 'down') {
      if (!near) return false
      s.grab = 'm'; s.hover = 'm'; p.auto = 'manual'
      return true
    }
    if (kind === 'move' && s.grab) {
      const nx = clamp((x - v.ox) / v.sc, -.6, .6)
      const nh = clamp((y - v.yTop) / v.sc, .15, 1.6)
      p.x = Math.round(nx * 100) / 100; p.h = Math.round(nh * 100) / 100
      s.x = p.x; s.h = p.h
      Object.assign(s, calc(s.x, s.h, p))
      return true
    }
    return false
  },
  draw(ctx, W, H, s, p) {
    frame(ctx, W, H)
    const v = view(W, H, p), {yTop, ox, sc} = v, X = v.X, MY = v.MY
    const ax = X(-p.d), bx = X(p.d), mx = X(s.x), my = MY(s.h)
    const ua = cv(s.ua), ub = cv(s.ub), uF = cv(s.F.map(q => q / (s.FM || 1)))

    // 横梁 + 两个固定定滑轮
    line(ctx, ax - 56, yTop - 22, bx + 56, yTop - 22, '#7d889e', 4)
    for (let i = 0; i < 20; i++) line(ctx, ax - 54 + i * (bx - ax + 108) / 19, yTop - 22,
                                         ax - 59 + i * (bx - ax + 108) / 19, yTop - 27, '#d6deeb', 1)
    for (const [px, nm] of [[ax, 'A'], [bx, 'B']]) {
      ctx.save(); ctx.strokeStyle = '#4c5872'; ctx.lineWidth = 2
      ctx.beginPath(); ctx.arc(px, yTop - 8, 9, 0, Math.PI * 2); ctx.stroke(); ctx.restore()
      label(ctx, nm, px + 12, yTop - 12, '#6d7893', 11)
      // 绳越过滑轮后竖直下垂挂配重（真实恒力来源）
      line(ctx, px - 10, yTop - 8, px - 10, yTop + 16, '#8a95ad', 1.6)
      ctx.save(); ctx.fillStyle = '#eef2f9'; ctx.strokeStyle = '#8a95ad'; ctx.lineWidth = 1.6
      ctx.fillRect(px - 19, yTop + 16, 18, 26); ctx.strokeRect(px - 19, yTop + 16, 18, 26); ctx.restore()
    }
    label(ctx, 'W_A = ' + fmtNum(p.WA, 1) + ' N', Math.max(8, ax - 30), yTop + 56, COL.blue, 10)
    label(ctx, 'W_B = ' + fmtNum(p.WB, 1) + ' N', Math.min(W - 90, bx - 22), yTop + 56, PURPLE, 10)
    label(ctx, 'OA = d = ' + fmtNum(p.d, 2) + ' m', (ax + bx) / 2 - 40, yTop - 32, '#8a95ad', 10)

    // 两条斜绳（张力恒定，方向由 M 与固定滑轮决定）
    line(ctx, mx, my, ax, yTop - 8, COL.blue, 2.2)
    line(ctx, mx, my, bx, yTop - 8, PURPLE, 2.2)
    label(ctx, 'T_a = W_A 恒定', Math.max(8, (mx + ax) / 2 - 62), (my + yTop) / 2 - 4, COL.blue, 10)
    label(ctx, 'T_b = W_B 恒定', Math.min(W - 100, (mx + bx) / 2 + 12), (my + yTop) / 2 - 4, PURPLE, 10)

    // 轨迹点
    for (let i = 0; i < s.trace.length; i += 8) dot(ctx, X(s.trace[i][0]), MY(s.trace[i][1]), 1.5, '#cbd5e8')

    // 第三线：弹簧测力计沿 F 方向缓慢牵引
    const L3 = clamp(Math.min(s.FM * 2.6, 68), 26, Math.max(26, H - 34 - my))
    const ex = mx + uF[0] * L3, ey = my + uF[1] * L3
    line(ctx, mx, my, ex, ey, COL.red, 2.2)
    ctx.save(); ctx.strokeStyle = COL.red; ctx.lineWidth = 1.8
    ctx.strokeRect(ex - 11, ey - 4, 22, 24); ctx.restore()
    label(ctx, '测力计 F = ' + fmtNum(s.FM, 2) + ' N', ex + 16, ey + 14, COL.red, 10)

    // 小环 M（轻质，无导轨约束）
    ctx.save(); ctx.fillStyle = '#fff2e4'; ctx.strokeStyle = COL.orange; ctx.lineWidth = 2.4
    ctx.beginPath(); ctx.arc(mx, my, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore()
    dot(ctx, mx, my, 2.6, COL.orange)
    ctx.save(); ctx.strokeStyle = (s.grab === 'm' || s.hover === 'm') ? COL.orange : '#b9c5da'
    ctx.lineWidth = (s.grab === 'm' || s.hover === 'm') ? 2.5 : 1.4
    ctx.setLineDash(s.grab === 'm' ? [] : [4, 3]); ctx.beginPath(); ctx.arc(mx, my, 17, 0, Math.PI * 2); ctx.stroke(); ctx.restore()
    label(ctx, '↕ 拖我', mx - 46, my + 6, s.grab === 'm' ? COL.orange : '#9aa6bd', 10)

    // 三力 + 合力箭头（长度按力大小缩放）
    const Ls = q => clamp(q * 2.8, 16, 58)
    const drawArrow = (u, q, c, nm, dy) => {
      const L = Ls(q), tx = mx + u[0] * L, ty = my + u[1] * L
      arrow(ctx, mx, my, tx, ty, c, 2)
      label(ctx, nm, tx + 5, ty + dy, c, 10)
    }
    drawArrow(ua, p.WA, COL.blue, 'T_a', -6)
    drawArrow(ub, p.WB, PURPLE, 'T_b', -6)
    drawArrow(uF, s.FM, COL.red, 'F', -6)
    const uR = [-uF[0], -uF[1]]
    ctx.save(); ctx.globalAlpha = .55
    arrow(ctx, mx, my, mx + uR[0] * Ls(s.FM), my + uR[1] * Ls(s.FM), TEAL, 1.6)
    ctx.restore()
    label(ctx, 'R = −F', mx + uR[0] * Ls(s.FM) + 8, my + uR[1] * Ls(s.FM) - 12, TEAL, 10)

    // 顶部信息区
    const gDeg = s.gam * 180 / Math.PI
    label(ctx, '三线汇交 · 双定滑轮配重（平行四边形定则）', 20, 24, '#17223c', 13)
    label(ctx, 'γ=' + fmtNum(gDeg, 1) + '°   |F|=' + fmtNum(s.FM, 3) + ' N   θ_F=' + fmtNum(s.theta, 1) + '°（偏离竖直向下）', 20, 44, '#4c5872', 11)
    label(ctx, '恒定分力 T_a=' + fmtNum(p.WA, 1) + ' N  T_b=' + fmtNum(p.WB, 1) + ' N   范围 [' + fmtNum(s.lo, 1) + ', ' + fmtNum(s.hi, 1) + ']', 20, 61, '#4c5872', 11)
    label(ctx, 'h=' + fmtNum(s.h, 2) + ' m  x=' + fmtNum(s.x, 2) + ' m · 滑轮固定不随动 · 小环轻质无导轨 · 三力闭合', 20, 79, '#6d7893', 10.5)

    // 右上：三力闭合的力三角形（按包围盒自适应缩放，严格落在 y∈[140,196] 的分区内）
    const fv = cv(s.F)
    const shape = k => {
      const a = [0, 0], b = [p.WA * ua[0] * k, p.WA * ua[1] * k]
      const c = [b[0] + p.WB * ub[0] * k, b[1] + p.WB * ub[1] * k]
      return [a, b, c, [c[0] + fv[0] * k, c[1] + fv[1] * k]]   // 末点 ≡ 起点（三力闭合）
    }
    const bounds = qs => ({
      minX: Math.min(...qs.map(q => q[0])), maxX: Math.max(...qs.map(q => q[0])),
      minY: Math.min(...qs.map(q => q[1])), maxY: Math.max(...qs.map(q => q[1]))
    })
    const unit = bounds(shape(1))
    const k = Math.min(54 / Math.max(unit.maxY - unit.minY, 1),
                       190 / Math.max(unit.maxX - unit.minX, 1), 8)
    const qs = shape(k), bb = bounds(qs)
    const bx0 = W - 286 + (262 - (bb.maxX - bb.minX)) / 2 - bb.minX, by0 = 140 - bb.minY
    const P = q => [q[0] + bx0, q[1] + by0]
    label(ctx, '右：三力闭合的力三角形', W - 286, 112, '#6d7893', 11)
    label(ctx, 'T_a + T_b + F = 0（等大且 γ=120° 时为等边）', W - 286, 128, '#8a95ad', 10)
    const [p0, p1, p2, p3] = qs.map(P)
    arrow(ctx, p0[0], p0[1], p1[0], p1[1], COL.blue, 1.8)
    arrow(ctx, p1[0], p1[1], p2[0], p2[1], PURPLE, 1.8)
    arrow(ctx, p2[0], p2[1], p3[0], p3[1], COL.red, 1.8)
    label(ctx, 'T_a', (p0[0] + p1[0]) / 2 + 4, (p0[1] + p1[1]) / 2 - 4, COL.blue, 9.5)
    label(ctx, 'T_b', (p1[0] + p2[0]) / 2 + 4, (p1[1] + p2[1]) / 2 - 4, PURPLE, 9.5)
    label(ctx, 'F', (p2[0] + p3[0]) / 2 + 4, (p2[1] + p3[1]) / 2 + 10, COL.red, 9.5)

    // 右下：|F|(γ) 解析曲线 + 上下界 + 当前工作点
    const B = {x:W - 286, y:Math.max(H - 176, H * .57), w:262, h:Math.min(126, H * .34)}
    const pts = []
    for (let i = 0; i <= 90; i++) {
      const g = Math.PI * i / 90
      pts.push([i * 2, Math.sqrt(Math.max(0, p.WA ** 2 + p.WB ** 2 + 2 * p.WA * p.WB * Math.cos(g)))])
    }
    const ymax = Math.max(s.hi, 1) * 1.15
    const up = [[0, s.hi], [180, s.hi]], dn = [[0, s.lo], [180, s.lo]]
    plot(ctx, B, [{pts, c:COL.red}, {pts:up, c:TEAL, dash:[4,3]}, {pts:dn, c:COL.grey, dash:[4,3]}],
         0, 180, 0, ymax, 'γ / °', '力 / N')
    const gx = B.x + 6 + gDeg / 180 * (B.w - 12), gy = B.y + B.h - 6 - s.FM / ymax * (B.h - 12)
    dot(ctx, gx, gy, 3.8, COL.red)
    label(ctx, '红 |F|(γ) 递减 · 青上界 · 灰下界', B.x + 4, B.y + B.h + 14, '#8a95ad', 10)
  },
  rows(s, p) {
    const g = s.gam * 180 / Math.PI
    const W = Math.min(p.WA, p.WB)
    const special = Math.abs(p.WA - p.WB) < 1e-9 && Math.abs(g - 120) < .5
    return [
      ['配重 A 重力 W_A', fmtNum(p.WA, 3) + ' N（T_a 恒定）'],
      ['配重 B 重力 W_B', fmtNum(p.WB, 3) + ' N（T_b 恒定）'],
      ['滑轮半间距 d', fmtNum(p.d, 3) + ' m'],
      ['结点位置 (x, −h)', '(' + fmtNum(s.x, 3) + ', ' + fmtNum(-s.h, 3) + ') m'],
      ['绳段 MA / MB', fmtNum(s.La, 3) + ' / ' + fmtNum(s.Lb, 3) + ' m'],
      ['两绳夹角 γ', fmtNum(g, 3) + ' °'],
      ['cos γ', fmtNum(s.cosG, 5)],
      ['两绳合力 R', fmtNum(s.FM, 4) + ' N（竖直分量 ' + fmtNum(s.R[1], 3) + '）'],
      ['第三线 F = −R', fmtNum(s.FM, 4) + ' N'],
      ['余弦定理 √(W_A²+W_B²+2W_AW_B cosγ)', fmtNum(s.law, 4) + ' N'],
      ['θ_F（偏离竖直向下）', fmtNum(s.theta, 3) + ' °'],
      ['合力下界 |W_A − W_B|', fmtNum(s.lo, 4) + ' N'],
      ['合力上界 W_A + W_B', fmtNum(s.hi, 4) + ' N'],
      ['等大配重 2W cos(γ/2)', fmtNum(2 * W * Math.cos(s.gam / 2), 4) + ' N（仅等大时适用）'],
      ['与较小分力比较', s.FM < W - 1e-9 ? '|F| < 分力（合力小于分力）' : special ? '|F| = W（三力等大，互成 120°）' : '|F| ≥ 分力'],
      ['三力矢量闭合', 'W_A u_a + W_B u_b + F = 0'],
      ['拉密定理', 'W_A/sinβ = W_B/sinα = |F|/sinγ'],
      ['|F| 随 γ', '严格单调递减'],
      ['|F| 随 h（结点下沉）', 'γ 变小 ⇒ 一直增大'],
      ['等大配重且 γ=90°', fmtNum(Math.SQRT2 * W, 4) + ' N'],
      ['等大配重且 γ=120°', fmtNum(W, 4) + ' N（力三角形等边）'],
      ['第三线为何用测力计', '挂死配重只能在一个 γ 平衡'],
      ['与 17 号光滑圆环的区别', '本装置力三角形由余弦定理解，不与几何三角形相似'],
      ['一句话结论', '分力恒定、合力只看夹角，|F| 随 γ 递减且被 |W_A−W_B| 与 W_A+W_B 夹住']
    ]
  }
}
