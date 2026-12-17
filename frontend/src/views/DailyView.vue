<template>
  <section class="view active dlyview">
    <div class="spread dly-top">
      <div>
        <h2 class="sec" style="margin-bottom:4px">30 天竞赛起步 · 每日一讲</h2>
        <p class="sub" style="margin:0">给高一物理竞赛生的 30 天入门计划：每周 5 个知识点 + 1 次周周清，每天「精讲 → 公式 → 例题 → 分层练习」。打印后每个讲次是一张 A4（双栏精讲 + 作答区），周周清是两页（知识清单 + 限时测试），答案与解析可另起一页单独打印。</p>
      </div>
      <div class="row" style="gap:8px">
        <span class="tag blue">{{ counts.weeks }} 周 · {{ counts.lessons }} 讲 + {{ counts.tests }} 测</span>
        <span class="tag green">已打卡 {{ doneCount }} / {{ counts.days }} 天</span>
        <span class="tag orange">{{ counts.drills }} 道分层练习</span>
      </div>
    </div>

    <div class="dly-layout">
      <!-- 左：30 天路线图 -->
      <aside class="dly-side card">
        <div class="dly-side-head">
          <div class="spread"><b>30 天路线图</b><span class="tiny muted">{{ doneCount }}/{{ counts.days }}</span></div>
          <div class="dly-progress"><i :style="{width: pct + '%'}"></i></div>
          <p class="tiny muted" style="margin:6px 0 0">每天约 {{ avgMin }} 分钟：读精讲 → 做例题 → 3 道练习 → 对答案打卡。每周第 7 天休息，或重做本周错题。</p>
        </div>
        <div class="dly-weeks">
          <div v-for="w in weeks" :key="w.week" class="dly-week">
            <div class="dly-week-h" :style="{borderLeftColor: w.color, color: w.color}">
              <b>第 {{ w.week }} 周 · {{ w.phase }}</b>
              <span>{{ weekDone(w) }}/{{ w.days.length }}</span>
            </div>
            <button v-for="d in w.days" :key="d.day" class="dly-day"
                    :class="{on: d.day === cur.day, done: isDone(d), test: d.kind === 'test'}"
                    @click="pickDay(d.day)">
              <span class="dly-day-n" :style="d.day === cur.day ? {background: w.color, color: '#fff', borderColor: w.color} : {}">{{ d.kind === 'test' ? '测' : d.day }}</span>
              <span class="dly-day-t">{{ d.title }}</span>
              <span v-if="isDone(d)" class="dly-day-ok">✓</span>
            </button>
          </div>
        </div>
      </aside>

      <!-- 右：当天内容 + 操作条 -->
      <div class="dly-main">
        <div class="card dly-bar">
          <div class="row dly-navrow">
            <button class="btn sm" :disabled="curIdx <= 0" @click="step(-1)">← 上一天</button>
            <button class="btn sm" :disabled="curIdx >= days.length - 1" @click="step(1)">下一天 →</button>
            <button class="btn sm" :class="isDone(cur) ? 'dly-donebtn' : 'primary'" @click="toggleDone">
              {{ isDone(cur) ? '✓ 今天已打卡（点此取消）' : '标记今天已掌握' }}
            </button>
          </div>
          <div class="row dly-printctl">
            <label class="dly-ctl">
              <span>打印范围</span>
              <select class="input dly-select" v-model="scope" aria-label="打印范围">
                <option value="day">本日（1 天）</option>
                <option value="week">本周（{{ curWeek.days.length }} 天）</option>
                <option value="all">全部 {{ days.length }} 天</option>
              </select>
            </label>
            <label class="dly-check">
              <input type="checkbox" v-model="withAns"> 附答案与解析（单独一页）
            </label>
            <button class="btn primary dly-printbtn" @click="doPrint">打印 / 存为 PDF</button>
          </div>
        </div>
        <p class="tiny muted dly-hint">打印提示：在浏览器打印对话框中选 A4、缩放 100%（页边距用默认即可）。25 个讲次各 1 页、5 次周周清各 2 页（知识清单 + 限时测试），勾「附答案」时每天另起 1 页放答案与解析（全部 30 天含答案共 65 页，不含答案 35 页）。不勾「附答案」就是纯练习卷，答案可另存一份。</p>

        <DailySheet :d="cur" :total="days.length" />

        <div class="card pad dly-foot">
          <div class="spread" style="flex-wrap:wrap;align-items:flex-start">
            <div style="min-width:0">
              <b>做完之后 · {{ cur.title }}</b>
              <p class="tiny muted" style="margin:4px 0 0">
                <template v-if="!olyInfo && !simInfo">本天以讲练为主；下一阶段可进入「奥赛精讲」，按复赛题型继续进阶。</template>
                <template v-else>本天内容对应站内进阶资源，学有余力可以点开继续深入：</template>
              </p>
            </div>
            <div class="row">
              <button v-if="olyInfo" class="btn sm" @click="openOly">进阶阅读：奥赛精讲 · {{ olyInfo.title }} →</button>
              <button v-if="simInfo" class="btn sm" @click="openSim">动手仿真：{{ simInfo.name }} →</button>
            </div>
          </div>
          <div class="dly-next" v-if="curIdx < days.length - 1">
            <span class="tiny muted">下一天</span>
            <b>{{ days[curIdx + 1].title }}</b>
            <button class="btn sm" @click="step(1)">继续 →</button>
          </div>
          <div class="dly-next" v-else>
            <b>30 天全部完成</b>
            <span class="tiny muted">把打卡记录留个纪念，接着去「奥赛精讲」按复赛题型进阶，或回到薄弱的那一周重做。</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 隐藏的打印区：@media print 时只显示这里（屏幕上看不到） -->
    <div class="dly-print" :class="{'no-ans': !withAns}">
      <DailySheet v-for="d in printDays" :key="'p' + d.day" :d="d" :total="days.length" :print="true" :with-ans="withAns" />
    </div>
  </section>
