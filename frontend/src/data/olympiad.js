/* 奥赛精讲 · 内容注册表（数据驱动，支持持续扩充）

   目录约定：src/data/olympiad/*.js 每个文件 default export 一个「章节」：
     {
       id: 'ch8', no: 8, title: '章节名', subtitle: '副标题', color: '#xxxxxx', intro: '章节导语',
       topics: [ 题型条目, ... ]
     }

   一个「题型条目」（topic）的字段：
     id        必填，全局唯一（页面锚点 / 测试用）
     title     必填，题型/模型名称
     page      讲义页码（数字，仅作溯源展示）
     tags      标签数组，如 ['刚体运动学', '约束']
     model     一句话模型识别（读完题怎么归类）
     insight   一句话破题（最核心的那句人话）
     formulas  核心公式数组，$...$ 包裹 KaTeX（MathText 渲染；失败自动回退原文，不会白屏）
     steps     讲解步骤 [{t:'小标题', d:'讲解正文'}]，建议 4–5 步：识别 → 建模 → 求解 → 检验
     pitfalls  易错点数组
     examples  讲义例题/变式 [{src:'讲义 p3 · 例 2', q:'题干归纳', a:'解题路线与关键结论'}]
     quiz      随堂自测 {q, options:[...], ans:正确项下标, why:'解析'}（用于自测，不写学习数据）
     demo      可选，交互演示 id（见 src/lib/olympiad/ 下的文件，由 lib/olympiadDemos.js 自动注册）
     sim       可选，已有交互仿真室里的 sim id（页面上给「去交互仿真室」按钮）

   新增题型 / 新题目：
     1) 新题目 → 往已有 topic 的 examples 数组追加 {src,q,a}，或给 quiz 换题；
     2) 新题型 → 往对应章节文件的 topics 数组追加一个条目（不需要改任何视图代码）；
     3) 新章节 → 在本目录新增一个文件（文件名前缀决定顺序，如 08-xxx.js），格式同上；
     4) 新交互演示 → 往 src/lib/olympiad/ 放一个 .js（default export 演示定义），
        再在题型的 demo 字段填它的 id。演示注册表会自动发现新文件。
   不合规的章节/题型只会在控制台告警并被跳过，不会拖白整个页面。 */

const files = import.meta.glob('./olympiad/*.js', {eager: true})

const str = v => (typeof v === 'string' ? v.trim() : '')
const arr = v => (Array.isArray(v) ? v : [])

function normTopic(t) {
  if (!t || typeof t !== 'object' || !str(t.id) || !str(t.title)) return null
  const quiz = t.quiz && typeof t.quiz === 'object' && str(t.quiz.q) && Array.isArray(t.quiz.options) && t.quiz.options.length >= 2
    ? {q: str(t.quiz.q), options: t.quiz.options.map(String), ans: Math.min(Math.max(0, Number(t.quiz.ans) || 0), t.quiz.options.length - 1), why: str(t.quiz.why)}
    : null
  return {
    id: str(t.id), title: str(t.title), tags: arr(t.tags).map(String), page: Number(t.page) || 0,
    model: str(t.model), insight: str(t.insight),
    formulas: arr(t.formulas).map(String), steps: arr(t.steps).filter(s => s && (str(s.t) || str(s.d))).map(s => ({t: str(s.t), d: str(s.d)})),
    pitfalls: arr(t.pitfalls).map(String),
    examples: arr(t.examples).filter(e => e && (str(e.q) || str(e.a))).map(e => ({src: str(e.src), q: str(e.q), a: str(e.a)})),
    quiz, demo: str(t.demo) || null, sim: str(t.sim) || null,
  }
}

export const OLY_CHAPTERS = Object.keys(files).sort().reduce((out, path) => {
  const ch = files[path] && files[path].default
  if (!ch || typeof ch !== 'object' || !str(ch.id) || !str(ch.title) || !Array.isArray(ch.topics)) {
    console.warn('[olympiad] 跳过 ' + path + '：缺少 id / title / topics')
    return out
  }
  const seen = new Set()
  const topics = ch.topics.reduce((list, t) => {
    const nt = normTopic(t)
    if (!nt) { console.warn('[olympiad] ' + path + ' 跳过题型：缺少 id / title'); return list }
    if (seen.has(nt.id)) { console.warn('[olympiad] ' + path + ' 跳过重复题型 id「' + nt.id + '」'); return list }
    seen.add(nt.id)
    list.push(Object.assign(nt, {chId: ch.id, chNo: Number(ch.no) || out.length + 1, chTitle: str(ch.title), chColor: str(ch.color) || '#2f56cc'}))
    return list
  }, [])
  out.push({
    id: str(ch.id), no: Number(ch.no) || out.length + 1, title: str(ch.title), subtitle: str(ch.subtitle),
    color: str(ch.color) || '#2f56cc', intro: str(ch.intro), topics,
  })
  return out
}, []).filter(ch => ch.topics.length)

export const OLY_TOPICS = OLY_CHAPTERS.flatMap(ch => ch.topics)

export const OLY_TOPIC_MAP = OLY_TOPICS.reduce((m, t) => { m[t.id] = t; return m }, {})

export const OLY_COUNTS = {
  chapters: OLY_CHAPTERS.length,
  topics: OLY_TOPICS.length,
  examples: OLY_TOPICS.reduce((n, t) => n + t.examples.length, 0),
  demos: OLY_TOPICS.filter(t => t.demo).length,
}
