<template>
  <section class="view active">
    <div class="spread" style="align-items:flex-end;gap:16px;flex-wrap:wrap">
      <div>
        <h2 class="sec" style="margin-bottom:4px">奥赛精讲 · 复赛综合</h2>
        <p class="sub" style="margin:0">提炼自《2023 学而思复赛综合讲义》（7 章 · 82 页）：每个题型都按「模型识别 → 一句话破题 → 核心公式 → 分步讲透 → 交互演示 → 例题路线 → 随堂自测」组织，先看懂再动手，把规律刻进脑子。</p>
      </div>
      <div class="row" style="gap:8px">
        <span class="tag blue">{{ counts.chapters }} 章</span>
        <span class="tag green">{{ counts.topics }} 个题型</span>
        <span class="tag orange">{{ counts.examples }} 道讲义例题</span>
        <span class="tag">{{ counts.demos }} 个交互演示</span>
      </div>
    </div>

    <div class="labwrap" style="margin-top:14px">
      <aside class="labside">
        <div class="card simpanel">
          <div class="simpanel-head">
            <div class="spread"><h3 style="margin:0">章节目录</h3><span class="tag blue">{{ shownCount }} 题型</span></div>
            <input class="input simsearch" v-model="q" type="search" placeholder="搜索题型 / 模型 / 标签" aria-label="搜索题型">
          </div>
          <div class="simlist olynav">
            <template v-for="ch in filtered" :key="ch.id">
              <div class="olych" :style="{borderLeftColor: ch.color}">
                <b>{{ ch.no }}. {{ ch.title }}</b>
                <span>{{ ch.topics.length }} 个题型</span>
              </div>
              <button v-for="t in ch.topics" :key="t.id" :class="{on: t.id === selId}" @click="selId = t.id">
                <span class="olytitle">{{ t.title }}</span>
                <span class="olymeta">
                  <span v-if="t.demo" class="tag orange" style="padding:0 6px;font-size:10px">交互演示</span>
                  <span v-else-if="t.sim" class="tag blue" style="padding:0 6px;font-size:10px">仿真室</span>
                  <span class="tiny muted">p{{ t.page }}</span>
                </span>
              </button>
            </template>
            <p v-if="!shownCount" class="empty2">没有匹配的题型，换个关键词试试。</p>
          </div>
          <div class="simfoot tiny muted">数据驱动：在 src/data/olympiad/ 追加文件即可扩充</div>
        </div>
      </aside>

      <div class="labmain" v-if="cur">
        <div class="card pad olyhead-card">
          <div class="spread" style="align-items:flex-start;gap:12px">
            <div style="min-width:0">
              <div class="row" style="gap:6px;margin-bottom:8px">
                <span class="tag" :style="{background: cur.chColor + '14', color: cur.chColor, borderColor: cur.chColor + '33'}">{{ cur.chNo }}. {{ cur.chTitle }}</span>
                <span class="tag">讲义 p{{ cur.page }}</span>
                <span v-for="tg in cur.tags" :key="tg" class="tag">{{ tg }}</span>
              </div>
              <h3 style="margin:0;font-size:19px;line-height:1.4">{{ cur.title }}</h3>
            </div>
            <div class="row" style="flex:0 0 auto">
              <button class="btn sm" :disabled="idx <= 0" @click="step(-1)">← 上一题型</button>
              <button class="btn sm" :disabled="idx >= allTopics.length - 1" @click="step(1)">下一题型 →</button>
            </div>
          </div>
          <div class="notice oly-insight" style="margin-top:12px"><b>一句话破题：</b><MathText :text="cur.insight" /></div>
          <p class="oly-model" v-if="cur.model"><b>模型识别：</b><MathText :text="cur.model" /></p>
        </div>

        <div class="card pad" style="margin-top:12px">
          <div class="spread"><h3 style="margin:0">核心公式</h3><span class="tiny muted">公式与适用条件一起记</span></div>
          <div class="olyformulas">
            <div v-for="(f, i) in cur.formulas" :key="i" class="eq olyf"><MathText :text="f" /></div>
          </div>
        </div>

        <div class="card pad" style="margin-top:12px">
          <h3 style="margin:0 0 4px">讲透 · 分步推导</h3>
          <p class="tiny muted" style="margin:0 0 8px">每一小步回答一个问题：看到题怎么归类 → 写什么方程 → 怎么解 → 怎么检验。顺着读一遍，再自己合上页面复述一遍。</p>
          <div class="olysteps">
            <div v-for="(st, i) in cur.steps" :key="i" class="olystep">
              <div class="n">{{ i + 1 }}</div>
              <div class="b">
                <b v-if="st.t">{{ st.t }}</b>
                <div><MathText :text="st.d" /></div>
              </div>
            </div>
          </div>
          <div v-if="cur.pitfalls.length" class="oly-pitfalls">
            <div class="p-title">⚠ 易错点（考试里最容易扣分的地方）</div>
            <ul>
              <li v-for="(p, i) in cur.pitfalls" :key="i"><MathText :text="p" /></li>
            </ul>
          </div>
        </div>

        <div class="card pad" style="margin-top:12px">
          <div class="spread" style="align-items:flex-start">
            <div>
              <h3 style="margin:0 0 3px">交互演示 · 把公式变成看得见的现象</h3>
              <p class="tiny muted" style="margin:0">改动滑块/拖动画面，右侧读数实时跟着变——先自己预测，再对照读数验证。</p>
            </div>
            <span v-if="cur.demo" class="tag orange">专用演示</span>
            <span v-else-if="cur.sim" class="tag blue">仿真室联动</span>
          </div>
          <div style="margin-top:12px">
            <OlympiadDemo v-if="cur.demo" :id="cur.demo" :key="cur.demo" />
            <div v-else-if="cur.sim" class="oly-simlink">
              <div>
                <b>{{ simInfo ? simInfo.name : cur.sim }}</b>
                <p class="tiny muted" style="margin:4px 0 0">{{ simInfo ? simInfo.brief : '在交互仿真室中打开该实验' }}</p>
              </div>
              <button class="btn primary" @click="openSim(cur.sim)">打开交互仿真室 →</button>
            </div>
            <div v-else class="notice" style="margin:0">
              本题型以推导与例题为主，没有单独的动画演示。建议按上面的「分步推导」自己动笔推一遍，再用「随堂自测」检查。
            </div>
          </div>
        </div>

        <div class="card pad" v-if="cur.examples.length" style="margin-top:12px">
          <div class="spread"><h3 style="margin:0">讲义例题 · 解题路线</h3><span class="tag">{{ cur.examples.length }} 题</span></div>
          <p class="tiny muted" style="margin:4px 0 8px">只给「怎么想、往哪走、关键结论」，不替你把每一步算完——题干完整数据见对应讲义页码。</p>
          <div class="olyex" v-for="(ex, i) in cur.examples" :key="i">
            <div class="spread" style="align-items:flex-start;gap:10px">
              <span class="tag" style="flex:0 0 auto">{{ ex.src || ('例 ' + (i + 1)) }}</span>
              <div class="q"><MathText :text="ex.q" /></div>
            </div>
            <details class="olyans">
              <summary>展开解题路线与关键结论</summary>
              <div class="a"><MathText :text="ex.a" /></div>
            </details>
          </div>
        </div>

        <div class="card pad" v-if="cur.quiz" style="margin-top:12px">
          <div class="spread">
            <h3 style="margin:0">随堂自测</h3>
            <button v-if="picked[cur.id] !== undefined" class="btn sm" @click="retry(cur.id)">再做一次</button>
          </div>
          <p class="olyq"><MathText :text="cur.quiz.q" /></p>
          <div class="olyopts">
            <button v-for="(o, i) in cur.quiz.options" :key="i" class="olyopt"
                    :class="optClass(cur, i)" :disabled="locked(cur)" @click="pick(cur, i)">
              <b>{{ 'ABCD'[i] }}</b>
              <span><MathText :text="o" /></span>
            </button>
          </div>
          <div v-if="picked[cur.id] !== undefined" class="notice" :class="picked[cur.id] === cur.quiz.ans ? 'ok' : 'err'" style="margin-top:10px">
            <b>{{ picked[cur.id] === cur.quiz.ans ? '✓ 答对了！' : ('✗ 正确答案是 ' + 'ABCD'[cur.quiz.ans]) }}</b>
            <MathText :text="cur.quiz.why" />
          </div>
        </div>

        <div class="card pad" style="margin-top:12px">
          <div class="spread">
            <div class="row">
              <button class="btn sm" :disabled="idx <= 0" @click="step(-1)">← 上一题型</button>
              <button class="btn sm" :disabled="idx >= allTopics.length - 1" @click="step(1)">下一题型 →</button>
            </div>
            <button class="btn ghost sm" @click="showGuide = !showGuide">{{ showGuide ? '收起扩展说明' : '＋ 如何补充新类型 / 新题目' }}</button>
          </div>
          <div v-if="showGuide" class="olyguide">
            <p><b>这个板块是数据驱动的：</b>不需要改任何视图代码，只要加内容文件就会自动出现在目录里。</p>
            <ul>
              <li><b>加题目</b>：往对应章节文件里已有题型的 <code>examples</code> 追加 <code>{src, q, a}</code>，或替换/追加 <code>quiz</code>。</li>
              <li><b>加题型</b>：往 <code>src/data/olympiad/0X-*.js</code> 的 <code>topics</code> 数组追加一个条目（字段见下方）。</li>
              <li><b>加章节</b>：在 <code>src/data/olympiad/</code> 新建 <code>08-xxx.js</code>，default export 一个章节对象。</li>
              <li><b>加演示</b>：在 <code>src/lib/olympiad/</code> 放一个演示 <code>.js</code>（导出 id / params / calc / rows / note / draw），题型的 <code>demo</code> 字段填它的 id 即自动挂载。</li>
              <li><b>回归校验</b>：<code>npm test</code> 会自动检查全部章节/题型字段、id 唯一、demo 引用存在、每道题有 quiz 且 demo 的 calc/draw 数值自洽。</li>
            </ul>
            <pre class="olycode">{{ guide }}</pre>
          </div>
        </div>
      </div>
      <div class="labmain" v-else>
        <div class="card pad"><p class="muted">没有找到匹配的题型。</p></div>
      </div>
    </div>
  </section>
