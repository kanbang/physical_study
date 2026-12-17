<template>
  <div v-if="def" class="olydemo">
    <div class="spread olydemo-head">
      <div style="min-width:0">
        <h4>{{ def.name }}</h4>
        <p class="tiny muted" style="margin:3px 0 0">{{ def.brief }}<span v-if="def.drag"> · 可直接拖动画面中的元素</span></p>
      </div>
      <div class="row" style="flex:0 0 auto">
        <button v-if="def.tick" class="btn sm" @click="playing = !playing">{{ playing ? '⏸ 暂停' : '▶ 播放' }}</button>
        <button class="btn sm" @click="reset">重置</button>
      </div>
    </div>
    <div class="canvasbox olybox">
      <canvas ref="cv" @pointerdown="onDown" @pointermove="onMove" @pointerup="onUp" @pointercancel="onUp" @pointerleave="onUp"></canvas>
    </div>
    <div class="paramgrid olyparams">
      <div v-for="q in def.params" :key="q.k" class="param">
        <template v-if="q.opts">
          <div class="pl"><span>{{ q.label }}</span></div>
          <select class="input" :value="p[q.k]" @change="setSelect(q, $event)">
            <option v-for="o in q.opts" :key="o.v" :value="o.v">{{ o.n }}</option>
          </select>
        </template>
        <template v-else>
          <div class="pl"><span>{{ q.label }}</span><b>{{ fmt(p[q.k]) }} {{ q.unit }}</b></div>
          <input type="range" :min="q.min" :max="q.max" :step="q.step" :value="p[q.k]" @input="setRange(q, $event)">
        </template>
      </div>
    </div>
    <div class="readouts olyrows">
      <div v-for="(r, i) in rows" :key="i" class="kv"><span class="k">{{ r[0] }}</span><span class="v">{{ r[1] }}</span></div>
    </div>
    <div class="simnote" v-html="note"></div>
  </div>
  <div v-else class="notice warn">未找到演示「{{ id }}」：请检查 src/lib/olympiad/ 下的定义文件是否导出了正确的 id。</div>
</template>

<script setup>
import {ref, reactive, computed, watch, onMounted, onUnmounted, nextTick} from 'vue'
import {OLY_DEMO_MAP} from '../lib/olympiadDemos.js'

const props = defineProps({id: {type: String, required: true}})
const def = computed(() => OLY_DEMO_MAP[props.id] || null)
const p = reactive({})
const playing = ref(true)
const cv = ref(null)
let ctx = null, raf = 0, last = 0, dirty = true, ro = null, dpr = 1, cw = 0, ch = 0, warned = false, dragging = false

function initParams() {
  for (const k of Object.keys(p)) delete p[k]
  const d = def.value
  if (!d) return
  for (const q of d.params) p[q.k] = 'val' in q ? q.val : (q.min || 0)
  p._t = 0
  playing.value = !!d.tick
  dirty = true
}

function fmt(v) {
  if (typeof v !== 'number') return v
  const a = Math.abs(v)
  return a >= 100 ? v.toFixed(0) : a >= 10 ? v.toFixed(1) : a >= 1 ? v.toFixed(2) : v.toFixed(3)
}

function setRange(q, e) {
  p[q.k] = Number(e.target.value)
  dirty = true
}
function setSelect(q, e) {
  p[q.k] = e.target.value
  dirty = true
}
function reset() { initParams(); nextTick(resize) }

function resize() {
  const el = cv.value
  if (!el) return
  if (!ctx) ctx = el.getContext('2d')
  const r = el.getBoundingClientRect()
  cw = Math.max(240, Math.floor(r.width)); ch = Math.max(240, Math.floor(r.height))
  dpr = Math.min(2.5, (typeof window !== 'undefined' && window.devicePixelRatio) || 1)
  el.width = Math.round(cw * dpr); el.height = Math.round(ch * dpr)
  dirty = true
}

function loop(ts) {
  raf = requestAnimationFrame(loop)
  const dt = last ? Math.min(0.05, (ts - last) / 1000) : 0
  last = ts
  const d = def.value
  if (!d) return
  if (playing.value && d.tick) { d.tick(p, dt); dirty = true }
  if (!dirty || !ctx || !cw || !ch) return
  dirty = false
  const s = calcNow()
  if (!s) return
  ctx.save()
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  try { d.draw(ctx, cw, ch, s, p) } catch (err) {
    ctx.restore()
    if (!warned) { warned = true; console.warn('[olympiad demo] draw 出错：', d.id, err) }
    return
  }
  ctx.restore()
}

/* 切题型时 p 会短暂残留上一条演示的参数：缺参数就返回 null，等 initParams 补全后再算 */
function ready(d) {
  if (!d || !d.params) return false
  for (const q of d.params) if (!(q.k in p)) return false
  return true
}

function calcNow() {
  const d = def.value
  if (!ready(d)) return null
  try { return d.calc(p) } catch (e) { return null }
}

const sRaw = computed(() => {
  const d = def.value
  if (!ready(d)) return null
  try { return d.calc(p) } catch (e) { return null }
})
const rows = computed(() => {
  const d = def.value, s = sRaw.value
  if (!s || !d) return []
  try { return d.rows(s, p) || [] } catch (e) { return [] }
})
const note = computed(() => {
  const d = def.value, s = sRaw.value
  if (!s || !d) return ''
  try { return d.note(s, p) || '' } catch (e) { return '' }
})

function pt(e) {
  const r = cv.value.getBoundingClientRect()
  return {x: e.clientX - r.left, y: e.clientY - r.top}
}
function onDown(e) {
  const d = def.value
  if (!d || !d.drag) return
  dragging = true
  try { cv.value.setPointerCapture(e.pointerId) } catch (err) {}
  const q = pt(e)
  if (d.drag(p, q.x, q.y, cw, ch)) dirty = true
}
function onMove(e) {
  if (!dragging) return
  const d = def.value
  if (!d || !d.drag) return
  const q = pt(e)
  if (d.drag(p, q.x, q.y, cw, ch)) dirty = true
}
function onUp(e) {
  dragging = false
  try { cv.value.releasePointerCapture(e.pointerId) } catch (err) {}
}

watch(() => props.id, () => { initParams(); nextTick(() => { resize(); dirty = true }) })
watch(p, () => { dirty = true }, {deep: true})

onMounted(() => {
  initParams()
  nextTick(() => {
    resize()
    const el = cv.value
    if (el && el.parentElement && typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => resize())
      ro.observe(el.parentElement)
    }
    last = 0
    raf = requestAnimationFrame(loop)
  })
})
onUnmounted(() => {
  cancelAnimationFrame(raf)
  if (ro) { ro.disconnect(); ro = null }
})
</script>

<style scoped>
.olydemo-head { margin-bottom: 10px; gap: 12px; align-items: flex-start; }
.olydemo-head h4 { margin: 0; font-size: 13.5px; }
.olybox { margin-bottom: 4px; }
.olybox canvas { display: block; width: 100%; height: 348px; touch-action: none; cursor: crosshair; }
.olyparams { margin-top: 10px; }
.olyrows { margin-top: 10px; }
@media (max-width: 900px) {
  .olybox canvas { height: 300px; }
  .olydemo-head h4 { font-size: 13px; }
}
</style>
