/* Home page only: the four-part loop, folding stories, the pipe, the record filter and the contact checklist. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)]
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches

  /* 1. Thesis: a ball runs the loop until a step is broken. */
  {
    const box = $("#track"), say = $("#trackState"), parts = $$("#parts .st")
    const steps = parts.map(p => ({ el: p, name: $("h3", p).textContent, pen: p.style.getPropertyValue("--pen"), why: $(".br", p).textContent, broken: false }))
    box.innerHTML = '<svg aria-hidden="true"><path class="base" fill="none" stroke="var(--line)" stroke-width="12"/><circle r="11" fill="var(--sun)" stroke="var(--ink)" stroke-width="2"/></svg>'
    const path = $("path", box), ball = $("circle", box)
    steps.forEach((s, i) => {
      const b = document.createElement("button"); b.type = "button"; b.className = "node"; b.textContent = s.name
      b.style.setProperty("--pen", s.pen); b.style.left = (i + .5) * 25 + "%"; b.setAttribute("aria-pressed", "false"); b.setAttribute("aria-label", "Break " + s.name)
      b.onclick = () => { s.broken = !s.broken; b.setAttribute("aria-pressed", String(s.broken)); s.el.classList.toggle("off", s.broken); tell(); if (calm) frame(performance.now()) }
      box.append(b)
    })
    const tell = () => { const b = steps.find(s => s.broken); say.textContent = b ? `${b.name} is broken, so nothing after it happens. ${b.why}` : "Closed. Every result teaches the next decision." }
    let L = 1, d = 0, last = 0, drop = 0, run = false
    const size = () => { const w = box.clientWidth, r = 40; path.setAttribute("d", `M${r + 8} 30H${w - r - 8}A${r} ${r} 0 0 1 ${w - r - 8} ${30 + 2 * r}H${r + 8}A${r} ${r} 0 0 1 ${r + 8} 30Z`); L = path.getTotalLength(); if (!run) { last = performance.now(); frame(last) } }
    const stopAt = i => (i + .5) / 4 * box.clientWidth - 48 - 34
    function frame(now) {
      const dt = Math.min(50, now - last); last = now
      const k = steps.findIndex(s => s.broken), stop = k < 0 ? Infinity : Math.max(0, stopAt(k))
      if (calm) { const p = path.getPointAtLength(k < 0 ? L * .6 : stop); ball.setAttribute("cx", p.x); ball.setAttribute("cy", p.y); return }
      if (!drop) {
        const was = d; d += dt * .2
        if (d >= L) d -= L
        if (k >= 0 && was <= stop && d >= stop) { d = stop; drop = 1 }
      }
      const p = path.getPointAtLength(d); let y = p.y, o = 1
      if (drop) { drop += dt; y += .0009 * drop * drop; o = Math.max(0, 1 - drop / 520); if (drop > 1100) { drop = 0; d = 0 } }
      ball.setAttribute("cx", p.x); ball.setAttribute("cy", y); ball.style.opacity = o
      if (run) requestAnimationFrame(frame)
    }
    new ResizeObserver(size).observe(box); size(); tell()
    new IntersectionObserver(e => { const v = e[0].isIntersecting; if (v && !run && !calm) { run = true; last = performance.now(); requestAnimationFrame(frame) } else if (!v) run = false }).observe(box)
  }

  /* 2. Case studies and field notes: the outcome first, the story on request. */
  $$("[data-fold]").forEach((c, i) => {
    const isCase = c.classList.contains("case"), host = c.firstElementChild, b = document.createElement("button")
    const name = $("h3", c).textContent, body = isCase ? $(".rec", c) : $(".bul", c)
    b.type = "button"; b.className = "fold"; body.id = "fold" + i; b.setAttribute("aria-controls", body.id)
    const set = open => { c.classList.toggle("folded", !open); b.setAttribute("aria-expanded", String(open)); b.textContent = open ? (isCase ? "Hide the story" : "Keep only the lesson") : (isCase ? "See how it closed" : "Read the whole story"); b.setAttribute("aria-label", b.textContent + ": " + name) }
    b.onclick = () => set(c.classList.contains("folded")); host.append(b)
    set(i === 0)
  })

  /* 3. Founder diagnostic teaser: pick a leak, see where the pipe drips. */
  {
    const svg = $("#tpipe"), items = $$("#leaks li"), names = ["Your week", "Pitch", "Follow-up", "Closing", "Building"], W = 74.4
    const draw = k => {
      let s = '<rect x="0" y="22" width="16" height="14" fill="var(--ink)"/><rect x="384" y="22" width="16" height="14" fill="var(--ink)"/>'
      names.forEach((n, i) => {
        const x = 17 + i * W, hit = i === k, w = i < k ? 64.4 : hit ? 30 : 0
        s += `<g class="sec" data-i="${i}"><rect x="${x}" y="0" width="68.4" height="104" fill="transparent"/><rect x="${x}" y="14" width="68.4" height="30" rx="7" fill="${hit ? "var(--tint)" : "var(--panel)"}" stroke="${hit ? "var(--pen)" : "var(--ink)"}" stroke-width="2"/><rect x="${x + 2}" y="16" width="${w}" height="26" rx="5" fill="var(--water)"/><text x="${x + 34.2}" y="100" text-anchor="middle" class="plbl${hit ? " hit" : ""}">${n}</text></g>`
        if (i) s += `<rect x="${x - 6}" y="10" width="6" height="38" rx="2" fill="var(--ink)"/>`
      })
      const c = 17 + k * W + 34.2
      svg.innerHTML = s + `<path class="drip" d="M${c} 47C${c - 3} 54 ${c - 6} 57 ${c - 6} 62a6 6 0 0 0 12 0C${c + 6} 57 ${c + 3} 54 ${c} 47z" fill="var(--pen)"/>`
      items.forEach((li, i) => $("button", li).setAttribute("aria-pressed", String(i === k)))
    }
    items.forEach((li, i) => { const b = document.createElement("button"); b.type = "button"; b.append(...li.childNodes); b.onclick = () => draw(i); li.append(b) })
    svg.addEventListener("click", e => { const g = e.target.closest(".sec"); if (g) draw(+g.dataset.i) })
    draw(2)
  }

  /* 4. WhizQuiz teaser. */
  mountLoop($("#wqloop"), { names: ["Performance", "Decisions", "Schedule", "Change", "Resources", "Risk", "Benefits"], scores: [2, 2, 2, 2, 2, 0, 2],
    onfall: k => { $("#wqState").textContent = k < 0 ? "All seven hold, so the ball keeps rolling. Is that your programme?" : `The ball drops at ${["performance measurement", "decision governance", "schedule control", "change control", "resource management", "risk management", "benefits realisation"][k]}. Tap that piece to lay it back.` } })

  /* 5. Record: filter by the chair I was sitting in. */
  {
    const host = $("#filter"), rows = $$("#rows .row"), roles = [["", "Everything"], ["engineer", "Engineer"], ["seller", "Seller"], ["product", "Product leader"], ["convener", "Convener"]]
    const pick = r => { rows.forEach(x => x.classList.toggle("dim", !!r && !x.dataset.role.split(" ").includes(r))); $$("button", host).forEach(b => b.setAttribute("aria-pressed", String(b.dataset.r === r))) }
    roles.forEach(([r, t]) => { const b = document.createElement("button"); b.type = "button"; b.className = "chipb"; b.dataset.r = r; b.textContent = t; b.onclick = () => pick(r); host.append(b) })
    pick(""); $$("[data-chair]").forEach(a => a.addEventListener("click", () => pick(a.dataset.chair)))
  }

  /* 6. Contact: ticked lines become the note. Anything the visitor typed is kept. */
  {
    const note = $("#contact textarea"), picks = $$("#contact .pick"); let mine = ""
    picks.forEach(p => p.addEventListener("change", () => {
      const on = picks.filter(x => x.checked).map(x => "- " + x.nextElementSibling.textContent), next = on.length ? "This sounds like us:\n" + on.join("\n") : ""
      note.value = (mine && note.value.includes(mine) ? note.value.replace(mine, next) : [next, note.value].filter(Boolean).join("\n\n")).trim().slice(0, note.maxLength)
      mine = next
    }))
  }
})()
