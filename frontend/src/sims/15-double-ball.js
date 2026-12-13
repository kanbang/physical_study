// 仿真 15 · 等长双绳悬挂双球的准静态推转（单选，答案 A）
// 与题目 p20 配套：自动往返 / 直接拖球；△OO₁O₂ 形状固定，整体绕 O 刚体转动。
import {COL,frame,line,arrow,label,dot,plot,fmtNum} from "../lib/canvasUtils.js"

const rad = d => d * Math.PI / 180
const clamp = (v, a, b) => Math.max(a, Math.min(b, v))

// 随体正交基：v 沿对称轴（O→中点），u 沿连心线 O₁→O₂；竖直向下 = cosψ·v − sinψ·u
const calc = (deg, p) => {
  const d = Math.sqrt(Math.max(1e-6, p.l ** 2 - p.R ** 2))
  const beta = Math.asin(clamp(p.R / p.l, 0, .99))
  const pmax = 90 - beta * 180 / Math.PI
  const psi = clamp(deg, 0, pmax), th = rad(psi)
  const cs = Math.cos(th), sn = Math.sin(th)
  const v = [sn, -cs], u = [cs, sn]              // 物理坐标：x 右、y 上
  const O1 = [d * v[0] - p.R * u[0], d * v[1] - p.R * u[1]]
  const O2 = [d * v[0] + p.R * u[0], d * v[1] + p.R * u[1]]
  const C  = [d * v[0], d * v[1]]
  const T = p.mg * p.l * cs / d                  // T₁ = T₂
  const N = p.mg / d * (d * sn + p.R * cs)       // = (mgl/d)·sin(ψ+β)
  const F = 2 * p.mg * sn                        // 整体法
  return {d, beta, pmax, psi, th, cs, sn, v, u, O1, O2, C, T, N, F}
}
const view = (W, H, p) => {
  const ox = W * .28, oy = 95
  const sc = Math.min((W - 330) / (2 * (p.l + p.R)), (H - 150) / (p.l + p.R))
  return {ox, oy, sc, X: x => ox + x * sc, Y: y => oy - y * sc}
}

