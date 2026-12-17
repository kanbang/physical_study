<template>
  <article class="dsheet" :class="{printing: print, test: d.kind === 'test'}" :style="{ '--dc': d.color }">
    <header class="ds-head">
      <div class="ds-kicker">
        <span>竞物台 · 高一物理竞赛 30 天起步</span>
        <span>第 {{ d.day }} 天 / 共 {{ total }} 天</span>
      </div>
      <div class="ds-titlerow">
        <div class="ds-badge" :style="print ? {} : {borderColor: d.color + '44', color: d.color, background: d.color + '10'}">
          {{ d.kind === 'test' ? '测' : pad(d.day) }}
        </div>
        <div class="ds-titlebox">
          <div class="ds-week">{{ d.weekTitle }}</div>
          <h2 class="ds-title">{{ d.title }}</h2>
          <div class="ds-goals" v-if="d.goals.length">
            <span class="ds-goals-label">今天的目标</span>
            <span v-for="(g, i) in d.goals" :key="i" class="ds-goal"><MathText :text="g" /></span>
          </div>
        </div>
        <div class="ds-fill" aria-hidden="true">
          <span>姓名<i></i></span>
          <span>日期<i></i></span>
          <span>用时<i></i>分钟</span>
        </div>
      </div>
      <div class="ds-tags">
        <span v-for="t in d.tags" :key="t" class="tag">{{ t }}</span>
        <span class="tag blue">建议 {{ d.minutes }} 分钟</span>
        <span class="tag" :class="d.kind === 'test' ? 'orange' : 'green'">{{ d.kind === 'test' ? '周周清 · 综合小测' : '知识点精讲 + 分层练习' }}</span>
        <span v-if="refs" class="ds-tag-note">配套：{{ refs }}</span>
      </div>
    </header>

    <section class="ds-sec">
      <h3 class="ds-h">
        <span class="ds-no">一</span>{{ d.kind === 'test' ? '本周知识清单' : '知识点精讲' }}
        <em>{{ d.kind === 'test' ? '先扫一遍清单，再合上页面回忆' : '先读懂「是什么、为什么」，再记公式' }}</em>
      </h3>
      <div class="ds-concept">
        <div v-for="(c, i) in d.concept" :key="i" class="ds-cc">
          <b><MathText :text="c.t" /></b>
          <div class="ds-cc-d"><MathText :text="c.d" /></div>
        </div>
      </div>
    </section>

    <section class="ds-sec">
      <h3 class="ds-h">
        <span class="ds-no">二</span>{{ d.kind === 'test' ? '公式速查' : '核心公式' }}
        <em>公式与适用条件一起记</em>
      </h3>
      <div class="ds-formulas">
        <div v-for="(f, i) in d.formulas" :key="i" class="ds-f"><MathText :text="f" /></div>
      </div>
    </section>

    <section class="ds-sec">
      <h3 class="ds-h">
        <span class="ds-no">三</span>{{ d.kind === 'test' ? '综合例题' : '精讲例题' }}
        <em>先自己走一遍，再看解析</em>
      </h3>
      <div class="ds-ex">
        <div class="ds-qrow">
          <span class="ds-lab">例</span>
          <div class="ds-qtext"><MathText :text="d.example.q" /></div>
        </div>
        <div class="ds-a">
          <div class="ds-a-lab">解析</div>
          <div class="ds-a-text"><MathText :text="d.example.a" /></div>
        </div>
      </div>
    </section>

    <section class="ds-sec">
      <h3 class="ds-h">
        <span class="ds-no">四</span>{{ d.kind === 'test' ? '限时测试' : '分层练习' }}
        <em>{{ d.kind === 'test' ? ('独立完成，限时 ' + d.minutes + ' 分钟；先做后对') : (d.drills.length + ' 题由易到难，先做后看') }}</em>
      </h3>

      <!-- 打印版：每题留出作答空白 -->
      <template v-if="print">
        <div v-for="(q, i) in d.drills" :key="i" class="ds-drill" :class="'lv' + lv(q.level)">
          <div class="ds-qrow">
            <span class="ds-num">{{ i + 1 }}</span>
            <span class="ds-lv" :class="'lv' + lv(q.level)">{{ q.level }}</span>
            <div class="ds-qtext"><MathText :text="q.q" /></div>
          </div>
          <div class="ds-work" :style="{height: workH(q) + 'px'}"></div>
        </div>
      </template>

      <!-- 屏幕版：可折叠的思路提示与答案解析 -->
      <template v-else>
        <div v-for="(q, i) in d.drills" :key="i" class="ds-drill" :class="'lv' + lv(q.level)">
          <div class="ds-qrow">
            <span class="ds-num">{{ i + 1 }}</span>
            <span class="ds-lv" :class="'lv' + lv(q.level)">{{ q.level }}</span>
            <div class="ds-qtext"><MathText :text="q.q" /></div>
          </div>
          <details v-if="q.hint" class="ds-fold hint">
            <summary>卡住了？看思路提示</summary>
            <div class="ds-fold-body"><MathText :text="q.hint" /></div>
          </details>
          <details class="ds-fold ans">
            <summary>做完对答案 · 看解析</summary>
            <div class="ds-fold-body">
              <div class="ds-ansline"><b>答案</b><div><MathText :text="q.ans" /></div></div>
              <div class="ds-sol"><b>解析</b><div><MathText :text="q.sol" /></div></div>
            </div>
          </details>
        </div>
      </template>
    </section>

    <footer v-if="print" class="ds-foot">
      <span>竞物台 · 每日一讲 · 第 {{ d.day }} 天《{{ d.title }}》</span>
      <span v-if="refs">配套：{{ refs }}（网页端「每日一讲」内可打开）</span>
    </footer>

    <!-- 打印附页：答案与解析（自动另起一页，便于先发练习卷、后发答案） -->
    <section v-if="print && withAns" class="ds-key">
      <header class="ds-key-head">
        <div>
          <span class="ds-key-kicker">竞物台 · 高一物理竞赛 30 天起步 · 答案与解析</span>
          <h2>第 {{ d.day }} 天 · {{ d.title }}</h2>
        </div>
        <div class="ds-key-meta">{{ d.kind === 'test' ? '周周清' : d.phase }} · 共 {{ d.drills.length }} 题</div>
      </header>
      <div v-for="(q, i) in d.drills" :key="i" class="ds-kitem">
        <div class="ds-qrow">
          <span class="ds-num">{{ i + 1 }}</span>
          <span class="ds-lv" :class="'lv' + lv(q.level)">{{ q.level }}</span>
          <div class="ds-qtext"><MathText :text="q.q" /></div>
        </div>
        <div class="ds-kans"><b>答案</b><div><MathText :text="q.ans" /></div></div>
        <div class="ds-ksol"><b>解析</b><div><MathText :text="q.sol" /></div></div>
        <div v-if="q.hint" class="ds-khint"><b>思路提示</b><div><MathText :text="q.hint" /></div></div>
      </div>
      <footer class="ds-key-foot">先独立完成，再用红笔对照批改；错题回到「每日一讲」对应天重学，隔天遮住答案重做一遍。</footer>
    </section>
  </article>
