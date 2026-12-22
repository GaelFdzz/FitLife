import { asset } from "../../lib/asset"
import { useRef, useState } from "react"
import { Link } from "react-router-dom"
import { ArrowLeft, ArrowRight } from "lucide-react"
import { gsap, reducedMotion, useGSAP } from "../../lib/motion"
import DemoButton from "../DemoButton"
import { Arrow, Lines } from "./shared"

const sets = [
  { name: "Sentadilla", work: "4 × 8", kg: 60 },
  { name: "Prensa", work: "3 × 12", kg: 120 },
  { name: "Peso muerto", work: "3 × 10", kg: 50 },
  { name: "Zancadas", work: "3 × 10", kg: 16 },
  { name: "Talones", work: "4 × 15", kg: 40 },
]

const tips = [
  "Anota el peso de hoy y la próxima vez sabrás desde dónde subir.",
  "Registra la cena al terminarla. Mañana no recordarás cuánto arroz era.",
  "Ponle hora a tu rutina y deja que el aviso te lo recuerde.",
]

function Disc({ i, on, last, onToggle }: { i: number; on: boolean; last: boolean; onToggle: () => void }) {
  const plate = useRef<HTMLSpanElement>(null)
  const first = useRef(true)
  const s = sets[i]
  useGSAP(() => {
    const quick = first.current || reducedMotion()
    first.current = false
    if (quick) gsap.set(plate.current, { x: 0, autoAlpha: on ? 1 : 0 })
    else if (on) gsap.fromTo(plate.current, { x: 90, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.5, ease: "back.out(1.6)", overwrite: true })
    else gsap.to(plate.current, { x: 60, autoAlpha: 0, duration: 0.25, ease: "power2.in", overwrite: true })
  }, { dependencies: [on] })
  return (
    <button type="button" aria-pressed={on} aria-label={`${s.name}, ${s.work}, ${s.kg} kilos`} onClick={onToggle}
      className="relative w-11 flex-none rounded-[8px] bg-white text-sm font-bold ring-1 ring-black/25 transition-shadow ring-inset hover:ring-2 hover:ring-black"
      style={{ height: 88 - i * 9 }}>
      <span className="text-black/60">{s.kg}</span>
      <span ref={plate} className={`invisible absolute inset-0 grid place-items-center rounded-[8px] transition-colors ${last ? "bg-go text-floor" : "bg-floor text-chalk"}`}>{s.kg}</span>
    </button>
  )
}

function SessionCard() {
  const [done, setDone] = useState([true, true, false, false, false])
  const [current, setCurrent] = useState(1)
  const count = done.filter(Boolean).length
  const s = sets[current]
  return (
    <div data-card className="rounded-[24px] bg-white p-5 text-floor">
      <p className="flex items-baseline justify-between gap-3">
        <span className="font-semibold">Toca un disco</span>
        <span className="num text-sm text-black/60" aria-live="polite">{count} de {sets.length} series hechas</span>
      </p>
      <div className="relative mt-2 flex h-[92px] items-center gap-1 overflow-hidden pl-7">
        <span aria-hidden className="absolute inset-x-0 h-2.5 rounded-r bg-linear-to-b from-neutral-300 to-neutral-500" />
        <span aria-hidden className="absolute left-3 h-8 w-3 rounded-sm bg-linear-to-b from-neutral-300 to-neutral-600" />
        {sets.map((x, i) => (
          <Disc key={x.name} i={i} on={done[i]} last={i === done.lastIndexOf(true)}
            onToggle={() => { setDone(d => d.map((v, k) => (k === i ? !v : v))); setCurrent(i) }} />
        ))}
      </div>
      <p className="num mt-2 text-sm"><b>{s.name}</b> {s.work}, {s.kg} kg</p>
    </div>
  )
}

function TipsCard() {
  const [i, setI] = useState(0)
  const text = useRef<HTMLParagraphElement>(null)
  const dir = useRef(0)
  useGSAP(() => {
    if (!dir.current || reducedMotion()) return
    gsap.fromTo(text.current, { x: 40 * dir.current, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.45, overwrite: true })
  }, { dependencies: [i] })
  const go = (d: number) => { dir.current = d; setI(v => (v + d + tips.length) % tips.length) }
  const round = "grid size-11 flex-none place-items-center rounded-full bg-white/20 transition-colors hover:bg-white hover:text-floor [&_svg]:size-5"
  return (
    <div data-card className="flex flex-col justify-between gap-4 overflow-hidden rounded-[24px] bg-white/12 p-5 backdrop-blur-md">
      <p ref={text} aria-live="polite" className="text-lg leading-snug font-medium">{tips[i]}</p>
      <div className="flex items-center justify-between">
        <span className="num flex items-center gap-3 text-sm text-white/80"><img src={asset("img/fito-cabeza.webp")} width={256} height={273} alt="" className="w-9" />Consejo de Fito, {i + 1} de {tips.length}</span>
        <span className="flex gap-2">
          <button type="button" data-press className={round} onClick={() => go(-1)} aria-label="Consejo anterior"><ArrowLeft /></button>
          <button type="button" data-press className={round} onClick={() => go(1)} aria-label="Consejo siguiente"><ArrowRight /></button>
        </span>
      </div>
    </div>
  )
}

export default function Hero() {
  return (
    <section data-hero className="lp-dark relative m-2 flex min-h-[calc(100svh-16px)] flex-col justify-between overflow-hidden rounded-[32px] sm:m-3 sm:min-h-[calc(100svh-24px)]">
      <div aria-hidden className="absolute inset-x-0 -top-[4%] h-[62%] lg:-top-[16%] lg:right-[-14%] lg:h-auto lg:bottom-0">
        <div data-hero-move className="size-full">
          <img data-hero-photo src={asset("img/hero.webp")} width={2000} height={1333} alt="" fetchPriority="high" className="size-full object-cover brightness-125" />
        </div>
      </div>
      <div aria-hidden className="absolute inset-0 bg-linear-to-t from-floor from-30% to-transparent to-75% lg:from-0% lg:to-40%" />
      <div className="relative flex flex-1 flex-col justify-end px-5 pt-[34svh] sm:px-9 lg:justify-center lg:pt-24">
        <h1 className="lp-title text-[clamp(2.7rem,5.6vw,5.4rem)]"><Lines lines={["Arma tu plan.", "Carga la barra.", "Mira tu avance."]} /></h1>
        <p data-fade className="mt-5 max-w-[38ch] text-lg text-white/85">La app gratis para seguir tus entrenamientos, tus comidas y tu peso.</p>
        <div data-fade className="mt-7 flex flex-wrap gap-3">
          <Link to="/register" data-magnet className="pill pill-go">Crear cuenta gratis <Arrow /></Link>
          <DemoButton data-magnet className="pill pill-soft">Probar la demo</DemoButton>
        </div>
      </div>
      <div className="relative grid gap-3 p-3 pt-10 sm:p-5 sm:pt-10 lg:grid-cols-3 lg:gap-5">
        <SessionCard />
        <TipsCard />
        <Link to="/register" data-card data-press className="group flex min-h-40 flex-col justify-between gap-4 rounded-[24px] bg-go p-5 text-floor transition-colors hover:bg-go-hi">
          <Arrow className="self-end" />
          <span><span className="lp-title block text-3xl">Empieza hoy, es gratis</span><span className="mt-1.5 block font-medium">Sin tarjeta y sin instalar nada</span></span>
        </Link>
      </div>
    </section>
  )
}