</template>

<script setup>
import {ref, computed} from 'vue'
import {DAILY_WEEKS, DAILY_DAYS, DAILY_COUNTS} from '../data/daily.js'
import {OLY_TOPIC_MAP} from '../data/olympiad.js'
import {DB, SIMS, OLY, go, selectSim, markToday} from '../store.js'
import DailySheet from '../components/DailySheet.vue'

const weeks = DAILY_WEEKS
const days = DAILY_DAYS
const counts = DAILY_COUNTS
const scope = ref('day')
const withAns = ref(true)
const sel = ref(days[0] ? days[0].day : 1)

const curIdx = computed(() => days.findIndex(d => d.day === sel.value))
const cur = computed(() => days[curIdx.value] || days[0])
const curWeek = computed(() => weeks.find(w => w.week === cur.value.week) || weeks[0])

const isDone = d => !!(DB.daily && DB.daily.done && DB.daily.done[d.day])
const doneCount = computed(() => days.filter(d => DB.daily.done[d.day]).length)
const pct = computed(() => Math.round(doneCount.value / Math.max(1, days.length) * 100))
const avgMin = computed(() => Math.round(counts.minutes / Math.max(1, counts.days)))
const weekDone = w => w.days.filter(d => DB.daily.done[d.day]).length

const olyInfo = computed(() => (cur.value.oly ? OLY_TOPIC_MAP[cur.value.oly] || null : null))
const simInfo = computed(() => (cur.value.sim ? SIMS.find(s => s.id === cur.value.sim) || null : null))
const printDays = computed(() => (scope.value === 'day' ? [cur.value] : scope.value === 'week' ? curWeek.value.days : days))

function pickDay(n) {
  sel.value = n
  window.scrollTo({top: 0, behavior: 'smooth'})
}
function step(d) {
  const j = curIdx.value + d
  if (j >= 0 && j < days.length) pickDay(days[j].day)
}
function toggleDone() {
  const k = cur.value.day
  if (DB.daily.done[k]) delete DB.daily.done[k]
  else { DB.daily.done[k] = Date.now(); markToday() }
}
function doPrint() { window.print() }
function openOly() {
  if (!olyInfo.value) return
  OLY.focus = cur.value.oly
  go('olympiad')
}
function openSim() {
  if (!simInfo.value) return
  selectSim(cur.value.sim)
  go('lab')
}
</script>

