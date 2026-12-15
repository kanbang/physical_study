// 仿真 14 · 相似三角形：轻杆—弹簧—定滑轮动态平衡（2025 鄂东南联盟，答案 BD）
// 与题目 p19 配套：五步分步讲解（① 装置 ② 小球 ③ 自锁 ④ O 点 ⑤ 规律），可拖小球 / 自动往返。
import {frame} from "../lib/canvasUtils.js"
import {drawTriLab, layout, tabAt} from "../lib/triLab.js"

const clamp = (v, a, b) => Math.max(a, Math.min(b, v))

// 全部解析量：由「力三角形 ∽ 几何三角形 MPO」+ O 点受力分解得到
const calc = (deg, p) => {
  const th = deg * Math.PI / 180, al = p.alpha * Math.PI / 180
  const cs = Math.cos(th), sn = Math.sin(th), ca = Math.cos(al)
  const c = p.mg / p.h                       // 相似比 mg/OP
  const Fs = c * p.L                         // 弹簧弹力，与 φ 无关
  const s = Math.sqrt(p.L ** 2 + p.h ** 2 - 2 * p.h * p.L * sn)
  const T = c * s
  const Na = Fs * cs / ca                   // a 杆：只承担弹簧力的水平分量
  const Nb = Fs * Math.sin(al + th) / ca    // b 杆：先增后减
  return {c, Fs, s, T, Na, Nb, cs, sn, ca, th, al,
          peak: 90 - p.alpha, Mx: p.L * cs, My: p.L * sn}
}

export default {
  id:'simTri', name:'相似三角形 · 轻杆弹簧滑轮',
  brief:'分步讲解 ①装置→②小球→③自锁→④O点→⑤规律', rate:1,
  tip:'右侧「讲解步骤」或画布内步骤标签可切换：一步只讲一件事。直接拖橙色小球，或点「自动演示」让 φ 自动往返。',
  autoKey:'auto', manualKeys:['phi'],
  sync(p, s) { p.phi = Math.round(s.phi * 10) / 10 },
  legend:[{c:'#2f56cc',n:'绳拉力 T'},{c:'#c33c42',n:'重力 mg'},{c:'#0d8266',n:'弹簧弹力 F_s'},
          {c:'#d97633',n:'a 杆弹力 N_a'},{c:'#7a4fc4',n:'b 杆弹力 N_b'}],
  note:`<b>分 5 步看这道题（每步只讲一件事，对应仿真里的步骤标签）：</b>
  <ol style="margin:6px 0 0;padding-left:20px">
    <li><b>认清装置：</b>O 点固定；a、b 是两根轻杆，两端都有光滑铰链 ⇒ 二力杆，弹力沿杆方向；弹簧一端固定在 O、另一端连小球 M，此刻被<b>压缩</b>（既推小球、也向左下推 O）；细绳跨过 O 正上方的滑轮 P，手拉 F 缓慢移动 ⇒ 全程平衡。</li>
    <li><b>隔离小球 M：</b>受绳拉力 T（沿 M→P）、重力 mg（竖直向下）、弹簧弹力 F_s（沿 O→M）三力，首尾相接闭合，力三角形与 △MPO 相似，故 T/s = mg/h = F_s/L = c。注意弹簧必须压缩：若拉伸，弹力指向 O，与绳拉力的水平分量同向，小球无法平衡。</li>
    <li><b>弹簧为什么被“锁”住：</b>c = mg/h 是常数 ⇒ F_s = cL 只由 L 决定；再与胡克定律 F_s = k(L₀−L) 联立得 L = kL₀/(k + mg/h)，与 φ 无关。所以弹力恒为 cL（A 错），小球只能沿以 O 为圆心、半径 L 的圆弧上升。</li>
    <li><b>隔离 O 点求杆力：</b>O 只受弹簧推力（沿 M→O，向左下）与两根二力杆的弹力。水平方向只由 a 杆承担：N_a = F_s·cosφ/cosα，随 φ 增大单调减小（B 对、C 错）；竖直方向 N_b = F_s·sin(α+φ)/cosα，α+φ 越过 90° 时先增后减，峰值在 φ = 90°−α（D 对）。</li>
    <li><b>用曲线复核：</b>切到第 ⑤ 步或直接拖小球：橙线 N_a 一直降，紫线 N_b 先升后降，蓝线 T 也一直降，绿色 F_s 是一条水平线。</li>
  </ol>
  <b>答案：B、D。</b>「缓慢拉动」意味着每一帧都是平衡态，可直接用静力学；杆力作用在 O 点，不能对小球乱猜。`,
  params:[
    {type:'select',k:'step',label:'讲解步骤',val:'1',keepState:true,options:[
      {v:'1',n:'① 装置（看清模型）'},
      {v:'2',n:'② 隔离小球：三力相似'},
      {v:'3',n:'③ 弹簧自锁：走圆弧'},
      {v:'4',n:'④ 隔离 O 点：求杆力'},
      {v:'5',n:'⑤ 规律曲线与选项'}
    ]},
    {type:'select',k:'auto',label:'演示方式',options:[{v:'auto',n:'自动往返（推荐）'},{v:'manual',n:'手动拖 φ'}],val:'auto'},
    {k:'phi',label:'弹簧转角 φ',min:0,max:89,step:1,val:0,unit:'°'},
    {k:'mg',label:'小球重力 mg',min:4,max:20,step:1,val:10,unit:'N'},
    {k:'h',label:'滑轮高度 OP = h',min:.5,max:1.0,step:.05,val:.6,unit:'m'},
    {k:'L',label:'弹簧长度 OM = L',min:.2,max:.45,step:.05,val:.4,unit:'m'},
    {k:'alpha',label:'a 杆倾角 α',min:20,max:75,step:1,val:53,unit:'°'}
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
    drawTriLab(ctx, W, H, s, p, 'rod', calc)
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
      ['a 杆倾角 α',Number(p.alpha.toFixed(1))+' °'],
      ['a 杆弹力 |N_a| = F_s cosφ/cosα',Number(s.Na.toFixed(4))+' N'],
      ['b 杆弹力 |N_b| = F_s sin(α+φ)/cosα',Number(s.Nb.toFixed(4))+' N'],
      ['b 杆峰值 F_s/cosα',Number(peakV.toFixed(4))+' N'],
      ['峰值对应 φ = 90°−α',Number(s.peak.toFixed(1))+' °'],
      ['φ=90° 时 |N_a|','0 N'],
      ['φ=90° 时 |N_b|',Number(s.Fs.toFixed(4))+' N'],
      ['力三角形 ∽ △MPO','相似比 '+Number(s.c.toFixed(4))+' N/m'],
      ['判断 A：弹簧弹力变大','错误（恒定 '+Number(s.Fs.toFixed(3))+' N）'],
      ['判断 B / C：a 杆弹力','B 正确（一直减小）· C 错误'],
      ['判断 D：b 杆弹力','正确（先增大后减小）'],
      ['一句话结论','答案 B、D · 弹簧长度自锁 · 小球走圆弧']
    ]
  }
}
