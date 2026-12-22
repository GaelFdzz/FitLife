import { asset } from "../../lib/asset"
import { useEffect, useRef, useState } from "react"
import { Link } from "react-router-dom"
import { ArrowLeft, ArrowRight, Plus } from "lucide-react"
import { reducedMotion } from "../../lib/motion"
import { Arrow } from "./shared"

const zones = [
  { tag: "Fuerza", img: "curl", pos: "60% 50%", title: "Con barra, mancuernas o sin equipo", more: "Dile a la biblioteca qué equipo tienes y verás solo los ejercicios que puedes hacer." },
  { tag: "Piernas", img: "prensa", pos: "42% 50%", title: "Busca por el músculo que toca hoy", more: "Escribe «piernas» o «glúteos» y añade lo que te guste a tu plan." },
  { tag: "HIIT", img: "trineo", pos: "50% 50%", title: "Sesiones cortas para sudar", more: "Cada ejercicio dice cuántos minutos dura y cuántas calorías gasta." },
  { tag: "Brazos", img: "triceps", pos: "66% 50%", title: "Series, repeticiones y peso", more: "Apúntalo mientras entrenas. El cronómetro va contando por ti." },
]

export default function Zones() {
  const track = useRef<HTMLDivElement>(null)
  const bar = useRef<HTMLSpanElement>(null)
  const drag = useRef({ x: 0, left: 0, on: false, moved: false })
  const [active, setActive] = useState(0)
  const [open, setOpen] = useState<number | null>(null)

  useEffect(() => {
    const el = track.current
    if (!el) return
    const onScroll = () => {
      const p = el.scrollLeft / Math.max(1, el.scrollWidth - el.clientWidth)
      if (bar.current) bar.current.style.transform = `scaleX(${0.25 + p * 0.75})`
      setActive(Math.round(p * (zones.length - 1)))
    }
    onScroll()
    el.addEventListener("scroll", onScroll, { passive: true })
    return () => el.removeEventListener("scroll", onScroll)
  }, [])

  const go = (i: number) => {
    const el = track.current
    if (el) el.scrollTo({ left: ((el.scrollWidth - el.clientWidth) * i) / (zones.length - 1), behavior: reducedMotion() ? "auto" : "smooth" })
  }
  const round = "grid size-13 place-items-center rounded-full border-2 border-floor transition-colors enabled:hover:bg-go disabled:opacity-25 [&_svg]:size-6"

  return (
    <section className="mx-auto grid max-w-[1440px] gap-x-10 gap-y-10 py-20 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:py-28">
      <div className="flex flex-col items-start px-5 sm:px-10">
        <span className="lp-tag border-2 border-floor">Tu entrenador de bolsillo</span>
        <h2 data-words className="mt-10 max-w-[20ch] text-[clamp(1.75rem,2.7vw,2.6rem)] leading-[1.15] font-semibold tracking-[-0.035em] lg:mt-16">
          {"FitLife junta tu rutina, lo que comes y lo que pesas para que veas si vas avanzando.".split(" ").map((w, i) => <span key={i} data-word>{w} </span>)}
        </h2>
        <Link to="/#funciones" data-magnet className="pill pill-ink mt-9">Qué puedes hacer <Arrow className="bg-white! text-floor!" /></Link>
      </div>

      <div className="min-w-0">
        <div ref={track} tabIndex={0} role="group" aria-label="Tipos de entrenamiento"
          className="no-bar flex h-[430px] cursor-grab gap-4 overflow-x-auto px-5 select-none active:cursor-grabbing sm:px-10 lg:pl-0"
          onPointerDown={e => { if (e.pointerType === "mouse") drag.current = { x: e.clientX, left: e.currentTarget.scrollLeft, on: true, moved: false } }}
          onPointerMove={e => {
            const d = drag.current
            if (!d.on) return
            if (e.buttons === 0) { d.on = false; return }
            if (Math.abs(e.clientX - d.x) > 5) d.moved = true
            if (d.moved) e.currentTarget.scrollLeft = d.left - (e.clientX - d.x)
          }}
          onPointerUp={() => { drag.current.on = false }}
          onClickCapture={e => { if (drag.current.moved) { e.stopPropagation(); e.preventDefault(); drag.current.moved = false } }}>
          {zones.map((z, i) => (
            <article key={z.tag} data-zone data-active={i === active || undefined}
              className="zone lp-dark relative flex w-[min(78vw,350px)] flex-none flex-col justify-between overflow-hidden rounded-[26px] p-5">
              <img src={asset(`img/${z.img}.webp`)} width={1000} height={667} loading="lazy" draggable={false} alt="" className="absolute inset-0 size-full object-cover" style={{ objectPosition: z.pos }} />
              <div aria-hidden className="absolute inset-0 bg-linear-to-t from-black/90 via-black/25 to-transparent" />
              <div className="relative flex items-center justify-between">
                <span className="lp-tag bg-white text-floor">{z.tag}</span>
                <button type="button" data-press aria-expanded={open === i} aria-label={`Más sobre ${z.tag}`} onClick={() => { setOpen(open === i ? null : i); if (i !== active) go(i) }}
                  className={`grid size-11 place-items-center rounded-full transition-colors hover:bg-go hover:text-floor ${open === i ? "bg-go text-floor" : "bg-white text-floor"}`}>
                  <Plus className={`size-5 transition-transform duration-300 ${open === i ? "rotate-45" : ""}`} />
                </button>
              </div>
              <div className="relative">
                <h3 className="text-2xl leading-tight font-semibold tracking-[-0.03em]">{z.title}</h3>
                <div className="fold" data-open={open === i || undefined}><p className="text-white/85"><span className="block pt-3">{z.more}</span></p></div>
              </div>
            </article>
          ))}
        </div>
        <div className="mt-7 flex items-center gap-6 px-5 sm:px-10 lg:pl-0">
          <span aria-hidden className="h-1 flex-1 overflow-hidden rounded-full bg-black/12"><span ref={bar} className="block h-full origin-left rounded-full bg-floor" style={{ transform: "scaleX(0.25)" }} /></span>
          <button type="button" data-press className={round} disabled={active === 0} onClick={() => go(active - 1)} aria-label="Anterior"><ArrowLeft /></button>
          <button type="button" data-press className={round} disabled={active === zones.length - 1} onClick={() => go(active + 1)} aria-label="Siguiente"><ArrowRight /></button>
        </div>
      </div>
    </section>
  )
}