</template>

<script setup>
import {ref, computed} from 'vue'
import {OLY_CHAPTERS, OLY_TOPICS, OLY_COUNTS, OLY_TOPIC_MAP} from '../data/olympiad.js'
import {SIMS, OLY, selectSim, go} from '../store.js'
import MathText from '../components/MathText.vue'
import OlympiadDemo from '../components/OlympiadDemo.vue'

const q = ref('')
/* 从「每日一讲」点进阶阅读跳过来时，OLY.focus 指向具体题型 */
const selId = ref((OLY.focus && OLY_TOPIC_MAP[OLY.focus]) ? OLY.focus : (OLY_TOPICS[0] ? OLY_TOPICS[0].id : ''))
const picked = ref({})
const showGuide = ref(false)
const counts = OLY_COUNTS

const match = t => {
  const k = q.value.trim().toLowerCase()
  if (!k) return true
  return [t.title, t.model, t.insight, t.tags.join(' '), t.chTitle].join(' ').toLowerCase().includes(k)
}
const filtered = computed(() => OLY_CHAPTERS.map(ch => ({...ch, topics: ch.topics.filter(match)})).filter(ch => ch.topics.length))
const shownCount = computed(() => filtered.value.reduce((n, ch) => n + ch.topics.length, 0))
const allTopics = computed(() => filtered.value.flatMap(ch => ch.topics))
const cur = computed(() => allTopics.value.find(t => t.id === selId.value) || allTopics.value[0] || null)
const idx = computed(() => cur.value ? allTopics.value.findIndex(t => t.id === cur.value.id) : -1)
const simInfo = computed(() => (cur.value && cur.value.sim) ? SIMS.find(s => s.id === cur.value.sim) : null)

