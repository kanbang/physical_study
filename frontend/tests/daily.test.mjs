/* 30 天竞赛起步（每日一讲）回归测试
   覆盖：5 周 / 30 天结构完整（25 讲 + 5 次周周清）、编号连续唯一、字段齐全；
   所有公式与文本经 MathText 同路径（toSegments）可渲染、无 katex-error；
   题型 / 仿真引用真实存在；周测日 5 题、讲次日 3 题且分层；最后附关键数值抽查。 */
import test from 'node:test'
import assert from 'node:assert/strict'
import {readdirSync} from 'node:fs'
import {toSegments} from '../src/lib/tex.js'

const dir = new URL('../src/data/daily/', import.meta.url)
const OLY_DIR = new URL('../src/data/olympiad/', import.meta.url)
const SIM_DIR = new URL('../src/sims/', import.meta.url)

const weeks = []
for (const f of readdirSync(dir).filter(n => n.endsWith('.js')).sort()) {
  weeks.push({file: f, w: (await import(new URL(f, dir).href)).default})
}
const days = weeks.flatMap(x => x.w.days.map(d => Object.assign({}, d, {week: x.w.week, weekTitle: x.w.title}))).sort((a, b) => a.day - b.day)

const olyIds = new Set()
for (const f of readdirSync(OLY_DIR).filter(n => n.endsWith('.js'))) {
  const ch = (await import(new URL(f, OLY_DIR).href)).default
  for (const t of ch.topics) olyIds.add(t.id)
}
const simIds = new Set()
for (const f of readdirSync(SIM_DIR).filter(n => n.endsWith('.js'))) {
  const d = (await import(new URL(f, SIM_DIR).href)).default
  if (d && d.id) simIds.add(d.id)
}

const LEVELS = ['基础', '提高', '挑战']
const str = v => (typeof v === 'string' ? v.trim() : '')
const isPlainObj = v => !!v && typeof v === 'object' && !Array.isArray(v)

