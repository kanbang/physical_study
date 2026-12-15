// 仿真 16 · 相似三角形：绳—弹簧—定滑轮动态平衡（轻杆版 simTri 的"换成绳 / 压力变拉力"变体）
// 规律与 14-simtri 完全相同：力三角形 ∽ △MPO，弹簧长度自锁，绳 a 拉力单调减、绳 b 拉力先增后减。
// 唯一变化：O 点两根受压轻杆 → 两根受拉轻绳（a 锚在 O 右下方地面、b 锚在 O 正上方支架），
// 但两根绳对 O 的拉力方向与杆的压力方向完全一致（沿 a 向右下、b 竖直向上），所以数值规律一模一样。
import {frame} from "../lib/canvasUtils.js"
import {drawTriLab, layout, tabAt} from "../lib/triLab.js"

const clamp = (v, a, b) => Math.max(a, Math.min(b, v))

// 全部解析量与杆版一致：T/s = mg/h = Fs/L = c，Ta/Tb 由 O 点分解弹簧力得到
const calc = (deg, p) => {
  const th = deg * Math.PI / 180, al = p.alpha * Math.PI / 180
  const cs = Math.cos(th), sn = Math.sin(th), ca = Math.cos(al)
  const c = p.mg / p.h                       // 相似比 mg/OP
  const Fs = c * p.L                         // 弹簧弹力，与 φ 无关（自锁）
  const s = Math.sqrt(p.L ** 2 + p.h ** 2 - 2 * p.h * p.L * sn)
  const T = c * s                            // 跨滑轮绳的拉力
  const Ta = Fs * cs / ca                    // 绳 a 拉力：单调减
  const Tb = Fs * Math.sin(al + th) / ca     // 绳 b 拉力：先增后减
  return {c, Fs, s, T, Ta, Tb, cs, sn, ca, th, al,
          peak: 90 - p.alpha, Mx: p.L * cs, My: p.L * sn}
}

