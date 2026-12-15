// 仿真 19 · 力板：三配重自由结点（加权费马点）
//
// 装置（实物可实现，无任何随动机构，重力方向与图面一致）：
//   竖直力板（一块立起来的实验板）。三个定滑轮用螺栓固定在板上，轮轴垂直板面、位置固定；
//   三根轻绳从板面上的一个**轻质小环 M** 出发，绕过各自滑轮后，在板前**竖直下垂**悬挂砝码。
//   · 滑轮轴反力由板承担，不进小环的隔离体；
//   · 板面只给垂直板面的法向支撑，不影响面内平衡（小环贴板滑动，板面光滑）；
//   · 小环为轻环（m≈0；若不可忽略，把它的重力并入第三个砝码即可）；
//   · 轻绳 + 光滑定滑轮 + 准静态 ⇒ 绳张力恒等于所挂砝码的重力 Wᵢ。
//   ★ 上一版是「水平力桌 + 桌边滑轮 + 桌下砝码」的俯视图：砝码其实垂直挂在**桌下**，
//     俯视图里却被画成沿半径"甩"到桌外，重力方向与图面不一致 —— 那才是"不符合物理世界"的来源。
//     本版把装置立起来：绳在板面内、砝码沿重力方向竖直下垂，图上所见即真实方向。
//
// 几何即力：M 是平面内一个自由点（两维自由度），平衡条件 Σ Wᵢ uᵢ = 0（uᵢ 为 M 指向第 i 个滑轮的单位向量）
//   就是   M = argmin Σ Wᵢ |M − Pᵢ|        —— 加权费马点（Fermat–Weber 点）。
//   张角由力三角形闭合经余弦定理唯一决定：cos α_ij = (W_k² − W_i² − W_j²)/(2W_iW_j)，
//   等价于拉密定理 W₁/sinα₂₃ = W₂/sinα₃₁ = W₃/sinα₁₂ = 2R。
//
// 存在条件（比「配重构成三角形」更严，且正确）：
//   M 落在三角形内部时 ∠P_i M P_j ∈ (θ_k, 180°)，θ_k 是布局在 P_k 的内角。
//   于是「有内部平衡」⇔ 每个 k 都有 α_ij(由配重定) > θ_k(由布局定)。
//   等权时化为经典结论：三角形三个内角都 < 120° 才有费马点，否则结点被拉到钝角顶点。
//   等价判据：W_k < |W_i u_i + W_j u_j|（在顶点 P_k 处另两力的合力）。
import {COL,frame,line,arrow,label,dot,plot,fmtNum} from "../lib/canvasUtils.js"

const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
const rad=d=>d*Math.PI/180, degR=r=>r*180/Math.PI
const TEAL='#128f8a', PURPLE='#7d51c8'
const C=[COL.blue,PURPLE,COL.green]

// 三种滑轮布局（数学角，度；板心为原点、半径 1）。
// 选值原则：① 三个"竖直下垂段"都落在结点区之外（|x| 足够大），不与张角弧打架；
//          ② 入绳与竖直向下的夹角都明显不为 0，滑轮各自都是真正的转向件；
//          ③ 每个布局的内角都 < 120°，等权时必有内部费马点。
const LAYOUTS={
  even:{n:'均衡（内角 42.5°/77.5°/60°）', th:[30,150,235]},
  iso: {n:'上宽（内角 52.5°/82.5°/45°）', th:[45,135,240]},
  skew:{n:'偏置（内角 40°/70°/70°）',    th:[25,165,245]},
}

const unit=(a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy);return d<1e-15?[0,0]:[dx/d,dy/d]}

// 装置几何：滑轮位置、三内角 θ_k、顶点 P_k 处另两力的合力大小 T_k
const geom=(p)=>{
  const L=LAYOUTS[p.layout]||LAYOUTS.even
  const P=L.th.map(t=>[Math.cos(rad(t)),Math.sin(rad(t))])
  const W=[clamp(Number(p.W1)||10,2,20),clamp(Number(p.W2)||10,2,20),clamp(Number(p.W3)||10,2,20)]
  const th=[0,1,2].map(k=>{
    const i=(k+1)%3,j=(k+2)%3, a=unit(P[k],P[i]), b=unit(P[k],P[j])
    return Math.acos(clamp(a[0]*b[0]+a[1]*b[1],-1,1))
  })
  const T=[0,1,2].map(k=>{
    const i=(k+1)%3,j=(k+2)%3
    const a=unit(P[k],P[i]), b=unit(P[k],P[j])
    return Math.hypot(W[i]*a[0]+W[j]*b[0], W[i]*a[1]+W[j]*b[1])
  })
  return {P,W,th,T,L}
}

