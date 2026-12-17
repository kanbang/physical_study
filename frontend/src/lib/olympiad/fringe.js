/* 演示 · 双缝 / 多缝 / 单缝的夫琅禾费强度分布
   取横坐标 u = a·sinθ/λ（β = πu），则 α = π(d/a)u：
     单缝：I/I₀ = sinc²β = (sinβ/β)²，暗纹 β = mπ ⇔ a sinθ = mλ；
     双缝（有限缝宽）：I/I₀ = cos²α · sinc²β，干涉项被单缝衍射包络调制；
     N 缝：I/I₀ = [sin(Nα)/(N sinα)]² · sinc²β，主极大处强度 N² 倍单缝、角宽 ∝ 1/N。
   缺级：d/a 为整数时，干涉第 ±(d/a)、±2(d/a)… 级恰落在衍射暗纹上而消失。
   取 a = 4 μm（单缝模式 10 μm），d = (d/a)·a，λ 可调（400–700 nm），屏距 L = 1 m 换算实际条纹间距。 */
import {COL, line} from '../canvasUtils.js'
import {clamp, txt} from '../olympiadKit.js'

const L = 1.0            // 屏距 (m)
const A0 = 4e-6          // 双缝/多缝的单缝宽度 (m)
const AS = 10e-6         // 单缝模式缝宽 (m)
const U = 2.5            // 横坐标范围 ±U（单位 a sinθ/λ）

const sinc = x => (Math.abs(x) < 1e-9 ? 1 : Math.sin(x) / x)

function wlRgb(lam) {
  let r = 0, g = 0, b = 0
  if (lam < 440) { r = -(lam - 440) / 60; b = 1 }
  else if (lam < 490) { g = (lam - 440) / 50; b = 1 }
  else if (lam < 510) { g = 1; b = -(lam - 510) / 20 }
  else if (lam < 580) { r = (lam - 510) / 70; g = 1 }
  else if (lam < 645) { r = 1; g = -(lam - 645) / 65 }
  else { r = 1 }
  const f = v => Math.round(255 * Math.pow(clamp(v, 0, 1), 0.8))
  return [f(r), f(g), f(b)]
}

const calc = p => {
  const mode = p.mode || 'double'
  const ratio = p.ratio, N = Math.round(p.N), lam = p.lam * 1e-9
  const a = mode === 'single' ? AS : A0
  const d = mode === 'single' ? 0 : ratio * a
  const uOf = sinTh => a * sinTh / lam
  const ds = k => k * lam / 2          // 给定级次 k 对应的 sinθ
  const Iof = u => {
    const env = Math.pow(sinc(Math.PI * u), 2)
    if (mode === 'single') return env
    const al = Math.PI * ratio * u
    if (mode === 'double') return Math.pow(Math.cos(al), 2) * env
    const s = Math.sin(al)
    if (Math.abs(s) < 1e-9) return env
    const core = Math.sin(N * al) / (N * s)
    return core * core * env
  }
  const spacing = d > 0 ? lam * L / d : a * L            // m
  const firstDark = lam / a                               // sinθ
  const iRatio = Math.abs(ratio - Math.round(ratio)) < 1e-9
  const miss = iRatio && mode !== 'single' ? Math.round(ratio) : 0
  const rgb = wlRgb(p.lam)
  return {mode, ratio, N, lam: p.lam, a, d, Iof, uOf, spacing, firstDark, miss, rgb,
    sinMax: lam / a * U, // 视野边缘对应的 sinθ
    peaks: mode === 'multi' ? Math.max(0, Math.floor(ratio * U)) : 0}
}

