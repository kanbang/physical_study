// 仿真 14 · 相似三角形：轻杆—弹簧—定滑轮动态平衡（2025 鄂东南联盟，答案 BD）
// 与题目 p19 配套：自动往返 / 直接拖小球；力三角形 ∽ △MPO，弹簧长度自锁为定值。
import {COL,frame,line,arrow,label,dot,plot,fmtNum} from "../lib/canvasUtils.js"

const rad = d => d * Math.PI / 180
const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
const PURPLE = '#7a4fc4'

// 全部解析量：由「力三角形 ∽ 几何三角形 MPO」+ O 点受力分解得到
const calc = (deg, p) => {
  const th = rad(deg), al = rad(p.alpha)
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
const view = (W, H, p) => {
  const ox = Math.min(150, W * .18), oy = H - 78
  const sc = Math.min((W - 330) / (p.L + .55), (H - 120) / (p.h + .35))
  return {ox, oy, sc, X: x => ox + x * sc, Y: y => oy - y * sc}
}

export default {
  id:'simTri', name:'相似三角形 · 轻杆弹簧滑轮',
  brief:'自动往返 / 拖小球 / 弹力恒定 / a 一直减 b 先增后减', rate:1,
  tip:'直接拖橙色小球沿圆弧上升；点「自动演示」可让它自己来回，右侧力三角形始终闭合。',
  autoKey:'auto', manualKeys:['phi'],
  sync(p, s) { p.phi = Math.round(s.phi * 10) / 10 },
  legend:[{c:COL.blue,n:'绳拉力 T'},{c:COL.red,n:'重力 mg'},{c:COL.green,n:'弹簧弹力 F_s'},
          {c:COL.orange,n:'a 杆弹力 N_a'},{c:PURPLE,n:'b 杆弹力 N_b'}],
  note:`<b>一句话：</b>力三角形与几何三角形 MPO 相似，相似比 mg/h 是常数，所以弹簧长度被"锁死"，小球只能沿圆弧上升；a 杆力一直减小，b 杆力先增大后减小。
  <ol style="margin:6px 0 0;padding-left:20px">
    <li><b>三个力正好是三条边：</b>绳拉力沿 M→P，重力沿 P→O（竖直），弹簧弹力沿 O→M（弹簧必须压缩）。三力首尾相接闭合，故 T/MP = mg/OP = F_s/OM。</li>
    <li><b>弹簧为什么不变：</b>F_s = (mg/h)·L 与胡克定律 F_s = k(L₀−L) 联立得 L = kL₀/(k+mg/h)，与角度无关。所以 A「弹力逐渐变大」错。</li>
    <li><b>杆力要看 O 点：</b>O 只受弹簧力与两根二力杆的力。水平分量全给 a 杆：|N_a| = F_s·cosφ/cosα，随 φ 单调减小 → B 对、C 错。</li>
    <li><b>b 杆出现峰值：</b>|N_b| = F_s·sin(α+φ)/cosα；α+φ 越过 90° 时正弦先增后减，峰值在 φ = 90°−α → D 对。</li>
    <li><b>自己验一遍：</b>拖动时右侧闭合力三角形形状随 △MPO 同步变化，右下曲线标出 N_b 的峰值位置。</li>
  </ol>
  <b>答案：B、D。</b>注意「缓慢拉」意味着每一帧都是平衡态，可以直接用静力学。`,
  params:[
    {k:'phi',label:'弹簧转角 φ',min:0,max:89,step:1,val:0,unit:'°'},
    {k:'mg',label:'小球重力 mg',min:4,max:20,step:1,val:10,unit:'N'},
    {k:'h',label:'滑轮高度 OP = h',min:.4,max:1.0,step:.05,val:.6,unit:'m'},
    {k:'L',label:'弹簧长度 OM = L',min:.2,max:.55,step:.05,val:.4,unit:'m'},
    {k:'alpha',label:'a 杆倾角 α',min:20,max:75,step:1,val:53,unit:'°'},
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
    const wallX = X(-.25), groundY = Y(-.12)

    // 竖直墙壁 / 水平地面 / O 点 / 两杆铰点
    line(ctx, wallX, Y(p.h + .12), wallX, groundY + 18, '#7d889e', 4)
    line(ctx, wallX - 10, groundY, X(p.L + .3), groundY, '#7d889e', 4)
    for (let i = 0; i < 14; i++) {
      const x = wallX - 8 + i * 22
      line(ctx, x, groundY, x - 7, groundY + 9, '#c3ccdc', 1)
    }
    label(ctx,'墙',wallX - 16, Y(p.h + .12) - 8,'#6d7893',11)
    label(ctx,'O',ox - 18,oy + 18,'#17223c',12)

    // a 杆（斜向左上，端点在墙上）、b 杆（竖直向下到地面）
    const ax = wallX, ay = Y(.25 * Math.tan(s.al))
    line(ctx,ox,oy,ax,ay,'#4c5872',4)
    line(ctx,ox,oy,ox,groundY,'#4c5872',4)
    dot(ctx,ax,ay,4,'#4c5872'); dot(ctx,ox,groundY,4,'#4c5872')
    label(ctx,'a',(ox+ax)/2 - 6,(oy+ay)/2 - 8,COL.orange,12)
    label(ctx,'b',ox + 8,(oy+groundY)/2,'#4c5872',12)
    label(ctx,'α = '+fmtNum(p.alpha,0)+'°',ox - 92,oy - 12,'#8a95ad',10)

    // 圆弧轨迹（半径 L，虚线）+ 初始位置虚影
    ctx.save(); ctx.strokeStyle='#dfe6f4'; ctx.setLineDash([4,5]); ctx.lineWidth=1.4
    ctx.beginPath(); ctx.arc(ox,oy,p.L*sc,-rad(89),0,false); ctx.stroke(); ctx.restore()
    for (let i=0;i<s.trace.length;i+=6) dot(ctx,X(s.trace[i][0]),Y(s.trace[i][1]),1.6,'#cbd5e8')
    ctx.save(); ctx.globalAlpha=.35
    dot(ctx,X(g0.Mx),Y(g0.My),10,COL.grey); ctx.restore()
    label(ctx,'M₀',X(g0.Mx)+10,Y(g0.My)+18,COL.grey,10)
    line(ctx,ox,oy,X(s.Mx),Y(s.My),'#e8edf6',1,[3,3])

    // 弹簧（压缩）：O → M 的锯齿
    const mx = X(s.Mx), my = Y(s.My)
    const dx = mx-ox, dy = my-oy, len = Math.hypot(dx,dy) || 1
    const ux = dx/len, uy = dy/len, nx = -uy, ny = ux
    ctx.save(); ctx.strokeStyle=COL.green; ctx.lineWidth=2
    ctx.beginPath(); ctx.moveTo(ox,oy)
    for (let i=1;i<12;i++){ const t=i/12, amp=(i%2?8:-8); ctx.lineTo(ox+dx*t+nx*amp, oy+dy*t+ny*amp) }
    ctx.lineTo(mx,my); ctx.stroke(); ctx.restore()

    // 定滑轮 P（O 正上方）与细绳 M → P → 自由端 F
    const px = ox, py = Y(p.h)
    line(ctx,mx,my,px,py,COL.blue,2)
    ctx.save(); ctx.strokeStyle='#4c5872'; ctx.lineWidth=2
    ctx.beginPath(); ctx.arc(px,py-8,9,0,Math.PI*2); ctx.stroke(); ctx.restore()
    line(ctx,px-26,py-22,px+26,py-22,'#7d889e',4)
    for(let i=0;i<7;i++) line(ctx,px-24+i*8,py-22,px-30+i*8,py-30,'#c3ccdc',1)
    arrow(ctx,px-9,py-8,px-34,py+34,COL.blue,2)
    label(ctx,'F = T',px-64,py+44,COL.blue,11)
    label(ctx,'P',px+14,py-14,'#6d7893',11)
    line(ctx,ox,oy,px,py,'#e3e9f3',1,[4,4])
    label(ctx,'h = '+fmtNum(p.h,2)+' m',ox+8,(oy+py)/2,'#8a95ad',10)

    // 小球 M
    ctx.save(); ctx.fillStyle='#fff2e4'; ctx.strokeStyle=COL.orange; ctx.lineWidth=2.4
    ctx.beginPath(); ctx.arc(mx,my,11,0,Math.PI*2); ctx.fill(); ctx.stroke(); ctx.restore()
    dot(ctx,mx,my,2.6,COL.orange)
    ctx.save(); ctx.strokeStyle=(s.grab==='m'||s.hover==='m')?COL.orange:'#b9c5da'
    ctx.lineWidth=(s.grab==='m'||s.hover==='m')?2.5:1.4
    ctx.setLineDash(s.grab==='m'?[]:[4,3]); ctx.beginPath(); ctx.arc(mx,my,17,0,Math.PI*2); ctx.stroke(); ctx.restore()
    label(ctx,'↻ 拖我',mx+20,my-16,s.grab==='m'?COL.orange:'#9aa6bd',10)
    label(ctx,'L = '+fmtNum(p.L,2)+' m',(ox+mx)/2-24,(oy+my)/2+18,COL.green,10)

    // 小球处三力箭头（同一比例尺）
    const Ls = q => Math.max(14, Math.min(60, q * 4))
    const tlen = Ls(s.T), uxT = (px-mx)/Math.hypot(px-mx,py-my), uyT = (py-my)/Math.hypot(px-mx,py-my)
    arrow(ctx,mx,my,mx+uxT*tlen,my+uyT*tlen,COL.blue,2)
    arrow(ctx,mx,my,mx,my+Ls(p.mg),COL.red,2)
    arrow(ctx,mx,my,mx+ux*Ls(s.Fs),my+uy*Ls(s.Fs),COL.green,2)
    label(ctx,'T',mx+uxT*tlen-4,my+uyT*tlen-6,COL.blue,10)
    label(ctx,'mg',mx+6,my+Ls(p.mg),COL.red,10)

    // O 点三力箭头：弹簧力沿 M→O，Na 沿 a 杆向，Nb 沿 b 杆向
    const Lo = q => Math.max(10, Math.min(52, q * 3.6))
    arrow(ctx,ox,oy,ox-ux*Lo(s.Fs),oy-uy*Lo(s.Fs),COL.green,1.6)
    arrow(ctx,ox,oy,ox-(ox-ax)/Math.hypot(ox-ax,oy-ay)*Lo(s.Na),
          oy-(oy-ay)/Math.hypot(ox-ax,oy-ay)*Lo(s.Na),COL.orange,1.8)
    arrow(ctx,ox,oy,ox,oy+Lo(s.Nb),PURPLE,1.8)
    label(ctx,'N_a',ox-64,oy-24,COL.orange,10)
    label(ctx,'N_b',ox+6,oy+Lo(s.Nb),PURPLE,10)

    label(ctx,'相似三角形 · 轻杆—弹簧—定滑轮动态平衡',20,24,'#17223c',13)
    label(ctx,'φ='+fmtNum(s.phi,1)+'°   F_s='+fmtNum(s.Fs,3)+' N（恒定）   T='+fmtNum(s.T,3)+' N',20,44,'#4c5872',11)
    label(ctx,'N_a='+fmtNum(s.Na,3)+' N ↓      N_b='+fmtNum(s.Nb,3)+' N（峰值 '+fmtNum(s.peak,0)+'°）',20,62,'#4c5872',11)

    // 右侧上：与 △MPO 完全相似的闭合力三角形（高度随画布自适应，避免压住下方曲线）
    const th = Math.min(100, H * .22), k = th / p.h
    const tx = W - 272, ty = Math.min(H * .52, th + 55)
    label(ctx,'力三角形 ∽ △MPO',tx-34,ty-th-26,'#6d7893',11)
    label(ctx,'T / s = mg / h = F_s / L',tx-34,ty-th-10,'#8a95ad',10)
    const e1 = [tx - p.L*s.cs*k, ty - (p.h - p.L*s.sn)*k]
    const e2 = [e1[0], e1[1] + p.h*k]
    arrow(ctx,tx,ty,e1[0],e1[1],COL.blue,2)
    arrow(ctx,e1[0],e1[1],e2[0],e2[1],COL.red,2)
    arrow(ctx,e2[0],e2[1],tx,ty,COL.green,2)

    // 右下：三条解析曲线与当前工作点、Nb 峰值竖线
    const B = {x:W-286,y:Math.max(H-176,H*.57),w:262,h:Math.min(126,H*.34)}, cs=[], ca=[], cb=[]
    for (let i=0;i<=60;i++) {
      const d = 89*i/60, q = calc(d,p)
      cs.push([d,q.T]); ca.push([d,q.Na]); cb.push([d,q.Nb])
    }
    const ymax = Math.max(...cs.map(q=>q[1]),...ca.map(q=>q[1]),...cb.map(q=>q[1]),1)*1.12
    plot(ctx,B,[{pts:cs,c:COL.blue},{pts:ca,c:COL.orange},{pts:cb,c:PURPLE}],0,89,0,ymax,'φ / °','力 / N')
    const px0 = q => B.x+6+q/89*(B.w-12), py0 = q => B.y+B.h-6-q/ymax*(B.h-12)
    if (s.peak>0 && s.peak<89) {
      line(ctx,px0(s.peak),B.y+2,px0(s.peak),B.y+B.h-2,'#d6c2ee',1,[3,3])
      label(ctx,'N_b 峰',px0(s.peak)+3,B.y+12,PURPLE,9)
    }
    dot(ctx,px0(s.phi),py0(s.T),3.6,COL.blue)
    dot(ctx,px0(s.phi),py0(s.Na),3.6,COL.orange)
    dot(ctx,px0(s.phi),py0(s.Nb),3.6,PURPLE)
    label(ctx,'蓝 T   橙 N_a   紫 N_b',B.x+4,B.y+B.h+14,'#8a95ad',10)
    label(ctx,'弹簧弹力不变 · a 一直减小 · b 先增后减  ⇒ 答案 B、D',20,H-16,'#17223c',11)
  },
  rows(s,p) {
    const T0 = s.c * Math.hypot(p.L,p.h), peakV = s.Fs/s.ca
    return [
      ['弹簧转角 φ',fmtNum(s.phi,1)+' °'],
      ['弹簧长度 L = OM',fmtNum(p.L,3)+' m（恒定）'],
      ['相似比 c = mg/h',fmtNum(s.c,4)+' N/m'],
      ['弹簧弹力 F_s = cL',fmtNum(s.Fs,4)+' N（与 φ 无关）'],
      ['绳段长 s = MP',fmtNum(s.s,4)+' m'],
      ['绳拉力 T = cs',fmtNum(s.T,4)+' N'],
      ['初态绳拉力 T₀',fmtNum(T0,4)+' N'],
      ['a 杆倾角 α',fmtNum(p.alpha,1)+' °'],
      ['a 杆弹力 |N_a| = F_s cosφ/cosα',fmtNum(s.Na,4)+' N'],
      ['b 杆弹力 |N_b| = F_s sin(α+φ)/cosα',fmtNum(s.Nb,4)+' N'],
      ['b 杆峰值 F_s/cosα',fmtNum(peakV,4)+' N'],
      ['峰值对应 φ = 90°−α',fmtNum(s.peak,1)+' °'],
      ['φ=90° 时 |N_a|','0 N'],
      ['φ=90° 时 |N_b|',fmtNum(s.Fs,4)+' N'],
      ['力三角形 ∽ △MPO','相似比 '+fmtNum(s.c,4)+' N/m'],
      ['判断 A：弹簧弹力变大','错误（恒定 '+fmtNum(s.Fs,3)+' N）'],
      ['判断 B / C：a 杆弹力','B 正确（一直减小）· C 错误'],
      ['判断 D：b 杆弹力','正确（先增大后减小）'],
      ['一句话结论','答案 B、D · 弹簧长度自锁 · 小球走圆弧']
    ]
  }
}