const gradOf=(P,W,M)=>{
  let gx=0,gy=0
  for(let i=0;i<3;i++){
    const dx=M[0]-P[i][0], dy=M[1]-P[i][1], d=Math.max(Math.hypot(dx,dy),1e-12)
    gx+=W[i]*dx/d; gy+=W[i]*dy/d
  }
  return [gx,gy]
}
// 阻尼牛顿：凸函数 Σ W_i|M−P_i| 的内点最小点（Hessian 正定、唯一）。
// 线搜索以**梯度范数**为判据 —— 用函数值判据会被浮点噪声卡在 ~1e-9 的闭合残差上。
const solveInner=(P,W)=>{
  let M=[(P[0][0]+P[1][0]+P[2][0])/3,(P[0][1]+P[1][1]+P[2][1])/3]
  for(let it=0;it<90;it++){
    const g=gradOf(P,W,M), gN=Math.hypot(g[0],g[1])
    if(gN<1e-15) break
    let a=0,b=0,c=0
    for(let i=0;i<3;i++){
      const dx=M[0]-P[i][0], dy=M[1]-P[i][1], d=Math.max(Math.hypot(dx,dy),1e-12)
      a+=W[i]*(1/d-dx*dx/(d*d*d)); b+=W[i]*(-dx*dy/(d*d*d)); c+=W[i]*(1/d-dy*dy/(d*d*d))
    }
    const det=a*c-b*b
    let sx,sy
    if(det>1e-16){ sx=-(c*g[0]-b*g[1])/det; sy=-(-b*g[0]+a*g[1])/det }
    else { const n=Math.max(gN,1e-15); sx=-g[0]/n*1e-4; sy=-g[1]/n*1e-4 }
    if(!isFinite(sx)||!isFinite(sy)) break
    let t=1, ok=false
    while(t>1e-10){
      const nx=M[0]+t*sx, ny=M[1]+t*sy
      const g2=gradOf(P,W,[nx,ny]), g2N=Math.hypot(g2[0],g2[1])
      if(g2N<gN*(1-1e-12)){ M=[nx,ny]; ok=true; break }
      t*=0.5
    }
    if(!ok) break
  }
  return M
}

const d0=u=>Math.abs(u[0])+Math.abs(u[1])>1e-12

// 完整状态：平衡点（内部 or 顶点）、三力、实测张角
const solve=(p)=>{
  const {P,W,th,T,L}=geom(p)
  let at=null
  for(let k=0;k<3;k++) if(W[k]>=T[k]-1e-12){ at=k; break }
  const M = at===null ? solveInner(P,W) : P[at].slice()
  const u=[],F=[0,0]
  for(let i=0;i<3;i++){
    const d=Math.hypot(P[i][0]-M[0],P[i][1]-M[1])
    const ui = d<1e-12 ? [0,0] : [(P[i][0]-M[0])/d,(P[i][1]-M[1])/d]
    u.push(ui); F[0]+=W[i]*ui[0]; F[1]+=W[i]*ui[1]
  }
  const alpha=(i,j)=> d0(u[i])&&d0(u[j]) ? degR(Math.acos(clamp(u[i][0]*u[j][0]+u[i][1]*u[j][1],-1,1))) : NaN
  const deg=[alpha(0,1),alpha(1,2),alpha(2,0)]
  // 余弦定理值：α₁₂ ↔ 第三力 W₃(k=2)；α₂₃ ↔ k=0；α₃₁ ↔ k=1
  const theory=[2,0,1].map(k=>{
    const i=(k+1)%3, j=(k+2)%3, w=W[k]
    return degR(Math.acos(clamp((w*w-W[i]*W[i]-W[j]*W[j])/(2*W[i]*W[j]),-1,1)))
  })
  return {P,W,th,T,L,M,at,u,F,deg,theory}
}

const view=(W,H)=>{
  const x0=18, x1=clamp(W*0.545,300,W-330)
  const y0=96, y1=H-20
  const cx=(x0+x1)/2, cy=(y0+y1)/2
  const Rt=Math.max(58,Math.min((x1-x0)/2-36,(y1-y0)/2-30))
  const rp=Rt*0.82          // 滑轮所在圆（单位 1）对应的像素半径
  return {cx,cy,Rt,rp,x0,x1,y0,y1}
}

