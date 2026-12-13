// 扩展题目（一）· 高中经典题型 + 两道奥赛入门：p21–p24
// 只导出 ADDON_PROBLEMS 即可被 src/data/addons.js 自动收集，无需改注册表。
// olympiad:true 供训练场「奥赛」筛选使用；数值均由独立脚本复算并做恒等式闭合验算。
export const ADDON_PROBLEMS = [
  {
    id: 'p21',
    level: '高中',
    dom: '力学',
    model: 'm2',
    title: '同向传送带上的相对滑动与摩擦生热',
    text: '水平传送带以 $v_b = 2\\ \\mathrm{m/s}$ 向右匀速运动，质量 $m = 1\\ \\mathrm{kg}$ 的物块以 $v_0 = 4\\ \\mathrm{m/s}$ 向右（相对地面）滑上传送带，动摩擦因数 $\\mu = 0.2$，取 $g = 10\\ \\mathrm{m/s^2}$，传送带足够长。求：达到共速所需时间 $t$；共速前物块对地位移 $s_1$；共速前传送带位移 $s_2$；相对滑动产生的热量 $Q$；物块动能的减少量 $\\Delta E_k$。',
    hints: [
      '先判断摩擦力方向：物块比带快，摩擦力对物块向左，大小 $f = \\mu mg = 2\\ \\mathrm{N}$，物块做匀减速运动。',
      '共速条件是物块速度降到 $v_b$，不是降到零：$t = \\dfrac{v_0 - v_b}{\\mu g}$。',
      '摩擦生热用的是相对位移：$Q = f\\,\\Delta s = f(s_1 - s_2)$，而不是 $f s_1$，也不等于物块动能的减少量。'
    ],
    answers: [
      {label: '达到共速时间 t', value: 1, unit: 's', tol: 0.01},
      {label: '物块对地位移 s₁', value: 3, unit: 'm', tol: 0.01},
      {label: '传送带位移 s₂', value: 2, unit: 'm', tol: 0.01},
      {label: '摩擦生热 Q', value: 2, unit: 'J', tol: 0.01},
      {label: '物块动能减少量 ΔE_k', value: 6, unit: 'J', tol: 0.01}
    ],
    solution: [
      '【第 1 步 · 定摩擦力】物块相对传送带向右滑，故滑动摩擦力对物块向左，$f = \\mu mg = 0.2\\times 1\\times 10 = 2\\ \\mathrm{N}$；对传送带向右。物块加速度 $a = f/m = \\mu g = 2\\ \\mathrm{m/s^2}$（向左）。',
      '【第 2 步 · 共速时刻】物块速度 $v = v_0 - at$，令 $v = v_b = 2\\ \\mathrm{m/s}$，得 $t = (4-2)/2 = 1\\ \\mathrm{s}$。此后无相对滑动，摩擦力消失（水平方向无需摩擦力维持匀速），两者一起以 $2\\ \\mathrm{m/s}$ 运动。',
      '【第 3 步 · 物块位移】$s_1 = v_0 t - \\dfrac{1}{2}at^2 = 4\\times 1 - \\dfrac{1}{2}\\times 2\\times 1^2 = 3\\ \\mathrm{m}$。也可用 $s_1 = \\dfrac{v_0+v_b}{2}t = 3\\ \\mathrm{m}$ 交叉核对。',
      '【第 4 步 · 传送带位移】带始终匀速，$s_2 = v_b t = 2\\times 1 = 2\\ \\mathrm{m}$。相对滑动距离 $\\Delta s = s_1 - s_2 = 1\\ \\mathrm{m}$。',
      '【第 5 步 · 摩擦生热】$Q = f\\,\\Delta s = \\mu mg (s_1 - s_2) = 2\\times 1 = 2\\ \\mathrm{J}$。这是本题最容易错的一步：热量由摩擦力与相对位移的乘积决定，不是摩擦力与物块位移的乘积。',
      '【第 6 步 · 动能账】物块动能减少 $\\Delta E_k = \\dfrac{1}{2}m(v_0^2 - v_b^2) = \\dfrac{1}{2}\\times 1\\times(16-4) = 6\\ \\mathrm{J}$，恰好等于摩擦力对物块做的负功 $f s_1 = 2\\times 3 = 6\\ \\mathrm{J}$，动能定理闭合。',
      '【第 7 步 · 能量去哪了】物块对传送带做正功 $f s_2 = 2\\times 2 = 4\\ \\mathrm{J}$，为保持带匀速，电机需吸收（少输出）$4\\ \\mathrm{J}$。于是 $\\Delta E_k = Q + f s_2 = 2 + 4 = 6\\ \\mathrm{J}$，能量账完全对上。若带不调速，这部分会变成带的动能。',
      '【第 8 步 · 换个情形检验】若物块初速小于带速（例如 $v_0 = 1\\ \\mathrm{m/s}$），摩擦力向右，物块加速到 $v_b$，此时 $s_2 > s_1$，但 $Q = f(s_2 - s_1)$ 仍取相对位移的绝对值，公式不变。判据永远是「相对滑动距离」，不是「谁走得远」。'
    ],
    trap: '三个坑：① 把共速条件写成 $v = 0$，或以为共速后摩擦力仍存在；② 用 $Q = f s_1$ 或 $Q = \\Delta E_k$ 代替 $Q = f\\,\\Delta s_{相对}$，本题三者分别是 6 J、6 J、2 J，只有 2 J 是热量；③ 忘记传送带也在动，把 $s_2$ 当成零。另外注意此结论成立于「带足够长、$v_0$ 与 $v_b$ 同向、滑动摩擦因数恒定」；若带反向或物块被反向弹回，需分段重新判断摩擦力方向。'
  },
  {
    id: 'p22',
    level: '高中',
    dom: '电磁',
    model: '',
    title: '磁通变化通过截面的电荷量与快慢无关',
    text: '单匝闭合线圈面积 $S = 0.20\\ \\mathrm{m^2}$、总电阻 $R = 0.50\\ \\Omega$，垂直穿过线圈的匀强磁场在 $\\Delta t = 2.0\\ \\mathrm{s}$ 内由 0 线性增大到 $B = 0.40\\ \\mathrm{T}$，线圈面积与取向不变，忽略自感。求：感应电动势 $\\varepsilon$；感应电流 $I$；$\\Delta t$ 内通过导线横截面的电荷量 $q$；产生的焦耳热 $Q$；若改为在 $0.20\\ \\mathrm{s}$ 内完成同样的磁场变化，通过的电荷量 $q\'$。',
    hints: [
      '法拉第定律给出 $\\varepsilon = \\dfrac{\\Delta\\Phi}{\\Delta t} = S\\dfrac{\\Delta B}{\\Delta t}$，磁场线性变化所以电动势恒定。',
      '把 $q = I\\Delta t = \\dfrac{\\varepsilon}{R}\\Delta t$ 与 $\\varepsilon = \\dfrac{\\Delta\\Phi}{\\Delta t}$ 联立，$\\Delta t$ 会消掉，得 $q = \\dfrac{\\Delta\\Phi}{R}$。',
      '焦耳热 $Q = I^2 R \\Delta t$ 却与快慢有关：$Q = \\dfrac{(\\Delta\\Phi)^2}{R\\,\\Delta t}$，时间越短热越多。'
    ],
    answers: [
      {label: '感应电动势 ε', value: 0.04, unit: 'V', tol: 0.01},
      {label: '感应电流 I', value: 0.08, unit: 'A', tol: 0.01},
      {label: '通过截面电荷量 q', value: 0.16, unit: 'C', tol: 0.01},
      {label: '焦耳热 Q', value: 0.0064, unit: 'J', tol: 0.01},
      {label: '快 10 倍时的电荷量 q′', value: 0.16, unit: 'C', tol: 0.01}
    ],
    solution: [
      '【第 1 步 · 磁通变化】$\\Delta\\Phi = S\\Delta B = 0.20\\times 0.40 = 0.08\\ \\mathrm{Wb}$（初态为零）。磁场线性变化，故 $\\dfrac{\\Delta B}{\\Delta t} = \\dfrac{0.40}{2.0} = 0.20\\ \\mathrm{T/s}$ 为常数。',
      '【第 2 步 · 电动势与电流】$\\varepsilon = \\dfrac{\\Delta\\Phi}{\\Delta t} = S\\dfrac{\\Delta B}{\\Delta t} = 0.20\\times 0.20 = 0.040\\ \\mathrm{V}$；$I = \\dfrac{\\varepsilon}{R} = \\dfrac{0.040}{0.50} = 0.080\\ \\mathrm{A}$，全过程恒定。',
      '【第 3 步 · 电荷量与时间无关】$q = I\\Delta t = \\dfrac{\\varepsilon}{R}\\Delta t = \\dfrac{\\Delta\\Phi}{R\\,\\Delta t}\\Delta t = \\dfrac{\\Delta\\Phi}{R} = \\dfrac{0.08}{0.50} = 0.16\\ \\mathrm{C}$。这是电磁感应里最常用的「磁通—电荷量」结论：只由磁通变化量与电阻决定，与变化快慢、变化规律（是否线性）都无关。',
      '【第 4 步 · 焦耳热】$Q = I^2 R\\Delta t = 0.080^2\\times 0.50\\times 2.0 = 0.0064\\ \\mathrm{J}$。写成 $Q = \\dfrac{\\varepsilon^2}{R}\\Delta t = \\dfrac{(\\Delta\\Phi)^2}{R\\,\\Delta t}$ 可见它与 $\\Delta t$ 成反比。',
      '【第 5 步 · 快慢对比】改为 $0.20\\ \\mathrm{s}$ 完成同样变化：$\\varepsilon\' = 0.40\\ \\mathrm{V}$、$I\' = 0.80\\ \\mathrm{A}$、$q\' = 0.80\\times 0.20 = 0.16\\ \\mathrm{C}$，与原来相同；但 $Q\' = 0.80^2\\times 0.50\\times 0.20 = 0.064\\ \\mathrm{J}$，是原来的 10 倍。',
      '【第 6 步 · 为什么会这样】快变化时电动势与电流大 10 倍、时间短 10 倍，$q = \\int I\\,\\mathrm{d}t$ 中两者恰好抵消；而 $Q = \\int I^2 R\\,\\mathrm{d}t$ 里电流是平方，抵消后还剩一个 10 倍。这也说明「电荷量相同」不代表「能量相同」。',
      '【第 7 步 · 一般形式】即便磁场非线性变化，只要始末磁通确定，$q = \\int I\\,\\mathrm{d}t = \\dfrac{1}{R}\\int \\varepsilon\\,\\mathrm{d}t = \\dfrac{\\Delta\\Phi}{R}$ 仍成立（法拉第定律的积分形式）。这一结论常被用来测磁通或磁感应强度，配合冲击电流计使用。',
      '【第 8 步 · 能量来源核对】变化磁场由外部电源维持；线圈中 $Q = 0.0064\\ \\mathrm{J}$ 最终来自该电源。若忽略自感， External work 与焦耳热相等；考虑自感时瞬态电流不再等于 $\\varepsilon/R$，但稳态积分关系 $q = \\Delta\\Phi/R$ 在电流归零后仍成立。'
    ],
    trap: '三个坑：① 把 $q$ 写成与 $\\Delta t$ 有关，或误以为「快 10 倍电荷量也多 10 倍」——$q = \\Delta\\Phi/R$ 只认磁通变化量；② 反过来把焦耳热也当成与快慢无关，$Q = (\\Delta\\Phi)^2/(R\\Delta t)$ 明确与 $\\Delta t$ 成反比；③ 把 $\\varepsilon = S\\Delta B/\\Delta t$ 写成 $B S/\\Delta t$ 之外的形式时漏掉「面积不变、取向不变」这个前提。适用条件：单匝（多匝时 $\\Delta\\Phi$ 用磁通链 $N\\Delta\\Phi$）、电阻恒定、忽略自感瞬态。'
  },
  {
    id: 'p23',
    level: '高中',
    dom: '力学',
    model: '',
    olympiad: true,
    title: '【奥赛】竖直旋转圆环上小球的平衡与分岔',
    text: '半径 $R = 0.50\\ \\mathrm{m}$ 的光滑圆环固定在竖直平面内，绕过环心的竖直直径以角速度 $\\omega$ 匀速转动，环上套一质量 $m = 0.10\\ \\mathrm{kg}$ 的小球（可沿环自由滑动），取 $g = 10\\ \\mathrm{m/s^2}$。设球所在半径与竖直向下方向的夹角为 $\\theta$（最低点 $\\theta = 0$）。求：出现非最低点平衡解的临界角速度 $\\omega_c$；$\\omega = 6.0\\ \\mathrm{rad/s}$ 时的平衡角 $\\theta$；该位置球对环的压力 $N$；$\\omega = 4.0\\ \\mathrm{rad/s}$ 时的平衡角；$\\omega = 8.0\\ \\mathrm{rad/s}$ 时的平衡角。',
    hints: [
      '转到随环一起转动的参考系：球静止，除重力与环的法向力外，再加水平向外的离心力 $m\\omega^2\\rho$，其中 $\\rho = R\\sin\\theta$ 是球到转轴的距离。',
      '沿环切向列平衡：$mg\\sin\\theta = m\\omega^2 R\\sin\\theta\\cos\\theta$，提出 $\\sin\\theta$ 后得到 $\\cos\\theta = \\dfrac{g}{\\omega^2 R}$（仅在 $\\omega^2 R \\ge g$ 时有解）。',
      '法向力沿指向圆心方向求和，代入平衡条件可化出极简结论 $N = m\\omega^2 R$，与 $\\theta$ 无关。'
    ],
    answers: [
      {label: '临界角速度 ω_c', value: 4.4721, unit: 'rad/s', tol: 0.01},
      {label: 'ω=6 时平衡角 θ', value: 56.251, unit: '°', tol: 0.01},
      {label: '球对环的压力 N', value: 1.8, unit: 'N', tol: 0.01},
      {label: 'ω=4 时平衡角', value: 0, unit: '°', tol: 0.01},
      {label: 'ω=8 时平衡角', value: 71.790, unit: '°', tol: 0.01}
    ],
    solution: [
      '【第 1 步 · 选参考系】在随环匀速转动的非惯性系中，小球若相对环静止则受力平衡。因无相对运动，科里奥利力为零，只需加惯性离心力 $\\vec F_{cf} = m\\omega^2\\rho$ 沿水平远离转轴，$\\rho = R\\sin\\theta$。',
      '【第 2 步 · 切向平衡】取沿环向上（$\\theta$ 增大方向）为切向正方向。重力切向分量为 $-mg\\sin\\theta$；离心力水平向外，其切向分量为 $m\\omega^2 R\\sin\\theta\\cos\\theta$。平衡给出 $\\sin\\theta\\,(m\\omega^2R\\cos\\theta - mg) = 0$。',
      '【第 3 步 · 分岔条件】$\\sin\\theta = 0$ 总给出最低点（与 $\\theta = 180^\\circ$ 的最高点）；另一支要求 $\\cos\\theta = \\dfrac{g}{\\omega^2R} \\le 1$，即 $\\omega \\ge \\omega_c = \\sqrt{g/R} = \\sqrt{20} = 4.4721\\ \\mathrm{rad/s}$。超过临界后最低点变为不稳定，稳定平衡出现在两侧对称的 $\\theta$ 处 —— 这是典型的对称破缺分岔。',
      '【第 4 步 · 代入数值】$\\omega = 6.0$：$\\cos\\theta = \\dfrac{10}{36\\times 0.50} = \\dfrac{10}{18} = 0.55556$，$\\theta = \\arccos 0.55556 = 56.251^\\circ$。$\\omega = 8.0$：$\\cos\\theta = \\dfrac{10}{64\\times 0.50} = 0.3125$，$\\theta = 71.790^\\circ$。$\\omega = 4.0 < \\omega_c$，只有最低点解，$\\theta = 0$。',
      '【第 5 步 · 法向力】沿指向圆心方向：重力投影 $-mg\\cos\\theta$，离心力投影 $-m\\omega^2R\\sin^2\\theta$，环的法向力 $N$ 指向圆心，故 $N = mg\\cos\\theta + m\\omega^2R\\sin^2\\theta$。',
      '【第 6 步 · 化简】用 $m\\omega^2R\\cos\\theta = mg$（即 $m\\omega^2R\\cos^2\\theta = mg\\cos\\theta$）代入：$N = m\\omega^2R(\\cos^2\\theta + \\sin^2\\theta) = m\\omega^2R$。本题 $\\omega = 6$ 时 $N = 0.10\\times 36\\times 0.50 = 1.8\\ \\mathrm{N}$，与角度无关，是个漂亮的检验点；直接按第 5 步原式代入 $\\theta = 56.251^\\circ$ 也得到 1.8 N。',
      '【第 7 步 · 稳定性判据】用转动系中的有效势能 $U_{eff} = -mgR\\cos\\theta - \\dfrac{1}{2}m\\omega^2R^2\\sin^2\\theta$ 求二阶导：最低点在 $\\omega < \\omega_c$ 时 $U\'\' > 0$（稳定），$\\omega > \\omega_c$ 时 $U\'\' < 0$（失稳）；新分支 $\\cos\\theta = g/(\\omega^2R)$ 处 $U\'\' > 0$（稳定）。这解释了为何超过临界角速度球会「自己爬上去」。',
      '【第 8 步 · 常见误判】不能在惯性系里直接写「向心力 $= m\\omega^2\\rho$」再对球套圆周运动公式而不说明参考系；也不能把离心力写成 $m\\omega^2 R$（漏掉 $\\sin\\theta$，因为球到转轴的距离是 $\\rho = R\\sin\\theta$ 而非 $R$）。另外 $\\theta = 180^\\circ$ 的最高点始终是解，但恒不稳定。'
    ],
    trap: '三个坑：① 在惯性系里把「向心力」当作一个独立的力写进受力图 —— 要么留在惯性系列出合力的水平分量提供向心加速度，要么老老实实进转动系并声明加了离心力；② 把离心力写成 $m\\omega^2R$，正确是 $m\\omega^2R\\sin\\theta$，漏掉 $\\sin\\theta$ 会得到 $\\cos\\theta = g/(\\omega^2R\\sin\\theta)$ 之类的错式；③ 忘记检查 $\\cos\\theta \\le 1$，对 $\\omega = 4.0\\ \\mathrm{rad/s}$ 硬套反余弦。适用条件：环光滑、匀速转动、小球可视为质点且相对环静止（求平衡位置，不是求运动过程）。'
  },
  {
    id: 'p24',
    level: '高中',
    dom: '力学',
    model: '',
    olympiad: true,
    title: '【奥赛】霍曼转移轨道：活力公式与开普勒第三定律',
    text: '某行星的引力参数 $GM = 4.00\\times 10^{14}\\ \\mathrm{m^3/s^2}$（忽略大气、自转与其他天体），飞船初始在半径 $r_1 = 8.00\\times 10^{6}\\ \\mathrm{m}$ 的圆轨道上，要转移到半径 $r_2 = 1.60\\times 10^{7}\\ \\mathrm{m}$ 的圆轨道。采用霍曼转移：在近地点与远地点各施加一次切向脉冲，中间沿半椭圆转移轨道滑行。求：初始圆轨道速度 $v_1$；转移轨道近地点速度 $v_p$；转移轨道远地点速度 $v_a$；第一次速度增量 $\\Delta v_1 = v_p - v_1$；转移飞行时间 $t$。',
    hints: [
      '转移椭圆的近地点 $r_1$、远地点 $r_2$，故半长轴 $a = \\dfrac{r_1 + r_2}{2}$。',
      '用活力公式（vis-viva）$v^2 = GM(\\dfrac{2}{r} - \\dfrac{1}{a})$，在 $r = r_1$ 与 $r = r_2$ 分别代入；圆轨道相当于 $a = r$。',
      '转移时间是椭圆周期的一半：$t = \\pi\\sqrt{\\dfrac{a^3}{GM}}$（开普勒第三定律 $T^2 \\propto a^3$）。'
    ],
    answers: [
      {label: '初始圆轨道速度 v₁', value: 7071.0678, unit: 'm/s', tol: 0.01},
      {label: '转移轨道近地点速度 v_p', value: 8164.9658, unit: 'm/s', tol: 0.01},
      {label: '转移轨道远地点速度 v_a', value: 4082.4829, unit: 'm/s', tol: 0.01},
      {label: '第一次速度增量 Δv₁', value: 1093.898, unit: 'm/s', tol: 0.01},
      {label: '转移飞行时间 t', value: 6529.7, unit: 's', tol: 0.01}
    ],
    solution: [
      '【第 1 步 · 几何先定】半长轴 $a = \\dfrac{r_1 + r_2}{2} = \\dfrac{8.00\\times 10^6 + 1.60\\times 10^7}{2} = 1.20\\times 10^7\\ \\mathrm{m}$；偏心率 $e = \\dfrac{r_2 - r_1}{r_2 + r_1} = \\dfrac{1}{3}$。',
      '【第 2 步 · 活力公式】对开普勒轨道（比机械能守恒），$v^2 = GM(\\dfrac{2}{r} - \\dfrac{1}{a})$，其中比能 $\\varepsilon = -\\dfrac{GM}{2a}$。圆轨道取 $a = r$ 即退化为 $v = \\sqrt{GM/r}$。',
      '【第 3 步 · 初始圆轨道】$v_1 = \\sqrt{\\dfrac{GM}{r_1}} = \\sqrt{\\dfrac{4.00\\times 10^{14}}{8.00\\times 10^6}} = \\sqrt{5.00\\times 10^7} = 7071.0678\\ \\mathrm{m/s}$。',
      '【第 4 步 · 近地点速度】$v_p = \\sqrt{GM(\\dfrac{2}{r_1} - \\dfrac{1}{a})} = \\sqrt{4.00\\times 10^{14}(2.50\\times 10^{-7} - 8.333\\times 10^{-8})} = \\sqrt{6.6667\\times 10^7} = 8164.9658\\ \\mathrm{m/s}$。故第一次加速 $\\Delta v_1 = 1093.898\\ \\mathrm{m/s}$。',
      '【第 5 步 · 远地点速度】$v_a = \\sqrt{GM(\\dfrac{2}{r_2} - \\dfrac{1}{a})} = \\sqrt{4.00\\times 10^{14}(1.25\\times 10^{-7} - 8.333\\times 10^{-8})} = \\sqrt{1.6667\\times 10^7} = 4082.4829\\ \\mathrm{m/s}$。目标圆轨道速度 $\\sqrt{GM/r_2} = 5000\\ \\mathrm{m/s}$，故还需第二次加速约 $917.5\\ \\mathrm{m/s}$。',
      '【第 6 步 · 转移时间】椭圆周期 $T = 2\\pi\\sqrt{\\dfrac{a^3}{GM}}$，转移用半个周期：$t = \\pi\\sqrt{\\dfrac{(1.20\\times 10^7)^3}{4.00\\times 10^{14}}} = \\pi\\sqrt{4.32\\times 10^6} = 6529.7\\ \\mathrm{s} \\approx 108.8\\ \\mathrm{min}$。',
      '【第 7 步 · 角动量交叉验算】两次脉冲都是切向的，转移轨道上角动量守恒：$v_p r_1 = 6.53197\\times 10^{10}\\ \\mathrm{m^2/s}$，$v_a r_2 = 6.53197\\times 10^{10}\\ \\mathrm{m^2/s}$，完全相等；也可用 $v_p/v_a = r_2/r_1 = 2$ 直接核对（$8164.9658/4082.4829 = 2$）。',
      '【第 8 步 · 能量交叉验算】比能 $\\varepsilon = -\\dfrac{GM}{2a} = -1.6667\\times 10^7\\ \\mathrm{J/kg}$；在近地点 $\\dfrac{1}{2}v_p^2 - \\dfrac{GM}{r_1} = 3.3333\\times 10^7 - 5.0000\\times 10^7 = -1.6667\\times 10^7$，在远地点 $\\dfrac{1}{2}v_a^2 - \\dfrac{GM}{r_2} = 8.3333\\times 10^6 - 2.5000\\times 10^7 = -1.6667\\times 10^7$，三点闭合，说明活力公式用法无误。'
    ],
    trap: '三个坑：① 把半长轴写成 $a = (r_2 - r_1)/2$ 或 $a = r_2$，正确是远近地点半径的平均值 $a = (r_1+r_2)/2$；② 对椭圆轨道仍用 $v = \\sqrt{GM/r}$（那只适用于圆轨道），必须用活力公式或能量守恒 + 角动量守恒联立；③ 把转移时间算成整个周期 $T$，霍曼转移只用半圈。另外霍曼转移是「两次切向脉冲、共面圆轨道之间」的最省燃料方案之一，但并非任意情形下总 $\\Delta v$ 最小（半径比很大时双椭圆转移可能更省），且本题结论成立于「脉冲瞬时完成、只受中心天体引力、忽略相对论与摄动」。'
  }
]