<style scoped>
.dly-top { align-items: flex-end; gap: 16px; flex-wrap: wrap; }
.dly-layout { display: grid; grid-template-columns: 264px minmax(0, 1fr); gap: 14px; align-items: start; margin-top: 14px; }
.dly-side { position: sticky; top: 78px; max-height: calc(100vh - 96px); display: flex; flex-direction: column; overflow: hidden; }
.dly-side-head { padding: 13px 13px 10px; border-bottom: 1px solid var(--line); flex: 0 0 auto; }
.dly-progress { height: 7px; background: var(--surface2); border: 1px solid var(--line); border-radius: 20px; margin-top: 8px; overflow: hidden; }
.dly-progress i { display: block; height: 100%; background: linear-gradient(90deg, var(--brand), #6b8cf0); border-radius: 20px; transition: width .25s; }
.dly-weeks { overflow-y: auto; padding: 4px 8px 10px 3px; flex: 1; min-height: 0; scrollbar-width: thin; }
.dly-week { margin-top: 4px; }
.dly-week-h {
  display: flex; align-items: baseline; justify-content: space-between; gap: 6px;
  margin: 8px 4px 3px; padding: 4px 8px 4px 9px; border-left: 3px solid var(--brand);
  background: var(--surface2); border-radius: 0 6px 6px 0; font-size: 11.5px;
}
.dly-week-h b { font-size: 11.8px; line-height: 1.4; }
.dly-week-h span { font-size: 10.5px; color: var(--ink3); white-space: nowrap; }
.dly-day {
  width: 100%; display: flex; align-items: flex-start; gap: 8px; text-align: left;
  border: 1px solid transparent; background: transparent; border-radius: 8px; padding: 5px 7px; color: var(--ink2);
  transition: .12s; margin-top: 1px;
}
.dly-day:hover { background: var(--surface2); color: var(--ink); }
.dly-day.on { background: var(--brandSoft); border-color: #d5e0ff; color: var(--brand); }
.dly-day-n {
  flex: 0 0 22px; width: 22px; height: 22px; border-radius: 50%; display: grid; place-items: center;
  border: 1px solid var(--line); background: #fff; color: var(--ink2); font-family: var(--mono); font-size: 10.5px; font-weight: 700;
  margin-top: 1px;
}
.dly-day-t { flex: 1; min-width: 0; font-size: 12.2px; line-height: 1.5; font-weight: 550; }
.dly-day.on .dly-day-t { font-weight: 650; }
.dly-day.test .dly-day-t { font-style: italic; }
.dly-day-ok { flex: 0 0 auto; color: var(--ok); font-size: 11px; font-weight: 700; margin-top: 2px; }
.dly-day.done .dly-day-n { background: var(--okSoft); border-color: #c9eadf; color: var(--ok); }

.dly-main { min-width: 0; }
.dly-bar { padding: 11px 14px; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 9px 14px; }
.dly-navrow { gap: 7px; }
.dly-donebtn { background: var(--okSoft); border-color: #c9eadf; color: var(--ok); font-weight: 650; }
.dly-donebtn:hover { background: #d9f0e8; color: #0b6a54; border-color: #a9dccb; }
.dly-printctl { gap: 9px 12px; }
.dly-ctl { display: flex; align-items: center; gap: 6px; font-size: 12px; color: var(--ink2); white-space: nowrap; }
.dly-select { width: auto; padding: 5px 8px; font-size: 12px; border-radius: 7px; }
.dly-check { display: flex; align-items: center; gap: 5px; font-size: 12px; color: var(--ink2); white-space: nowrap; cursor: pointer; }
.dly-check input { accent-color: var(--brand); }
.dly-printbtn { white-space: nowrap; }
.dly-hint { margin: 8px 2px 10px; line-height: 1.7; }
.dly-foot { margin-top: 12px; }
.dly-next { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; margin-top: 11px; padding-top: 10px; border-top: 1px dashed var(--line); font-size: 12.5px; }
.dly-next b { font-size: 12.8px; }

@media (max-width: 1000px) {
  .dly-layout { grid-template-columns: 1fr; }
  .dly-side { position: static; max-height: none; }
  .dly-weeks { max-height: 300px; }
}
@media (max-width: 720px) {
  .dly-bar { padding: 10px 12px; }
  .dly-top .sub { font-size: 12.5px; }
}
</style>

<style>
/* ---------- 打印页设置与显隐（只在「每日一讲」挂载时生效） ---------- */
@page { size: A4; margin: 14mm 13mm 15mm; }
@media screen {
  .dly-print { display: none; }
}
@media print {
  html, body { background: #fff !important; height: auto !important; }
  .app { display: block !important; min-height: 0 !important; }
  .sidebar, .topbar, .footer { display: none !important; }
  .main { display: block !important; }
  .content { padding: 0 !important; max-width: none !important; width: auto !important; margin: 0 !important; }
  .view { animation: none !important; }
  .dly-top, .dly-layout, .dly-hint { display: none !important; }
  .dly-print { display: block !important; }
  /* 每天练习卷独占一页；答案页由 .ds-key 自己另起一页 */
  .dly-print .dsheet { break-before: page; page-break-before: always; }
  .dly-print .dsheet:first-child { break-before: auto; page-break-before: auto; }
}
</style>