export default {
  id:'doubleBall', name:'等长双绳双球 · 缓慢推转',
  brief:'自动往返 / 拖球 / 绳力一直减 / N 与 F 一直增', rate:1,
  tip:'直接拖 A 球或 B 球让整体绕 O 转动；点「自动演示」可看到末态 O₂ 恰好与 O 等高。',
  autoKey:'auto', manualKeys:['psi'],
  sync(p, s) { p.psi = Math.round(s.psi * 10) / 10 },
  legend:[{c:COL.blue,n:'绳拉力 T₁ = T₂'},{c:COL.red,n:'重力 mg'},
          {c:COL.green,n:'A 对 B 的弹力 N'},{c:COL.orange,n:'推力 F'}],
  note:`<b>一句话：</b>两绳等长、球心距恒为 2R，△OO₁O₂ 三边全固定，整个"三脚架"只能绕 O 整体转动；两绳拉力一直减小，弹力 N 与推力 F 一直增大，只有 A 正确。
  <ol style="margin:6px 0 0;padding-left:20px">
    <li><b>几何先定死：</b>中线长 d = √(l²−R²)，半顶角 β = arcsin(R/l)，两绳夹角恒为 2β。唯一变量是对称轴与竖直向下的夹角 ψ，末态「O₂ 与 O 等高」等价于 ψ = 90°−β。</li>
    <li><b>整体法求推力：</b>把两球看成整体，两绳拉力对称、合力沿对称轴，在连心线方向没有分量；于是 F = 2mg·sinψ，一直增大 → C 错。</li>
    <li><b>隔离 B 球求绳力：</b>沿对称轴列式得 T₂ = mgl·cosψ/d，一直减小 → <b>A 对</b>；同法对 A 球得 T₁ = T₂，也是一直减小 → D 错。</li>
    <li><b>弹力一直增大：</b>沿连心线列式得 N = (mgl/d)·sin(ψ+β)，而 ψ+β 从 β 增到恰好 90°，正弦单调增到 1，峰值就落在末态 → B「先增大后减小」错。</li>
    <li><b>自己验一遍：</b>右下三条曲线分别是 T（降）、N（升）、F（升）；末态数值上 N(end) 与 T(0) 同为 mgl/d，是结构对称带来的巧合。</li>
  </ol>
  <b>答案：A。</b>「缓慢推」意味着每一帧都是平衡态，摩擦力与惯性都不用考虑。`,
  params:[
    {k:'psi',label:'整体转角 ψ',min:0,max:90,step:1,val:0,unit:'°'},
    {k:'mg',label:'每球重力 mg',min:4,max:20,step:1,val:10,unit:'N'},
    {k:'l',label:'绳长 l',min:.6,max:1.5,step:.1,val:1.0,unit:'m'},
    {k:'R',label:'球半径 R',min:.1,max:.35,step:.05,val:.2,unit:'m'},
    {type:'select',k:'auto',label:'演示方式',options:[{v:'auto',n:'自动往返（推荐）'},{v:'manual',n:'手动拖 ψ'}],val:'auto'}
  ],
  init(p) {
    const q = calc(Number(p.psi) || 0, p)
    const mode = p.auto || 'manual'
    const s = {t:0, psi:q.psi, psi0:q.psi, lastAuto:mode,
               autoDir: mode === 'auto' ? (q.psi <= q.pmax/2 ? 1 : -1) : 0,
               grab:null, hover:null, trace:[]}
    Object.assign(s, q)
    return s
  },
  step(dt, p, s) {
    s.t += dt
    const mode = p.auto || 'manual'
    const pmax = calc(0, p).pmax
    if (mode !== s.lastAuto) {
      s.lastAuto = mode
      s.autoDir = mode === 'auto' ? (s.psi <= pmax/2 ? 1 : -1) : 0
    }
    if (mode === 'auto') {
      s.psi += s.autoDir * 12 * dt
      if (s.psi >= pmax) { s.psi = pmax; s.autoDir = -1 }
      if (s.psi <= 0) { s.psi = 0; s.autoDir = 1 }
    } else {
      const target = clamp(Number(p.psi) || 0, 0, pmax)
      s.psi += clamp(target - s.psi, -160 * dt, 160 * dt)
    }
    Object.assign(s, calc(s.psi, p))
    s.trace.push([s.O2[0], s.O2[1]]); if (s.trace.length > 200) s.trace.shift()
  },
  pointer(kind, x, y, s, p, W, H) {
    const v = view(W, H, p)
    if (kind === 'up') { s.grab = null; return true }
    const hit = q => Math.hypot(x - v.X(q[0]), y - v.Y(q[1])) < p.R * v.sc * .85
    const nearB = hit(s.O2), nearA = hit(s.O1)
    if (kind === 'hover') { s.hover = nearB ? 'b' : nearA ? 'a' : null; return nearB || nearA }
    if (kind === 'down') {
      if (!nearB && !nearA) return false
      s.grab = nearB ? 'b' : 'a'; s.hover = s.grab
      p.auto = 'manual'
      return true
    }
    if (kind === 'move' && s.grab) {
      const px = (x - v.ox) / v.sc, py = (v.oy - y) / v.sc
      const dir = Math.atan2(px, -py) * 180 / Math.PI
      const beta = Math.asin(clamp(p.R / p.l, 0, .99)) * 180 / Math.PI
      const pmax = 90 - beta
      p.psi = Math.round(clamp(s.grab === 'b' ? dir - beta : dir + beta, 0, pmax) * 10) / 10
      s.psi = p.psi
      Object.assign(s, calc(s.psi, p))
      return true
    }
    return false
  },
  draw(ctx, W, H, s, p) {
    frame(ctx, W, H)
    const v = view(W, H, p), {ox, oy, sc} = v, X = v.X, Y = v.Y
    const g0 = calc(s.psi0, p)
    const betaDeg = s.beta * 180 / Math.PI

    // 天花板与悬点 O
    line(ctx,ox-58,oy-18,ox+58,oy-18,'#7d889e',4)
    for(let i=0;i<9;i++) line(ctx,ox-52+i*13,oy-18,ox-58+i*13,oy-26,'#c3ccdc',1)
    dot(ctx,ox,oy,5,'#17223c')
    label(ctx,'O',ox-16,oy+4,'#17223c',12)

    // 转动圆弧（两球心各自绕 O，半径 l / 半径 l）
    ctx.save(); ctx.strokeStyle='#e5ebf6'; ctx.setLineDash([4,5]); ctx.lineWidth=1.3
    ctx.beginPath(); ctx.arc(ox,oy,p.l*sc,0,Math.PI/2); ctx.stroke()
    ctx.restore()
    for(let i=0;i<s.trace.length;i+=6) dot(ctx,X(s.trace[i][0]),Y(s.trace[i][1]),1.6,'#cbd5e8')
    // 末态等高参考线
    line(ctx,ox-20,oy,X(p.l+.18),oy,'#dfe6f4',1,[4,4])
    label(ctx,'末态等高线',ox-76,oy-8,'#a2abc0',9)

    // 初始位置虚影
    ctx.save(); ctx.globalAlpha=.30; ctx.setLineDash([4,4])
    for(const q of [g0.O1,g0.O2]) {
      ctx.strokeStyle=COL.grey; ctx.lineWidth=1.6
      ctx.beginPath(); ctx.arc(X(q[0]),Y(q[1]),p.R*sc,0,Math.PI*2); ctx.stroke()
    }
    ctx.restore()

    // 对称轴（O → 中点 C）与 ψ 标注
    line(ctx,ox,oy,X(s.C[0]),Y(s.C[1]),'#c8d2e6',1.4,[5,4])
    label(ctx,'ψ = '+fmtNum(s.psi,1)+'°',ox-88,oy+34,'#6d7893',11)
    label(ctx,'2β = '+fmtNum(betaDeg*2,1)+'°（恒定）',ox-88,oy+50,'#8a95ad',10)

    // 两根轻绳
    const a=[X(s.O1[0]),Y(s.O1[1])], b=[X(s.O2[0]),Y(s.O2[1])]
    line(ctx,ox,oy,a[0],a[1],COL.blue,2.2)
    line(ctx,ox,oy,b[0],b[1],COL.blue,2.2)
    label(ctx,'l = '+fmtNum(p.l,2)+' m',(ox+b[0])/2+8,(oy+b[1])/2,'#6d7893',10)

    // 两球（光滑、相切）
    const ball=(q,c,fill)=>{
      ctx.save(); ctx.fillStyle=fill; ctx.strokeStyle=c; ctx.lineWidth=2.2
      ctx.beginPath(); ctx.arc(X(q[0]),Y(q[1]),p.R*sc,0,Math.PI*2); ctx.fill(); ctx.stroke(); ctx.restore()
      dot(ctx,X(q[0]),Y(q[1]),3,c)
    }
    ball(s.O1,'#4c78c8','#eaf1ff'); ball(s.O2,'#3f9a80','#e6f7f1')
    label(ctx,'A',a[0]-6,a[1]+5,'#2f56a8',13)
    label(ctx,'B',b[0]-6,b[1]+5,'#0d8266',13)
    label(ctx,'O₁',a[0]-30,a[1]+20,'#6d7893',10)
    label(ctx,'O₂',b[0]+10,b[1]+20,'#6d7893',10)
    // 可拖虚线圈
    const ring=(q,hot,c)=>{
      ctx.save(); ctx.strokeStyle=hot?c:'#b9c5da'; ctx.lineWidth=hot?2.5:1.4
      ctx.setLineDash(hot?[]:[5,4]); ctx.beginPath()
      ctx.arc(X(q[0]),Y(q[1]),p.R*sc+7,0,Math.PI*2); ctx.stroke(); ctx.restore()
    }
    ring(s.O1,s.grab==='a'||s.hover==='a','#4c78c8')
    ring(s.O2,s.grab==='b'||s.hover==='b','#0d8266')
    label(ctx,'↻ 拖我',a[0]-30,a[1]-p.R*sc-14,s.grab==='a'?'#4c78c8':'#9aa6bd',10)

    // 力箭头：绳拉力沿 -w，重力向下，N 与 F 沿 u（连心线方向）
    const Ls = q => Math.max(16, Math.min(70, q * 2.6))
    const ux = s.u[0], uy = -s.u[1]        // 画面方向（y 向下）
    const dirA = [a[0]-ox, a[1]-oy], dirB = [b[0]-ox, b[1]-oy]
    const unit = q => { const n=Math.hypot(q[0],q[1])||1; return [q[0]/n,q[1]/n] }
    const uA=unit(dirA), uB=unit(dirB)
    arrow(ctx,a[0],a[1],a[0]-uA[0]*Ls(s.T),a[1]-uA[1]*Ls(s.T),COL.blue,2)
    arrow(ctx,b[0],b[1],b[0]-uB[0]*Ls(s.T),b[1]-uB[1]*Ls(s.T),COL.blue,2)
    arrow(ctx,a[0],a[1],a[0],a[1]+Ls(p.mg),COL.red,1.8)
    arrow(ctx,b[0],b[1],b[0],b[1]+Ls(p.mg),COL.red,1.8)
    if (s.F > .05) {
      const fx0 = a[0]-ux*(p.R*sc+Ls(s.F)), fy0 = a[1]-uy*(p.R*sc+Ls(s.F))
      arrow(ctx,fx0,fy0,fx0+ux*Ls(s.F),fy0+uy*Ls(s.F),COL.orange,2.4)
      label(ctx,'F = '+fmtNum(s.F,2)+' N',fx0-2,fy0-10,COL.orange,10,'right')
    }
    // 从球面出发画弹力箭头，长度再短也不会压在球上
    const nx0 = b[0]+ux*p.R*sc, ny0 = b[1]+uy*p.R*sc
    arrow(ctx,nx0,ny0,nx0+ux*Ls(s.N),ny0+uy*Ls(s.N),COL.green,2.4)
    label(ctx,'N = '+fmtNum(s.N,2)+' N',nx0+ux*Ls(s.N)+6,ny0+uy*Ls(s.N)-4,COL.green,10)
    label(ctx,'mg',a[0]+6,a[1]+Ls(p.mg),COL.red,10)
    label(ctx,'T',b[0]-uB[0]*Ls(s.T)-10,b[1]-uB[1]*Ls(s.T)-6,COL.blue,10)

    label(ctx,'等长双绳双球 · 准静态推转（△OO₁O₂ 形状固定）',20,24,'#17223c',13)
    label(ctx,'ψ='+fmtNum(s.psi,1)+'°   β='+fmtNum(betaDeg,2)+'°   ψ+β='+fmtNum(s.psi+betaDeg,2)+'°（末态 90°）',20,44,'#4c5872',11)
    label(ctx,'T₁=T₂='+fmtNum(s.T,3)+' N ↓    N='+fmtNum(s.N,3)+' N ↑    F='+fmtNum(s.F,3)+' N ↑',20,62,'#4c5872',11)

    // 右侧上：三个解析式（行距随画布自适应，避免压住下方曲线）
    const tx = W - 282, ty = Math.max(26, H * .09), st = Math.min(22, H * .046)
    label(ctx,'解析式（ψ 为唯一变量）',tx,ty,'#17223c',12)
    label(ctx,'d = √(l²−R²) = '+fmtNum(s.d,4)+' m',tx,ty+st,'#6d7893',10.5)
    label(ctx,'T₁ = T₂ = mgl·cosψ / d',tx,ty+2*st,COL.blue,10.5)
    label(ctx,'N = (mgl/d)·sin(ψ+β)',tx,ty+3*st,COL.green,10.5)
    label(ctx,'F = 2mg·sinψ',tx,ty+4*st,COL.orange,10.5)
    label(ctx,'末态 ψ = 90°−β = '+fmtNum(s.pmax,2)+'°',tx,ty+5*st,'#6d7893',10.5)
    label(ctx,'T(end) = mgR/d = '+fmtNum(p.mg*p.R/s.d,3)+' N',tx,ty+6*st,'#6d7893',10.5)
    label(ctx,'N(end) = mgl/d = '+fmtNum(p.mg*p.l/s.d,3)+' N',tx,ty+7*st,'#6d7893',10.5)

    // 右下：T / N / F 三条解析曲线 + 当前工作点 + 末态竖线
    const B = {x:W-286,y:Math.max(H-176,H*.57),w:262,h:Math.min(126,H*.34)}, ct=[], cn=[], cf=[]
    for(let i=0;i<=60;i++) {
      const d = s.pmax*i/60, q = calc(d,p)
      ct.push([d,q.T]); cn.push([d,q.N]); cf.push([d,q.F])
    }
    const ymax = Math.max(...ct.map(q=>q[1]),...cn.map(q=>q[1]),...cf.map(q=>q[1]),1)*1.12
    plot(ctx,B,[{pts:ct,c:COL.blue},{pts:cn,c:COL.green},{pts:cf,c:COL.orange}],0,s.pmax,0,ymax,'ψ / °','力 / N')
    const px0 = q => B.x+6+q/(s.pmax||1)*(B.w-12), py0 = q => B.y+B.h-6-q/ymax*(B.h-12)
    dot(ctx,px0(s.psi),py0(s.T),3.6,COL.blue)
    dot(ctx,px0(s.psi),py0(s.N),3.6,COL.green)
    dot(ctx,px0(s.psi),py0(s.F),3.6,COL.orange)
    label(ctx,'蓝 T（一直减）  绿 N / 橙 F（一直增）',B.x+4,B.y+B.h+14,'#8a95ad',10)
    label(ctx,'只有 A 正确：OO₂ 拉力一直减小 · N 与 F 一直增大 · T₁ = T₂',20,H-16,'#17223c',11)
  },
  rows(s,p) {
    const betaDeg = s.beta*180/Math.PI
    return [
      ['整体转角 ψ',fmtNum(s.psi,2)+' °'],
      ['半顶角 β = arcsin(R/l)',fmtNum(betaDeg,3)+' °'],
      ['两绳夹角 2β（恒定）',fmtNum(2*betaDeg,3)+' °'],
      ['中线长 d = √(l²−R²)',fmtNum(s.d,4)+' m'],
      ['末态 ψ_max = 90°−β',fmtNum(s.pmax,3)+' °'],
      ['ψ + β',fmtNum(s.psi+betaDeg,3)+' °（末态 90°）'],
      ['绳拉力 T₁ = T₂ = mgl cosψ/d',fmtNum(s.T,4)+' N'],
      ['初态 T₂(0) = mgl/d',fmtNum(p.mg*p.l/s.d,4)+' N'],
      ['末态 T₂ = mgR/d',fmtNum(p.mg*p.R/s.d,4)+' N'],
      ['A 对 B 弹力 N = (mgl/d) sin(ψ+β)',fmtNum(s.N,4)+' N'],
      ['初态 N(0) = mgR/d',fmtNum(p.mg*p.R/s.d,4)+' N'],
      ['末态 N = mgl/d',fmtNum(p.mg*p.l/s.d,4)+' N'],
      ['推力 F = 2mg sinψ（整体法）',fmtNum(s.F,4)+' N'],
      ['末态 F_max = 2mg d/l',fmtNum(2*p.mg*s.d/p.l,4)+' N'],
      ['判断 A：OO₂ 拉力一直减小','正确（T ∝ cosψ）'],
      ['判断 B / C / D','错误（N、F 一直增大；T₁ = T₂ 一直减小）'],
      ['一句话结论','答案 A · 整体绕 O 刚体转动 · 两绳夹角恒定']
    ]
  }
}
