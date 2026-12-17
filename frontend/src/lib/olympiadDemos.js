/* 奥赛精讲 · 交互演示注册表（自动发现 src/lib/olympiad/*.js）

   新增演示 = 往 src/lib/olympiad/ 放一个 .js，default export:
     {
       id, name, brief,
       params: [{k, label, min, max, step, val, unit, opts?}],  // opts=[{v,n}] 时渲染下拉框
       tick?(p, dt),        // 可选：播放动画时每帧调用，可修改参数对象 p（如 p._t += dt / p.theta += ...）
       calc(p),             // 由参数算出派生量（纯函数，可被 node --test 调用）
       rows(s, p),          // 读数区：[[标签, 值], ...]
       note(s, p),          // 讲解 HTML（可用 <b>、<br>）
       draw(ctx, W, H, s, p), // 画布绘制（逻辑坐标 W×H，已按 devicePixelRatio 缩放）
       drag?(p, x, y, W, H)   // 可选：指针拖动，改 p 并返回 true
     }
   不合规的文件只在控制台告警并跳过，不会拖白页面。 */

const files = import.meta.glob('./olympiad/*.js', {eager: true})
const FN = ['calc', 'rows', 'draw']

export const OLY_DEMOS = Object.keys(files).sort().reduce((out, path) => {
  const d = files[path] && files[path].default
  if (!d || typeof d.id !== 'string' || typeof d.name !== 'string' || !Array.isArray(d.params)) {
    console.warn('[olympiad demo] 跳过 ' + path + '：缺少 id / name / params')
    return out
  }
  const miss = FN.filter(k => typeof d[k] !== 'function')
  if (miss.length) {
    console.warn('[olympiad demo] 跳过 ' + path + '：缺少函数 ' + miss.join(' / '))
    return out
  }
  if (out.some(x => x.id === d.id)) {
    console.warn('[olympiad demo] 跳过 ' + path + '：id「' + d.id + '」重复')
    return out
  }
  out.push(d)
  return out
}, [])

export const OLY_DEMO_MAP = OLY_DEMOS.reduce((m, d) => { m[d.id] = d; return m }, {})