function step(d) {
  const j = idx.value + d
  if (j >= 0 && j < allTopics.value.length) selId.value = allTopics.value[j].id
}
function openSim(id) { selectSim(id); go('lab') }
function pick(t, n) {
  const r = picked.value
  if (r[t.id] === undefined || r[t.id] === null) r[t.id] = n
}
function retry(id) { picked.value[id] = undefined }
function locked(t) {
  const v = picked.value[t.id]
  return v !== undefined && v !== null
}
function optClass(t, i) {
  const v = picked.value[t.id]
  if (v === undefined || v === null) return ''
  if (i === t.quiz.ans) return 'ok'
  if (i === v) return 'err'
  return 'dim'
}

const guide = `// src/data/olympiad/08-optics2.js
export default {
  id: 'ch8', no: 8, title: '...', subtitle: '...', color: '#2f56cc', intro: '...',
  topics: [{
    id: 'unique-topic-id', title: '题型名', page: 83, tags: ['标签'],
    model: '什么时候用这个模型', insight: '一句话破题',
    formulas: ['$v = \\\\frac{s}{t}$'],
    steps: [{t: '第一步', d: '讲解...'}],
    pitfalls: ['易错点...'],
    examples: [{src: '讲义 p83 · 例 1', q: '题境', a: '解题路线'}],
    quiz: {q: '自测题', options: ['A项', 'B项'], ans: 0, why: '解析'},
    demo: 'myDemo',   // 可选：src/lib/olympiad/myDemo.js 的 id
    sim: 'kepler'     // 可选：交互仿真室的实验 id
  }]
}`
</script>

