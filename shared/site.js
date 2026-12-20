/* Shared by every page: menu, current section, reading progress, outside links. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)]
  const head = $(".sh"), btn = $(".sh-menu"), nav = $(".sh nav"), bar = $(".sh-bar")
  const close = () => { head.classList.remove("open"); btn.setAttribute("aria-expanded", "false"); btn.textContent = "Menu" }
  btn.addEventListener("click", () => {
    const open = head.classList.toggle("open")
    btn.setAttribute("aria-expanded", String(open)); btn.textContent = open ? "Close" : "Menu"
    if (open) $("a", nav).focus({ preventScroll: true })
  })
  document.addEventListener("keydown", e => { if (e.key === "Escape" && head.classList.contains("open")) { close(); btn.focus() } })
  document.addEventListener("click", e => { if (head.classList.contains("open") && (!head.contains(e.target) || e.target.closest("nav a"))) close() })

  // Outside links open in a new tab, so nobody loses their place here.
  const outside = root => $$('a[href^="http"]', root).forEach(a => {
    if (a.host === location.host || a.dataset.out) return
    a.dataset.out = 1; a.target = "_blank"; a.rel = "noopener"
    const s = document.createElement("span"); s.className = "sr"; s.textContent = " (opens in a new tab)"; a.append(s)
  })
  outside(document)

  // On the home page the menu follows the section being read.
  const links = $$('nav a[href^="/#"]', head), here = location.pathname.replace(/index\.html$/, "")
  if (here === "/") {
    const home = $('nav a[href="/"]', head), secs = links.map(a => document.getElementById(a.hash.slice(1)))
    let tick = 0
    const read = () => {
      tick = 0
      const y = innerHeight * .4; let cur = home
      secs.forEach((s, i) => { if (s && s.getBoundingClientRect().top < y && s.getBoundingClientRect().bottom > y) cur = links[i] })
      ;[home, ...links].forEach(a => a === cur ? a.setAttribute("aria-current", a === home ? "page" : "true") : a.removeAttribute("aria-current"))
      const max = document.documentElement.scrollHeight - innerHeight
      bar.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`
    }
    addEventListener("scroll", () => { if (!tick) tick = requestAnimationFrame(read) }, { passive: true })
    addEventListener("resize", read); read()
    home.addEventListener("click", e => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); history.pushState(null, "", "/"); scrollTo({ top: 0 }) })
  }
})()

/* A loop of seven pieces. Tap a piece to change it: solid, half, gap. The ball falls at the first gap. */
function mountLoop(svg, { names, scores, onfall }) {
  const C = 300, R = 190, S = 360 / names.length, J = 1.6, F = 566, NS = "http://www.w3.org/2000/svg"
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, word = ["missing", "half done", "solid"]
  const at = (d, r = R) => { const a = (d - 90) * Math.PI / 180; return [C + r * Math.cos(a), C + r * Math.sin(a)] }
  const arc = (a, b) => { const p = at(a), q = at(b); return `M${p[0]} ${p[1]}A${R} ${R} 0 0 1 ${q[0]} ${q[1]}` }
  const el = (n, o, p = svg) => { const e = document.createElementNS(NS, n); for (const k in o) e.setAttribute(k, o[k]); p.append(e); return e }
  svg.setAttribute("viewBox", "0 40 600 560"); svg.classList.add("lw")
  el("line", { class: "fl", x1: 130, x2: 470, y1: F + 25, y2: F + 25 })
  const parts = names.map((n, i) => {
    el("path", { class: "g", d: arc(i * S + J, (i + 1) * S - J) })
    const t = el("path", { class: "t" }), [x, y] = at(i * S + S / 2, R + 46)
    el("text", { x, y: y + 7, "text-anchor": Math.abs(x - C) < 40 ? "middle" : x > C ? "start" : "end" }).textContent = n
    const h = el("path", { class: "hit", d: arc(i * S + J, (i + 1) * S - J), role: "button", tabindex: 0 })
    const set = () => { const s = scores[i]; t.setAttribute("d", s ? arc(i * S + J, i * S + (s === 1 ? S / 2 : S - J)) : ""); h.setAttribute("aria-label", `${n}: ${word[s]}. Tap to change.`) }
    const turn = () => { scores[i] = (scores[i] + 2) % 3; set(); begin() }
    h.addEventListener("click", turn); h.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); turn() } })
    set(); return h
  })
  const ball = el("circle", { class: "ball", r: 25 })
  const put = (x, y) => { ball.setAttribute("cx", x); ball.setAttribute("cy", y) }
  let t0 = 0, raf = 0, seen = false, told = false
  function frame(now) {
    const ms = now - t0, k = scores.indexOf(0), stop = k < 0 ? Infinity : k * S + 5, d = ms * .09
    if (calm) { if (k < 0) put(...at(0)); else put(at(stop)[0], F); tell(k); return }
    if (d < stop) {
      const m = ((d % 360) + 360) % 360, i = Math.floor(m / S), f = m / S - i
      put(...at(d, R + (scores[i] === 1 && f > .5 ? Math.sin((f - .5) * 2 * Math.PI) * 26 : 0)))
      if (k < 0 && d > 360) tell(-1)
    } else {
      const g = ms - stop / .09, [x, y] = at(stop), need = Math.sqrt(2 * Math.max(1, F - y) / .0016)
      put(x, g < need ? y + .0008 * g * g : F - (g - need < 260 ? Math.sin((g - need) / 260 * Math.PI) * 20 : 0))
      if (g > need) tell(k)
      if (g > need + 2200) t0 = now
    }
    raf = requestAnimationFrame(frame)
  }
  function tell(k) { if (!told && onfall) { told = true; onfall(k) } }
  function begin() { told = false; cancelAnimationFrame(raf); t0 = performance.now(); if (seen) raf = requestAnimationFrame(frame) }
  put(...at(0))
  new IntersectionObserver(e => { const v = e[0].isIntersecting; if (v === seen) return; seen = v; v ? begin() : cancelAnimationFrame(raf) }).observe(svg)
  return { set(list) { list.forEach((v, i) => { scores[i] = (v + 1) % 3; }); parts.forEach(p => p.dispatchEvent(new Event("click"))) } }
}
