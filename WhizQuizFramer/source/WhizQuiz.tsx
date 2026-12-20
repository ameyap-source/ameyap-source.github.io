import { useEffect, useMemo, useRef, useState, type CSSProperties, type FormEvent } from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"
import { AREAS, LEVELS, TRACKS } from "./WhizQuizWords.tsx"

interface Props {
    headline: string
    intro: string
    seconds: number
    preview: "start" | "question" | "result"
    bookingUrl: string
    signupUrl: string
    blue: string
    ball: string
    logo?: string
    resume: boolean
    style?: CSSProperties
}

type Answer = { score: number; text: string; froze: boolean; pick: number }
type Phase = "start" | "question" | "result"

// The loop: seven pieces of track, clockwise from the top.
const C = 300
const R = 196
const SEG = 360 / 7
const JOINT = 1.6
const FLOOR = 588
const NONE: (Answer | null)[] = [null, null, null, null, null, null, null]
const SAVE = "whizquiz"
const DEMO = [2, 2, 1, 2, 0, 2, 2]
const SAMPLE = [2, 1, 2, 0, 2, 1, 2]

const rad = (deg: number) => ((deg - 90) * Math.PI) / 180
const at = (deg: number, r = R) => [C + r * Math.cos(rad(deg)), C + r * Math.sin(rad(deg))]
const arc = (from: number, to: number) => {
    const [x1, y1] = at(from)
    const [x2, y2] = at(to)
    return `M${x1.toFixed(2)} ${y1.toFixed(2)} A${R} ${R} 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`
}
// A half-done practice is half a piece of track.
const piece = (i: number, score: number) => arc(i * SEG + JOINT, i * SEG + (score === 1 ? SEG / 2 : SEG - JOINT))

function Loop({ scores, current, ghost = true, labels = true }: { scores: (number | null)[]; current?: number; ghost?: boolean; labels?: boolean }) {
    return (
        <>
            {AREAS.map((area, i) => {
                const s = scores[i]
                const [lx, ly] = at(i * SEG + SEG / 2, R + 46)
                const side = Math.abs(lx - C) < 40 ? "middle" : lx > C ? "start" : "end"
                return (
                    <g key={area.name}>
                        {ghost && s !== 2 && <path d={arc(i * SEG + JOINT, (i + 1) * SEG - JOINT)} className={"wq-ghost" + (i === current ? " wq-now" : "")} />}
                        {!!s && <path d={piece(i, s)} pathLength={1} className="wq-track" />}
                        {labels && (
                            <text x={lx} y={ly + 6} textAnchor={side} className={"wq-label" + (current !== undefined && i !== current ? " wq-dim" : "")}>
                                {area.short}
                            </text>
                        )}
                    </g>
                )
            })}
        </>
    )
}

