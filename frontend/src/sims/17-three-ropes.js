// 仿真 17 · 三绳相似三角形（无弹簧）：用"配重绳"顶替弹簧，结论与弹簧版完全一致
// 关键：弹簧两端都推（M 端沿 O→M 向外、O 端沿左下），绳只能拉 → 把锚点放到受力方向的另一侧，
//       经随动滑轮挂恒定配重 W，就得到方向随动、大小恒定的拉力，正好等效弹簧。
import {COL,frame,line,arrow,label,dot,plot,fmtNum} from "../lib/canvasUtils.js"

const rad = d => d * Math.PI / 180
const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
const PURPLE = '#7a4fc4'
const TEAL = '#128f8a'

// 解析量：M 结点三力 T / W / mg 闭合 ∽ △MPO；O 结点三力 Ta / Tb / W 闭合
const calc = (deg, p) => {
  const th = rad(deg), al = rad(p.alpha)
  const cs = Math.cos(th), sn = Math.sin(th), ca = Math.cos(al)
  const c = p.mg / p.h                       // 相似比 mg/h
  const W = c * p.L                          // 配重绳张力，恒定（替代弹簧弹力 Fs）
  const s = Math.sqrt(p.L ** 2 + p.h ** 2 - 2 * p.h * p.L * sn)
  const T = c * s                            // 绳 MP 拉力，随 φ 减小
  const Ta = W * cs / ca                     // 绳 a 拉力，单调减
  const Tb = W * Math.sin(al + th) / ca      // 绳 b 拉力，先增后减
  return {c, W, s, T, Ta, Tb, cs, sn, ca, th, al,
          peak: 90 - p.alpha, Mx: p.L * cs, My: p.L * sn}
}
const view = (W, H, p) => {
  const ox = Math.min(150, W * .18), oy = H - 78
  const sc = Math.min((W - 330) / (p.L + .55), (H - 120) / (p.h + .35))
  return {ox, oy, sc, X: x => ox + x * sc, Y: y => oy - y * sc}
}

