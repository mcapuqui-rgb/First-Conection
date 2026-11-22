// Constelação de nós interligados (canvas). Adaptado de Constelação4.html para viver dentro do Hero.
const MAXN = 450, LINK_K = 0.95, HB = 24, AB = 4

export function startConstellation(cv, host) {
  const ctx = cv.getContext('2d')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  let W = 0, H = 0, dpr = 1, N = 0, nodes = [], pulses = [], ripples = [], t = 0
  let LINK = 100, RMIN = 40, nl = 0, head = new Int32Array(1), raf = 0, visible = true
  const mouse = { x: -9999, y: -9999, on: false }
  const nxt = new Int32Array(MAXN)
  const LA = new Int16Array(MAXN * 16), LB = new Int16Array(MAXN * 16), LK = new Float32Array(MAXN * 16)

  const sprites = []
  for (let i = 0; i < HB; i++) {
    const s = document.createElement('canvas'); s.width = s.height = 64
    const g = s.getContext('2d'), h = i * (360 / HB) + 360 / HB / 2
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32)
    gr.addColorStop(0, `hsla(${h},100%,94%,1)`)
    gr.addColorStop(.22, `hsla(${h},100%,80%,.9)`)
    gr.addColorStop(.5, `hsla(${h},100%,62%,.22)`)
    gr.addColorStop(1, `hsla(${h},100%,55%,0)`)
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64)
    sprites.push(s)
  }
  const lineStyle = [], lineWidth = [], buckets = []
  for (let h = 0; h < HB; h++) for (let a = 0; a < AB; a++) {
    lineStyle.push(`hsla(${h * (360 / HB) + 360 / HB / 2},90%,70%,${.07 + a * .08})`)
    lineWidth.push(.4 + a * .25)
    buckets.push([])
  }

  const make = (x, y) => ({ x, y, hx: x, hy: y, vx: 0, vy: 0, r: .6 + Math.random() * 1.1, ph: Math.random() * 6.283, glow: 0, hue0: Math.random() * 360, h: 0, hb: 0 })

  function layout() {
    N = Math.max(60, Math.min(MAXN, Math.round(W * H / 2900)))
    const sp = Math.sqrt(W * H / N), m = sp * .35, pts = []
    for (let i = 0; i < N; i++) {
      let best = null, bd = -1
      for (let k = 0; k < 30; k++) {
        const x = m + Math.random() * (W - 2 * m), y = m + Math.random() * (H - 2 * m)
        let d = Infinity
        for (const p of pts) d = Math.min(d, (p.x - x) ** 2 + (p.y - y) ** 2)
        if (d > bd) { bd = d; best = { x, y } }
      }
      pts.push(best)
    }
    nodes = pts.map(p => make(p.x, p.y))
    pulses = []; LINK = sp * LINK_K; RMIN = sp * .75
  }
  function resize() {
    const r = host.getBoundingClientRect()
    if (Math.abs(r.width - W) < 2 && Math.abs(r.height - H) < 2) return
    dpr = Math.min(devicePixelRatio || 1, 1.5)
    W = r.width; H = r.height
    cv.width = W * dpr; cv.height = H * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    layout()
  }

  function pair(i, j) {
    const a = nodes[i], b = nodes[j]
    let dx = a.x - b.x, dy = a.y - b.y
    const d2 = dx * dx + dy * dy
    if (d2 >= LINK * LINK) return
    const d = Math.sqrt(d2)
    if (d < RMIN && d > .01) {
      const f = (1 - d / RMIN) * .05; dx /= d; dy /= d
      a.vx += dx * f; a.vy += dy * f; b.vx -= dx * f; b.vy -= dy * f
    }
    if (nl < LA.length) { LA[nl] = i; LB[nl] = j; LK[nl] = 1 - d / LINK; nl++ }
  }

  function step() {
    t += reduce ? .002 : .008
    const sp = Math.sqrt(W * H / N), fs = Math.min(1, sp / 90)
    const cs = Math.max(LINK, 8), cols = Math.ceil(W / cs) + 2, rows = Math.ceil(H / cs) + 2
    if (head.length !== cols * rows) head = new Int32Array(cols * rows)
    head.fill(-1)
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i]
      const cx = Math.min(cols - 1, Math.max(0, ((n.x / cs) | 0) + 1))
      const cy = Math.min(rows - 1, Math.max(0, ((n.y / cs) | 0) + 1))
      const c = cy * cols + cx
      nxt[i] = head[c]; head[c] = i
    }
    nl = 0
    for (let cy = 0; cy < rows; cy++) for (let cx = 0; cx < cols; cx++) {
      const c = cy * cols + cx
      for (let i = head[c]; i >= 0; i = nxt[i]) {
        for (let j = nxt[i]; j >= 0; j = nxt[j]) pair(i, j)
        if (cx < cols - 1) for (let j = head[c + 1]; j >= 0; j = nxt[j]) pair(i, j)
        if (cy < rows - 1) {
          const r = c + cols
          if (cx > 0) for (let j = head[r - 1]; j >= 0; j = nxt[j]) pair(i, j)
          for (let j = head[r]; j >= 0; j = nxt[j]) pair(i, j)
          if (cx < cols - 1) for (let j = head[r + 1]; j >= 0; j = nxt[j]) pair(i, j)
        }
      }
    }
    for (const n of nodes) {
      const a = Math.sin(n.x * .004 + t * 1.3) + Math.cos(n.y * .005 - t) + n.ph
      n.vx += Math.cos(a) * .012 * fs + (n.hx - n.x) * .0004
      n.vy += Math.sin(a) * .012 * fs + (n.hy - n.y) * .0004
      if (mouse.on) {
        const dx = mouse.x - n.x, dy = mouse.y - n.y, d = Math.hypot(dx, dy)
        if (d < 220 && d > 1) {
          const f = (1 - d / 220) * .06
          n.vx += dx / d * f + (-dy / d) * f * .9
          n.vy += dy / d * f + (dx / d) * f * .9
        }
      }
      for (const r of ripples) {
        const dx = n.x - r.x, dy = n.y - r.y, d = Math.hypot(dx, dy), diff = Math.abs(d - r.r)
        if (diff < 40 && d > 1) {
          const f = (1 - diff / 40) * r.s * .9
          n.vx += dx / d * f; n.vy += dy / d * f; n.glow = Math.min(1, n.glow + .15)
        }
      }
      n.vx *= .965; n.vy *= .965
      n.x += n.vx; n.y += n.vy; n.glow *= .94
      n.h = (n.hue0 * .25 + t * 40 + n.x * .08 + 200) % 360
      n.hb = ((n.h / (360 / HB)) | 0) % HB
    }
    for (const r of ripples) { r.r += 6; r.s *= .985 }
    ripples = ripples.filter(r => r.r < Math.max(W, H) * 1.1 && r.s > .05)
  }

  function draw() {
    ctx.clearRect(0, 0, W, H)
    ctx.globalCompositeOperation = 'lighter'
    for (const b of buckets) b.length = 0
    for (let l = 0; l < nl; l++) {
      const a = nodes[LA[l]], b = nodes[LB[l]]
      let dh = b.h - a.h; if (dh > 180) dh -= 360; else if (dh < -180) dh += 360
      const h = (a.h + dh / 2 + 360) % 360
      const hb = ((h / (360 / HB)) | 0) % HB
      const ab = Math.min(AB - 1, (LK[l] * AB) | 0)
      buckets[hb * AB + ab].push(a.x, a.y, b.x, b.y)
    }
    for (let id = 0; id < buckets.length; id++) {
      const arr = buckets[id]
      if (!arr.length) continue
      ctx.strokeStyle = lineStyle[id]; ctx.lineWidth = lineWidth[id]
      ctx.beginPath()
      for (let i = 0; i < arr.length; i += 4) { ctx.moveTo(arr[i], arr[i + 1]); ctx.lineTo(arr[i + 2], arr[i + 3]) }
      ctx.stroke()
    }
    if (nl && pulses.length < 40 && Math.random() < (reduce ? .05 : .3)) {
      const l = (Math.random() * nl) | 0, fwd = Math.random() < .5
      pulses.push({ a: nodes[fwd ? LA[l] : LB[l]], b: nodes[fwd ? LB[l] : LA[l]], p: 0, s: .015 + Math.random() * .02 })
    }
    for (const p of pulses) {
      p.p += p.s
      const x = p.a.x + (p.b.x - p.a.x) * p.p, y = p.a.y + (p.b.y - p.a.y) * p.p
      ctx.drawImage(sprites[p.a.hb], x - 8, y - 8, 16, 16)
      if (p.p >= 1) p.b.glow = Math.min(1, p.b.glow + .6)
    }
    pulses = pulses.filter(p => p.p < 1)
    for (const n of nodes) {
      const pulse = .6 + .4 * Math.sin(t * 3 + n.ph)
      const R = n.r * (1 + n.glow * 1.8) * (.85 + pulse * .3), halo = R * (4 + n.glow * 4)
      ctx.globalAlpha = Math.min(1, .75 + n.glow * .4)
      ctx.drawImage(sprites[n.hb], n.x - halo, n.y - halo, halo * 2, halo * 2)
    }
    ctx.globalAlpha = 1
    if (mouse.on) {
      for (const n of nodes) {
        const d = Math.hypot(n.x - mouse.x, n.y - mouse.y)
        if (d < 200) {
          ctx.strokeStyle = `hsla(${n.h},100%,80%,${(1 - d / 200) * .5})`
          ctx.lineWidth = .7
          ctx.beginPath(); ctx.moveTo(mouse.x, mouse.y); ctx.lineTo(n.x, n.y); ctx.stroke()
        }
      }
    }
    for (const r of ripples) {
      ctx.strokeStyle = `hsla(${(t * 40 + 220) % 360},100%,75%,${Math.min(.5, r.s * .6)})`
      ctx.lineWidth = 1.5
      ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, 6.283); ctx.stroke()
    }
    ctx.globalCompositeOperation = 'source-over'
  }

  const loop = () => { if (visible && !document.hidden && nodes.length) { step(); draw() } raf = requestAnimationFrame(loop) }
  const pos = e => { const r = host.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] }
  const onMove = e => { [mouse.x, mouse.y] = pos(e); mouse.on = true }
  const onLeave = () => { mouse.on = false }
  const onDown = e => { const [x, y] = pos(e); mouse.x = x; mouse.y = y; mouse.on = true; ripples.push({ x, y, r: 0, s: 1.4 }) }
  host.addEventListener('pointermove', onMove)
  host.addEventListener('pointerleave', onLeave)
  host.addEventListener('pointerdown', onDown)
  const ro = new ResizeObserver(resize); ro.observe(host)
  const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting }); io.observe(host)
  resize(); loop()

  return () => {
    cancelAnimationFrame(raf); ro.disconnect(); io.disconnect()
    host.removeEventListener('pointermove', onMove)
    host.removeEventListener('pointerleave', onLeave)
    host.removeEventListener('pointerdown', onDown)
  }
}
