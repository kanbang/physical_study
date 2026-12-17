/* 奥赛演示 · 共用绘图小工具（纯函数，可被 node --test 直接调用） */
export const TAU = Math.PI * 2
export const rad = d => d * Math.PI / 180
export const deg = r => r * 180 / Math.PI
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
export const lerp = (a, b, t) => a + (b - a) * t

export function txt(ctx, s, x, y, opt) {
  const o = opt || {}
  ctx.save()
  ctx.fillStyle = o.c || '#4c5872'
  ctx.font = (o.bold ? '600 ' : '') + (o.size || 11) + 'px system-ui, "Microsoft YaHei", sans-serif'
  ctx.textAlign = o.align || 'left'
  ctx.textBaseline = o.base || 'alphabetic'
  ctx.fillText(String(s), x, y)
  ctx.restore()
}

/* 带白色描边的箭头：与杆/线重合时仍清晰 */
export function cArrow(ctx, x1, y1, x2, y2, color, lw, head) {
  const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy)
  if (len < 1e-6) return
  const ux = dx / len, uy = dy / len
  ctx.save()
  ctx.lineCap = 'round'
  ctx.strokeStyle = '#fff'
  ctx.lineWidth = (lw || 2) + 3
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2 - ux * (head || 8) * .6, y2 - uy * (head || 8) * .6); ctx.stroke()
  ctx.strokeStyle = color
  ctx.lineWidth = lw || 2
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2 - ux * (head || 8) * .6, y2 - uy * (head || 8) * .6); ctx.stroke()
  const h = head || 8, a = Math.atan2(uy, ux)
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.moveTo(x2, y2)
  ctx.lineTo(x2 - h * Math.cos(a - .42), y2 - h * Math.sin(a - .42))
  ctx.lineTo(x2 - h * Math.cos(a + .42), y2 - h * Math.sin(a + .42))
  ctx.closePath(); ctx.fill()
  ctx.restore()
}

/* 空心圆点 */
export function ring(ctx, x, y, r, color, lw) {
  ctx.save()
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill()
  ctx.strokeStyle = color; ctx.lineWidth = lw || 2; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke()
  ctx.restore()
}

/* 细网格背景（右侧图表用） */
export function panel(ctx, x, y, w, h) {
  ctx.save()
  ctx.fillStyle = '#fbfcff'; ctx.fillRect(x, y, w, h)
  ctx.strokeStyle = '#e8edf6'; ctx.lineWidth = 1; ctx.strokeRect(x, y, w, h)
  ctx.restore()
}

/* 电阻符号：矩形盒 + 两端引线（支持任意方向） */
export function resistor(ctx, x1, y1, x2, y2, color) {
  const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy)
  if (len < 1e-6) return
  const a = len * 0.20, b = len * 0.20, h = 5.5
  ctx.save()
  ctx.translate(x1, y1); ctx.rotate(Math.atan2(dy, dx))
  ctx.strokeStyle = color; ctx.lineWidth = 1.8; ctx.lineJoin = 'round'
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(a, 0); ctx.moveTo(len - b, 0); ctx.lineTo(len, 0); ctx.stroke()
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.rect(a, -h, len - a - b, 2 * h); ctx.fill(); ctx.stroke()
  ctx.restore()
}