function Glyph({ score }: { score: number }) {
    return (
        <svg viewBox="0 0 44 20" width="44" height="20" aria-hidden="true">
            <path d="M3 16 A26 26 0 0 1 41 16" className="wq-gbase" />
            {score > 0 && <path d={score === 2 ? "M3 16 A26 26 0 0 1 41 16" : "M3 16 A26 26 0 0 1 22 8"} className="wq-gfill" />}
        </svg>
    )
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

/**
 * WhizQuiz: the Open Loop Test
 *
 * @framerIntrinsicWidth 1200
 * @framerIntrinsicHeight 760
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight auto
 */
export default function WhizQuiz(props: Props) {
    const { headline, intro, seconds, preview, bookingUrl, signupUrl, blue, ball, logo, resume, style } = props
    const isCanvas = RenderTarget.current() === RenderTarget.canvas
    const T = seconds * 1000

    const [phase, setPhase] = useState<Phase>("start")
    const [trackId, setTrackId] = useState(TRACKS[0].id)
    const [i, setI] = useState(0)
    const [answers, setAnswers] = useState<(Answer | null)[]>(NONE)
    const [saved, setSaved] = useState<any>(null)
    const [clock, setClock] = useState(true)
    const [calm, setCalm] = useState(false)

    const root = useRef<HTMLDivElement>(null)
    const heading = useRef<HTMLHeadingElement>(null)
    const ballRef = useRef<SVGGElement>(null)
    const secs = useRef<SVGTextElement>(null)
    const used = useRef<number[]>([0, 0, 0, 0, 0, 0, 0]) // milliseconds spent on each question
    const fresh = useRef(false) // true just after an answer, so the ball plays it out once
    const angle = useRef(0)
    const started = useRef(false)

    const view: Phase = isCanvas ? preview : phase
    const track = TRACKS.find((t) => t.id === trackId) || TRACKS[0]
    const shownI = isCanvas ? 3 : i
    const question = track.questions[shownI]
    const shown: (Answer | null)[] =
        isCanvas && preview !== "start"
            ? SAMPLE.map((score, k) => (preview === "question" && k > 2 ? null : { score, froze: false, pick: 0, text: TRACKS[0].questions[k].answers.find((a) => a.score === score)!.text }))
            : answers
    const current = view === "question" ? shown[shownI] : null

    const result = useMemo(() => {
        const all = shown.filter(Boolean) as Answer[]
        if (all.length < 7) return null
        const index = Math.round((all.reduce((a, r) => a + r.score, 0) / 14) * 100)
        const level = [...LEVELS].reverse().find((l) => index >= l.from) || LEVELS[0]
        const low = Math.min(...all.map((r) => r.score))
        // The ball falls at the first of the weakest areas, so the picture and the advice always agree.
        const weak = all.findIndex((r) => r.score === low)
        const solid = all.filter((r) => r.score === 2).length
        return { index, level, low, weak, solid }
    }, [shown])

    useEffect(() => {
        const m = window.matchMedia("(prefers-reduced-motion: reduce)")
        const set = () => setCalm(m.matches)
        set()
        m.addEventListener("change", set)
        return () => m.removeEventListener("change", set)
    }, [])

    const place = (x: number, y: number, o = 1) => {
        const b = ballRef.current
        if (!b) return
        b.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`)
        b.style.opacity = String(o)
    }
    const roll = (deg: number, hop = 0) => {
        angle.current = deg
        const [x, y] = at(deg, R + hop)
        place(x, y)
    }
    // Over a half piece the ball has to jump the rest.
    const hopAt = (deg: number, scores: number[]) => {
        const k = Math.floor((((deg % 360) + 360) % 360) / SEG)
        const t = (deg - k * SEG) / SEG
        return scores[k] === 1 && t > 0.5 ? Math.sin((t - 0.5) * 2 * Math.PI) * 26 : 0
    }
    const fall = (deg: number, ms: number, stay: boolean) => {
        const [x, y] = at(deg)
        const g = 0.0016
        const t = Math.sqrt((2 * Math.max(1, FLOOR - y)) / g)
        if (ms < t) return place(x, y + 0.5 * g * ms * ms)
        const b = ms - t
        const up = b < 260 ? Math.sin((b / 260) * Math.PI) * 22 : 0
        place(x, FLOOR - up, stay ? 1 : Math.max(0, 1 - Math.max(0, b - 260) / 300))
    }

    // One clock drives the ball on every screen.
    useEffect(() => {
        if (isCanvas) {
            if (preview === "question") roll(3 * SEG + SEG * 0.4)
            else if (preview === "result") place(at(3.2 * SEG)[0], FLOOR)
            else roll(2.2 * SEG)
            return
        }
        let raf = 0
        const t0 = performance.now()
        let last = t0
        const from = angle.current
        const given = answers[i]
        const justNow = fresh.current
        fresh.current = false
        const frame = (now: number) => {
            const ms = now - t0
            if (phase === "start") {
                const stop = 4 * SEG + 5
                if (calm) return place(at(stop)[0], FLOOR)
                const lap = stop / 0.085
                const t = ms % (lap + 2600)
                if (t < lap) roll(t * 0.085, hopAt(t * 0.085, DEMO))
                else fall(stop, t - lap, true)
            } else if (phase === "question" && !given) {
                if (clock) {
                    // Counts only time on screen, so a hidden tab or a trip back does not cost anyone seconds.
                    used.current[i] += Math.min(250, now - last)
                    last = now
                    const left = Math.max(0, T - used.current[i])
                    if (secs.current) secs.current.textContent = String(Math.ceil(left / 1000))
                    if (left <= 0) return choose(-1)
                    roll(i * SEG + (calm ? SEG * 0.1 : SEG * 0.94 * (1 - left / T)))
                } else {
                    roll(i * SEG + SEG * 0.1)
                    return
                }
            } else if (phase === "question" && given) {
                if (!justNow || calm) {
                    if (given.score) roll(i * SEG + SEG * 0.25)
                    else place(at(i * SEG + SEG / 2)[0], FLOOR)
                    return
                }
                if (given.score === 0) {
                    fall(from, ms, true)
                    if (ms > 2500) return
                } else {
                    const p = Math.min(1, ms / 650)
                    roll(from + ((i + 1) * SEG - from) * p, given.score === 1 ? Math.sin(p * Math.PI) * 26 : 0)
                    if (p >= 1) return
                }
            } else if (phase === "result" && result) {
                const scores = answers.map((a) => a!.score)
                const clean = result.low === 2
                const stop = clean ? 720 : result.weak * SEG + (result.low === 1 ? SEG / 2 : 0) + 5
                if (calm) return clean ? roll(0) : place(at(stop)[0], FLOOR)
                const d = ms * 0.16
                if (d < stop) roll(d, hopAt(d % 360, scores))
                else if (clean) return roll(0)
                else {
                    fall(stop, ms - stop / 0.16, true)
                    if (ms - stop / 0.16 > 2500) return
                }
            }
            raf = requestAnimationFrame(frame)
        }
        raf = requestAnimationFrame(frame)
        return () => cancelAnimationFrame(raf)
    }, [phase, i, answers, clock, calm, isCanvas, preview, T, result])

    function choose(k: number) {
        if (phase !== "question") return
        const a = k < 0 ? null : question.answers[k]
        if (answers[i] && a && answers[i]!.pick === k) return
        if (answers[i]) angle.current = i * SEG + SEG * 0.1
        fresh.current = true
        setAnswers((all) => all.map((old, n) => (n === i ? { score: a ? a.score : 0, text: a ? a.text : "You ran out of time.", froze: !a, pick: k } : old)))
    }

    function next() {
        if (!answers[i]) return
        if (i < 6) return setI(i + 1)
        open("result")
    }
    const back = () => (i > 0 ? setI(i - 1) : leave())

    // With "resume" on, the browser's own Back button steps through the quiz instead of leaving it.
    function open(to: Phase) {
        started.current = true
        if (resume) window.history.pushState({ quiz: to }, "")
        setPhase(to)
    }
    function leave() {
        started.current = true
        setPhase("start")
    }
    useEffect(() => {
        if (isCanvas || !resume) return
        const pop = (e: PopStateEvent) => {
            started.current = true
            setPhase((e.state && e.state.quiz) || "start")
        }
        window.addEventListener("popstate", pop)
        return () => window.removeEventListener("popstate", pop)
    }, [isCanvas, resume])

    // Remembers the answers for this visit, so a look at another page never loses them.
    useEffect(() => {
        if (isCanvas || !resume) return
        try {
            if (phase === "start") {
                const m = JSON.parse(sessionStorage.getItem(SAVE) || "null")
                setSaved(m && m.answers?.length === 7 && m.answers.some(Boolean) ? m : null)
            } else sessionStorage.setItem(SAVE, JSON.stringify({ trackId, i, answers, clock, phase }))
        } catch {}
    }, [phase, i, answers, trackId, clock, isCanvas, resume])

    function carryOn() {
        setTrackId(saved.trackId)
        setAnswers(saved.answers)
        setClock(saved.clock)
        setI(saved.i)
        used.current = [0, 0, 0, 0, 0, 0, 0]
        open("question")
        if (saved.phase === "result") open("result")
    }

    useEffect(() => {
        if (isCanvas || phase !== "question") return
        const key = (e: KeyboardEvent) => {
            if (["1", "2", "3"].includes(e.key) && !e.metaKey && !e.ctrlKey && !e.altKey) choose(Number(e.key) - 1)
            if (e.key === "ArrowRight") next()
            if (e.key === "ArrowLeft") back()
        }
        window.addEventListener("keydown", key)
        return () => window.removeEventListener("keydown", key)
    })

    // Move focus and scroll with the screen, but only after the visitor has started.
    useEffect(() => {
        if (isCanvas || !started.current) return
        heading.current?.focus({ preventScroll: true })
        root.current?.scrollIntoView({ block: "start" })
    }, [phase, i, isCanvas])

    function start(id: string) {
        started.current = true
        setTrackId(id)
        setAnswers(NONE)
        setI(0)
        used.current = [0, 0, 0, 0, 0, 0, 0]
        open("question")
    }

    const loopScores: (number | null)[] = view === "start" ? DEMO : AREAS.map((_, k) => shown[k]?.score ?? null)
    const chosen = current
    const verdict = !chosen
        ? ""
        : chosen.froze
          ? "Time’s up, so this counts as a gap. You can still pick an answer."
          : chosen.score === 2
            ? "Solid. The ball rolls on."
            : chosen.score === 1
              ? "Half a track. You know the practice, but nobody checks it."
              : "A gap. This is where work falls through."

    return (
        <div ref={root} className={"wq wq-" + view} style={{ ...style, "--blue": blue, "--ball": ball, "--vh": isCanvas ? "760px" : "100svh", position: "relative", width: "100%" } as CSSProperties}>
            <style>{css}</style>

            <section className="wq-stage">
                <div className="wq-loop">
                    <svg viewBox="0 46 600 574" role="img" aria-label={view === "result" && result ? `Your loop: ${result.solid} of 7 pieces are solid.` : "A loop made of seven pieces of track. A ball rolls round it and falls where a piece is missing."}>
                        <Loop scores={loopScores} current={view === "question" ? shownI : undefined} />
                        {view === "start" && logo && (
                            <>
                                <circle cx={C} cy={C} r="112" fill="#fff" />
                                <image href={logo} x={C - 78} y={C - 51} width="156" height="102" />
                            </>
                        )}
                        <line x1="130" x2="470" y1={FLOOR + 25} y2={FLOOR + 25} className="wq-floor" />
                        {view === "question" && (
                            <>
                                {clock && !current ? (
                                    <>
                                        <text ref={secs} x={C} y={C + 26} textAnchor="middle" className="wq-big">
                                            {Math.ceil(Math.max(0, T - used.current[shownI]) / 1000)}
                                        </text>
                                        <text x={C} y={C + 66} textAnchor="middle" className="wq-cap">
                                            seconds
                                        </text>
                                    </>
                                ) : (
                                    <text x={C} y={C + 20} textAnchor="middle" className="wq-mid">
                                        {shownI + 1} of 7
                                    </text>
                                )}
                            </>
                        )}
                        {view === "result" && result && (
                            <>
                                <text x={C} y={C + 26} textAnchor="middle" className="wq-big">
                                    {result.index}
                                </text>
                                <text x={C} y={C + 66} textAnchor="middle" className="wq-cap">
                                    out of 100
                                </text>
                            </>
                        )}
                        <g ref={ballRef} transform={`translate(${at(0)[0]} ${at(0)[1]})`}>
                            <circle r="25" className="wq-ball" />
                        </g>
                    </svg>
                </div>

                <div className="wq-side">
                    {view === "start" && (
                        <>
                            <h1 ref={heading} tabIndex={-1}>
                                {headline}
                            </h1>
                            <p className="wq-lead">{intro}</p>
                            {saved && (
                                <button className="wq-btn wq-go wq-carry" onClick={carryOn}>
                                    {saved.phase === "result" ? "Back to my last result" : `Carry on from question ${saved.i + 1}`}
                                </button>
                            )}
                            <h2 className="wq-ask" id="wq-ask">
                                {saved ? "Or start again. What do you run?" : "What do you run? Pick one to start."}
                            </h2>
                            <div className="wq-roles" role="group" aria-labelledby="wq-ask">
                                {TRACKS.map((t) => (
                                    <button key={t.id} onClick={() => start(t.id)}>
                                        {t.label}
                                    </button>
                                ))}
                            </div>
                            <label className="wq-check">
                                <input type="checkbox" checked={!clock} onChange={(e) => setClock(!e.target.checked)} />
                                Turn the timer off
                            </label>
                            <p className="wq-note">Built on seven PMI practice areas. Your answers stay on this page unless you choose to send them.</p>
                        </>
                    )}

                    {view === "question" && (
                        <>
                            <p className="wq-count">
                                Question {shownI + 1} of 7: {AREAS[shownI].name}
                            </p>
                            <h1 ref={heading} tabIndex={-1} className="wq-q">
                                {question.ask}
                            </h1>
                            <div className="wq-answers">
                                {question.answers.map((a, k) => (
                                    <button key={a.text} aria-pressed={!!current && current.pick === k} className={current && current.pick === k ? "is-picked" : ""} onClick={() => choose(k)}>
                                        <span aria-hidden="true">{k + 1}</span>
                                        {a.text}
                                    </button>
                                ))}
                            </div>
                            <p className="wq-verdict" role="status">
                                {verdict || "Pick an answer to go on."}
                            </p>
                            <div className="wq-nav">
                                <button className="wq-btn wq-line" onClick={back}>
                                    Back
                                </button>
                                <button className="wq-btn wq-go" onClick={next} disabled={!current}>
                                    {shownI < 6 ? "Next" : "See my result"}
                                </button>
                            </div>
                        </>
                    )}

                    {view === "result" && result && <Verdict heading={heading} result={result} onRetake={leave} onChange={() => open("question")} />}
                </div>
            </section>

            {view === "result" && result && (
                <Details answers={shown} result={result} trackLabel={track.label} bookingUrl={bookingUrl} signupUrl={signupUrl} isCanvas={isCanvas} />
            )}
        </div>
    )
}

function Verdict({ heading, result, onRetake, onChange }: any) {
    const [copied, setCopied] = useState("")
    const weak = AREAS[result.weak]
    const title = result.low === 2 ? "You didn’t drop the ball once." : result.low === 1 ? `You nearly drop the ball on ${weak.name}.` : `You drop the ball on ${weak.name}.`
    async function copy() {
        const url = window.location.href.split(/[?#]/)[0]
        const text = `${result.index} out of 100 on the Open Loop Test: ${result.level.name}. ${result.low === 2 ? "All seven areas solid." : `I drop the ball on ${weak.name}.`} Where does your programme drop it? ${url}`
        try {
            await navigator.clipboard.writeText(text)
            setCopied("Result copied")
        } catch {
            setCopied("Your browser blocked copying")
        }
        setTimeout(() => setCopied(""), 2200)
    }
    return (
        <>
            <h1 ref={heading} tabIndex={-1}>
                {title}
            </h1>
            <p className="wq-lead">
                <strong>
                    {result.level.name}, {result.level.step.toLowerCase()}.
                </strong>{" "}
                {result.level.line}
            </p>
            <div className="wq-row">
                <button className="wq-btn wq-go" onClick={() => document.getElementById("wq-fix")?.scrollIntoView({ block: "start", behavior: "smooth" })}>
                    {result.low === 2 ? "See what to protect" : "See how to fix it"}
                </button>
                <button className="wq-btn wq-line" onClick={copy}>
                    <span aria-live="polite">{copied || "Copy my result"}</span>
                </button>
                <button className="wq-text" onClick={onChange}>
                    Change my answers
                </button>
                <button className="wq-text" onClick={onRetake}>
                    Take it again
                </button>
            </div>
        </>
    )
}

function Details({ answers, result, trackLabel, bookingUrl, signupUrl, isCanvas }: any) {
    const weak = AREAS[result.weak]
    const [spend, setSpend] = useState("")
    const [state, setState] = useState<"idle" | "sending" | "sent" | "failed">("idle")
    const n = parseFloat(spend.replace(/[^0-9.]/g, ""))
    const lost = n ? Math.round(n * 3 * 0.1).toLocaleString() : ""

    async function send(e: FormEvent<HTMLFormElement>) {
        e.preventDefault()
        if (isCanvas) return
        const d = new URLSearchParams(new FormData(e.currentTarget) as any)
        const extra = { tab: "WhizQuiz", page: window.location.href.split("?")[0], designation: trackLabel, track: trackLabel, index: result.index, level: result.level.name, weakest: weak.name }
        Object.entries(extra).forEach(([k, v]) => d.set(k, String(v)))
        setState("sending")
        try {
            await fetch(signupUrl, { method: "POST", mode: "no-cors", body: d })
            setState("sent")
        } catch {
            setState("failed")
        }
    }

    return (
        <div className="wq-details">
            <section className="wq-sec" id="wq-fix">
                <h2>{result.low === 2 ? `Protect ${weak.name} first` : `Fix ${weak.name} first`}</h2>
                <p className="wq-why">{weak.why}</p>
                <div className="wq-paths">
                    <div className="wq-path wq-good">
                        <h3>{result.low === 2 ? "To hold it" : "If you act"}</h3>
                        {["Today", "This week", "This month"].map((w, k) => (
                            <div key={w}>
                                <h4>{w}</h4>
                                <p>{weak.fix[k]}</p>
                            </div>
                        ))}
                    </div>
                    <div className="wq-path wq-bad">
                        <h3>{result.low === 2 ? "If it slips" : "If you leave it"}</h3>
                        {["In 30 days", "In 90 days", "At closure"].map((w, k) => (
                            <div key={w}>
                                <h4>{w}</h4>
                                <p>{weak.cost[k]}</p>
                            </div>
                        ))}
                    </div>
                </div>
                <div className="wq-sum">
                    <label>
                        My biggest programme spends{" "}
                        <input inputMode="numeric" placeholder="5,000,000" value={spend} onChange={(e) => setSpend(e.target.value)} aria-label="Monthly spend of your biggest programme" /> a month.
                    </label>
                    <p aria-live="polite">
                        {lost ? (
                            <>
                                At a CPI of 0.90 that nobody notices for a quarter, <strong>{lost}</strong> of your spend buys no work.
                            </>
                        ) : (
                            "Type a figure to see what one unnoticed quarter at a CPI of 0.90 costs you."
                        )}
                    </p>
                </div>
            </section>

            <section className="wq-sec">
                <h2>{result.solid} of 7 pieces are solid</h2>
                <div className="wq-list">
                    {AREAS.map((area, k) => {
                        const a = answers[k]
                        return (
                            <details key={area.name}>
                                <summary>
                                    <Glyph score={a.score} />
                                    <span className="wq-area">{cap(area.name)}</span>
                                    <span className="wq-said">{a.text}</span>
                                    <span className="wq-state">{a.score === 2 ? "Solid" : a.score === 1 ? "Half done" : "Gap"}</span>
                                </summary>
                                <p>{a.score === 1 ? area.half : area.why}</p>
                                <p>
                                    <strong>{a.score === 2 ? "Keep it solid:" : "Do today:"}</strong> {a.score === 2 ? area.fix[2] : area.fix[0]}
                                </p>
                            </details>
                        )
                    })}
                </div>
            </section>

            <section className="wq-close">
                <div>
                    <h2>Bring me the programme that keeps dropping it</h2>
                    <p>Thirty minutes online, on one programme you actually run. No slides, no prep. You leave with your seven areas ranked, in writing.</p>
                    <a className="wq-btn" href={bookingUrl} target="_blank" rel="noopener">
                        Book 30 minutes with Ameya
                    </a>
                </div>
                <form onSubmit={send}>
                    {state === "sent" ? (
                        <p role="status" className="wq-sent">
                            Your result is with me. I’ll reply from ameya@iaba.org.in.
                        </p>
                    ) : (
                        <>
                            <h3>Or send me your result</h3>
                            <p>I’ll write back with what I would fix first.</p>
                            <label>
                                Name
                                <input name="name" required autoComplete="name" maxLength={120} />
                            </label>
                            <label>
                                Organisation
                                <input name="org" required autoComplete="organization" maxLength={160} />
                            </label>
                            <label>
                                Work email
                                <input name="email" type="email" required autoComplete="email" maxLength={200} />
                            </label>
                            <input name="website_url" tabIndex={-1} autoComplete="off" aria-hidden="true" className="wq-hp" />
                            <button className="wq-btn" disabled={state === "sending"}>
                                {state === "sending" ? "Sending" : "Send my result"}
                            </button>
                            <p className="wq-small" role="status">
                                {state === "failed" ? "That didn’t go through. Check your connection and try again, or email ameya@iaba.org.in." : "Used only to reply to you. No newsletter."}
                            </p>
                        </>
                    )}
                </form>
            </section>
        </div>
    )
}

const css = `
@import url("https://fonts.googleapis.com/css2?family=Gabarito:wght@400..800&display=swap");
.wq{--ink:#404041;--pale:#EAF4FB;font-family:"Gabarito",system-ui,sans-serif;font-size:18px;line-height:1.5;color:var(--ink);background:#fff;container-type:inline-size;scroll-margin-top:72px;-webkit-font-smoothing:antialiased}
.wq *{box-sizing:border-box;min-width:0}
.wq h1,.wq h2,.wq h3,.wq h4,.wq p{margin:0}
.wq h1,.wq h2,.wq h3{text-wrap:balance}
.wq h1:focus{outline:none}
.wq button,.wq input{font:inherit;color:inherit}
.wq button{cursor:pointer}
.wq :is(button,a,input,summary):focus-visible{outline:3px solid var(--ball);outline-offset:3px}
.wq-details :is(button,a,input,summary):focus-visible{outline-color:var(--blue)}

.wq-stage{background:var(--blue);color:#fff;display:grid;grid-template-columns:minmax(0,1.02fr) minmax(0,1fr);gap:56px;align-items:center;min-height:max(640px,calc(var(--vh) - 72px));padding:20px 64px 20px 40px}
.wq-loop svg{display:block;width:100%;height:auto;max-height:calc(var(--vh) - 120px);min-height:420px;overflow:visible}
.wq-track{fill:none;stroke:#fff;stroke-width:32;stroke-dasharray:1 1;animation:wq-lay .5s cubic-bezier(.2,.7,.2,1)}
.wq-start .wq-track,.wq-result .wq-track{animation:none}
@keyframes wq-lay{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
.wq-ghost{fill:none;stroke:#fff;stroke-opacity:.34;stroke-width:2;stroke-dasharray:3 8;stroke-linecap:round}
.wq-ghost.wq-now{stroke-opacity:1;stroke-width:3}
.wq-label{fill:#fff;font-size:20px;font-weight:500}
.wq-label.wq-dim{opacity:.72;font-weight:400}
.wq-big{fill:#fff;font-size:128px;font-weight:700;letter-spacing:-.03em;font-variant-numeric:tabular-nums}
.wq-mid{fill:#fff;font-size:64px;font-weight:700;letter-spacing:-.02em}
.wq-cap{fill:#fff;font-size:22px}
.wq-floor{stroke:#fff;stroke-opacity:.34;stroke-width:2}
.wq-ball{fill:var(--ball);stroke:var(--blue);stroke-width:6}

.wq-side{max-width:600px}
.wq-stage h1{font-size:clamp(36px,4.5cqw,66px);line-height:1.02;font-weight:700;letter-spacing:-.025em}
.wq-lead{font-size:21px;line-height:1.45;margin-top:20px!important;max-width:44ch}
.wq-ask{font-size:18px;font-weight:600;line-height:1.4;margin-top:28px!important}
.wq-roles{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}
.wq-roles button{min-height:56px;padding:10px 18px;border:0;border-radius:10px;background:#fff;color:var(--blue);font-weight:600;text-align:left}
.wq-roles button:hover{background:var(--ball);color:#26262a}
.wq-check{display:inline-flex;align-items:center;gap:10px;margin-top:16px;min-height:32px;cursor:pointer}
.wq-check input{width:20px;height:20px;margin:0;accent-color:var(--ball)}
.wq-note{font-size:16px;line-height:1.4;margin-top:6px!important;max-width:52ch;opacity:.9}

.wq-count{font-size:18px}
.wq-stage .wq-q{font-size:clamp(30px,3.5cqw,46px);line-height:1.1;margin-top:10px}
.wq-answers{display:grid;gap:10px;margin-top:28px}
.wq-answers button{display:grid;grid-template-columns:22px 1fr;gap:12px;align-items:center;width:100%;min-height:66px;padding:12px 20px;border:0;border-radius:10px;background:#fff;color:#26262a;font-size:19px;line-height:1.3;font-weight:500;text-align:left;transition:opacity .2s,background .2s}
.wq-answers button span{color:var(--blue);font-weight:700}
@media (hover:hover){.wq-answers button:not(.is-picked):hover{background:var(--pale)}}
.wq-answers .is-picked{background:var(--ball)}
.wq-verdict{min-height:2.9em;margin-top:16px!important;font-size:20px;line-height:1.4;font-weight:600}
.wq-nav{display:grid;grid-template-columns:1fr 2fr;gap:10px;margin-top:4px}
.wq-carry{margin-top:20px}

.wq-row{display:flex;flex-wrap:wrap;align-items:center;gap:12px;margin-top:32px}
.wq-btn{display:inline-flex;align-items:center;justify-content:center;min-height:54px;padding:0 24px;border:2px solid transparent;border-radius:10px;background:#fff;color:var(--blue)!important;font-weight:600!important;text-decoration:none}
.wq-btn:hover{background:var(--ball);color:#26262a!important}
.wq-btn.wq-line{background:transparent;border-color:#fff;color:#fff!important}
.wq-btn.wq-line:hover{background:#fff;color:var(--blue)!important}
.wq-stage .wq-go{background:var(--ball);color:#1b2440!important}
.wq-stage .wq-go:hover{background:#fff}
.wq-btn:disabled{opacity:.45;cursor:not-allowed}
.wq-stage .wq-go:disabled:hover{background:var(--ball)}
.wq-text{min-height:54px;padding:0 8px;border:0;background:none;text-decoration:underline;text-underline-offset:4px}

.wq-sec{scroll-margin-top:24px;max-width:1120px;margin:0 auto;padding:88px 40px 0}
.wq-details h2{font-size:clamp(32px,4cqw,50px);line-height:1.06;font-weight:700;letter-spacing:-.02em;color:var(--blue)}
.wq-why{font-size:21px;line-height:1.45;margin-top:14px!important;max-width:54ch}
.wq-paths{margin-top:36px}
.wq-path{display:grid;grid-template-columns:150px repeat(3,1fr);gap:28px;padding:26px 28px}
.wq-good{background:var(--pale);border-radius:10px}
.wq-path h3{font-size:22px;line-height:1.2;font-weight:700;color:var(--blue)}
.wq-bad h3{color:var(--ink)}
.wq-path h4{font-size:16px;font-weight:400;line-height:1.4}
.wq-path div p{font-weight:600;line-height:1.35;margin-top:4px}
.wq-bad div p{font-weight:400}
.wq-sum{margin-top:20px;padding:26px 28px 0;border-top:2px solid var(--pale);font-size:24px;line-height:1.5}
.wq-sum input{width:6.6em;min-height:46px;padding:0 4px;border:0;border-bottom:3px solid var(--blue);border-radius:0;background:transparent;font-weight:700;color:var(--blue)}
.wq-details .wq-sum input:focus-visible{outline:none;background:var(--pale)}
.wq-sum input::placeholder{color:#6f7f98;font-weight:400}
.wq-sum strong{color:var(--blue);font-variant-numeric:tabular-nums}

.wq-list{margin-top:28px;border-bottom:1px solid #cfdfec}
.wq-list details{border-top:1px solid #cfdfec}
.wq-list summary{display:grid;grid-template-columns:44px minmax(0,1fr) minmax(0,1.5fr) 92px;gap:20px;align-items:center;min-height:68px;padding:12px 0;cursor:pointer;list-style:none}
.wq-list summary::-webkit-details-marker{display:none}
.wq-list summary:hover .wq-area{text-decoration:underline;text-underline-offset:4px}
.wq-area{font-weight:700;font-size:20px;line-height:1.25}
.wq-said{line-height:1.35}
.wq-state{font-weight:600;color:var(--blue);text-align:right}
.wq-list details>p{margin:0 0 12px 64px;max-width:62ch}
.wq-list details>p:last-child{margin-bottom:24px}
.wq-gbase{fill:none;stroke:#b9d3e6;stroke-width:1.5;stroke-dasharray:2 4;stroke-linecap:round}
.wq-gfill{fill:none;stroke:var(--blue);stroke-width:7}

.wq-close{margin-top:96px;padding:80px max(40px,calc((100cqw - 1040px)/2));background:var(--pale);display:grid;grid-template-columns:1.15fr 1fr;gap:72px;align-items:start}
.wq-close>div p{font-size:21px;line-height:1.45;margin:18px 0 28px;max-width:40ch}
.wq-details .wq-btn{background:var(--blue);color:#fff!important}
.wq-details .wq-btn:hover{background:var(--ink)}
.wq-close form{display:grid;gap:14px;position:relative}
.wq-close form h3{font-size:24px;line-height:1.2;font-weight:700}
.wq-close form h3+p{margin-top:-8px}
.wq-close form label{display:grid;gap:4px;font-weight:500}
.wq-close form input{min-height:50px;padding:0 14px;border:1.5px solid #7d9bb8;border-radius:10px;background:#fff}
.wq-hp{position:absolute!important;left:-9999px;width:1px;opacity:0}
.wq-small{font-size:16px}
.wq-sent{font-size:24px;line-height:1.35;font-weight:600}

@container (max-width:860px){
.wq-stage{grid-template-columns:minmax(0,1fr);gap:8px;align-content:start;padding:16px 20px 32px;min-height:calc(var(--vh) - 64px)}
.wq-loop svg{min-height:0;width:auto;max-width:100%;margin:0 auto;height:min(38svh,340px)}
.wq-start .wq-loop svg{height:min(30svh,250px)}
.wq-question .wq-loop svg{height:min(18.5svh,190px)}
.wq-stage h1{font-size:34px}
.wq-start .wq-lead{font-size:18px;line-height:1.4}
.wq-ask{font-size:17px}
.wq-roles{gap:8px;margin-top:8px}
.wq-roles button{min-height:54px;padding:8px 14px;font-size:17px;line-height:1.2}
.wq-question .wq-label{display:none}
.wq-label{font-size:24px}
.wq-cap{font-size:28px}
.wq-side{max-width:none}
.wq-lead{font-size:19px;margin-top:12px!important}
.wq-ask{margin-top:20px!important}
.wq-stage .wq-q{font-size:27px;margin-top:4px}
.wq-answers{margin-top:14px;gap:8px}
.wq-nav{position:sticky;bottom:0;z-index:2;margin:0 -20px;padding:10px 20px 12px;background:var(--blue)}
.wq-question .wq-stage{padding-bottom:0}
.wq-answers button{min-height:60px;padding:10px 16px;font-size:18px}
.wq-verdict{margin-top:10px!important;font-size:17px;line-height:1.35}
.wq{scroll-margin-top:64px}
.wq-sec{padding:64px 20px 0}
.wq-path{grid-template-columns:minmax(0,1fr);gap:14px;padding:22px 20px}
.wq-sum{padding:22px 0 0;font-size:21px}
.wq-list summary{grid-template-columns:44px minmax(0,1fr) auto;gap:2px 14px}
.wq-said{grid-column:2/-1;grid-row:2}
.wq-state{grid-column:3;grid-row:1}
.wq-list details>p{margin-left:58px}
.wq-close{margin-top:64px;padding:56px 20px;grid-template-columns:minmax(0,1fr);gap:48px}
}
@media (pointer:coarse){.wq-answers button{grid-template-columns:1fr}.wq-answers button span{display:none}}
@media (prefers-reduced-motion:reduce){.wq *{animation:none!important;transition:none!important}}
`

WhizQuiz.defaultProps = {
    headline: "Where does your programme drop the ball?",
    intro: "Seven questions, thirteen seconds each. Every practice you keep lays a piece of track. Every one you skip leaves a gap.",
    seconds: 13,
    preview: "start",
    bookingUrl: "https://calendar.app.google/pUiPQPAqm9zCBoPi8",
    signupUrl: "https://script.google.com/macros/s/AKfycbzH0tOC-m5jJmc1zWk7s2zopGD5drxgHaLRNd2rZVjPu2Zq9EhpnYoIjiJy5FMc8Jjx2Q/exec",
    blue: "#2B57A6",
    ball: "#FFC629",
    logo: "",
    resume: false,
}

addPropertyControls(WhizQuiz, {
    headline: { type: ControlType.String, title: "Headline", displayTextArea: true },
    intro: { type: ControlType.String, title: "Intro", displayTextArea: true },
    seconds: { type: ControlType.Number, title: "Seconds", min: 5, max: 60, step: 1, displayStepper: true },
    preview: { type: ControlType.Enum, title: "Canvas shows", options: ["start", "question", "result"], optionTitles: ["Start", "Question", "Result"], description: "Only changes what you see while editing." },
    bookingUrl: { type: ControlType.String, title: "Booking link" },
    signupUrl: { type: ControlType.String, title: "Sign-up link" },
    blue: { type: ControlType.Color, title: "Blue" },
    ball: { type: ControlType.Color, title: "Ball" },
    logo: { type: ControlType.Image, title: "Logo" },
    resume: { type: ControlType.Boolean, title: "Remember", description: "Keeps answers during a visit and lets the browser’s Back button step through the quiz." },
})