export default {
  id:'ropeTri', name:'相似三角形 · 绳—弹簧—滑轮（拉力版）',
  brief:'分步讲解 ①装置→②小球→③自锁→④O点→⑤规律（绳版）', rate:1,
  tip:'右侧「讲解步骤」或画布内步骤标签可切换：一步只讲一件事。直接拖橙色小球，或点「自动演示」让 φ 自动往返。',
  autoKey:'auto', manualKeys:['phi'],
  sync(p, s) { p.phi = Math.round(s.phi * 10) / 10 },
  legend:[{c:'#2f56cc',n:'绳拉力 T'},{c:'#c33c42',n:'重力 mg'},{c:'#0d8266',n:'弹簧弹力 F_s'},
          {c:'#d97633',n:'绳 a 拉力 T_a'},{c:'#7a4fc4',n:'绳 b 拉力 T_b'}],
  note:`<b>分 5 步看这道变式（把“受压轻杆”换成“受拉轻绳”，对应仿真里的步骤标签）：</b>
  <ol style="margin:6px 0 0;padding-left:20px">
    <li><b>认清装置：</b>O 点固定；a、b 是两根轻绳，只能拉不能顶 ⇒ 拉力沿绳、指向锚点（绳 a 锚在 O 的右下方地面、绳 b 锚在 O 正上方的支架）。弹簧 O—M 被压缩，既推小球 M，也向左下推 O；细绳跨过 O 正上方的滑轮 P，手拉 F 缓慢移动 ⇒ 全程平衡。</li>
    <li><b>隔离小球 M：</b>与杆版完全相同——T 沿 M→P、mg 竖直向下、F_s 沿 O→M，三力闭合且力三角形 ∽ △MPO，T/s = mg/h = F_s/L = c。弹簧必须压缩。</li>
    <li><b>弹簧为什么被“锁”住：</b>c = mg/h 为常数 ⇒ F_s = cL；与胡克定律 F_s = k(L₀−L) 联立得 L = kL₀/(k + mg/h)，与 φ 无关。弹力恒为 cL（A 错），小球沿以 O 为圆心、半径 L 的圆弧上升。</li>
    <li><b>隔离 O 点求绳拉力：</b>弹簧向左下推 O；两根绳的拉力分别沿 O→锚点（a 向右下、b 竖直向上），方向恰好与杆版压力方向一致。故 T_a = F_s·cosφ/cosα（单调减小，B 对 C 错），T_b = F_s·sin(α+φ)/cosα（先增后减，峰值在 φ = 90°−α，D 对）。</li>
    <li><b>绳不会松弛：</b>φ∈[0°,90°] 内 T_a、T_b 都 ≥ 0，这正是“绳能替代杆”的条件。切到第 ⑤ 步或拖小球，两条曲线与杆版完全重合。</li>
  </ol>
  <b>答案：与轻杆版完全相同（B、D）。</b>只是把压力换成拉力、锚点镜像，大小规律一点没变。`,
  params:[
    {type:'select',k:'step',label:'讲解步骤',val:'1',keepState:true,options:[
      {v:'1',n:'① 装置（看清模型）'},
      {v:'2',n:'② 隔离小球：三力相似'},
      {v:'3',n:'③ 弹簧自锁：走圆弧'},
      {v:'4',n:'④ 隔离 O 点：求绳拉力'},
      {v:'5',n:'⑤ 规律曲线与对比'}
    ]},
    {type:'select',k:'auto',label:'演示方式',options:[{v:'auto',n:'自动往返（推荐）'},{v:'manual',n:'手动拖 φ'}],val:'auto'},
    {k:'phi',label:'弹簧转角 φ',min:0,max:89,step:1,val:0,unit:'°'},
    {k:'mg',label:'小球重力 mg',min:4,max:20,step:1,val:10,unit:'N'},
    {k:'h',label:'滑轮高度 OP = h',min:.5,max:1.0,step:.05,val:.6,unit:'m'},
    {k:'L',label:'弹簧长度 OM = L',min:.2,max:.45,step:.05,val:.4,unit:'m'},
    {k:'alpha',label:'绳 a 倾角 α',min:20,max:75,step:1,val:53,unit:'°'}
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
    const g = layout(W, H, p)
    const mx = g.ox + s.Mx * g.sc, my = g.oy - s.My * g.sc
    const near = Math.hypot(x - mx, y - my) < 24
    if (kind === 'up') { s.grab = null; return true }
    const tab = tabAt(W, H, x, y)
    if (kind === 'hover') {
      s.hover = near ? 'm' : (tab ? 'tab' : null)
      return near || !!tab
    }
    if (kind === 'down') {
      if (tab) { p.step = tab; return false }   // 只切换步骤，不抢拖拽、不暂停演示
      if (!near) return false
      s.grab = 'm'; s.hover = 'm'; p.auto = 'manual'
      return true
    }
    if (kind === 'move' && s.grab) {
      const px = (x - g.ox) / g.sc, py = (g.oy - y) / g.sc
      const deg = Math.atan2(py, px) * 180 / Math.PI
      p.phi = Math.round(clamp(deg, 0, 89) * 10) / 10
      s.phi = p.phi
      Object.assign(s, calc(s.phi, p))
      return true
    }
    return false
  },
  draw(ctx, W, H, s, p) {
    if (!W || !H) { frame(ctx, W, H); return }
    drawTriLab(ctx, W, H, s, p, 'rope', calc)
  },
  rows(s,p) {
    const T0 = s.c * Math.hypot(p.L,p.h), peakV = s.Fs/s.ca
    return [
      ['弹簧转角 φ',String(Number(s.phi.toFixed(1)))+' °'],
      ['弹簧长度 L = OM',Number(p.L.toFixed(3))+' m（恒定）'],
      ['相似比 c = mg/h',Number(s.c.toFixed(4))+' N/m'],
      ['弹簧弹力 F_s = cL',Number(s.Fs.toFixed(4))+' N（与 φ 无关）'],
      ['绳段长 s = MP',Number(s.s.toFixed(4))+' m'],
      ['跨滑轮绳拉力 T = cs',Number(s.T.toFixed(4))+' N'],
      ['初态绳拉力 T₀',Number(T0.toFixed(4))+' N'],
      ['绳 a 倾角 α',Number(p.alpha.toFixed(1))+' °'],
      ['绳 a 拉力 T_a = F_s cosφ/cosα',Number(s.Ta.toFixed(4))+' N'],
      ['绳 b 拉力 T_b = F_s sin(α+φ)/cosα',Number(s.Tb.toFixed(4))+' N'],
      ['绳 b 峰值 F_s/cosα',Number(peakV.toFixed(4))+' N'],
      ['峰值对应 φ = 90°−α',Number(s.peak.toFixed(1))+' °'],
      ['两绳是否始终受拉','是（T_a、T_b ≥ 0）'],
      ['φ=90° 时 T_a','0 N'],
      ['φ=90° 时 T_b',Number(s.Fs.toFixed(4))+' N'],
      ['力三角形 ∽ △MPO','相似比 '+Number(s.c.toFixed(4))+' N/m'],
      ['与轻杆版对比','数值规律完全相同（压力→拉力）'],
      ['弹簧弹力变大？','错误（恒定 '+Number(s.Fs.toFixed(3))+' N）'],
      ['绳 a 拉力','一直减小（同杆版 B）'],
      ['绳 b 拉力','先增后减（同杆版 D）'],
      ['一句话结论','换成绳仍成立 · 锚点镜像 · 弹簧自锁']
    ]
  }
}
