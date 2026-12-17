/* 30 天竞赛起步 · 内容注册表（数据驱动，支持持续扩充）

   目录约定：src/data/daily/*.js 每个文件 default export 一周：
     { week, phase, color, title, intro, days: [ day, ... ] }
   一天（day）的字段：
     day        必填，全局唯一、连续编号（1 起）
     kind       'lesson'（知识点精讲，默认）或 'test'（周周清综合小测）
     title      当天标题
     minutes    建议用时（分钟）
     tags       标签数组
     goals      学习目标数组
     concept    知识点精讲（周测为知识清单）[{t, d}]，至少 2 条
     formulas   核心公式数组，至少 2 条
     example    精讲例题 {q, a}
     drills     分层练习 [{level:'基础'|'提高'|'挑战', q, hint, ans, sol}]，3–6 题
     oly        可选：进阶阅读的奥赛精讲题型 id（须存在于 src/data/olympiad/）
     sim        可选：联动交互仿真室的仿真 id（须存在于 src/sims/）

   扩充方式：加题改 drills；加一天在 days 里追加同结构对象；加一周在 daily/ 放新文件。
   字段不合规的条目只会在控制台告警并被跳过，不会拖白整个页面。
   新增后跑 `npm test`（frontend/tests/daily.test.mjs 会校验结构、公式渲染与引用）。 */

const files = import.meta.glob('./daily/*.js', {eager: true})

const str = v => (typeof v === 'string' ? v.trim() : '')
const arr = v => (Array.isArray(v) ? v : [])
const LEVELS = ['基础', '提高', '挑战']

function normDay(d, week) {
  if (!d || typeof d !== 'object') return null
  const day = Number(d.day)
  if (!Number.isInteger(day) || day < 1) return null
  if (!str(d.title) || !str(d.example && d.example.q) || !str(d.example && d.example.a)) return null
  const concept = arr(d.concept)
    .filter(c => c && (str(c.t) || str(c.d)))
    .map(c => ({t: str(c.t), d: str(c.d)}))
  if (concept.length < 2) return null
  const formulas = arr(d.formulas).map(String).map(s => s.trim()).filter(Boolean)
  if (formulas.length < 2) return null
  const drills = arr(d.drills).reduce((out, q) => {
    if (!q || !str(q.q) || !str(q.ans) || !str(q.sol)) return out
    out.push({
      level: LEVELS.includes(q.level) ? q.level : '基础',
      q: str(q.q), hint: str(q.hint), ans: str(q.ans), sol: str(q.sol),
    })
    return out
  }, [])
  if (drills.length < 3 || drills.length > 6) return null
  return {
    day, kind: d.kind === 'test' ? 'test' : 'lesson',
    title: str(d.title), minutes: Math.max(10, Number(d.minutes) || (d.kind === 'test' ? 60 : 45)),
    tags: arr(d.tags).map(String).map(s => s.trim()).filter(Boolean),
    goals: arr(d.goals).map(String).map(s => s.trim()).filter(Boolean),
    concept, formulas, example: {q: str(d.example.q), a: str(d.example.a)}, drills,
    oly: str(d.oly) || null, sim: str(d.sim) || null,
    week: Number(week.week), phase: str(week.phase), weekTitle: str(week.title), weekIntro: str(week.intro),
    color: str(week.color) || '#2f56cc',
  }
}

const seen = new Set()

export const DAILY_WEEKS = Object.keys(files).sort().reduce((out, path) => {
  const w = files[path] && files[path].default
  if (!w || typeof w !== 'object' || !Array.isArray(w.days) || !Number.isFinite(Number(w.week))) {
    console.warn('[daily] 跳过 ' + path + '：缺少 week / days')
    return out
  }
  const days = w.days.reduce((list, d) => {
    const nd = normDay(d, w)
    if (!nd) { console.warn('[daily] ' + path + ' 跳过第 ' + (d && d.day) + ' 天：字段不完整（需 title / 2 条 concept / 2 条 formulas / example / 3–6 道 drills）'); return list }
    if (seen.has(nd.day)) { console.warn('[daily] ' + path + ' 跳过重复的第 ' + nd.day + ' 天'); return list }
    seen.add(nd.day)
    list.push(nd)
    return list
  }, []).sort((a, b) => a.day - b.day)
  if (!days.length) return out
  out.push({
    week: Number(w.week), phase: str(w.phase), color: str(w.color) || '#2f56cc',
    title: str(w.title), intro: str(w.intro), days,
  })
  return out
}, [])

export const DAILY_DAYS = DAILY_WEEKS.flatMap(w => w.days)
export const DAILY_MAP = DAILY_DAYS.reduce((m, d) => { m[d.day] = d; return m }, {})
export const DAILY_COUNTS = {
  weeks: DAILY_WEEKS.length,
  days: DAILY_DAYS.length,
  lessons: DAILY_DAYS.filter(d => d.kind === 'lesson').length,
  tests: DAILY_DAYS.filter(d => d.kind === 'test').length,
  drills: DAILY_DAYS.reduce((n, d) => n + d.drills.length, 0),
  minutes: DAILY_DAYS.reduce((n, d) => n + d.minutes, 0),
}
