import { useRef } from "react"
import { gsap, reducedMotion, useGSAP } from "../../lib/motion"

// Discos de hierro, más claros hacia la punta; el último que se puso va en el verde de marca.
const iron = (i: number, n: number) =>
  `color-mix(in srgb, var(--color-chalk) ${n > 1 ? Math.round((i / (n - 1)) * 75) : 0}%, var(--color-iron))`

export interface BarSlot {
  id: string
  label: string
  on: boolean
  title?: string
}

/** Progreso como una barra que se carga: cada paso completado mete un disco. */
export default function Barbell({ slots, height = 200, label, className = "" }: {
  slots: BarSlot[]
  height?: number
  label: string
  className?: string
}) {
  const root = useRef<HTMLDivElement>(null)
  const key = slots.map(s => `${s.id}:${s.on ? 1 : 0}`).join("|")

  useGSAP(() => {
    const el = root.current
    if (!el) return
    const plate = (id: string) => el.querySelector<HTMLElement>(`[data-plate="${CSS.escape(id)}"]`)
    // El propio disco dice si está puesto: así no se desincroniza al montar dos veces
    const loaded = (p: HTMLElement) => p.style.visibility !== "hidden" && !p.dataset.leaving
    const pick = (on: boolean) => slots.filter(s => s.on === on).map(s => plate(s.id)).filter(p => p !== null).filter(p => loaded(p) !== on)
    const added = pick(true)
    const removed = pick(false)
    if (!added.length && !removed.length) return
    gsap.killTweensOf([...added, ...removed])
    added.forEach(p => delete p.dataset.leaving)

    if (reducedMotion()) {
      if (added.length) gsap.set(added, { autoAlpha: 1, x: 0 })
      if (removed.length) gsap.set(removed, { autoAlpha: 0 })
      return
    }
    if (added.length) {
      const each = added.length > 1 ? 0.11 : 0
      gsap.timeline({ defaults: { overwrite: "auto" } })
        .fromTo(added, { x: 180, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.42, ease: "power3.in", stagger: each })
        // golpe contra el tope: la barra acusa el peso
        .fromTo(el, { y: 0 }, { keyframes: { y: [0, 7, -3, 1, 0] }, duration: 0.45, ease: "power1.out" }, ">-0.02")
        .fromTo(added, { scaleX: 1 }, { keyframes: { scaleX: [1, 0.84, 1.05, 1] }, duration: 0.35 }, "<")
    }
    if (removed.length) {
      removed.forEach(p => { p.dataset.leaving = "1" })
      gsap.to(removed, { x: 120, autoAlpha: 0, duration: 0.3, ease: "power2.in", onComplete: () => removed.forEach(p => delete p.dataset.leaving) })
    }
  }, { dependencies: [key], scope: root })

  const last = slots.map(s => s.on).lastIndexOf(true)
  const step = slots.length > 1 ? 50 / (slots.length - 1) : 0
  return (
    <div
      ref={root}
      role="img"
      aria-label={label}
      className={`bar ${className}`}
      style={{ "--bar-h": `${height}px` } as React.CSSProperties}
    >
      <div className="bar-steel" />
      <div className="bar-collar" />
      <div className="bar-slots">
        {slots.map((s, i) => {
          return (
            <div key={s.id} className="bar-slot" title={s.title} style={{ height: `${100 - i * step}%` }}>
              <span className="bar-ghost">{s.label}</span>
              <span className="bar-plate" data-plate={s.id} data-last={i === last || undefined}
                style={{ background: i === last ? "var(--color-go)" : iron(i, slots.length), color: "var(--color-floor)", visibility: "hidden" }}>
                {s.label}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
