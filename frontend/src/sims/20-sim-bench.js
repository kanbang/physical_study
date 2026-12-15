// 仿真 20 · 相似三角形演示台：轻杆 / 光滑圆弧槽 / 压缩弹簧(自锁) / 压缩弹簧+双杆支架
// 四种场景共用同一条母律：力三角形与几何三角形 △MPO 同向相似，相似比 c = mg/h；
//   T = c·MP，第三边力 = c·OM，mg = c·h。
// 切换的只是“第三边 OM 靠什么保持恒定”（杆长 / 槽半径 / 弹簧自锁），
// 支架模式再加上原题 O 点拆力：N_a 一直减、N_b 先增后减（峰在 φ = 90°−α）。
import {COL, fmtNum} from '../lib/canvasUtils.js'
import {drawBench, benchCalc, benchLayout, MODES} from '../lib/benchLab.js'

const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
const PURPLE = '#7a4fc4'

export default {
  id: 'simBench',
  name: '相似三角形 · 三合一演示台',
  brief: '轻杆 / 圆弧槽 / 压缩弹簧 / 双杆支架 · 同一母律',
  rate: 1,
  tip: '切换「OM 第三边约束」看同一母律的四种装置；拖橙色小球（或点「自动演示」）改变 φ，右侧力三角形、数值与曲线同步变化。',
  autoKey: 'auto',
  manualKeys: ['phi'],
  sync(p, s) { p.phi = Math.round(s.phi * 10) / 10 },
  legend: [
    {c: COL.blue, n: '绳拉力 T（对应 MP）'},
    {c: COL.red, n: '重力 mg（对应 OP = h）'},
    {c: COL.green, n: '第三边弹力 N / F_s（对应 OM）'},
    {c: COL.orange, n: 'a 杆弹力 N_a（支架模式）'},
    {c: PURPLE, n: 'b 杆弹力 N_b（支架模式）'}
  ],
  note: `<b>一句话：</b>四种场景共用同一条母律——小球受三力（重力 mg 竖直向下、绳拉力 T 沿 M→P、第三边 OM 的弹力沿 O→M），静止时三力首尾相接闭合，力三角形与几何三角形 △MPO <b>同向相似</b>，相似比 c = mg/h。
  <ol style="margin:6px 0 0;padding-left:20px">
    <li><b>边 ↔ 力一一对应：</b>T/MP = mg/h = F/OM = c。OP = h 是不变的竖直边，所以 mg 是定值；OM 多长，第三边力就是 c·OM；MP 多长，绳拉力就是 c·MP。右侧小图把三条力箭头直接画在 △MPO 的边上（同向、首尾相接），按 1/c 缩尺后与几何三角形完全重合；右上给出实时数值。</li>
    <li><b>第三边 OM 靠什么保持不变：</b>① <b>轻杆</b>（两端铰接的二力杆）：长 L 固定，本装置中受压、沿 O→M 推球；② <b>光滑圆弧槽</b>（圆环）：半径 L 固定，槽壁沿半径推球；③ <b>压缩弹簧</b>：由 F_s = c·L 与胡克定律 F_s = k(L₀−L) 联立得 L* = kL₀/(k + mg/h)，只由 k、L₀、mg、h 决定、与 φ 无关（自锁）。三种约束提供的都是“推球离 O”的力；同一方向若换成只能拉不能推的轻绳，小球无法平衡。</li>
    <li><b>哪条边不变、哪个力就不变：</b>三种场景里 OM 都恒定 ⇒ 第三边力恒为 c·OM；只有 MP 随 φ 增大而变短 ⇒ T = c·MP 一直减小，φ→90° 时 MP = h−OM 最短，T 最小 = c(h−OM)。</li>
    <li><b>相似比 c 只管“放大率”：</b>c = mg/h 只由 mg 与 h 决定：增大 mg 或减小 h 会把三个力同比例放大，三角形形状不变；改 L（或 k、L₀）只改几何大小与该边力，不改 c。</li>
    <li><b>双杆支架（原题第 4 步）：</b>弹簧对 O 的力沿 M→O（大小 F_s 恒定），把它拆到 a 杆（与水平成 α）和竖直 b 杆上：N_a = F_s·cosφ/cosα 随 φ 增大一直减小；N_b = F_s·sin(α+φ)/cosα 在 α+φ 越过 90° 时先增后减，峰在 φ = 90°−α，峰值 F_s/cosα；φ=90° 时 N_a = 0、N_b = F_s。故 a 一直减、b 先增后减 ⇒ B、D 正确。</li>
    <li><b>与 14 / 16 / 17 号的关系：</b>14 号（轻杆支架 + 弹簧）与 16 号（双绳支架 + 弹簧）对应本台「弹簧 + 双杆支架」的分步讲解（绳版只是把 a、b 受压杆换成受拉绳，大小规律不变）；17 号对应「光滑圆弧槽」；本台「轻杆」一档就是最经典的杆—绳—滑轮相似三角形模型。</li>
  </ol>
  底部读数实时验证 T/MP = F/OM = c、第三边力恒定与 T 的单调性；拖小球或点「自动演示」让 φ 在 0°→89° 往返。`,
  params: [
    {type: 'select', k: 'member', label: 'OM 第三边约束（切换场景）', val: 'rod', options: [
      {v: 'rod', n: '轻杆（受压，杆长固定）'},
      {v: 'ring', n: '光滑圆弧槽（半径固定）'},
      {v: 'spring', n: '压缩弹簧（自锁）'},
      {v: 'bracket', n: '压缩弹簧 + 双杆支架（原题）'}
    ]},
    {type: 'select', k: 'auto', label: '演示方式', val: 'auto', options: [
      {v: 'auto', n: '自动往返（推荐）'},
      {v: 'manual', n: '手动拖 φ'}
    ]},
    {k: 'phi', label: 'OM 与水平夹角 φ', min: 0, max: 89, step: 1, val: 0, unit: '°'},
    {k: 'mg', label: '小球重力 mg', min: 4, max: 20, step: 1, val: 10, unit: 'N'},
    {k: 'h', label: '滑轮高度 OP = h', min: .55, max: 1.2, step: .05, val: .6, unit: 'm'},
    {k: 'L', label: '杆长 / 槽半径 L = OM', min: .2, max: .45, step: .05, val: .4, unit: 'm',
      when: p => p.member === 'rod' || p.member === 'ring'},
    {k: 'k', label: '弹簧劲度系数 k', min: 40, max: 300, step: 10, val: 70, unit: 'N/m',
      when: p => p.member === 'spring' || p.member === 'bracket'},
    {k: 'L0', label: '弹簧原长 L₀', min: .4, max: .52, step: .01, val: .5, unit: 'm',
      when: p => p.member === 'spring' || p.member === 'bracket'},
    {k: 'alpha', label: 'a 杆倾角 α', min: 20, max: 75, step: 1, val: 53, unit: '°',
      when: p => p.member === 'bracket'}
  ],
  init(p) {
    const phi = clamp(Number(p.phi) || 0, 0, 89)
    const mode = p.auto || 'manual'
    const s = {t: 0, phi, lastAuto: mode,
               autoDir: mode === 'auto' ? (phi <= 45 ? 1 : -1) : 0,
               grab: null, hover: null}
    Object.assign(s, benchCalc(phi, p))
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
    Object.assign(s, benchCalc(s.phi, p))
  },
  pointer(kind, x, y, s, p, W, H) {
    const q = benchCalc(s.phi, p)
    const g = benchLayout(W, H, q)
    const near = Math.hypot(x - g.mx, y - g.my) < 26
    if (kind === 'up') { s.grab = null; return true }
    if (kind === 'hover') { s.hover = near ? 'm' : null; return near }
    if (kind === 'down') {
      if (!near) return false
      s.grab = 'm'; s.hover = 'm'; p.auto = 'manual'
      return true
    }
    if (kind === 'move' && s.grab) {
      const deg = Math.atan2(g.oy - y, x - g.ox) * 180 / Math.PI
      p.phi = Math.round(clamp(deg, 0, 89) * 10) / 10
      s.phi = p.phi
      Object.assign(s, benchCalc(s.phi, p))
      return true
    }
    return false
  },
  draw(ctx, W, H, s, p) {
    if (!W || !H) return
    drawBench(ctx, W, H, s, p)
  },
  rows(s, p) {
    const q = benchCalc(s.phi, p)
    const M = MODES[q.mode]
    const Lkey = q.mode === 'rod' ? 'L = OM（杆长）'
               : q.mode === 'ring' ? 'L = OM（槽半径）'
               : 'L* = OM（自锁长度）'
    const out = [
      ['当前场景', M.n],
      ['OM 与水平夹角 φ', fmtNum(q.phi, 1) + ' °'],
      ['相似比 c = mg/h', fmtNum(q.c, 4) + ' N/m（恒定）'],
      [Lkey, fmtNum(q.Lm, 4) + ' m'],
      ['绳段 MP = s', fmtNum(q.s, 4) + ' m'],
      ['绳拉力 T = c·MP', fmtNum(q.T, 4) + ' N'],
      ['第三边力 ' + M.sym + ' = c·OM', fmtNum(q.Fm, 4) + ' N'],
      ['检验 T/MP 与 ' + M.sym + '/OM', fmtNum(q.T / q.s, 4) + ' = ' + fmtNum(q.Fm / q.Lm, 4) + ' N/m'],
      ['初态 T₀（φ=0）', fmtNum(q.c * Math.hypot(q.Lm, q.h), 4) + ' N'],
      ['φ=90° 时 T（最小）', fmtNum(q.c * (q.h - q.Lm), 4) + ' N']
    ]
    if (q.mode === 'spring' || q.mode === 'bracket') {
      out.push(
        ['弹簧自锁长度 L* = kL₀/(k+mg/h)', fmtNum(q.Lm, 4) + ' m'],
        ['弹簧压缩量 L₀ − L*', fmtNum(q.L0 - q.Lm, 4) + ' m'],
        ['弹簧弹力 F_s = k(L₀−L*) = c·L*', fmtNum(q.Fm, 4) + ' N'],
        ['L* 是否随 φ 变', '不变（自锁，与位置无关）']
      )
    } else {
      out.push(
        [q.mode === 'rod' ? '杆长 L 是否随 φ 变' : '槽半径 L 是否随 φ 变', '不变（几何固定）'],
        ['第三边力的性质', q.mode === 'rod' ? '轻杆受压，沿 O→M 推小球' : '槽壁法向，沿半径 O→M 推小球']
      )
    }
    if (q.mode === 'bracket') {
      out.push(
        ['a 杆弹力 N_a = F_s cosφ/cosα', fmtNum(q.Na, 4) + ' N'],
        ['b 杆弹力 N_b = F_s sin(α+φ)/cosα', fmtNum(q.Nb, 4) + ' N'],
        ['b 杆峰值 F_s/cosα', fmtNum(q.Fm / q.ca, 4) + ' N'],
        ['峰值位置 φ = 90°−α', fmtNum(q.peak, 1) + ' °'],
        ['φ=90° 时 N_a / N_b', '0 N / ' + fmtNum(q.Fm, 4) + ' N'],
        ['a、b 杆弹力规律', 'a 一直减小；b 先增后减'],
        ['原题选项判断', 'B、D 正确（A、C 错误）']
      )
    } else {
      out.push(
        ['力三角形 ∽ △MPO', '同向相似，力 = c × 对应边'],
        ['本场景规律', q.mode === 'ring' ? 'N 恒定；T 随 MP 减小（17 号同律）'
          : q.mode === 'spring' ? 'F_s 恒定（自锁）；T 随 MP 减小'
          : 'N 恒定；T 随 MP 减小（经典杆—绳—滑轮）']
      )
    }
    return out
  }
}