</template>

<script setup>
import {computed} from 'vue'
import MathText from './MathText.vue'
import {OLY_TOPIC_MAP} from '../data/olympiad.js'
import {SIMS} from '../store.js'

const props = defineProps({
  d: {type: Object, required: true},
  total: {type: Number, default: 30},
  print: {type: Boolean, default: false},
  withAns: {type: Boolean, default: false},
})

const pad = n => String(n).padStart(2, '0')
const LV = {基础: 0, 提高: 1, 挑战: 2}
const lv = level => (level in LV ? LV[level] : 0)
const workH = q => ({基础: 86, 提高: 112, 挑战: 146}[q.level] || 96) + (q.q.length > 84 ? 26 : 0)

const refs = computed(() => {
  const out = []
  if (props.d.oly && OLY_TOPIC_MAP[props.d.oly]) out.push('奥赛精讲《' + OLY_TOPIC_MAP[props.d.oly].title + '》')
  if (props.d.sim) {
    const s = SIMS.find(x => x.id === props.d.sim)
    if (s) out.push('仿真《' + s.name + '》')
  }
  return out.join(' · ')
})
</script>

<style scoped>
.dsheet {
  background: var(--surface); border: 1px solid var(--line); border-radius: 13px;
  box-shadow: var(--shadow); overflow: hidden; color: var(--ink);
}
.ds-head {
  padding: 16px 22px 13px; border-bottom: 1px solid var(--line);
  background: linear-gradient(180deg, #f7f9fe 0%, #ffffff 100%); border-top: 4px solid var(--dc, var(--brand));
}
.ds-kicker { display: flex; justify-content: space-between; gap: 12px; font-size: 11px; color: var(--ink3); letter-spacing: .4px; }
.ds-titlerow { display: flex; align-items: flex-start; gap: 13px; margin-top: 9px; }
.ds-badge {
  flex: 0 0 46px; width: 46px; height: 46px; border-radius: 12px; border: 1px solid currentColor;
  display: grid; place-items: center; font-family: var(--mono); font-size: 19px; font-weight: 700; line-height: 1;
}
.ds-titlebox { flex: 1; min-width: 0; }
.ds-week { font-size: 11.5px; color: var(--dc, var(--brand)); font-weight: 650; letter-spacing: .2px; }
.ds-title { margin: 2px 0 6px; font-size: 20px; line-height: 1.35; letter-spacing: .2px; }
.ds-goals { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 12px; font-size: 12.4px; color: var(--ink2); line-height: 1.75; }
.ds-goals-label { font-size: 11px; font-weight: 700; color: var(--ink3); letter-spacing: .5px; }
.ds-goal { position: relative; }
.ds-goal + .ds-goal::before { content: '·'; position: absolute; left: -8px; color: var(--ink3); }
.ds-fill { display: none; }
.ds-tags { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin-top: 10px; }
.ds-tag-note { font-size: 11px; color: var(--ink3); margin-left: 2px; }

.ds-sec { padding: 15px 22px 5px; }
.ds-sec + .ds-sec { border-top: 1px dashed var(--line); margin-top: 12px; }
.ds-h { display: flex; align-items: baseline; gap: 8px; margin: 0 0 9px; font-size: 14.5px; color: var(--ink); }
.ds-h .ds-no {
  flex: 0 0 19px; width: 19px; height: 19px; border-radius: 6px; display: inline-grid; place-items: center;
  background: var(--brandSoft); color: var(--brand); font-size: 11px; font-weight: 700; align-self: center;
}
.ds-h em { margin-left: auto; font-style: normal; font-weight: 400; font-size: 11.5px; color: var(--ink3); text-align: right; }

.ds-concept { display: flex; flex-direction: column; gap: 7px; }
.ds-cc { border-left: 2px solid var(--dc, var(--brand)); padding: 1px 0 1px 11px; }
.ds-cc b { display: block; font-size: 13.2px; color: var(--ink); margin-bottom: 1px; }
.ds-cc-d { font-size: 12.8px; line-height: 1.9; color: var(--ink2); }

.ds-formulas { display: grid; grid-template-columns: repeat(auto-fit, minmax(290px, 1fr)); gap: 7px; }
.ds-f {
  background: var(--surface2); border: 1px solid var(--line); border-radius: 8px;
  padding: 8px 11px; font-size: 12.8px; line-height: 1.75; color: #1b2b52;
}
.ds-f :deep(.mathtext) { white-space: normal; }

.ds-ex { background: var(--surface2); border: 1px solid var(--line); border-radius: 10px; padding: 11px 13px; }
.ds-qrow { display: flex; align-items: flex-start; gap: 8px; }
.ds-qtext { flex: 1; min-width: 0; font-size: 12.9px; line-height: 1.85; color: var(--ink); }
.ds-lab {
  flex: 0 0 auto; width: 22px; height: 22px; border-radius: 7px; display: grid; place-items: center;
  background: var(--accentSoft); color: var(--accent); font-size: 11.5px; font-weight: 700; margin-top: 1px;
}
.ds-a { margin-top: 9px; padding-top: 8px; border-top: 1px dashed var(--line); }
.ds-a-lab { font-size: 11px; font-weight: 700; color: var(--brand); letter-spacing: .6px; margin-bottom: 2px; }
.ds-a-text { font-size: 12.7px; line-height: 1.9; color: var(--ink2); }

.ds-drill { padding: 11px 0 10px; border-bottom: 1px dashed var(--line); }
.ds-drill:last-child { border-bottom: 0; padding-bottom: 4px; }
.ds-num {
  flex: 0 0 22px; width: 22px; height: 22px; border-radius: 50%; display: grid; place-items: center;
  background: var(--brandSoft); color: var(--brand); font-family: var(--mono); font-size: 11px; font-weight: 700; margin-top: 1px;
}
.ds-lv {
  flex: 0 0 auto; font-size: 10.5px; padding: 1px 7px; border-radius: 20px; margin-top: 2px;
  border: 1px solid var(--line); background: var(--surface2); color: var(--ink2); line-height: 1.6;
}
.ds-lv.lv0 { background: var(--okSoft); border-color: #c9eadf; color: var(--ok); }
.ds-lv.lv1 { background: var(--brandSoft); border-color: #d5e0ff; color: var(--brand); }
.ds-lv.lv2 { background: var(--accentSoft); border-color: #f4dcc4; color: var(--accent); }

.ds-fold { margin: 8px 0 0 30px; }
.ds-fold summary {
  cursor: pointer; font-size: 11.8px; font-weight: 600; color: var(--brand); padding: 2px 0;
  list-style: none; display: inline-flex; align-items: center; gap: 5px; user-select: none;
}
.ds-fold summary::-webkit-details-marker { display: none; }
.ds-fold summary::before { content: '＋'; font-family: var(--mono); font-size: 11px; }
.ds-fold[open] summary::before { content: '－'; }
.ds-fold.hint summary { color: var(--accent); }
.ds-fold-body { background: var(--surface2); border: 1px solid var(--line); border-radius: 9px; padding: 9px 12px; margin-top: 4px; font-size: 12.4px; line-height: 1.88; color: var(--ink2); }
.ds-fold.ans .ds-fold-body { background: #f6fbf9; border-color: #cdeae1; }
.ds-ansline { display: flex; align-items: baseline; gap: 8px; color: #0b6a54; font-size: 12.5px; }
.ds-ansline b { flex: 0 0 auto; font-size: 10.5px; font-weight: 700; background: var(--okSoft); color: var(--ok); border-radius: 4px; padding: 1px 6px; letter-spacing: .5px; }
.ds-sol { display: flex; align-items: baseline; gap: 8px; margin-top: 6px; color: var(--ink2); }
.ds-sol b { flex: 0 0 auto; font-size: 10.5px; font-weight: 700; color: var(--brand); background: var(--brandSoft); border-radius: 4px; padding: 1px 6px; letter-spacing: .5px; }
.ds-ansline > div, .ds-sol > div { flex: 1; min-width: 0; }

.ds-foot { display: none; }
.ds-key { display: none; }

@media (max-width: 720px) {
  .ds-head { padding: 13px 14px 11px; }
  .ds-sec { padding: 13px 14px 4px; }
  .ds-title { font-size: 17.5px; }
  .ds-h { flex-wrap: wrap; }
  .ds-h em { margin-left: 0; flex-basis: 100%; }
  .ds-badge { flex-basis: 38px; width: 38px; height: 38px; font-size: 16px; border-radius: 10px; }
  .ds-fold { margin-left: 0; }
  .ds-formulas { grid-template-columns: 1fr; }
}
</style>

<style>
/* ---------- 打印样式：只作用于打印区里的 .dsheet（屏幕版不受影响） ----------
   版面约定（经 Chrome printToPDF 逐日实测）：
   · 25 个讲次 + 5 次周周清 = 25 页；周周清为 2 页（知识清单/公式/例题 第 1 页，「四 限时测试」强制另起第 2 页）；
   · 勾选「附答案与解析」时，每一天的 .ds-key 另起一页（30 页），共 65 页；不勾选则 35 页。
   · 讲次知识精讲用双栏排版压到 1 页，作答空白按难度 54/78/102px，周测 86/110/130px。 */
@media print {
  .dly-print .dsheet {
    display: block; background: #fff !important; border: 0 !important; border-radius: 0 !important;
    box-shadow: none !important; overflow: visible !important; color: #111 !important;
    font-size: 9pt; line-height: 1.45; font-family: "PingFang SC", "Microsoft YaHei", "Songti SC", sans-serif;
  }
  .dly-print .ds-head {
    padding: 0 0 2.5pt !important; background: none !important; border: 0 !important;
    border-bottom: 1.2pt solid #1a1a1a !important; margin-bottom: 1pt;
  }
  .dly-print .ds-kicker { display: flex; justify-content: space-between; font-size: 7.4pt; color: #333 !important; letter-spacing: .3pt; }
  .dly-print .ds-titlerow { display: flex; align-items: flex-start; gap: 7pt; margin-top: 2.5pt; }
  .dly-print .ds-badge {
    flex: 0 0 23pt; width: 23pt; height: 23pt; border-radius: 3pt; border: 1pt solid #333 !important;
    background: #fff !important; color: #111 !important; font-size: 11.5pt; font-weight: 700;
  }
  .dly-print .ds-titlebox { flex: 1; min-width: 0; }
  .dly-print .ds-week { font-size: 7.4pt; color: #333 !important; font-weight: 600; }
  .dly-print .ds-title { margin: 0 0 1.5pt !important; font-size: 12.6pt !important; line-height: 1.24 !important; color: #000 !important; letter-spacing: 0; }
  .dly-print .ds-goals { display: block; font-size: 7.8pt; line-height: 1.36; color: #222 !important; }
  .dly-print .ds-goals-label { font-size: 7.6pt; font-weight: 700; color: #333 !important; margin-right: 4pt; }
  .dly-print .ds-goal + .ds-goal::before { content: ''; display: none; }
  .dly-print .ds-goal { display: inline; }
  .dly-print .ds-goal::after { content: '；'; }
  .dly-print .ds-goal:last-child::after { content: ''; }
  .dly-print .ds-fill {
    display: flex; flex-direction: column; gap: 2pt; flex: 0 0 auto; font-size: 7.8pt; color: #222 !important; padding-top: 0;
  }
  .dly-print .ds-fill span { white-space: nowrap; display: flex; align-items: baseline; }
  .dly-print .ds-fill i { display: inline-block; width: 44pt; border-bottom: .7pt solid #444; margin: 0 2pt; height: 7.5pt; }
  .dly-print .ds-tags { display: none; }

  .dly-print .ds-sec { padding: 2.5pt 0 0 !important; border: 0 !important; margin: 0 !important; }
  .dly-print .ds-h {
    display: flex; align-items: baseline; gap: 5pt; margin: 1.5pt 0 1.5pt !important; padding-bottom: 1pt;
    font-size: 9.8pt !important; color: #000 !important; border-bottom: .7pt solid #888; break-after: avoid;
  }
  .dly-print .ds-h .ds-no {
    flex: 0 0 12.5pt; width: 12.5pt; height: 12.5pt; border-radius: 2pt; background: #fff !important; color: #111 !important;
    border: .7pt solid #333; font-size: 7.2pt; align-self: center;
  }
  .dly-print .ds-h em { margin-left: auto; font-style: normal; font-weight: 400; font-size: 7.4pt; color: #444 !important; }

  /* 知识点精讲：双栏排版，把 3–5 段讲解压进 1 页 */
  .dly-print .ds-concept { columns: 2; column-gap: 11pt; display: block; }
  .dly-print .ds-cc { display: block; break-inside: avoid; margin-bottom: 2pt; padding: 0 0 0 5pt; border-left: 1.2pt solid #999 !important; }
  .dly-print .ds-cc:last-child { margin-bottom: 0; }
  .dly-print .ds-cc b { font-size: 8.6pt; margin-bottom: 0; color: #000 !important; }
  .dly-print .ds-cc-d { font-size: 7.9pt; line-height: 1.42; color: #1a1a1a !important; }

  .dly-print .ds-formulas { display: grid; grid-template-columns: 1fr 1fr; gap: 2pt 4pt; }
  .dly-print .ds-f {
    background: #f5f6f9 !important; border: .6pt solid #c4c9d3 !important; border-radius: 3pt;
    padding: 2pt 4pt !important; font-size: 8.1pt; line-height: 1.42; color: #111 !important; break-inside: avoid;
  }

  .dly-print .ds-ex { background: #f5f6f9 !important; border: .6pt solid #c4c9d3 !important; border-radius: 4pt; padding: 2.5pt 5pt !important; break-inside: avoid; }
  .dly-print .ds-qrow { display: flex; align-items: flex-start; gap: 5pt; }
  .dly-print .ds-qtext { font-size: 8.4pt; line-height: 1.44; color: #111 !important; }
  .dly-print .ds-lab {
    flex: 0 0 12pt; width: 12pt; height: 12pt; border-radius: 2pt; background: #fff !important; color: #111 !important;
    border: .7pt solid #444; font-size: 7pt; margin-top: 1pt;
  }
  .dly-print .ds-a { margin-top: 1.5pt; padding-top: 1.5pt; border-top: .6pt dashed #999; }
  .dly-print .ds-a-lab { font-size: 7.2pt; font-weight: 700; color: #222 !important; letter-spacing: .5pt; margin-bottom: 0; }
  .dly-print .ds-a-text { font-size: 7.95pt; line-height: 1.44; color: #1a1a1a !important; }

  .dly-print .ds-drill { padding: 3pt 0 0 !important; border-bottom: 0 !important; break-inside: avoid; }
  .dly-print .ds-num {
    flex: 0 0 12pt; width: 12pt; height: 12pt; background: #fff !important; color: #111 !important;
    border: .7pt solid #333; font-size: 7pt; margin-top: 1pt;
  }
  .dly-print .ds-lv {
    flex: 0 0 auto; font-size: 7pt; padding: 0 3pt !important; margin-top: 1pt; border-radius: 2pt;
    background: #fff !important; color: #222 !important; border: .6pt solid #888 !important; line-height: 1.5;
  }
  .dly-print .ds-work { display: block; border: 0; height: 54px !important; }
  .dly-print .ds-drill.lv1 .ds-work { height: 78px !important; }
  .dly-print .ds-drill.lv2 .ds-work { height: 102px !important; }
  .dly-print .ds-fold { display: none !important; }

  /* 周周清：知识清单/公式/例题占第 1 页，「四 限时测试」强制另起第 2 页并给足作答空白 */
  .dly-print .dsheet.test .ds-sec:nth-of-type(4) { break-before: page; page-break-before: always; }
  .dly-print .dsheet.test .ds-work { height: 86px !important; }
  .dly-print .dsheet.test .ds-drill.lv1 .ds-work { height: 110px !important; }
  .dly-print .dsheet.test .ds-drill.lv2 .ds-work { height: 130px !important; }

  .dly-print .ds-foot {
    display: flex; justify-content: space-between; gap: 10pt; margin-top: 2.5pt; padding-top: 2pt;
    border-top: .6pt solid #999; font-size: 7pt; color: #555 !important; break-inside: avoid;
  }

  /* 答案与解析附页：另起一页 */
  .dly-print .ds-key { display: block !important; break-before: page; page-break-before: always; }
  .dly-print .ds-key-head {
    display: flex; justify-content: space-between; align-items: flex-end; gap: 10pt;
    border-bottom: 1.2pt solid #1a1a1a; padding-bottom: 4pt; margin-bottom: 4pt;
  }
  .dly-print .ds-key-kicker { display: block; font-size: 8pt; color: #333 !important; letter-spacing: .3pt; }
  .dly-print .ds-key h2 { margin: 2pt 0 0 !important; font-size: 13pt !important; color: #000 !important; line-height: 1.3; }
  .dly-print .ds-key-meta { font-size: 8pt; color: #333 !important; white-space: nowrap; }
  .dly-print .ds-kitem { padding: 4pt 0 3.5pt; border-bottom: .6pt dashed #999; break-inside: avoid; }
  .dly-print .ds-kitem .ds-qtext { font-weight: 600; }
  .dly-print .ds-kans, .dly-print .ds-ksol, .dly-print .ds-khint {
    display: flex; align-items: baseline; gap: 5pt; margin: 1.5pt 0 0 17pt; font-size: 9.2pt; line-height: 1.55;
  }
  .dly-print .ds-kans > div, .dly-print .ds-ksol > div, .dly-print .ds-khint > div { flex: 1; min-width: 0; }
  .dly-print .ds-kans { color: #000 !important; font-weight: 600; }
  .dly-print .ds-kans b, .dly-print .ds-ksol b, .dly-print .ds-khint b {
    flex: 0 0 auto; font-size: 7.6pt; font-weight: 700; color: #111 !important; border: .6pt solid #555;
    border-radius: 2pt; padding: 0 3pt; line-height: 1.5; background: #fff !important;
  }
  .dly-print .ds-khint { color: #333 !important; }
  .dly-print .ds-key-foot { margin-top: 6pt; padding-top: 3pt; border-top: .6pt solid #999; font-size: 7.8pt; color: #555 !important; }
  .dly-print.no-ans .ds-key { display: none !important; }
}
</style>