const draw = (ctx, W, H, s, p) => {
  ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H)
  const XL = 44, XR = W - 18, x0 = (XL + XR) / 2
  const yTop = 40, yBase = Math.min(H * 0.56, 196)
  const X = u => x0 + u / U * (XR - XL) / 2
  const Y = I => yBase - clamp(I, 0, 1.02) * (yBase - yTop)
  const [r, g, b] = s.rgb
  const cCol = 'rgb(' + r + ',' + g + ',' + b + ')'

  // 标题
  const title = s.mode === 'single' ? '单缝衍射：I = I₀·sinc²β（β = πa sinθ/λ）'
    : s.mode === 'double' ? '双缝干涉（有限缝宽）：I = 4I₀·cos²α · sinc²β'
      : s.N + ' 缝干涉：I = I₀·[sin ' + s.N + 'α / (' + s.N + ' sin α)]² · sinc²β'
  txt(ctx, title, 12, 18, {c: '#39465e', size: 12, bold: true})
  txt(ctx, s.mode === 'single' ? 'a = 10 μm' : 'a = 4 μm，d = ' + (s.d * 1e6).toFixed(1) + ' μm（d/a = ' + s.ratio.toFixed(1) + '）',
    XR, 18, {c: '#8a95ad', size: 9.5, align: 'right'})

  // 坐标轴
  line(ctx, XL, yBase, XR, yBase, '#aeb9cd', 1.4)
  line(ctx, XL, yTop - 6, XL, yBase, '#c8d2e6', 1.2)
  txt(ctx, 'I / I₀', XL + 4, yTop - 8, {c: '#8a95ad', size: 9.5})
  txt(ctx, '1', XL - 6, yTop + 3, {c: '#8a95ad', size: 9, align: 'right'})
  txt(ctx, '0', XL - 6, yBase + 3, {c: '#8a95ad', size: 9, align: 'right'})
  line(ctx, X(0), yTop - 2, X(0), yBase, '#eef2fb', 1)

  // 曲线与填充
  const NS = 1400
  ctx.save()
  ctx.beginPath()
  for (let i = 0; i <= NS; i++) {
    const u = -U + 2 * U * i / NS
    const px = XL + (XR - XL) * i / NS, py = Y(s.Iof(u))
    i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)
  }
  ctx.strokeStyle = cCol; ctx.lineWidth = 2.1; ctx.lineJoin = 'round'; ctx.stroke()
  ctx.lineTo(XR, yBase); ctx.lineTo(XL, yBase); ctx.closePath()
  ctx.fillStyle = 'rgba(' + r + ',' + g + ',' + b + ',.12)'; ctx.fill()
  ctx.restore()

  // 标注：单缝暗纹位置（u = ±1, ±2）
  ctx.save(); ctx.strokeStyle = '#dbe3f1'; ctx.lineWidth = 1; ctx.setLineDash([4, 4])
  ctx.beginPath()
  for (const uu of [-2, -1, 1, 2]) { ctx.moveTo(X(uu), yTop); ctx.lineTo(X(uu), yBase) }
  ctx.stroke(); ctx.restore()
  for (const uu of [-2, -1, 1, 2]) txt(ctx, (uu > 0 ? '+' : '−') + Math.abs(uu), X(uu), yBase + 13, {c: '#9aa6bd', size: 9, align: 'center'})
  txt(ctx, 'u = a·sinθ/λ（整数处为衍射暗纹：a sinθ = mλ）', x0, yBase + 27, {c: '#9aa6bd', size: 9.5, align: 'center'})

  // 屏上图样（暗底亮纹）
  const sy = yBase + 44, sh = clamp(H - sy - 46, 24, 44)
  ctx.save()
  ctx.fillStyle = '#0a0f1f'; ctx.fillRect(XL, sy, XR - XL, sh)
  ctx.strokeStyle = '#e3e9f3'; ctx.lineWidth = 1; ctx.strokeRect(XL, sy, XR - XL, sh)
  const step = 2, cols = Math.floor((XR - XL) / step)
  for (let i = 0; i < cols; i++) {
    const u = -U + 2 * U * (i + 0.5) / cols
    const I = clamp(s.Iof(u), 0, 1)
    if (I <= 0.003) continue
    const k = Math.pow(I, 0.62)
    ctx.fillStyle = 'rgb(' + Math.round(r * k) + ',' + Math.round(g * k) + ',' + Math.round(b * k) + ')'
    ctx.fillRect(XL + 1 + i * step, sy + 1, step, sh - 2)
  }
  ctx.restore()
  txt(ctx, '屏上图样（L = 1 m，波长 → 颜色）', XL, sy - 5, {c: '#8a95ad', size: 9.5})

  // 底部读数
  const s1 = s.mode === 'single' ? '中央亮纹半宽 λL/a = ' + (s.spacing * 100).toFixed(2) + ' cm；半角 sinθ = λ/a = ' + s.firstDark.toFixed(3)
    : s.mode === 'double' ? '条纹间距 Δx = λL/d = ' + (s.spacing * 100).toFixed(2) + ' cm；单缝包络零点 sinθ = λ/a = ' + s.firstDark.toFixed(3)
      : '主极大间距 Δx = λL/d = ' + (s.spacing * 100).toFixed(2) + ' cm；峰值 ∝ N² = ' + s.N * s.N + '，角宽 ∝ 1/' + s.N
  txt(ctx, s1, XL, sy + sh + 15, {c: '#5a6782', size: 10})
  if (s.miss) txt(ctx, '缺级：d/a = ' + s.miss + ' ⇒ 干涉第 ±' + s.miss + ' 级恰落在单缝暗纹上，主极大消失', XR, sy + sh + 30, {c: COL.orange, size: 10, align: 'right'})
}