const roundRect=(ctx,x,y,w,h,r)=>{
  ctx.beginPath()
  ctx.moveTo(x+r,y); ctx.lineTo(x+w-r,y); ctx.quadraticCurveTo(x+w,y,x+w,y+r)
  ctx.lineTo(x+w,y+h-r); ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h)
  ctx.lineTo(x+r,y+h); ctx.quadraticCurveTo(x,y+h,x,y+h-r)
  ctx.lineTo(x,y+r); ctx.quadraticCurveTo(x,y,x+r,y); ctx.closePath()
}

// 固定定滑轮：螺栓底板 + 轮缘 + 轮槽 + 轮轴（全部画在板面上）
const pulley=(ctx,px,py,Rw)=>{
  ctx.save()
  ctx.beginPath(); ctx.arc(px,py,Rw+5.5,0,Math.PI*2)
  ctx.fillStyle='#eef2f9'; ctx.fill(); ctx.strokeStyle='#c3ccdc'; ctx.lineWidth=1.1; ctx.stroke()
  ctx.beginPath(); ctx.arc(px,py,Rw,0,Math.PI*2)
  ctx.fillStyle='#ffffff'; ctx.fill(); ctx.strokeStyle='#4c5872'; ctx.lineWidth=1.9; ctx.stroke()
  ctx.beginPath(); ctx.arc(px,py,Rw-2.6,0,Math.PI*2)
  ctx.strokeStyle='#dbe3f1'; ctx.lineWidth=1; ctx.stroke()
  ctx.beginPath(); ctx.arc(px,py,3,0,Math.PI*2); ctx.fillStyle='#4c5872'; ctx.fill()
  ctx.restore()
  // 螺栓（示意"固定在板上"）
  dot(ctx,px,py-Rw-2,1.5,'#aab6cc'); dot(ctx,px,py+Rw+2,1.5,'#aab6cc')
}