<style scoped>
.olynav { gap: 2px; }
.olych {
  display: flex; align-items: baseline; justify-content: space-between; gap: 8px;
  margin: 9px 2px 3px; padding: 6px 8px 6px 10px; border-left: 3px solid var(--brand);
  background: var(--surface2); border-radius: 0 6px 6px 0; font-size: 12px; color: var(--ink);
}
.olych:first-child { margin-top: 2px; }
.olych b { font-size: 12px; line-height: 1.4; }
.olych span { font-size: 10.5px; color: var(--ink3); white-space: nowrap; }
.olynav button { display: flex; flex-direction: column; align-items: flex-start; gap: 4px; padding: 7px 9px; }
.olytitle { font-size: 12.3px; line-height: 1.45; font-weight: 600; }
.olymeta { display: flex; align-items: center; gap: 6px; }
.olyhead-card { border-left: 4px solid var(--brand); }
.oly-insight { margin-top: 0; font-size: 13px; line-height: 1.8; }
.oly-model { font-size: 12.6px; color: var(--ink2); line-height: 1.8; margin: 12px 0 0; }
.olyformulas { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 8px; margin-top: 10px; }
.olyf { margin: 0; font-size: 13px; }
.olysteps { margin-top: 4px; }
.olystep { display: flex; gap: 11px; padding: 9px 0; border-bottom: 1px dashed var(--line); }
.olystep:last-child { border-bottom: 0; }
.olystep .n {
  flex: 0 0 23px; height: 23px; border-radius: 50%; background: var(--brandSoft); color: var(--brand);
  font-family: var(--mono); font-size: 11.5px; font-weight: 700; display: grid; place-items: center; margin-top: 1px;
}
.olystep .b { flex: 1; min-width: 0; font-size: 12.8px; line-height: 1.85; color: var(--ink2); }
.olystep .b b { color: var(--ink); display: block; margin-bottom: 1px; font-size: 12.6px; }
.oly-pitfalls { margin-top: 12px; background: var(--warnSoft); border: 1px solid #f1dfb8; border-radius: 9px; padding: 10px 14px; }
.oly-pitfalls .p-title { font-size: 12px; font-weight: 700; color: #8a5b09; margin-bottom: 4px; }
.oly-pitfalls ul { margin: 0; padding-left: 18px; }
.oly-pitfalls li { font-size: 12.3px; line-height: 1.8; color: #6b4a12; margin: 3px 0; }
.oly-simlink { display: flex; align-items: center; justify-content: space-between; gap: 12px; background: var(--surface2); border: 1px solid var(--line); border-radius: 9px; padding: 12px 14px; }
.olyex { border: 1px solid var(--line); border-radius: 9px; padding: 10px 12px; margin-top: 8px; background: #fff; }
.olyex .q { font-size: 12.5px; line-height: 1.75; color: var(--ink); flex: 1; min-width: 0; }
.olyans { margin-top: 7px; }
.olyans summary { cursor: pointer; font-size: 11.8px; color: var(--brand); font-weight: 600; padding: 2px 0; }
.olyans .a { font-size: 12.4px; line-height: 1.85; color: var(--ink2); background: var(--surface2); border-radius: 7px; padding: 8px 11px; margin-top: 5px; }
.olyq { font-size: 13px; line-height: 1.8; margin: 10px 0 8px; color: var(--ink); }
.olyopts { display: flex; flex-direction: column; gap: 7px; }
.olyopt { display: flex; align-items: flex-start; gap: 9px; text-align: left; border: 1px solid var(--line); background: #fff; border-radius: 9px; padding: 8px 11px; font-size: 12.4px; line-height: 1.7; color: var(--ink2); cursor: pointer; transition: .15s; }
.olyopt:hover { border-color: var(--brand2); background: var(--brandSoft); }
.olyopt b { flex: 0 0 18px; color: var(--brand); font-family: var(--mono); }
.olyopt.ok { border-color: #9fd6c5; background: var(--okSoft); color: #0b6a54; }
.olyopt.err { border-color: #eab3b6; background: var(--errSoft); color: #a02f34; }
.olyopt.dim { opacity: .55; }
.olyopt:disabled { cursor: default; }
.olyguide { margin-top: 12px; border-top: 1px dashed var(--line); padding-top: 10px; font-size: 12.2px; line-height: 1.85; color: var(--ink2); }
.olyguide ul { margin: 6px 0 8px; padding-left: 18px; }
.olyguide code { background: var(--surface2); border-radius: 4px; padding: 1px 5px; font-family: var(--mono); font-size: 11.5px; }
.olycode { background: #1b2b52; color: #dbe6ff; border-radius: 9px; padding: 11px 13px; font-family: var(--mono); font-size: 11px; line-height: 1.65; overflow: auto; white-space: pre; margin: 8px 0 0; }
@media (max-width: 1100px) {
  .oly-simlink { flex-direction: column; align-items: flex-start; }
}
</style>