export default {
  id:'threeRopes', name:'三绳相似三角形 · 无弹簧（配重绳版）',
  brief:'自动往返 / 拖小球 / 三根绳 / 一根恒定 一根一直减 一根先增后减', rate:1,
  tip:'拖橙色小球沿圆弧走；每根绳末端都挂恒定配重。点「自动演示」自动来回，右侧两个力三角形始终闭合。',
  autoKey:'auto', manualKeys:['phi'],
  sync(p, s) { p.phi = Math.round(s.phi * 10) / 10 },
  legend:[{c:COL.blue,n:'绳 MP 拉力 T'},{c:TEAL,n:'配重绳 W（恒定）'},
          {c:COL.orange,n:'绳 a 拉力 T_a'},{c:PURPLE,n:'绳 b 拉力 T_b'}],
  note:`<b>一句话：</b>弹簧两端都在"推"，绳只会"拉"。只要把锚点放到受力方向的<b>另一侧</b>、经滑轮挂一个恒定配重，就能用<b>三根绳</b>做出一模一样的相似三角形，全程没有弹簧。
  <ol style="margin:6px 0 0;padding-left:20px">
    <li><b>为什么不能直接把绳系在 O：</b>压缩弹簧推 M 沿 O→M 向外、推 O 向左下。绳系在 O 只会把 M 往 O 拉，方向正好相反，小球三力闭合不了。所以改用一根绕过<b>随动滑轮</b>、末端挂配重 W 的绳：滑轮放在 M 的外侧，绳拉 M 沿 O→M 向外 —— 方向和大小都顶替了弹簧。</li>
    <li><b>M 结点 · 三绳闭合：</b>绳 MP 的拉力 T 沿 M→P，配重绳 W 沿 O→M 向外，竖直绳吊重物 mg 向下。三力首尾相接正是 △MPO 的三边，故 <b>T/s = mg/h = W/L</b>。W = (mg/h)·L 与角度无关 → M 沿以 O 为圆心、L 为半径的圆弧走，<b>W 恒定、T 随 φ 减小</b>。</li>
    <li><b>O 结点 · 也是三绳：</b>绳 a 向右下、绳 b 向上、第三根配重绳沿左下（W 恒定）。分解 W 得 <b>T_a = W·cosφ/cosα</b>（一直减）、<b>T_b = W·sin(α+φ)/cosα</b>（先增后减，峰值 φ=90°−α）。</li>
    <li><b>和弹簧版对照：</b>把弹簧弹力 F_s 换成配重 W，四条结论一字不改 —— W 恒定、T 递减、a 减、b 先增后减。差别只在"推力变拉力、锚点挪到另一侧"。</li>
    <li><b>自己验：</b>拖小球或看右下曲线，蓝 T 下降、橙 T_a 下降、紫 T_b 起峰，青色 W 是水平直线。两个力三角形始终与几何三角形相似。</li>
  </ol>
  <b>结论：</b>能构造。三根绳 + 恒定配重完全替代弹簧，相似三角形规律原样保留。`,
  params:[
    {k:'phi',label:'绳/配重绳转角 φ',min:0,max:89,step:1,val:0,unit:'°'},
    {k:'mg',label:'悬挂重物重力 mg',min:4,max:20,step:1,val:10,unit:'N'},
    {k:'h',label:'滑轮高度 OP = h',min:.4,max:1.0,step:.05,val:.6,unit:'m'},
    {k:'L',label:'圆弧半径 OM = L',min:.2,max:.55,step:.05,val:.4,unit:'m'},
    {k:'alpha',label:'绳 a 倾角 α',min:20,max:75,step:1,val:53,unit:'°'},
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
    if (mode !== s.lastAuto) { s.lastAuto = mode; s.autoDir = mode === 'auto' ? (s.phi <= 45 ? 1 : -1) : 0 }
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
  // 画一根"经滑轮挂配重"的绳：从 from 指向 to，to 处小滑轮 + 下垂配重块
  weightRope(ctx, fx, fy, tx, ty, labelText) {
    line(ctx, fx, fy, tx, ty, TEAL, 2.2)
    ctx.save(); ctx.strokeStyle='#4c5872'; ctx.lineWidth=1.8
    ctx.beginPath(); ctx.arc(tx,ty,7,0,Math.PI*2); ctx.stroke(); ctx.restore()
    line(ctx,tx,ty+7,tx,ty+30,'#8a95ad',1.6)
    ctx.save(); ctx.fillStyle=TEAL; ctx.fillRect(tx-9,ty+30,18,16); ctx.restore()
    label(ctx,labelText,tx+12,ty+43,TEAL,10)
  },
  draw(ctx, W, H, s, p) {
    frame(ctx, W, H)
    const v = view(W, H, p), {ox, oy, sc} = v, X = v.X, Y = v.Y
    const g0 = calc(s.phi0, p)

    // O 点、P 点（滑轮）、小球 M
    const px = ox, py = Y(p.h)
    const mx = X(s.Mx), my = Y(s.My)
    dot(ctx, ox, oy, 4.5, '#17223c'); label(ctx,'O',ox - 18,oy + 18,'#17223c',12)
    ctx.save(); ctx.strokeStyle='#4c5872'; ctx.lineWidth=2
    ctx.beginPath(); ctx.arc(px,py-8,9,0,Math.PI*2); ctx.stroke(); ctx.restore()
    line(ctx,px-30,py-22,px+30,py-22,'#7d889e',4)
    for(let i=0;i<8;i++) line(ctx,px-28+i*8,py-22,px-34+i*8,py-30,'#c3ccdc',1)
    label(ctx,'P',px+14,py-14,'#6d7893',11)
    label(ctx,'h = '+fmtNum(p.h,2)+' m',ox+8,(oy+py)/2,'#8a95ad',10)

    // 圆弧轨迹 + 初始虚影 + 轨迹点
    ctx.save(); ctx.strokeStyle='#dfe6f4'; ctx.setLineDash([4,5]); ctx.lineWidth=1.4
    ctx.beginPath(); ctx.arc(ox,oy,p.L*sc,-rad(89),0,false); ctx.stroke(); ctx.restore()
    for (let i=0;i<s.trace.length;i+=6) dot(ctx,X(s.trace[i][0]),Y(s.trace[i][1]),1.6,'#cbd5e8')
    ctx.save(); ctx.globalAlpha=.35; dot(ctx,X(g0.Mx),Y(g0.My),10,COL.grey); ctx.restore()
    label(ctx,'M₀',X(g0.Mx)+10,Y(g0.My)+18,COL.grey,10)
    line(ctx,ox,oy,mx,my,'#e8edf6',1,[3,3])

    // M 结点三根绳
    // 1) 绳 MP（拉力 T）
    line(ctx,mx,my,px,py,COL.blue,2.2)
    arrow(ctx,px-9,py-8,px-34,py+34,COL.blue,2)
    label(ctx,'F = T',px-64,py+44,COL.blue,11)
    // 2) 配重绳：M → 外侧随动滑轮（拉 M 沿 O→M 向外，张力 W 恒定）
    const qx = s.Mx + .30*Math.cos(s.th), qy = s.My + .30*Math.sin(s.th)
    this.weightRope(ctx, mx, my, X(qx), Y(qy), 'W='+fmtNum(s.W,2)+'N')
    // 3) 竖直绳吊重物 mg
    line(ctx,mx,my,mx,my+44,'#8a95ad',2)
    ctx.save(); ctx.fillStyle=COL.red; ctx.fillRect(mx-9,my+44,18,15); ctx.restore()
    label(ctx,'mg='+fmtNum(p.mg,0)+'N',mx+12,my+57,COL.red,10)

    // 小球 M
    ctx.save(); ctx.fillStyle='#fff2e4'; ctx.strokeStyle=COL.orange; ctx.lineWidth=2.4
    ctx.beginPath(); ctx.arc(mx,my,10,0,Math.PI*2); ctx.fill(); ctx.stroke(); ctx.restore()
    dot(ctx,mx,my,2.4,COL.orange)
    ctx.save(); ctx.strokeStyle=(s.grab==='m'||s.hover==='m')?COL.orange:'#b9c5da'
    ctx.lineWidth=(s.grab==='m'||s.hover==='m')?2.5:1.4
    ctx.setLineDash(s.grab==='m'?[]:[4,3]); ctx.beginPath(); ctx.arc(mx,my,15,0,Math.PI*2); ctx.stroke(); ctx.restore()
    label(ctx,'↻ 拖我',mx+18,my-14,s.grab==='m'?COL.orange:'#9aa6bd',10)
    label(ctx,'L='+fmtNum(p.L,2)+'m',(ox+mx)/2-22,(oy+my)/2+16,COL.green,10)

    // O 结点三根绳
    // 绳 a：O → 右下地锚
    const aLen=.46, ax=X(aLen*Math.cos(s.al)), ay=Y(-aLen*Math.sin(s.al))
    line(ctx, ox, oy, ax, ay, COL.orange, 2.2)
    label(ctx,'绳 a',(ox+ax)/2-4,(oy+ay)/2+14,COL.orange,10)
    line(ctx,ax-12,ay-8,ax+12,ay-8,'#4c5872',3)
    for(let i=0;i<5;i++) line(ctx,ax-10+i*5,ay-8,ax-15+i*5,ay+2,'#c3ccdc',1)
    label(ctx,'α='+fmtNum(p.alpha,0)+'°',ox+36,oy-8,'#8a95ad',10)
    // 绳 b：O → 正上支架
    line(ctx, ox, oy, px, py, PURPLE, 2.2)
    label(ctx,'绳 b',ox+8,(oy+py)/2,PURPLE,10)
    // 第三根配重绳：O → 左下随动滑轮（拉 O 向左下，张力 W 恒定）
    const rx = -.30*Math.cos(s.th), ry = -.30*Math.sin(s.th)
    this.weightRope(ctx, ox, oy, X(rx), Y(ry), '')

    // O 点力箭头：Ta 右下、Tb 向上、W 左下
    const Lo = q => Math.max(10, Math.min(50, q*3.6))
    arrow(ctx,ox,oy,ox+Math.cos(s.al)*Lo(s.Ta),oy+Math.sin(s.al)*Lo(s.Ta),COL.orange,1.8)
    arrow(ctx,ox,oy,ox,oy-Lo(s.Tb),PURPLE,1.8)
    label(ctx,'T_a',ox+40,oy+16,COL.orange,10)
    label(ctx,'T_b',ox+6,oy-Lo(s.Tb)-4,PURPLE,10)

    label(ctx,'三绳相似三角形 · 无弹簧（配重绳版）',20,24,'#17223c',13)
    label(ctx,'φ='+fmtNum(s.phi,1)+'°   W='+fmtNum(s.W,3)+' N（恒定）   T='+fmtNum(s.T,3)+' N',20,44,'#4c5872',11)
    label(ctx,'T_a='+fmtNum(s.Ta,3)+' N ↓      T_b='+fmtNum(s.Tb,3)+' N（峰值 '+fmtNum(s.peak,0)+'°）',20,62,'#4c5872',11)

    // 左侧力三角形（M 结点）：∽ △MPO，三条边 T / mg / W
    const th1 = Math.min(78, H*.17), k1 = th1/p.h, tx1 = 30, ty1 = H*.52
    label(ctx,'M 结点力三角形 ∽ △MPO',tx1,ty1-th1-22,'#6d7893',10)
    label(ctx,'T/s = mg/h = W/L',tx1,ty1-th1-8,'#8a95ad',9)
    const a1=[tx1 - p.L*s.cs*k1, ty1-(p.h-p.L*s.sn)*k1], b1=[a1[0],a1[1]+p.h*k1]
    arrow(ctx,tx1,ty1,a1[0],a1[1],COL.blue,1.8)
    arrow(ctx,a1[0],a1[1],b1[0],b1[1],COL.red,1.8)
    arrow(ctx,b1[0],b1[1],tx1,ty1,TEAL,1.8)

    // 右侧上力三角形（O 结点）：三绳 Ta / Tb / W 闭合
    const oScale = Math.min(1.4, 62/Math.max(s.W,1))
    const tx2 = W-250, ty2 = Math.min(H*.46, 240)
    label(ctx,'O 结点三绳闭合',tx2-20,ty2-78,'#6d7893',10)
    const o1=[tx2 + s.Ta*oScale*Math.cos(s.al), ty2 + s.Ta*oScale*Math.sin(s.al)]
    const o2=[o1[0] - s.W*oScale*Math.cos(s.th), o1[1] - s.W*oScale*Math.sin(s.th)]
    arrow(ctx,tx2,ty2,o1[0],o1[1],COL.orange,1.8)
    arrow(ctx,o1[0],o1[1],o2[0],o2[1],TEAL,1.8)
    arrow(ctx,o2[0],o2[1],tx2,ty2,PURPLE,1.8)

    // 右下曲线：T 蓝、Ta 橙、Tb 紫、W 青（水平线）
    const B={x:W-286,y:Math.max(H-176,H*.57),w:262,h:Math.min(126,H*.34)},cs=[],ca=[],cb=[],cw=[]
    for(let i=0;i<=60;i++){const d=89*i/60,q=calc(d,p);cs.push([d,q.T]);ca.push([d,q.Ta]);cb.push([d,q.Tb]);cw.push([d,q.W])}
    const ymax=Math.max(...cs.map(q=>q[1]),...ca.map(q=>q[1]),...cb.map(q=>q[1]),1)*1.12
    plot(ctx,B,[{pts:cs,c:COL.blue},{pts:ca,c:COL.orange},{pts:cb,c:PURPLE},{pts:cw,c:TEAL,dash:[4,3]}],0,89,0,ymax,'φ / °','力 / N')
    const px0=q=>B.x+6+q/89*(B.w-12), py0=q=>B.y+B.h-6-q/ymax*(B.h-12)
    if(s.peak>0&&s.peak<89){line(ctx,px0(s.peak),B.y+2,px0(s.peak),B.y+B.h-2,'#d6c2ee',1,[3,3]);label(ctx,'T_b 峰',px0(s.peak)+3,B.y+12,PURPLE,9)}
    dot(ctx,px0(s.phi),py0(s.T),3.4,COL.blue)
    dot(ctx,px0(s.phi),py0(s.Ta),3.4,COL.orange)
    dot(ctx,px0(s.phi),py0(s.Tb),3.4,PURPLE)
    label(ctx,'蓝 T  橙 T_a  紫 T_b  青 W(恒)',B.x+4,B.y+B.h+14,'#8a95ad',10)
    label(ctx,'无弹簧 · 配重绳 W 恒定 · T 与 T_a 递减 · T_b 先增后减',20,H-16,'#17223c',11)
  },
  rows(s,p){
    const T0=s.c*Math.hypot(p.L,p.h), peakV=s.W/s.ca
    return [
      ['转角 φ',fmtNum(s.phi,1)+' °'],
      ['圆弧半径 OM = L',fmtNum(p.L,3)+' m'],
      ['相似比 c = mg/h',fmtNum(s.c,4)+' N/m'],
      ['配重绳张力 W = cL',fmtNum(s.W,4)+' N（恒定）'],
      ['绳段 MP 长 s',fmtNum(s.s,4)+' m'],
      ['绳 MP 拉力 T = cs',fmtNum(s.T,4)+' N'],
      ['初态 T₀',fmtNum(T0,4)+' N'],
      ['绳 a 倾角 α',fmtNum(p.alpha,1)+' °'],
      ['绳 a 拉力 T_a = W cosφ/cosα',fmtNum(s.Ta,4)+' N'],
      ['绳 b 拉力 T_b = W sin(α+φ)/cosα',fmtNum(s.Tb,4)+' N'],
      ['绳 b 峰值 W/cosα',fmtNum(peakV,4)+' N'],
      ['峰值 φ = 90°−α',fmtNum(s.peak,1)+' °'],
      ['三绳能否平衡','能（W 恒定、T/T_a 减、T_b 先增后减）'],
      ['φ=90° 时 T_a','0 N'],
      ['φ=90° 时 T_b',fmtNum(s.W,4)+' N'],
      ['M 结点力三角形','∽ △MPO，相似比 '+fmtNum(s.c,4)+' N/m'],
      ['O 结点力三角形','三绳 T_a / T_b / W 闭合'],
      ['与弹簧版对比','把弹簧弹力 F_s 换成配重 W，规律全同'],
      ['一句话结论','可以无弹簧 · 绳替代须锚点挪到受力另一侧']
    ]
  }
}