export default {
  id:'forceGeometry', name:'力板 · 三配重自由结点（加权费马点）',
  brief:'三定滑轮螺栓固定在板上 / 绳在板面内、砝码竖直下垂 / 小环自己滑到平衡 / 张角只由配重比定',
  rate:1,
  tip:'调三个砝码，小环会自己滑到平衡位置；也可以直接拖小环，松手后它会滑回平衡点。点「自动演示」让 W₃ 扫过临界，看结点被拉到滑轮处。',
  autoKey:'auto', manualKeys:['W3','layout'],
  sync(p,s){ p.W3=Math.round(s.W3*10)/10 },
  legend:[{c:COL.blue,n:'绳 1 · T₁=W₁'},{c:PURPLE,n:'绳 2 · T₂=W₂'},
          {c:COL.green,n:'绳 3 · T₃=W₃'},{c:TEAL,n:'力三角形（边长=三配重）'}],
  note:`<b>一句话：</b>这是一块竖直的<b>力板</b>——三个定滑轮用螺栓固定在板上（轮轴垂直板面），三根轻绳从板面上的<b>轻质小环</b>出发，绕过滑轮后各自<b>竖直下垂</b>悬挂砝码。砝码多重、绳张力就多大；小环会<b>自己滑到</b>唯一那个三力闭合的位置，而三个砝码的重量比就把三根绳的张角锁死了。
  <ol style="margin:6px 0 0;padding-left:20px">
    <li><b>装置为什么自洽：</b>绳全部在<b>板面内</b>，砝码沿重力方向<b>竖直下垂</b>——重力方向与图面一致，既没有"桌下悬挂的配重被画到桌外"，也没有任何随动件。滑轮轮轴固定在板上（反力由板承担，不进小环的隔离体）；板面光滑，只在需要时给<b>垂直板面</b>的法向力（它垂直于板面，不参与面内平衡，平衡时甚至可以为零）；小环是<b>轻环</b>（m≈0，若不可忽略就把它的重力并入第三个砝码）；轻绳 + 光滑定滑轮 + 缓慢移动 ⇒ 绳张力恒等于所挂砝码的重力。</li>
    <li><b>平衡点就是加权费马点：</b>设 u_i 为小环指向第 i 个滑轮的单位向量，平衡条件写成矢量式 <b>Σ W_i u_i = 0</b>，与「小环静止在势能极小处」完全等价（小环移动 dM 时砝码升降做功 Σ W_i u_i·dM）。这个极小点正是三点加权距离和 <b>Σ W_i |M − P_i|</b> 的最小点，即 Fermat–Weber 点。</li>
    <li><b>张角只由配重比定：</b>三力闭合 ⇒ 力三角形三边恰为 W₁、W₂、W₃ ⇒ 余弦定理 <b>cos α_ij = (W_k² − W_i² − W_j²)/(2W_iW_j)</b>，等价拉密定理 <b>W₁/sinα₂₃ = W₂/sinα₃₁ = W₃/sinα₁₂ = 2R</b>。<b>滑轮固定在哪儿只决定小环落在哪里，不改变张角</b> —— 换布局（右侧「布局」选项）可实测验证。</li>
    <li><b>存在条件（比「配重能构成三角形」更严）：</b>小环在三角形内部时，∠P_iMP_j 落在 <b>(θ_k, 180°)</b> 之间（θ_k 是布局在 P_k 的内角；贴到 P_k 时趋于 θ_k、贴到边 P_iP_j 时趋于 180°）。所以「有内部平衡」⇔ 每个 k 都满足 <b>α_ij(由配重定) > θ_k(由布局定)</b>，等价于 <b>W_k &lt; |W_i u_i + W_j u_j|</b>（顶点 P_k 处另两力的合力）。等权时化为教科书结论：<b>三角形三个内角都小于 120° 才有费马点</b>。</li>
    <li><b>变化规律一 · W₃ 增大：</b>cos α₁₂ 增大 ⇒ <b>α₁₂ 一直减小</b>（绳 1、2 靠拢去合成更大的合力平衡 W₃），α₂₃、α₃₁ 增大；小环同时朝第 3 个滑轮移动，最终被拉到滑轮上（退化）。</li>
    <li><b>变化规律二 · 等大即对称：</b>W₁=W₂=W₃ 时三张角恒为 <b>120°</b>（第一费马点），三绳三分对称，且<b>与滑轮布局无关</b>；任一配重偏离，对称立刻破缺。</li>
    <li><b>变化规律三 · 几何给张角封顶：</b>右下曲线是 α₁₂(W₃) 的余弦定理值，橙色水平线是布局内角 θ₃。两条线的交点就是临界配重 <b>T₃ = √(W₁²+W₂²+2W₁W₂cosθ₃)</b>；超过它，小环已经贴在第 3 个滑轮上，α₁₂ 再也降不下去。θ₃ 越小（布局越尖），可达的张角范围越大 —— 这是纯几何的限制，与力无关。</li>
    <li><b>变化规律四 · 旋转简并：</b>整体转动三个滑轮（＝另选一种布局的方位）不改变任何张角与拉密比，只把小环带到一个新位置：解只由配重比决定，位置由布局决定。</li>
  </ol>
  <b>结论：</b>三个砝码的重量比唯一决定三根绳的张角（等大时 120°）；小环落在哪儿由滑轮布局决定；布局内角给张角设定下限，越过就退化。整个过程由小环自己完成：没有滑动接点、没有外力牵引、没有随动滑轮，也不存在与重力方向矛盾的画法。`,
  params:[
    {k:'W1',label:'砝码 1 重力 W₁',min:2,max:20,step:1,val:10,unit:'N'},
    {k:'W2',label:'砝码 2 重力 W₂',min:2,max:20,step:1,val:10,unit:'N'},
    {k:'W3',label:'砝码 3 重力 W₃',min:2,max:20,step:.5,val:10,unit:'N'},
    {type:'select',k:'layout',label:'滑轮布局（板上位置）',val:'even',
     options:[{v:'even',n:'均衡 42.5/77.5/60°'},{v:'iso',n:'上宽 52.5/82.5/45°'},{v:'skew',n:'偏置 40/70/70°'}]},
    {type:'select',k:'auto',label:'演示方式',val:'auto',
     options:[{v:'auto',n:'自动扫 W₃'},{v:'manual',n:'手动调砝码'}]},
  ],
  init(p){
    const s={t:0, W3:clamp(Number(p.W3)||10,2,20), lastAuto:p.auto||'manual',
             autoDir:(Number(p.W3)||10)<=11?1:-1, grab:null, hover:null, M:[0,0], slide:false}
    const r=solve(p)
    s.M=r.M.slice()
    Object.assign(s,r)
    return s
  },
  step(dt,p,s){
    s.t+=dt
    const mode=p.auto||'manual'
    if(mode!==s.lastAuto){ s.lastAuto=mode; s.autoDir=s.W3<=11?1:-1 }
    if(mode==='auto'){
      s.W3+=s.autoDir*2.0*dt
      if(s.W3>=19.8){ s.W3=19.8; s.autoDir=-1 }
      if(s.W3<=2.2){ s.W3=2.2; s.autoDir=1 }
    } else {
      const tgt=clamp(Number(p.W3)||10,2,20)
      s.W3+=clamp(tgt-s.W3,-12*dt,12*dt)
    }
    const r=solve({...p,W3:s.W3})
    Object.assign(s,r)
    // 过阻尼梯度流：小环在势能场里自己滑到平衡点（拖动时由指针控制）
    if(!s.grab){
      if(s.at!==null){ s.M=s.P[s.at].slice() }
      else {
        const g=gradOf(s.P,s.W,s.M)
        const n=Math.hypot(g[0],g[1])
        if(n>1e-7){
          const sp=Math.min(n*0.55,2.4)
          s.M[0]+=(-g[0]/n)*sp*dt
          s.M[1]+=(-g[1]/n)*sp*dt
        } else s.M=r.M.slice()
      }
      s.slide=Math.hypot(s.M[0]-r.M[0],s.M[1]-r.M[1])>2e-3
      if(!s.slide) s.M=r.M.slice()
    }
    s.F=gradOf(s.P,s.W,s.M).map(v=>-v)   // 作用在小环上的合力
  },
  pointer(kind,x,y,s,p,W,H){
    const v=view(W,H), mx=v.cx+s.M[0]*v.rp, my=v.cy-s.M[1]*v.rp
    const near=Math.hypot(x-mx,y-my)<26
    if(kind==='hover'){ s.hover=near?'m':null; return near }
    if(kind==='down'){ if(!near) return false; s.grab='m'; s.hover='m'; p.auto='manual'; return true }
    if(kind==='up'){ s.grab=null; return true }
    if(kind==='move'&&s.grab){
      let ux=(x-v.cx)/v.rp, uy=(v.cy-y)/v.rp
      const n=Math.hypot(ux,uy)
      if(n>0.92){ ux*=0.92/n; uy*=0.92/n }
      s.M=[ux,uy]
      s.F=gradOf(s.P,s.W,s.M).map(q=>-q)
      return true
    }
    return false
  },
  draw(ctx,W,H,s,p){
    frame(ctx,W,H)
    const v=view(W,H), {cx,cy,rp}=v
    const toX=u=>cx+u[0]*rp, toY=u=>cy-u[1]*rp
    const ok=s.at===null
    const Rw=clamp(rp*0.135,9,13)

    // ── 顶部信息 ──────────────────────────────────────────────
    label(ctx,'力板 · 三配重自由结点（加权费马点）',18,24,'#17223c',13)
    label(ctx, ok ? 'α₁₂='+fmtNum(s.deg[0],1)+'°   α₂₃='+fmtNum(s.deg[1],1)+'°   α₃₁='+fmtNum(s.deg[2],1)+'°   （拉密比 2R='+fmtNum(s.W[0]/Math.sin(rad(s.deg[1])),3)+' N）'
                  : '结点已被拉到滑轮 '+(s.at+1)+' 处 · 张角无定义（无内部平衡）',
          18,44, ok?'#4c5872':COL.red, 11)
    label(ctx,'W=('+s.W.map(q=>fmtNum(q,1)).join(', ')+') N   布局内角 θ=('+s.th.map(q=>fmtNum(degR(q),1)).join(', ')+')°   '
              +(s.at!==null?'小环被滑轮 '+(s.at+1)+' 挡住':(s.slide?'小环正在滑向平衡点':'小环已静止于平衡点')),
          18,62,'#4c5872',10.5)
    label(ctx, ok ? '力三角形闭合 ΣWᵢuᵢ=0 · 误差 '+Math.hypot(...s.F).toExponential(1)
                  : '⚠ W'+(s.at+1)+' ≥ 另两力在滑轮处的合力 '+fmtNum(s.T[s.at],2)+' N ⇒ 无法在板内平衡',
          18,78, ok?'#6d7893':COL.red, 10.5)

    // ── 力板（竖直实验板） ────────────────────────────────────
    ctx.save()
    roundRect(ctx,v.x0,v.y0,v.x1-v.x0,v.y1-v.y0,10)
    ctx.fillStyle='#fbfcfe'; ctx.fill()
    ctx.strokeStyle='#dbe3f1'; ctx.lineWidth=2.5; ctx.stroke()
    roundRect(ctx,v.x0+7,v.y0+7,v.x1-v.x0-14,v.y1-v.y0-14,7)
    ctx.strokeStyle='#eef2f9'; ctx.lineWidth=1; ctx.stroke()
    ctx.restore()
    // 四角螺栓（板是实体、滑轮固定其上）
    for(const [gx,gy] of [[v.x0+13,v.y0+13],[v.x1-13,v.y0+13],[v.x0+13,v.y1-13],[v.x1-13,v.y1-13]]){
      dot(ctx,gx,gy,3.2,'#e6ecf6'); dot(ctx,gx,gy,1.5,'#b9c5da')
    }
    label(ctx,'↓ g  竖直向下',v.x1-92,v.y0+19,'#c2cbd9',9.5)

    // ── 三个定滑轮（固定） ───────────────────────────────────
    for(let i=0;i<3;i++) pulley(ctx,toX(s.P[i]),toY(s.P[i]),Rw)
    for(let i=0;i<3;i++){
      const px=toX(s.P[i]), py=toY(s.P[i])
      label(ctx,'P'+(i+1),px+12,py-Rw-3,C[i],10)
    }

    // ── 绳：小环 → 绕过滑轮 → 竖直下垂 → 砝码 ────────────────
    const mx=toX(s.M), my=toY(s.M)
    for(let i=0;i<3;i++){
      const px=toX(s.P[i]), py=toY(s.P[i])
      const dx=mx-px, dy=my-py, d=Math.hypot(dx,dy)
      const ux=d>1e-9?dx/d:0, uy=d>1e-9?dy/d:0
      // 竖直下垂段长度：不越过板的下边缘
      const hang=Math.max(12,Math.min(rp*0.62, v.y1-12-(py+Rw)-16))
      const wy=py+Rw+hang

      if(s.at!==i && d>Rw+6){
        // 入绳到轮缘
        line(ctx,mx,my,px+ux*Rw,py+uy*Rw,C[i],2.2)
        // 绕过轮缘（取短弧）
        const a1=Math.atan2(uy,ux), a2=Math.PI/2
        let dd=a2-a1
        while(dd>Math.PI) dd-=2*Math.PI
        while(dd<-Math.PI) dd+=2*Math.PI
        ctx.save(); ctx.beginPath(); ctx.lineWidth=1.8; ctx.strokeStyle=C[i]
        ctx.arc(px,py,Rw,a1,a1+dd,dd<0); ctx.stroke(); ctx.restore()
      }
      // 竖直下垂段（先白描边：读出"在板面前方垂落"）
      line(ctx,px,py+Rw,px,wy,'#ffffff',5)
      line(ctx,px,py+Rw,px,wy,C[i],1.8)
      // 砝码（钩码）
      ctx.save()
      roundRect(ctx,px-11,wy,22,15,3)
      ctx.fillStyle='#ffffff'; ctx.fill()
      ctx.strokeStyle=C[i]; ctx.lineWidth=1.7; ctx.stroke()
      dot(ctx,px,wy,1.7,C[i])
      ctx.restore()
      // 标签放在砝码外侧（远离板心），避免与张角弧、绳交叉
      const outward = px>=cx ? 1 : -1
      label(ctx,'W'+(i+1)+'='+fmtNum(s.W[i],1)+' N',
            outward>0 ? px+18 : px-18-56, wy+11.5, C[i], 9.5)
      // 张力箭头：作用在小环上的拉力**指向滑轮**（沿 −u，不可画反）
      const ropeLen=d-Rw-11
      const La=Math.min(16+26*(s.W[i]/20), Math.max(8,ropeLen-8))
      if(s.at!==i && ropeLen>26){
        const ax=-ux, ay=-uy
        arrow(ctx,mx+ax*13,my+ay*13,mx+ax*La,my+ay*La,C[i],2,6)
        label(ctx,'T'+(i+1),mx+ax*(La+8)-ay*11-4,my+ay*(La+8)+ax*11+4,C[i],9.5)
      }
    }

    // ── 三段张角弧 + 标注（以自由小环 M 为圆心） ─────────────
    const room=Math.max(0,(1-Math.hypot(s.M[0],s.M[1]))*rp)
    const r0=Math.max(15,Math.min(rp*0.34,room*0.76,42))
    for(let i=0;i<3;i++){
      if(!ok) break
      const a1=Math.atan2(s.u[i][1],s.u[i][0]), a2=Math.atan2(s.u[(i+1)%3][1],s.u[(i+1)%3][0])
      let d=a2-a1; while(d>Math.PI) d-=2*Math.PI; while(d<-Math.PI) d+=2*Math.PI
      // 两端各留 5% 空隙：三段弧才读得成"三张角"，否则首尾相接成一个整圆，像装饰环
      const t0=a1+d*0.08, t1=a1+d*0.92
      ctx.save(); ctx.strokeStyle='#c2cddf'; ctx.lineWidth=1.4; ctx.beginPath()
      for(let k=0;k<=26;k++){
        const t=t0+(t1-t0)*k/26
        k?ctx.lineTo(mx+Math.cos(t)*r0,my-Math.sin(t)*r0):ctx.moveTo(mx+Math.cos(t)*r0,my-Math.sin(t)*r0)
      }
      ctx.stroke(); ctx.restore()
      // 弧只作定性提示：三个张角的具体数值在顶部信息行与右下读数区，板内不再重复标注
    }

    // ── 小环 M ───────────────────────────────────────────────
    ctx.save(); ctx.beginPath(); ctx.arc(mx,my,10.5,0,Math.PI*2)
    ctx.fillStyle= s.grab? '#ffe9d6':'#fffaf4'; ctx.fill()
    ctx.strokeStyle=s.slide||s.grab?COL.orange:'#e0a273'; ctx.lineWidth=2.4; ctx.stroke(); ctx.restore()
    dot(ctx,mx,my,2.6,'#c8863f')
    if(s.grab||s.slide) label(ctx,'自由小环',mx-24,my+26,'#b98a55',9.5)

    // ── 右上：力三角形 ────────────────────────────────────────
    const bx=v.x1+16, bw=W-bx-22
    label(ctx,'右：力三角形（三边 = 三配重，首尾相接）',bx,106,'#6d7893',11)
    label(ctx,'内角 θ_k = 180° − α_ij；退化 ⇔ 某配重 ≥ 另两力在滑轮处的合力',bx,121,'#8a95ad',9)
    if(s.W[0]+s.W[1]>s.W[2]+1e-9&&s.W[1]+s.W[2]>s.W[0]+1e-9&&s.W[2]+s.W[0]>s.W[1]+1e-9){
      const A=[0,0], Bv=[s.W[0],0]
      const ang=Math.acos(clamp((s.W[0]**2+s.W[1]**2-s.W[2]**2)/(2*s.W[0]*s.W[1]),-1,1))
      const Cc=[s.W[1]*Math.cos(ang),-s.W[1]*Math.sin(ang)]
      const xs=[A[0],Bv[0],Cc[0]], ys=[A[1],Bv[1],Cc[1]]
      const w0=Math.max(Math.max(...xs)-Math.min(...xs),1), h0=Math.max(Math.max(...ys)-Math.min(...ys),1)
      const sc=Math.min((bw-36)/w0,44/h0)
      const ox=bx+(bw-w0*sc)/2-Math.min(...xs)*sc
      const oy=128-Math.min(...ys)*sc
      const MP=q=>[ox+q[0]*sc,oy+q[1]*sc]
      const [p0,p1,p2]=[A,Bv,Cc].map(MP)
      const cc=ok?[COL.blue,PURPLE,COL.green]:['#c3cedd','#cdd7e4','#d7e0ea']
      arrow(ctx,p0[0],p0[1],p1[0],p1[1],cc[0],1.9)
      arrow(ctx,p1[0],p1[1],p2[0],p2[1],cc[1],1.9)
      arrow(ctx,p2[0],p2[1],p0[0],p0[1],cc[2],1.9)
      label(ctx,'W₁',(p0[0]+p1[0])/2-9,(p0[1]+p1[1])/2+12,cc[0],9.5)
      label(ctx,'W₂',(p1[0]+p2[0])/2+5,(p1[1]+p2[1])/2+2,cc[1],9.5)
      label(ctx,'W₃',(p2[0]+p0[0])/2-24,(p2[1]+p0[1])/2+2,cc[2],9.5)
      if(!ok) label(ctx,'力三角形能闭合，但布局内角不够 ⇒ 结点贴到滑轮上',bx,200,COL.orange,9.5)
    } else {
      const sum=s.W[0]+s.W[1]+s.W[2], mx3=Math.max(...s.W)
      const collinear=[0,1,2].some(k=>{
        const i=(k+1)%3, j=(k+2)%3
        return Math.abs(s.W[i]+s.W[j]-s.W[k])<1e-6
      })
      label(ctx, collinear?'三配重共线（最大者 = 另两者之和）⇒ 力三角形退化为线段'
                          :'三配重无法构成力三角形 ⇒ 任何布局都无内部平衡',bx,150,COL.red,10.5)
      if(sum>0) label(ctx,'边长 '+s.W.map(q=>fmtNum(q,1)).join(' / ')+' N，不满足 |Wᵢ−Wⱼ| < W_k < Wᵢ+Wⱼ',bx,166,'#8a95ad',9)
    }

    // ── 右下：α₁₂(W₃) 曲线 + 布局内角水平线 ──────────────────
    const Bx={x:bx,y:Math.max(H-158,206),w:bw,h:Math.max(58,Math.min(116,H*0.31))}
    const wLo=Math.max(0.5,Math.abs(s.W[0]-s.W[1])), wHi=Math.max(s.W[0]+s.W[1],3)
    const th3=degR(s.th[2]), crit=s.T[2]
    const segA=[], segB=[]
    for(let i=0;i<=140;i++){
      const w3=wLo+(wHi-wLo)*i/140
      const c=(w3*w3-s.W[0]**2-s.W[1]**2)/(2*s.W[0]*s.W[1])
      ;(w3<=crit?segA:segB).push([w3,degR(Math.acos(clamp(c,-1,1)))])
    }
    plot(ctx,Bx,[{pts:segA,c:COL.blue,lw:1.8},{pts:segB,c:'#b9c5da',lw:1.6,dash:[4,3]}],
         wLo,wHi,0,185,'W₃ / N','α₁₂ / °')
    const Yof=a=>Bx.y+Bx.h-6-clamp(a,0,185)/185*(Bx.h-12)
    const Xof=w=>Bx.x+6+(w-wLo)/((wHi-wLo)||1)*(Bx.w-12)
    line(ctx,Bx.x+24,Yof(th3),Bx.x+Bx.w-3,Yof(th3),COL.orange,1.4,[5,3])
    label(ctx,'--- θ₃='+fmtNum(th3,1)+'° 张角下界',Bx.x+Bx.w-116,Bx.y+13,COL.orange,9)
    dot(ctx,Xof(clamp(s.W[2],wLo,wHi)),Yof(ok?s.deg[0]:th3),3.8,ok?COL.blue:COL.red)
    label(ctx,'临界 W₃='+fmtNum(crit,2)+' N · 实线可行 / 虚线退化',Bx.x+6,Bx.y+Bx.h+11,'#8a95ad',9)
  },
  rows(s,p){
    const ok=s.at===null
    const lami=[s.W[0]/Math.sin(rad(s.deg[1])),s.W[1]/Math.sin(rad(s.deg[2])),s.W[2]/Math.sin(rad(s.deg[0]))]
    return [
      ['砝码 W₁ / W₂ / W₃', s.W.map(q=>fmtNum(q,2)).join(' / ')+' N'],
      ['绳张力 T₁ / T₂ / T₃', s.W.map(q=>fmtNum(q,2)).join(' / ')+' N'],
      ['布局内角 θ₁/θ₂/θ₃', s.th.map(q=>fmtNum(degR(q),2)).join(' / ')+' °'],
      ['平衡位置', ok?'内点（加权费马点）':'顶点：滑轮 '+(s.at+1)],
      ['实测张角 α₁₂/α₂₃/α₃₁', ok?s.deg.map(q=>fmtNum(q,3)).join(' / ')+' °':'无定义'],
      ['余弦定理值（同序）', ok?s.theory.map(q=>fmtNum(q,3)).join(' / ')+' °':'—'],
      ['三张角之和', ok?fmtNum(s.deg.reduce((a,b)=>a+b,0),3)+' °':'—'],
      ['拉密比 W₁/sinα₂₃', ok?fmtNum(lami[0],4)+' N':'—'],
      ['拉密比 W₂/sinα₃₁', ok?fmtNum(lami[1],4)+' N':'—'],
      ['拉密比 W₃/sinα₁₂', ok?fmtNum(lami[2],4)+' N':'—'],
      ['顶点合力 T₁/T₂/T₃', s.T.map(q=>fmtNum(q,3)).join(' / ')+' N'],
      ['内部平衡临界 W₃', fmtNum(s.T[2],3)+' N'],
      ['三力闭合残差 |ΣWᵢuᵢ|', Math.hypot(...s.F).toExponential(2)+' N'],
      ['小环坐标 (x, y)·R', '('+fmtNum(s.M[0],4)+', '+fmtNum(s.M[1],4)+')'],
      ['小环是否滑动中', s.grab?'拖动中':(s.slide?'滑动中':'已静止')],
      ['平衡判据 α_ij > θ_k', ok?'成立':'不成立'],
    ]
  }
}