test('每日一讲：5 周 30 天、25 讲 + 5 测、编号连续唯一、字段齐全', () => {
  assert.equal(weeks.length, 5, '应为 5 周')
  assert.equal(days.length, 30, '应为 30 天')
  assert.deepEqual(days.map(d => d.day), Array.from({length: 30}, (_, i) => i + 1), 'day 必须为 1..30 连续且不重复')
  const titles = new Set()
  let drills = 0, lessons = 0, tests = 0, minutes = 0
  for (const w of weeks) {
    const wd = w.w.days
    assert.equal(wd.length, 6, '第 ' + w.w.week + ' 周应 6 天（5 讲 + 1 测）')
    assert.equal(wd.filter(d => d.kind !== 'test').length, 5, '第 ' + w.w.week + ' 周应有 5 个讲次')
    assert.equal(wd.filter(d => d.kind === 'test').length, 1, '第 ' + w.w.week + ' 周应有 1 次周周清')
    assert.equal(wd[wd.length - 1].kind, 'test', '周周清应排在该周最后一天')
    for (const k of ['phase', 'color', 'title', 'intro']) assert.ok(str(w.w[k]), '周 ' + w.w.week + ' 缺 ' + k)
    assert.ok(/^#[0-9a-fA-F]{6}$/.test(w.w.color), '周颜色应为 6 位 hex')
  }
  for (const d of days) {
    assert.ok(str(d.title) && !titles.has(d.title), '第 ' + d.day + ' 天标题为空或重复')
    titles.add(d.title)
    assert.ok(['lesson', 'test'].includes(d.kind), '第 ' + d.day + ' 天 kind 非法')
    assert.ok(Array.isArray(d.tags) && d.tags.length >= 1, '第 ' + d.day + ' 天缺 tags')
    assert.ok(Array.isArray(d.goals) && d.goals.length >= 2, '第 ' + d.day + ' 天至少 2 条学习目标')
    assert.ok(Number.isFinite(d.minutes) && d.minutes >= 40 && d.minutes <= 80, '第 ' + d.day + ' 天用时应在 40–80 分钟')
    minutes += d.minutes
    assert.ok(Array.isArray(d.concept) && d.concept.length >= 3, '第 ' + d.day + ' 天至少 3 条精讲')
    for (const c of d.concept) assert.ok(str(c.t) && str(c.d), '第 ' + d.day + ' 天精讲条目缺 t/d')
    assert.ok(Array.isArray(d.formulas) && d.formulas.length >= 3, '第 ' + d.day + ' 天至少 3 条公式')
    for (const f of d.formulas) {
      const s = str(f)
      const n = (s.match(/\$/g) || []).length
      assert.ok(n >= 2 && n % 2 === 0, '公式需用成对 $…$ 包裹（可带中文说明）：第 ' + d.day + ' 天 ' + f)
    }
    assert.ok(isPlainObj(d.example) && str(d.example.q) && str(d.example.a), '第 ' + d.day + ' 天例题不完整')
    assert.ok(Array.isArray(d.drills), '第 ' + d.day + ' 天缺 drills')
    if (d.kind === 'test') {
      tests++
      assert.equal(d.drills.length, 5, '第 ' + d.day + ' 天周测应有 5 题')
    } else {
      lessons++
      assert.equal(d.drills.length, 3, '第 ' + d.day + ' 天讲次应有 3 题')
      assert.deepEqual(d.drills.map(q => q.level), ['基础', '提高', '挑战'], '第 ' + d.day + ' 天 3 题应按 基础/提高/挑战 分层')
    }
    for (const q of d.drills) {
      drills++
      assert.ok(LEVELS.includes(q.level), '第 ' + d.day + ' 天题目 level 非法：' + q.level)
      for (const k of ['q', 'hint', 'ans', 'sol']) assert.ok(str(q[k]) && (k === 'ans' || str(q[k]).length > 2), '第 ' + d.day + ' 天题目缺 ' + k)
      for (const k of ['q', 'ans', 'sol']) assert.ok(!/NaN|undefined|Infinity/.test(q[k]), '第 ' + d.day + ' 天题目出现 NaN/undefined')
    }
    assert.ok(str(d.title), '第 ' + d.day + ' 天缺 title')
  }
  assert.equal(lessons, 25, '应为 25 个知识点讲次')
  assert.equal(tests, 5, '应为 5 次周周清')
  assert.equal(drills, 100, '25×3 + 5×5 = 100 道练习')
  assert.ok(minutes >= 1400 && minutes <= 1800, '总建议用时应在 1400–1800 分钟，当前 ' + minutes)
})

const noError = html => !html.includes('katex-error') && !html.includes('mathfail')

test('每日一讲：全部公式、例题、练习、答案与解析均可被 KaTeX 正常渲染', () => {
  let n = 0
  const chk = (id, where, s) => {
    if (typeof s !== 'string' || !s) return
    n++
    const segs = toSegments(s)
    assert.ok(segs.length >= 1, id + ' ' + where + ' 渲染片段为空')
    for (const sg of segs) {
      if (sg.tex && sg.html) assert.ok(noError(sg.html), id + ' ' + where + ' 渲染失败：' + s.slice(0, 90))
    }
    for (const sg of segs) if (sg.tex) n++
  }
  for (const d of days) {
    const id = '第' + d.day + '天'
    d.formulas.forEach((f, i) => chk(id, 'formulas[' + i + ']', f))
    d.goals.forEach((g, i) => chk(id, 'goals[' + i + ']', g))
    d.concept.forEach((c, i) => { chk(id, 'concept[' + i + '].t', c.t); chk(id, 'concept[' + i + '].d', c.d) })
    chk(id, 'example.q', d.example.q); chk(id, 'example.a', d.example.a)
    d.drills.forEach((q, i) => {
      for (const k of ['q', 'hint', 'ans', 'sol']) chk(id, 'drills[' + i + '].' + k, q[k])
    })
  }
  assert.ok(n > 1500, '应检查到 1500+ 个文本/公式片段，当前 ' + n)
})

test('每日一讲：进阶阅读（奥赛精讲题型）与联动仿真 id 全部真实存在', () => {
  let refs = 0, olyRefs = 0, simRefs = 0
  const weeksWithRef = new Set()
  for (const d of days) {
    if (d.oly) {
      assert.ok(olyIds.has(d.oly), '第 ' + d.day + ' 天 oly 引用不存在：' + d.oly)
      olyRefs++; refs++; weeksWithRef.add(d.week)
    }
    if (d.sim) {
      assert.ok(simIds.has(d.sim), '第 ' + d.day + ' 天 sim 引用不存在：' + d.sim)
      simRefs++; refs++; weeksWithRef.add(d.week)
    }
  }
  assert.ok(refs >= 10 && olyRefs >= 6 && simRefs >= 4, '配套资源应足够丰富：refs=' + refs + ' oly=' + olyRefs + ' sim=' + simRefs)
  assert.equal(weeksWithRef.size, 5, '每一周都应至少有一条配套资源链接')
})

test('每日一讲：关键计算题的答案数值抽查（独立复算锁定）', () => {
  const get = (day, idx) => days.find(d => d.day === day).drills[idx]
  /* [day, idx, 期望答案中出现的片段] —— 这些值均由独立复算得到 */
  const cases = [
    [1, 0, '15'], [1, 1, '12'], [2, 0, '56'], [2, 1, '32'], [2, 2, '7.5'],
    [3, 0, '30'], [3, 1, '0.2'], [4, 0, '15'], [4, 1, '22.7'], [5, 0, '5'], [5, 1, '18.75'], [5, 2, '0.375'],
    [6, 1, '32'], [6, 2, '20'], [6, 3, '44.7'], [6, 4, '133'],
    [7, 0, '0.5'], [7, 1, '6'], [8, 0, '37.5'], [8, 2, '12.5'], [9, 0, '2.67'], [9, 1, '28.9'], [9, 2, '325'],
    [10, 0, '6'], [10, 1, '4'], [10, 2, '600'], [11, 1, '2.67'], [11, 2, '1.5'],
    [12, 1, '10'], [12, 2, '7'], [12, 3, '3.2'], [12, 4, '1.5'],
    [13, 0, '4.7'], [13, 1, '1:2'], [13, 2, '2.83'], [14, 0, '0.99'], [14, 2, '10'], [15, 0, '3600'], [15, 2, '2.8'],
    [16, 1, '3.6'], [17, 0, '30'], [17, 1, '2'], [17, 2, '14'], [18, 1, '3.5'], [18, 2, '1.26'], [18, 4, '1.41'],
    [19, 0, '2.45'], [19, 1, '2.5'], [19, 2, '12'], [20, 0, '50'], [20, 1, '3.65'], [20, 2, '12'],
    [21, 0, '60'], [21, 1, '2760'], [21, 2, '100'], [22, 0, '6'], [22, 1, '2'], [22, 2, '1237.5'],
    [23, 0, '0.25'], [23, 2, '0.866'], [24, 1, '250'], [24, 2, '32'], [24, 4, '0.45'],
    [25, 0, '2'], [25, 1, '10'], [25, 2, '0.1'], [26, 0, '8'], [26, 1, '26.2'], [26, 2, '160'],
    [27, 0, '300'], [27, 1, '200'], [27, 2, '25'], [28, 0, '1.04'], [28, 2, '750'], [29, 0, '32'], [29, 1, '2900'],
    [29, 2, '9'], [30, 1, '0.5'], [30, 2, '1.2'], [30, 3, '200'], [30, 4, '4'],
  ]
  for (const [day, idx, needle] of cases) {
    const q = get(day, idx)
    assert.ok(q, '缺少第 ' + day + ' 天第 ' + (idx + 1) + ' 题')
    const blob = q.ans + ' ' + q.sol
    assert.ok(blob.includes(needle), '第 ' + day + ' 天第 ' + (idx + 1) + ' 题答案/解析应包含「' + needle + '」：' + q.ans)
  }
})