const rows = s => {
  const modeTxt = s.mode === 'single' ? '单缝衍射' : s.mode === 'double' ? '双缝（含单缝包络）' : s.N + ' 缝干涉（含单缝包络）'
  const out = [
    ['装置', modeTxt],
    ['缝宽 a / 缝距 d', s.mode === 'single' ? 'a = 10 μm' : 'a = 4 μm，d = ' + (s.d * 1e6).toFixed(1) + ' μm'],
    ['波长 λ（屏距 L=1 m）', s.lam.toFixed(0) + ' nm'],
    ['d/a（整数 ⇒ 缺级）', s.mode === 'single' ? '—' : s.ratio.toFixed(1) + (s.miss ? ' ⇒ 第 ±' + s.miss + ' 级缺级' : '（非整数，无缺级）')],
    [s.mode === 'single' ? '中央亮纹半宽 λL/a' : '条纹间距 Δx = λL/d', (s.spacing * 100).toFixed(2) + ' cm'],
    ['第一衍射暗纹 sinθ = λ/a', s.firstDark.toFixed(4)],
    [s.mode === 'multi' ? '主极大峰值 / 角宽' : s.mode === 'double' ? '双缝公式（极大值）' : '单缝中央亮纹能量',
      s.mode === 'multi' ? s.N + '² = ' + s.N * s.N + ' 倍单缝；宽 ∝ 1/' + s.N : s.mode === 'double' ? 'I = 4I₀cos²α（α=πd sinθ/λ）' : '占约 90%（次极大仅 4.7%）'],
    ['本视野可分辨主极大个数', s.mode === 'single' ? '—（单缝无干涉主极大）' : String(2 * Math.max(0, s.peaks) + 1) + '（含中央，缺级已去）']
  ]
  return out
}

const note = s => `<b>三步法永远不变：</b>① 写各条光线的光程（介质乘 n、反射半波损失看疏→密）；② 光程差 → 相位差 δ = 2πΔL/λ；③ 相干叠加。这里双缝就是「两束等幅 cos²」再乘上每条缝自己作为有限宽缝的衍射包络 sinc²。
  <br><b>条纹位置怎么读：</b>屏幕上水平坐标用的是 u = a·sinθ/λ：整数 u = ±1、±2 是<b>单缝衍射暗纹</b>（a sinθ = mλ）；双缝/多缝的<b>干涉主极大</b>在 α = kπ 即 u = k·a/d 处（d sinθ = kλ）。当前 d/a = ${s.ratio.toFixed(1)}，主极大间距 Δx = λL/d = ${(s.spacing * 100).toFixed(2)} cm，第一衍射暗纹对应 sinθ = λ/a = ${s.firstDark.toFixed(4)}。${s.miss ? '因为 d/a = ' + s.miss + ' 是整数，干涉第 ±' + s.miss + ' 级恰好落在单缝暗纹上 → 缺级（曲线上该处尖峰消失）。' : 'd/a 不是整数，所以可见范围内没有整级缺级。'}
  <br><b>N 缝的两件事：</b>主极大强度 ∝ N²（相长全叠加），而主极大角宽 ∝ 1/N（越锐）；副极大数 N−2、副极大强度仅约主极大的 1/(N sin…)² 量级——所以 N 越大，图样越像「又亮又细的针」，这正是光栅能精确测波长的原因。
  <br><b>别混淆：</b>双缝公式里的 d 是缝距、单缝公式里的 a 是缝宽；双缝图样被单缝包络调制，包络的零点与干涉零点重合时出现缺级；白光入射时 λ 不同 → 间距不同 → 中央白色、两侧彩色（紫在内、红在外）。`

export default {
  id: 'fringe',
  name: '双缝 · 多缝 · 单缝：光程差 → 强度分布图样',
  brief: 'u = a sinθ/λ：单缝暗纹在整数 u；干涉主极大在 u = k·a/d；d/a 为整数时缺级',
  params: [
    {k: 'mode', label: '装置', val: 'double', opts: [
      {v: 'double', n: '双缝（含单缝包络）'},
      {v: 'multi', n: 'N 缝干涉（光栅）'},
      {v: 'single', n: '单缝衍射'}
    ]},
    {k: 'ratio', label: 'd/a（缝距/缝宽）', min: 1.5, max: 8, step: 0.1, val: 3.0},
    {k: 'N', label: '缝数 N（仅多缝）', min: 2, max: 8, step: 1, val: 4},
    {k: 'lam', label: '波长 λ', min: 400, max: 700, step: 5, val: 550, unit: 'nm'}
  ],
  calc, rows, note, draw
}
