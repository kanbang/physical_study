/* 30 天竞赛起步 · 第 3 周（曲线运动、圆周与万有引力） */

export default {
  week: 3,
  phase: '曲线运动与天体',
  color: '#b86a12',
  title: '第 3 周 · 圆周运动与万有引力：找圆心、找向心力',
  intro: '曲线运动的题，第一步永远是找出「谁提供了指向圆心的合力」。本周从向心加速度出发，走过水平面、竖直面、圆锥摆，再上升到行星与卫星——所有天体题都只是「万有引力提供向心力」的不同写法。',
  days: [
    {
      day: 13, kind: 'lesson', title: '圆周运动与向心力', minutes: 45,
      tags: ['圆周运动', '向心力'],
      goals: ['掌握线速度、角速度、周期之间的关系', '会找向心力来源并列 $F_n=m\\frac{v^2}{r}$ 求临界条件'],
      concept: [
        {t: '描述圆周运动的物理量', d: '线速度 $v=\\dfrac{\\Delta s}{\\Delta t}$（方向沿切线）；角速度 $\\omega=\\dfrac{\\Delta\\theta}{\\Delta t}$；周期 $T$、转速 $n$；关系 $v=\\omega r$，$\\omega=\\dfrac{2\\pi}{T}=2\\pi n$。同轴传动的物体角速度相等；皮带、齿轮不打滑传动时轮缘线速度大小相等。'},
        {t: '向心加速度与向心力', d: '向心加速度 $a_n=\\dfrac{v^2}{r}=\\omega^2r=\\dfrac{4\\pi^2}{T^2}r$，方向始终指向圆心，只改变速度方向、不改变速率。向心力 $F_n=m\\dfrac{v^2}{r}$ 是效果力，由某个真实的力或几个力的合力提供；受力分析时只能画真实力，不能再额外画一个「向心力」。匀速圆周运动的合外力就是向心力。'},
        {t: '圆周运动的临界问题', d: '水平转盘上不滑动的条件：$m\\omega^2r\\le\\mu mg$，临界角速度 $\\omega_{\\max}=\\sqrt{\\dfrac{\\mu g}{r}}$。竖直平面内轻绳（或内轨道）模型：最高点恰能通过时绳拉力（压力）为零，$mg=m\\dfrac{v^2}{r}$，$v_{\\min}=\\sqrt{gr}$；轻杆（或管道）模型最高点速度可以为零。'}
      ],
      formulas: [
        '$v=\\omega r$，$\\omega=\\dfrac{2\\pi}{T}$，$a_n=\\dfrac{v^2}{r}=\\omega^2r=\\dfrac{4\\pi^2}{T^2}r$',
        '$F_n=m\\dfrac{v^2}{r}=m\\omega^2r$（向心力是效果力，由真实力的合力提供）',
        '水平转盘临界 $\\omega_{\\max}=\\sqrt{\\dfrac{\\mu g}{r}}$；竖直绳模型最高点 $v_{\\min}=\\sqrt{gr}$'
      ],
      example: {
        q: '质量 $m=2\\ \\text{kg}$ 的质点做匀速圆周运动，轨迹半径 $r=0.5\\ \\text{m}$，周期 $T=2\\ \\text{s}$。求质点的角速度、线速度、向心加速度与向心力大小。',
        a: '角速度 $\\omega=\\dfrac{2\\pi}{T}=\\dfrac{2\\pi}{2}=\\pi\\ \\text{rad/s}\\approx3.14\\ \\text{rad/s}$。线速度 $v=\\omega r=\\pi\\times0.5\\approx1.57\\ \\text{m/s}$。向心加速度 $a_n=\\omega^2r=\\pi^2\\times0.5\\approx4.93\\ \\text{m/s}^2$。向心力 $F_n=ma_n=2\\times4.93\\approx9.87\\ \\text{N}$。检验：$a_n=\\dfrac{v^2}{r}=\\dfrac{2.47}{0.5}\\approx4.93\\ \\text{m/s}^2$ ✓。'
      },
      drills: [
        {level: '基础', q: '地球赤道上的物体随地球自转做匀速圆周运动。已知地球半径 $R=6.4\\times10^6\\ \\text{m}$，自转周期 $T=24\\ \\text{h}=86400\\ \\text{s}$，求赤道上物体的线速度大小和向心加速度大小（保留两位有效数字）。', hint: '物体随地球自转一周的轨迹周长 $2\\pi R$，时间 $T$。', ans: '$v\\approx4.7\\times10^2\\ \\text{m/s}$，$a\\approx3.4\\times10^{-2}\\ \\text{m/s}^2$', sol: '$v=\\dfrac{2\\pi R}{T}=\\dfrac{2\\times3.14\\times6.4\\times10^6}{86400}\\approx4.7\\times10^2\\ \\text{m/s}$；$a=\\dfrac{v^2}{R}\\approx\\dfrac{(4.65\\times10^2)^2}{6.4\\times10^6}\\approx3.4\\times10^{-2}\\ \\text{m/s}^2$。（远小于 $g$，所以赤道上物体所受万有引力几乎全部表现为重力，向心力只占很小一部分。）'},
        {level: '提高', q: '如图所示的传动装置（文字描述）：$A$、$B$ 两轮通过不打滑的皮带传动，半径 $r_A=2r_B$；$C$ 轮与 $B$ 轮固定在同一转轴上，半径 $r_C=r_B$。当 $A$ 轮匀速转动时，求 $A$、$C$ 两轮边缘质点的线速度之比、角速度之比与向心加速度之比。', hint: '皮带传动：$v_A=v_B$；同轴传动：$\\omega_B=\\omega_C$；再用 $v=\\omega r$、$a=v\\omega$。', ans: '$v_A:v_C=1:1$，$\\omega_A:\\omega_C=1:2$，$a_A:a_C=1:2$', sol: '皮带不打滑：$v_A=v_B$。$B$、$C$ 同轴：$\\omega_B=\\omega_C$。又 $r_C=r_B$，故 $v_C=\\omega_C r_C=\\omega_B r_B=v_B=v_A$，所以 $v_A:v_C=1:1$。$\\omega_A=\\dfrac{v_A}{r_A}=\\dfrac{v_B}{2r_B}=\\dfrac12\\omega_B=\\dfrac12\\omega_C$，即 $\\omega_A:\\omega_C=1:2$。向心加速度 $a=v\\omega$，故 $a_A:a_C=1:2$。'},
        {level: '挑战', q: '水平转盘上距转轴 $r=0.5\\ \\text{m}$ 处放一质量 $m=1\\ \\text{kg}$ 的物块，物块随转盘一起匀速转动。物块与转盘间的最大静摩擦力为重力的 $0.4$ 倍，$g=10\\ \\text{m/s}^2$，物块可视为质点。求转盘角速度的最大值；若转盘以最大角速度的一半转动，物块受到的摩擦力多大？', hint: '静摩擦力提供向心力；达到最大值时 $\\mu mg=m\\omega_{\\max}^2r$。', ans: '$\\omega_{\\max}=2\\sqrt2\\approx2.83\\ \\text{rad/s}$；一半角速度时 $f=2\\ \\text{N}$', sol: '最大静摩擦 $f_{\\max}=0.4mg=4\\ \\text{N}$，提供向心力：$f_{\\max}=m\\omega_{\\max}^2r$，$\\omega_{\\max}=\\sqrt{\\dfrac{4}{1\\times0.5}}=\\sqrt8=2\\sqrt2\\approx2.83\\ \\text{rad/s}$。若 $\\omega=\\dfrac{\\omega_{\\max}}{2}$，则所需向心力 $f=m\\omega^2r=\\dfrac{f_{\\max}}{4}=1\\ \\text{N}$，小于最大静摩擦，物块做匀速圆周运动，静摩擦力 $f=1\\ \\text{N}$。注意：不是 $2\\ \\text{N}$——向心力与 $\\omega^2$ 成正比。'}
      ]
    },
    {
      day: 14, kind: 'lesson', title: '圆周运动模型：水平面、圆锥摆与竖直面', minutes: 50,
      tags: ['圆周运动', '圆锥摆', '竖直圆周'],
      goals: ['掌握圆锥摆的角速度、周期与绳张力公式', '区分绳模型与杆模型在竖直面内最高点的临界条件'],
      concept: [
        {t: '水平面内的圆周运动', d: '向心力由水平方向的合力提供，竖直方向合力为零。常见模型：转盘上的物块靠静摩擦；圆锥摆靠绳拉力的水平分量；漏斗内壁靠支持力的水平分量。切记：重力和支持力在竖直方向互相平衡，不提供向心力，不能把重力算进去。'},
        {t: '圆锥摆', d: '长为 $L$ 的轻绳系一质量 $m$ 的小球，绳与竖直方向成 $\\theta$ 角，小球在水平面内做匀速圆周运动，半径 $r=L\\sin\\theta$。竖直方向 $T\\cos\\theta=mg$；水平方向 $T\\sin\\theta=m\\omega^2r$。联立得 $\\omega=\\sqrt{\\dfrac{g}{L\\cos\\theta}}$，$T_{\\text{周}}=2\\pi\\sqrt{\\dfrac{L\\cos\\theta}{g}}$；绳张力 $F_T=\\dfrac{mg}{\\cos\\theta}$；向心加速度 $a=g\\tan\\theta$。'},
        {t: '竖直面内的圆周运动', d: '轻绳（内轨道）模型：最高点最小速度 $v_{\\min}=\\sqrt{gr}$（此时绳拉力或轨道压力为零）；$v<\\sqrt{gr}$ 时小球到不了最高点就脱离圆轨道。轻杆（管道）模型：最高点速度可以为零，杆可提供支持力或拉力。最低点向心加速度向上，处于超重状态，绳拉力大于重力。'}
      ],
      formulas: [
        '圆锥摆：$\\omega=\\sqrt{\\dfrac{g}{L\\cos\\theta}}$，$T_{\\text{周}}=2\\pi\\sqrt{\\dfrac{L\\cos\\theta}{g}}$，$F_T=\\dfrac{mg}{\\cos\\theta}$',
        '水平面圆周：水平合力 $=m\\omega^2r$，竖直合力 $=0$',
        '竖直绳模型最高点：$mg=m\\dfrac{v_{\\min}^2}{r}$ ⇒ $v_{\\min}=\\sqrt{gr}$；杆模型 $v_{\\min}=0$'
      ],
      example: {
        q: '长 $L=1\\ \\text{m}$ 的轻绳一端固定在天花板上，另一端系一质量 $m=0.5\\ \\text{kg}$ 的小球，小球在水平面内做匀速圆周运动，绳与竖直方向的夹角 $\\theta=37^\\circ$，$g=10\\ \\text{m/s}^2$，$\\sin37^\\circ=0.6$，$\\cos37^\\circ=0.8$。求小球运动的半径、绳的张力、角速度与周期。',
        a: '半径 $r=L\\sin37^\\circ=1\\times0.6=0.6\\ \\text{m}$。竖直方向：$F_T\\cos37^\\circ=mg$，$F_T=\\dfrac{5}{0.8}=6.25\\ \\text{N}$。水平方向：$F_T\\sin37^\\circ=m\\omega^2r$，$m\\omega^2r=6.25\\times0.6=3.75\\ \\text{N}$，$\\omega^2=\\dfrac{3.75}{0.5\\times0.6}=12.5$，$\\omega=\\sqrt{12.5}\\approx3.54\\ \\text{rad/s}$。周期 $T=\\dfrac{2\\pi}{\\omega}\\approx\\dfrac{6.28}{3.54}\\approx1.78\\ \\text{s}$。检验：$\\omega=\\sqrt{\\dfrac{g}{L\\cos\\theta}}=\\sqrt{\\dfrac{10}{0.8}}=\\sqrt{12.5}$ ✓。'
      },
      drills: [
        {level: '基础', q: '一圆锥摆的摆线长 $L=0.5\\ \\text{m}$，摆线与竖直方向夹角 $\\theta=60^\\circ$，$g=10\\ \\text{m/s}^2$。求小球运动的角速度与周期（周期保留两位有效数字）。', hint: '直接代圆锥摆的角速度公式；注意是 $L\\cos\\theta$ 不是 $L\\cos^2\\theta$。', ans: '$\\omega=2\\sqrt{10}\\approx6.3\\ \\text{rad/s}$，$T\\approx0.99\\ \\text{s}$', sol: '$\\omega=\\sqrt{\\dfrac{g}{L\\cos60^\\circ}}=\\sqrt{\\dfrac{10}{0.5\\times0.5}}=\\sqrt{40}=2\\sqrt{10}\\approx6.3\\ \\text{rad/s}$；$T=\\dfrac{2\\pi}{\\omega}=\\dfrac{2\\pi}{\\sqrt{40}}\\approx0.99\\ \\text{s}$。'},
        {level: '提高', q: '水平圆盘绕竖直轴匀速转动，盘上距转轴 $r_A=0.2\\ \\text{m}$ 和 $r_B=0.4\\ \\text{m}$ 处分别放有质量相等的物块 $A$、$B$，两物块与盘间的动摩擦因数相同，且随盘一起转动（均未滑动）。求 $A$、$B$ 的向心加速度大小之比和所受静摩擦力大小之比；若逐渐增大转盘角速度，哪个物块先开始滑动？', hint: '同轴转动 $\\omega$ 相同；静摩擦提供向心力 $f=m\\omega^2r$；临界角速度 $\\omega_c=\\sqrt{\\dfrac{\\mu g}{r}}$。', ans: '$a_A:a_B=1:2$，$f_A:f_B=1:2$；$B$ 先滑动', sol: '同盘转动角速度相同：$a=\\omega^2r$，故 $a_A:a_B=r_A:r_B=1:2$。静摩擦提供向心力：$f=m\\omega^2r$，质量相同，故 $f_A:f_B=1:2$。临界角速度 $\\omega_c=\\sqrt{\\dfrac{\\mu g}{r}}$，$B$ 的半径大、临界角速度小，所以随角速度增大，$B$ 先达到最大静摩擦开始滑动。'},
        {level: '挑战', q: '长 $L=0.4\\ \\text{m}$ 的轻绳一端固定，另一端系一质量 $m=1\\ \\text{kg}$ 的小球，小球在竖直平面内做圆周运动，$g=10\\ \\text{m/s}^2$。求：(1) 小球恰好能通过最高点时，最高点的速度大小和绳的拉力；(2) 若把轻绳换成轻杆，小球在最高点的速度为零时，杆对小球的作用力大小和方向。', hint: '绳模型最高点临界：重力恰好提供向心力；杆模型速度为零时重力与杆的支持力平衡。', ans: '(1) $v=2\\ \\text{m/s}$，绳拉力 $0$；(2) $10\\ \\text{N}$，方向竖直向上', sol: '(1) 恰好通过最高点时绳拉力为零，$mg=m\\dfrac{v^2}{L}$，$v=\\sqrt{gL}=\\sqrt{10\\times0.4}=2\\ \\text{m/s}$，此时绳的拉力 $F_T=0$。(2) 换成轻杆且最高点速度为零时，小球受重力 $mg=10\\ \\text{N}$ 向下，由平衡条件，杆对球的作用力大小为 $10\\ \\text{N}$、方向竖直向上（支持力）。'}
      ]
    },
    {
      day: 15, kind: 'lesson', title: '万有引力与天体运动', minutes: 50,
      tags: ['万有引力', '开普勒定律', '天体运动'],
      oly: 'orbit-two-body',
      sim: 'kepler',
      goals: ['理解开普勒三定律与万有引力定律，会用「万有引力提供向心力」推导线速度、周期', '会用黄金代换 $GM=gR^2$ 与环绕法求天体质量、密度'],
      concept: [
        {t: '开普勒三定律', d: '① 轨道定律：行星绕太阳做椭圆运动，太阳在椭圆的一个焦点上；② 面积定律：对同一行星，太阳与行星的连线在相等时间内扫过相等的面积（近日点速率大、远日点速率小）；③ 周期定律：$\\dfrac{a^3}{T^2}=k$，$a$ 为椭圆半长轴（圆轨道即半径 $r$），$k$ 只与中心天体质量有关。'},
        {t: '万有引力与重力', d: '万有引力 $F=G\\dfrac{m_1m_2}{r^2}$，$G=6.67\\times10^{-11}\\ \\text{N·m}^2/\\text{kg}^2$。在天体表面忽略自转时，重力近似等于万有引力：$GM=gR^2$（黄金代换，$R$ 为天体半径，$g$ 为表面重力加速度）。'},
        {t: '天体质量与密度的求法', d: '环绕法：质量为 $M$ 的中心天体对轨道半径 $r$、周期 $T$ 的卫星：$G\\dfrac{Mm}{r^2}=m\\dfrac{4\\pi^2}{T^2}r$ ⇒ $M=\\dfrac{4\\pi^2r^3}{GT^2}$。若卫星贴近天体表面运行（$r=R$），天体密度 $\\rho=\\dfrac{M}{\\frac43\\pi R^3}=\\dfrac{3\\pi}{GT^2}$；一般情形 $\\rho=\\dfrac{3\\pi r^3}{GT^2R^3}$。'}
      ],
      formulas: [
        '开普勒第三定律 $\\dfrac{a^3}{T^2}=k$（$k$ 只由中心天体决定）',
        '万有引力 $F=G\\dfrac{m_1m_2}{r^2}$；表面黄金代换 $GM=gR^2$',
        '$G\\dfrac{Mm}{r^2}=m\\dfrac{v^2}{r}=m\\omega^2r=m\\dfrac{4\\pi^2}{T^2}r$ ⇒ $v=\\sqrt{\\dfrac{GM}{r}}$，$T=2\\pi\\sqrt{\\dfrac{r^3}{GM}}$',
        '$M=\\dfrac{4\\pi^2r^3}{GT^2}$，$\\rho=\\dfrac{3\\pi r^3}{GT^2R^3}$；近地卫星 $\\rho=\\dfrac{3\\pi}{GT^2}$'
      ],
      example: {
        q: '已知地球半径 $R=6.4\\times10^6\\ \\text{m}$，地球表面重力加速度 $g=9.8\\ \\text{m/s}^2$，引力常量 $G=6.67\\times10^{-11}\\ \\text{N·m}^2/\\text{kg}^2$。求地球的质量 $M$ 和近地卫星（贴近地面做匀速圆周运动）的运行周期 $T$。',
        a: '① 黄金代换：$GM=gR^2$，故 $M=\\dfrac{gR^2}{G}=\\dfrac{9.8\\times(6.4\\times10^6)^2}{6.67\\times10^{-11}}\\approx6.0\\times10^{24}\\ \\text{kg}$。② 近地卫星轨道半径 $r\\approx R$：$mg=m\\dfrac{4\\pi^2}{T^2}R$（或 $G\\dfrac{Mm}{R^2}=m\\dfrac{4\\pi^2}{T^2}R$），$T=2\\pi\\sqrt{\\dfrac{R}{g}}=2\\pi\\sqrt{\\dfrac{6.4\\times10^6}{9.8}}\\approx5.1\\times10^3\\ \\text{s}\\approx84.6\\ \\text{min}$。结论：近地卫星周期约 85 分钟，是所有绕地卫星中最小的周期。'
      },
      drills: [
        {level: '基础', q: '月球绕地球公转的周期约为 $27.3\\ \\text{天}$，月球轨道半径约为地球半径的 $60$ 倍。已知地球半径 $R=6.4\\times10^6\\ \\text{m}$，地面重力加速度 $g=9.8\\ \\text{m/s}^2$，估算月球绕地球公转的向心加速度大小，并求 $a$ 与 $g$ 的比值。', hint: '轨道半径 $r=60R$；$a=\\dfrac{4\\pi^2r}{T^2}$；看看是否约为 $g/60^2$。', ans: '$a\\approx2.7\\times10^{-3}\\ \\text{m/s}^2$，$a/g\\approx1/3600$', sol: '$r=60R=3.84\\times10^8\\ \\text{m}$，$T=27.3\\times86400\\ \\text{s}\\approx2.36\\times10^6\\ \\text{s}$。$a=\\dfrac{4\\pi^2r}{T^2}\\approx\\dfrac{39.48\\times3.84\\times10^8}{(2.36\\times10^6)^2}\\approx2.7\\times10^{-3}\\ \\text{m/s}^2$。$\\dfrac{a}{g}\\approx\\dfrac{2.7\\times10^{-3}}{9.8}\\approx\\dfrac{1}{3600}=\\dfrac{1}{60^2}$，这正是「平方反比」的经典检验。'},
        {level: '提高', q: '一颗卫星贴近某行星表面做匀速圆周运动，测得运行周期为 $T=5.0\\times10^3\\ \\text{s}$。已知引力常量 $G=6.67\\times10^{-11}\\ \\text{N·m}^2/\\text{kg}^2$，求该行星的平均密度（结果保留两位有效数字）。', hint: '近地卫星：$G\\dfrac{Mm}{R^2}=m\\dfrac{4\\pi^2}{T^2}R$，$M=\\dfrac43\\pi R^3\\rho$，$R$ 会被消去。', ans: '$\\rho\\approx5.7\\times10^3\\ \\text{kg/m}^3$', sol: '近地卫星：$G\\dfrac{Mm}{R^2}=m\\dfrac{4\\pi^2}{T^2}R$ ⇒ $M=\\dfrac{4\\pi^2R^3}{GT^2}$。又 $M=\\dfrac43\\pi R^3\\rho$，联立得 $\\rho=\\dfrac{3\\pi}{GT^2}=\\dfrac{3\\times3.14}{6.67\\times10^{-11}\\times(5.0\\times10^3)^2}\\approx5.7\\times10^3\\ \\text{kg/m}^3$。'},
        {level: '挑战', q: '某小行星绕太阳沿椭圆轨道运动，其近日点距太阳 $1\\ \\text{AU}$，远日点距太阳 $3\\ \\text{AU}$。已知地球绕太阳的轨道可视为半径 $1\\ \\text{AU}$ 的圆，周期为 $1\\ \\text{年}$。求：(1) 小行星在近日点与远日点的速率之比；(2) 小行星的公转周期（结果保留两位有效数字）。', hint: '面积定律（角动量守恒）给出 $v_1r_1=v_2r_2$；开普勒第三定律 $\\dfrac{a^3}{T^2}=\\dfrac{(1\\ \\text{AU})^3}{(1\\ \\text{年})^2}$，$a=\\dfrac{r_1+r_2}{2}$。', ans: '(1) $3:1$；(2) $2\\sqrt2\\ \\text{年}\\approx2.8\\ \\text{年}$', sol: '(1) 由面积定律（或对太阳的角动量守恒）$v_1r_1=v_2r_2$，故 $\\dfrac{v_1}{v_2}=\\dfrac{r_2}{r_1}=\\dfrac31$。(2) 椭圆半长轴 $a=\\dfrac{r_1+r_2}{2}=\\dfrac{1+3}{2}=2\\ \\text{AU}$。由开普勒第三定律 $\\dfrac{a^3}{T^2}=\\dfrac{(1\\ \\text{AU})^3}{(1\\ \\text{年})^2}$，得 $T=\\sqrt{a^3}\\ \\text{年}=\\sqrt{2^3}=\\sqrt8=2\\sqrt2\\approx2.8\\ \\text{年}$。'}
      ]
    },
    {
      day: 16, kind: 'lesson', title: '卫星变轨、双星与天体综合', minutes: 50,
      tags: ['万有引力', '卫星变轨', '双星'],
      oly: 'orbit-two-body',
      sim: 'kepler',
      goals: ['理解卫星变轨原理，会比较不同轨道上的速度、周期与能量', '掌握双星的共同圆心、周期相同与总质量公式'],
      concept: [
        {t: '卫星变轨', d: '低轨道卫星点火加速 → 做离心运动，进入椭圆轨道（点火点为近地点）；到远地点再次点火加速 → 进入更高圆轨道。高轨道圆轨道上卫星的线速度反而更小（$v=\\sqrt{\\dfrac{GM}{r}}$），但机械能更大（发动机做了功）。口诀：高轨低速大周期。'},
        {t: '同步卫星与近地卫星', d: '地球同步卫星：周期 $T=24\\ \\text{h}$、位于赤道正上方、高度约 $3.6\\times10^7\\ \\text{m}$、运行方向与地球自转相同。近地卫星周期约 $85\\ \\text{min}$，是绕地圆轨道卫星的最小周期。赤道上随地球自转的物体不是卫星：它受地面支持力，所需的向心力远小于重力，角速度与同步卫星相同，但线速度、向心加速度小得多。'},
        {t: '双星与多星', d: '双星：两颗星靠万有引力相互绕转，以连线上某点（质心）为共同圆心，角速度、周期相同。$G\\dfrac{m_1m_2}{L^2}=m_1\\omega^2r_1=m_2\\omega^2r_2$，且 $r_1+r_2=L$，$m_1r_1=m_2r_2$（质量大的轨道半径小）。联立得 $T=2\\pi\\sqrt{\\dfrac{L^3}{G(m_1+m_2)}}$。多星问题关键：每颗星受到的向心力是其他所有星引力的矢量和，圆心在系统的对称中心。'}
      ],
      formulas: [
        '变轨：$v$ 增大做离心运动、$v$ 减小做向心运动；高轨低速、大周期、机械能更大',
        '双星：$\\omega_1=\\omega_2$，$r_1+r_2=L$，$m_1r_1=m_2r_2$',
        '$G\\dfrac{m_1m_2}{L^2}=m_1\\omega^2r_1$ ⇒ $T=2\\pi\\sqrt{\\dfrac{L^3}{G(m_1+m_2)}}$',
        '同步卫星 $T=24\\ \\text{h}$，$h\\approx3.6\\times10^7\\ \\text{m}$，定位于赤道上空'
      ],
      example: {
        q: '某双星系统由质量分别为 $m_1=2m$、$m_2=m$ 的两颗星组成，两星相距 $L$，仅在相互间万有引力作用下绕连线上某点做匀速圆周运动。求两星各自的轨道半径、角速度与运行周期。',
        a: '① 共同圆心在连线上，且 $r_1+r_2=L$；角速度相同 $\\omega_1=\\omega_2=\\omega$。② 由 $m_1\\omega^2r_1=m_2\\omega^2r_2$ 得 $m_1r_1=m_2r_2$，即 $2m\\cdot r_1=m\\cdot r_2$，$r_2=2r_1$。结合 $r_1+r_2=L$：$r_1=\\dfrac L3$，$r_2=\\dfrac{2L}{3}$。③ 对 $m_1$：$G\\dfrac{(2m)(m)}{L^2}=2m\\,\\omega^2r_1=2m\\,\\omega^2\\dfrac L3$，解得 $\\omega^2=\\dfrac{3Gm}{L^3}$，$\\omega=\\sqrt{\\dfrac{3Gm}{L^3}}$。④ 周期 $T=\\dfrac{2\\pi}{\\omega}=2\\pi\\sqrt{\\dfrac{L^3}{3Gm}}$，与总质量 $M=m_1+m_2=3m$ 的公式 $T=2\\pi\\sqrt{\\dfrac{L^3}{GM}}$ 一致。'
      },
      drills: [
        {level: '基础', q: '两颗人造卫星 $A$、$B$ 绕地球做匀速圆周运动，轨道半径之比 $r_A:r_B=1:4$。求它们的线速度大小之比、角速度之比、周期之比与向心加速度大小之比。', hint: '由 $G\\dfrac{Mm}{r^2}=m\\dfrac{v^2}{r}=m\\omega^2r=m\\dfrac{4\\pi^2}{T^2}r=ma$ 得各量与 $r$ 的幂次关系。', ans: '$v_A:v_B=2:1$，$\\omega_A:\\omega_B=8:1$，$T_A:T_B=1:8$，$a_A:a_B=16:1$', sol: '$v\\propto r^{-1/2}$：$2:1$；$\\omega\\propto r^{-3/2}$：$8:1$；$T\\propto r^{3/2}$：$1:8$；$a\\propto r^{-2}$：$16:1$。'},
        {level: '提高', q: '地球半径 $R=6.4\\times10^6\\ \\text{m}$，地面重力加速度取 $g=10\\ \\text{m/s}^2$，地球自转周期 $T=24\\ \\text{h}=86400\\ \\text{s}$。估算地球同步卫星距地面的高度（结果保留两位有效数字）。', hint: '同步卫星周期等于地球自转周期；由 $G\\dfrac{Mm}{r^2}=m\\dfrac{4\\pi^2}{T^2}r$ 与 $GM=gR^2$ 得 $r=\\left(\\dfrac{gR^2T^2}{4\\pi^2}\\right)^{1/3}$，高度 $h=r-R$。', ans: '$h\\approx3.6\\times10^7\\ \\text{m}$', sol: '由 $G\\dfrac{Mm}{r^2}=m\\dfrac{4\\pi^2}{T^2}r$ 与 $GM=gR^2$ 得 $r^3=\\dfrac{gR^2T^2}{4\\pi^2}$。代入：$gR^2=10\\times(6.4\\times10^6)^2=4.1\\times10^{14}$，$T^2=(8.64\\times10^4)^2\\approx7.5\\times10^9$，$r^3\\approx\\dfrac{4.1\\times10^{14}\\times7.5\\times10^9}{39.5}\\approx7.7\\times10^{22}$，开立方得 $r\\approx4.3\\times10^7\\ \\text{m}$。$h=r-R\\approx4.3\\times10^7-0.64\\times10^7\\approx3.6\\times10^7\\ \\text{m}$。'},
        {level: '挑战', q: '某双星系统中两颗星绕共同圆心做匀速圆周运动，周期为 $T$，两星做圆周运动的轨道半径之比 $r_1:r_2=1:2$，两星中心间距为 $L$。求：(1) 两星的质量之比 $m_1:m_2$；(2) 双星系统的总质量（用 $L$、$T$、$G$ 表示）。', hint: '双星角速度相同，由 $m_1r_1=m_2r_2$ 得质量比；再用 $G\\dfrac{m_1m_2}{L^2}=m_1\\omega^2r_1$ 或总质量公式。', ans: '(1) $m_1:m_2=2:1$；(2) $M_{总}=\\dfrac{4\\pi^2L^3}{GT^2}$', sol: '(1) 双星角速度相同，向心力大小相等：$m_1\\omega^2r_1=m_2\\omega^2r_2$，得 $\\dfrac{m_1}{m_2}=\\dfrac{r_2}{r_1}=\\dfrac21$。(2) 由 $G\\dfrac{m_1m_2}{L^2}=m_1\\dfrac{4\\pi^2}{T^2}r_1$，且 $r_1=\\dfrac L3$（因 $r_1:r_2=1:2$），得 $m_2=\\dfrac{4\\pi^2L^3}{3GT^2}$，又 $m_1=2m_2$，故 $M_{总}=\\dfrac{4\\pi^2L^3}{GT^2}$。'}
      ]
    },
    {
      day: 17, kind: 'lesson', title: '功、功率与机车启动', minutes: 50,
      tags: ['功', '功率', '机车启动'],
      goals: ['会计算恒力做功、判断正负功，会用图像面积求变力功', '掌握机车恒功率启动与匀加速启动两个过程，会求最大速度与匀加速时间'],
      concept: [
        {t: '功', d: '$W=FL\\cos\\theta$，$\\theta$ 是力与位移的夹角；$\\theta<90^\\circ$ 做正功，$\\theta=90^\\circ$ 不做功，$\\theta>90^\\circ$ 做负功（如摩擦力）。功是标量，总功等于各力做功的代数和，也等于合力的功。变力做功可用 $F-x$ 图线与 $x$ 轴围成的面积（$x$ 轴下方取负）或后续的动能定理求。'},
        {t: '功率', d: '平均功率 $P=\\dfrac{W}{t}$；瞬时功率 $P=Fv\\cos\\theta$（$\\theta$ 为力与速度的夹角）。额定功率是发动机长期正常工作的最大功率，实际功率不超过额定功率。机械效率 $\\eta=\\dfrac{W_{\\text{有用}}}{W_{\\text{总}}}$。'},
        {t: '机车启动的两种方式', d: '① 恒功率启动：$F=\\dfrac{P}{v}$，速度增大则牵引力减小、加速度减小，做加速度减小的加速运动，最大速度 $v_m=\\dfrac{P}{f}$。② 匀加速启动：牵引力 $F$ 恒定，$a=\\dfrac{F-f}{m}$ 恒定，功率随速度线性增大；当功率达到额定功率时匀加速结束，此时 $v_1=\\dfrac{P}{F}$，$t_1=\\dfrac{v_1}{a}$；之后转为恒功率过程，最终最大速度仍为 $v_m=\\dfrac{P}{f}$。'}
      ],
      formulas: [
        '$W=FL\\cos\\theta$（恒定力）；$F-x$ 图线下面积 = 功',
        '$P=\\dfrac{W}{t}=Fv\\cos\\theta$',
        '最大速度 $v_m=\\dfrac{P}{f}$；匀加速末 $v_1=\\dfrac{P}{F}$，$F-f=ma$，$t_1=\\dfrac{v_1}{a}$'
      ],
      example: {
        q: '汽车质量 $m=2\\times10^3\\ \\text{kg}$，额定功率 $P=60\\ \\text{kW}$，在平直公路上行驶时所受阻力恒为 $f=2\\times10^3\\ \\text{N}$。求汽车能达到的最大速度；若汽车以 $a=0.5\\ \\text{m/s}^2$ 的加速度匀加速启动，求匀加速运动能维持的时间及此过程牵引力做的功。',
        a: '① 最大速度时牵引力等于阻力：$v_m=\\dfrac{P}{f}=\\dfrac{60\\times10^3}{2\\times10^3}=30\\ \\text{m/s}$。② 匀加速阶段：$F-f=ma$，$F=2\\times10^3+2\\times10^3\\times0.5=3\\times10^3\\ \\text{N}$。功率达到额定值时匀加速结束：$v_1=\\dfrac{P}{F}=\\dfrac{60\\times10^3}{3\\times10^3}=20\\ \\text{m/s}$，$t_1=\\dfrac{v_1}{a}=\\dfrac{20}{0.5}=40\\ \\text{s}$。③ 匀加速位移 $s=\\dfrac12at_1^2=\\dfrac12\\times0.5\\times40^2=400\\ \\text{m}$，牵引力做功 $W=Fs=3\\times10^3\\times400=1.2\\times10^6\\ \\text{J}$。'
      },
      drills: [
        {level: '基础', q: '质量 $m=2\\ \\text{kg}$ 的物体在水平面上运动，受到与水平方向成 $37^\\circ$ 角斜向上的拉力 $F=10\\ \\text{N}$ 作用，沿水平方向移动 $x=5\\ \\text{m}$。物体与水平面间的滑动摩擦力 $f=2\\ \\text{N}$，$\\sin37^\\circ=0.6$，$\\cos37^\\circ=0.8$。求拉力做的功、摩擦力做的功和合外力做的总功。', hint: '拉力做功看水平分位移；重力、支持力与位移垂直不做功。', ans: '$W_F=40\\ \\text{J}$，$W_f=-10\\ \\text{J}$，$W_{\\text{总}}=30\\ \\text{J}$', sol: '$W_F=Fx\\cos37^\\circ=10\\times5\\times0.8=40\\ \\text{J}$；摩擦力与位移反向：$W_f=-fx=-2\\times5=-10\\ \\text{J}$；重力、支持力不做功，$W_{\\text{总}}=40-10=30\\ \\text{J}$。'},
        {level: '提高', q: '汽车质量 $m=1\\times10^3\\ \\text{kg}$，额定功率 $P=40\\ \\text{kW}$，行驶中所受阻力恒为 $f=2\\times10^3\\ \\text{N}$，$g=10\\ \\text{m/s}^2$。汽车以额定功率由静止启动，求汽车的最大速度；当速度为 $10\\ \\text{m/s}$ 时汽车的加速度大小。', hint: '恒功率启动：$F=P/v$，再用 $a=(F-f)/m$。', ans: '$v_m=20\\ \\text{m/s}$；$a=2\\ \\text{m/s}^2$', sol: '最大速度时 $F=f$：$v_m=\\dfrac{P}{f}=\\dfrac{40\\times10^3}{2\\times10^3}=20\\ \\text{m/s}$。速度 $v=10\\ \\text{m/s}$ 时牵引力 $F=\\dfrac{P}{v}=\\dfrac{40\\times10^3}{10}=4\\times10^3\\ \\text{N}$，$a=\\dfrac{F-f}{m}=\\dfrac{4000-2000}{1000}=2\\ \\text{m/s}^2$。'},
        {level: '挑战', q: '质量 $m=2\\ \\text{kg}$ 的物体静止在粗糙水平面上，受到水平拉力 $F$ 作用沿直线运动。在 $0\\sim2\\ \\text{m}$ 内 $F$ 由 $0$ 均匀增大到 $10\\ \\text{N}$，在 $2\\sim4\\ \\text{m}$ 内 $F$ 保持 $10\\ \\text{N}$ 不变；物体与水平面间的滑动摩擦力恒为 $4\\ \\text{N}$。求 $0\\sim4\\ \\text{m}$ 内拉力 $F$ 做的功和合力做的总功。', hint: '$F-x$ 图线下面积表示拉力做的功：$0\\sim2\\ \\text{m}$ 是三角形，$2\\sim4\\ \\text{m}$ 是矩形。', ans: '$W_F=30\\ \\text{J}$，$W_{\\text{合}}=14\\ \\text{J}$', sol: '拉力做功按 $F-x$ 图面积：$W_F=\\dfrac12\\times2\\times10+2\\times10=10+20=30\\ \\text{J}$。摩擦力做功 $W_f=-f\\times4=-4\\times4=-16\\ \\text{J}$（重力、支持力不做功），总功 $W_{\\text{合}}=W_F+W_f=30-16=14\\ \\text{J}$。'}
      ]
    },
    {
      day: 18, kind: 'test', title: '第 3 周 · 周周清（曲线运动、圆周与天体综合小测）', minutes: 60,
      tags: ['周测', '圆周运动', '万有引力'],
      goals: ['限时独立完成，先做后对', '圆周运动「找向心力来源」与天体「万有引力提供向心力」两类模型要分清'],
      concept: [
        {t: '圆周运动', d: '$v=\\omega r$；$a=\\dfrac{v^2}{r}=\\omega^2r$；$F_n=m\\dfrac{v^2}{r}$ 是效果力，由真实力的合力提供；同轴角速度相同、皮带传动轮缘线速度相同。'},
        {t: '圆锥摆与竖直圆周', d: '圆锥摆 $\\omega=\\sqrt{\\dfrac{g}{L\\cos\\theta}}$；绳模型最高点 $v_{\\min}=\\sqrt{gr}$，杆模型最高点 $v_{\\min}=0$。'},
        {t: '万有引力与天体', d: '$GM=gR^2$；$G\\dfrac{Mm}{r^2}=m\\dfrac{v^2}{r}=m\\omega^2r=m\\dfrac{4\\pi^2}{T^2}r$；高轨低速大周期大机械能。'},
        {t: '变轨与双星', d: '加速离心抬轨、减速向心降轨；双星同周期同角速度、绕质心转，$m_1r_1=m_2r_2$，$T=2\\pi\\sqrt{\\dfrac{L^3}{G(m_1+m_2)}}$。'},
        {t: '功与功率', d: '$W=FL\\cos\\theta$；$P=Fv$；机车最大速度 $v_m=\\dfrac{P}{f}$，匀加速末 $v_1=\\dfrac{P}{f+ma}$。'}
      ],
      formulas: [
        '$v=\\omega r$，$a_n=\\dfrac{v^2}{r}=\\omega^2r$；同轴 $\\omega$ 同，皮带轮缘 $v$ 同',
        '圆锥摆 $\\omega=\\sqrt{\\dfrac{g}{L\\cos\\theta}}$；绳模型 $v_{\\min}=\\sqrt{gr}$',
        '$GM=gR^2$，$v=\\sqrt{\\dfrac{GM}{r}}$，$T=2\\pi\\sqrt{\\dfrac{r^3}{GM}}$',
        '双星 $T=2\\pi\\sqrt{\\dfrac{L^3}{G(m_1+m_2)}}$',
        '$P=Fv$，$v_m=\\dfrac{P}{f}$，匀加速末 $v_1=\\dfrac{P}{F}$'
      ],
      example: {
        q: '质量 $m=1000\\ \\text{kg}$ 的汽车以不变的速率 $v=10\\ \\text{m/s}$ 通过半径 $R=50\\ \\text{m}$ 的拱形桥最高点，取 $g=10\\ \\text{m/s}^2$。求汽车对桥面的压力；若汽车以同样速率通过半径相同的凹形桥最低点，汽车对桥面的压力又是多少？',
        a: '① 拱形桥最高点：重力向下、支持力向上，向心力向下：$mg-N_1=m\\dfrac{v^2}{R}$，$N_1=mg-m\\dfrac{v^2}{R}=1000\\times10-1000\\times\\dfrac{10^2}{50}=10000-2000=8000\\ \\text{N}$。由牛三，汽车对桥面压力 $8000\\ \\text{N}$（小于重力，失重现象）。② 凹形桥最低点：向心力向上：$N_2-mg=m\\dfrac{v^2}{R}$，$N_2=10000+2000=12000\\ \\text{N}$，由牛三，压力 $12000\\ \\text{N}$（超重现象）。'
      },
      drills: [
        {level: '基础', q: '关于匀速圆周运动，下列说法正确的是：A. 匀速圆周运动是匀变速运动；B. 向心加速度只改变速度的大小；C. 做圆周运动的物体所受合力不一定指向圆心；D. 向心力是一种性质力，受力分析时要单独画出来。', hint: '「匀变速」指加速度恒定（大小和方向都不变）；向心加速度只改变方向。', ans: 'C', sol: 'A 错：向心加速度方向时刻改变，不是匀变速运动；B 错：向心加速度与速度垂直，只改变速度方向；C 对：只有匀速圆周运动合力才指向圆心，变速圆周运动的合力有切向分量；D 错：向心力是效果力，受力分析只画重力、弹力、摩擦力等真实力。'},
        {level: '基础', q: '质量 $m=1\\ \\text{kg}$ 的物块放在水平转盘上，距转轴 $r=0.4\\ \\text{m}$，物块与转盘间的动摩擦因数 $\\mu=0.5$，最大静摩擦力等于滑动摩擦力，$g=10\\ \\text{m/s}^2$。求物块随转盘一起转动而不滑动的最大角速度及此时物块的线速度大小。', hint: '最大静摩擦提供向心力。', ans: '$\\omega=2\\sqrt{2.5}\\approx3.5\\ \\text{rad/s}$，$v\\approx1.4\\ \\text{m/s}$', sol: '$\\mu mg=m\\omega^2r$，$\\omega=\\sqrt{\\dfrac{\\mu g}{r}}=\\sqrt{\\dfrac{0.5\\times10}{0.4}}=\\sqrt{12.5}\\approx3.54\\ \\text{rad/s}$；$v=\\omega r\\approx3.54\\times0.4\\approx1.41\\ \\text{m/s}$。'},
        {level: '提高', q: '长 $L=0.5\\ \\text{m}$ 的轻绳一端固定于 $O$ 点，另一端系一质量 $m=0.2\\ \\text{kg}$ 的小球，小球在水平面内做匀速圆周运动，绳与竖直方向的夹角 $\\theta=37^\\circ$，$\\sin37^\\circ=0.6$，$\\cos37^\\circ=0.8$，$g=10\\ \\text{m/s}^2$。求绳的张力、小球运动的周期和向心加速度大小。', hint: '竖直平衡求张力，水平方向用向心力公式；周期可用圆锥摆公式。', ans: '张力 $2.5\\ \\text{N}$，周期 $\\dfrac{2\\pi}{5}\\approx1.26\\ \\text{s}$，向心加速度 $7.5\\ \\text{m/s}^2$', sol: '竖直方向：$F_T\\cos37^\\circ=mg$，$F_T=\\dfrac{2}{0.8}=2.5\\ \\text{N}$。半径 $r=L\\sin37^\\circ=0.3\\ \\text{m}$，向心加速度 $a=g\\tan37^\\circ=7.5\\ \\text{m/s}^2$。由 $a=\\omega^2r$ 得 $\\omega=\\sqrt{\\dfrac{7.5}{0.3}}=5\\ \\text{rad/s}$，$T=\\dfrac{2\\pi}{\\omega}=\\dfrac{2\\pi}{5}\\approx1.26\\ \\text{s}$。'},
        {level: '提高', q: '宇航员站在某星球表面高 $h$ 处以水平初速度 $v_0$ 抛出一个小球，测得小球落地点到抛出点的水平距离为 $x$。已知该星球半径为 $R$，不计空气阻力，求：(1) 该星球表面的重力加速度 $g_{\\text{星}}$；(2) 该星球的第一宇宙速度 $v_1$。', hint: '平抛运动求 $g_{\\text{星}}$：$h=\\frac12g_{\\text{星}}t^2$，$x=v_0t$；第一宇宙速度即贴近星球表面的圆轨道速度 $v_1=\\sqrt{g_{\\text{星}}R}$。', ans: '(1) $g_{\\text{星}}=\\dfrac{2hv_0^2}{x^2}$；(2) $v_1=\\dfrac{v_0}{x}\\sqrt{2hR}$', sol: '(1) 平抛：$x=v_0t$ ⇒ $t=\\dfrac{x}{v_0}$；$h=\\dfrac12g_{\\text{星}}t^2$ ⇒ $g_{\\text{星}}=\\dfrac{2h}{t^2}=\\dfrac{2hv_0^2}{x^2}$。(2) 第一宇宙速度是近地卫星的环绕速度：$m\\dfrac{v_1^2}{R}=mg_{\\text{星}}$，$v_1=\\sqrt{g_{\\text{星}}R}=\\dfrac{v_0}{x}\\sqrt{2hR}$。'},
        {level: '挑战', q: '一颗卫星在半径为 $r$ 的圆轨道上绕地球运行，周期为 $T_0$。现从该轨道上的 $P$ 点点火加速，使卫星进入以 $P$ 为近地点、远地点到地心距离为 $3r$ 的椭圆转移轨道。求：(1) 椭圆转移轨道的周期 $T_1$ 与 $T_0$ 之比；(2) 在 $P$ 点应加速还是减速；(3) 卫星沿椭圆轨道从 $P$ 点运动到远地点 $Q$ 所需的时间。', hint: '椭圆半长轴 $a=\\dfrac{r+3r}{2}$；开普勒第三定律 $\\dfrac{T_1^2}{T_0^2}=\\dfrac{a^3}{r^3}$；从近地点到远地点是半个椭圆周期。', ans: '(1) $T_1:T_0=2\\sqrt2:1$；(2) 加速；(3) $\\sqrt2\\,T_0$', sol: '(1) 椭圆半长轴 $a=\\dfrac{r+3r}{2}=2r$。由开普勒第三定律 $\\dfrac{T_1^2}{T_0^2}=\\dfrac{a^3}{r^3}=2^3=8$，故 $T_1=2\\sqrt2\\,T_0$。(2) 圆轨道上 $v_0=\\sqrt{\\dfrac{GM}{r}}$；进入以 $r$ 为近日点的椭圆轨道，需在 $P$ 点做离心运动，所以应点火加速。(3) $P$ 为近地点、$Q$ 为远地点，$P\\to Q$ 恰为半个周期：$t=\\dfrac{T_1}{2}=\\sqrt2\\,T_0\\approx1.41T_0$。'}
      ]
    }
  ]
}
