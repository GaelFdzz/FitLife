import { asset } from "../../lib/asset"
import { useLayoutEffect, useRef, useState } from "react"
import Fito from "../Fito"
import { Meter } from "../ui"
import { gsap, reducedMotion, useGSAP } from "../../lib/motion"
import { Lines } from "./shared"

const tabs = [
  { id: "entrena", label: "Entrena", text: "Abres la app, ves qué toca hoy y vas marcando cada ejercicio." },
  { id: "come", label: "Come", text: "Buscas el alimento, lo añades y los macros se suman solos." },
  { id: "avanza", label: "Avanza", text: "Anotas tu peso y la línea te dice cuánto falta para la meta." },
] as const
type Tab = (typeof tabs)[number]["id"]

const macros = [["Proteína", 96, 150, "var(--color-go)"], ["Carbohidratos", 182, 275, "#fff"], ["Grasas", 48, 73, "var(--color-iron)"]] as const

function Scene({ tab }: { tab: Tab }) {
  if (tab === "entrena") return (
    <>
      <img data-in src={asset("img/app-inicio.webp")} width={2160} height={1350} loading="lazy" alt="Inicio de FitLife en la computadora: la semana en la barra y la rutina de hoy"
        className="absolute top-[12%] left-[5%] hidden w-[78%] rounded-[16px] ring-1 ring-white/15 sm:block" />
      <img data-in src={asset("img/app-sesion-movil.webp")} width={780} height={1688} loading="lazy" alt="Sesión en el teléfono: peso muerto rumano, series, repeticiones y cronómetro"
        className="absolute top-[8%] left-1/2 w-[250px] -translate-x-1/2 rounded-[34px] border-[6px] border-black ring-2 ring-white/20 sm:top-[16%] sm:right-[5%] sm:left-auto sm:w-[clamp(210px,23%,290px)] sm:translate-x-0" />
    </>
  )
  if (tab === "come") return (
    <>
      <img src={asset("img/comida.webp")} width={1000} height={750} loading="lazy" alt="Plato hondo con carne, verduras y frijoles" className="absolute inset-0 size-full object-cover" />
      <div data-in className="absolute inset-x-4 bottom-4 rounded-[24px] bg-black/75 p-6 backdrop-blur-lg sm:inset-x-auto sm:bottom-10 sm:left-10 sm:w-[370px]">
        <p className="lp-title num text-6xl">1.640</p>
        <p className="mb-6 text-white/80">de 2.200 kcal</p>
        <div className="space-y-4">
          {macros.map(([name, now, goal, color]) => (
            <div key={name}>
              <p className="mb-1.5 flex justify-between font-medium"><span>{name}</span><span className="num">{now} / {goal} g</span></p>
              <Meter value={(now / goal) * 100} label={name} color={color} track="rgb(255 255 255 / 0.16)" />
            </div>
          ))}
        </div>
      </div>
    </>
  )
  return (
    <div className="absolute inset-0 flex flex-col justify-between p-6 sm:p-12">
      <div data-in className="flex flex-wrap items-end justify-between gap-4">
        <p className="lp-title num text-[clamp(3.6rem,9vw,8rem)]">75,2 <span className="text-[0.4em]">kg</span></p>
        <p className="num text-right text-lg text-white/80">Meta: 75 kg<br />2,8 kg menos en ocho semanas</p>
      </div>
      <svg viewBox="0 0 600 220" className="w-full overflow-visible" preserveAspectRatio="none" style={{ height: "52%" }} role="img" aria-label="Gráfica de ejemplo: el peso baja de 78 a 75,2 kilos en ocho semanas">
        <line x1="0" x2="600" y1="212" y2="212" stroke="#fff" strokeOpacity=".5" strokeWidth="2" strokeDasharray="3 9" vectorEffect="non-scaling-stroke" />
        <path data-curve d="M0 14C60 24 80 48 130 56S210 82 260 94s80 44 130 56 90 8 210 48" fill="none" stroke="var(--color-go)" strokeWidth="8" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
  )
}

export default function AppTabs() {
  const [tab, setTab] = useState<Tab>("entrena")
  const list = useRef<HTMLDivElement>(null)
  const pill = useRef<HTMLSpanElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const first = useRef(true)

  useLayoutEffect(() => {
    const root = list.current
    if (!root) return
    const place = (animate: boolean) => {
      const el = root.querySelector<HTMLElement>("[aria-selected=true]")
      if (el) gsap.to(pill.current, { x: el.offsetLeft, width: el.offsetWidth, duration: animate && !reducedMotion() ? 0.5 : 0, ease: "power3.out", overwrite: true })
    }
    place(!first.current)
    const ro = new ResizeObserver(() => place(false))
    ro.observe(root)
    return () => ro.disconnect()
  }, [tab])

  useGSAP(() => {
    if (first.current || reducedMotion()) { first.current = false; return }
    gsap.fromTo(stage.current, { clipPath: "inset(6% 4% 6% 4% round 32px)" }, { clipPath: "inset(0% 0% 0% 0% round 28px)", duration: 0.7, clearProps: "clipPath" })
    gsap.from("[data-in]", { y: 60, autoAlpha: 0, duration: 0.7, stagger: 0.1 })
    if (tab === "avanza") gsap.fromTo("[data-curve]", { clipPath: "inset(-20% 100% -20% 0)" }, { clipPath: "inset(-20% -5% -20% 0)", duration: 1.3, ease: "power2.inOut" })
  }, { dependencies: [tab], scope: stage })

  const onKey = (e: React.KeyboardEvent) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0
    if (!step) return
    e.preventDefault()
    const next = tabs[(tabs.findIndex(t => t.id === tab) + step + tabs.length) % tabs.length].id
    setTab(next)
    document.getElementById(`tab-${next}`)?.focus()
  }

  return (
    <section id="app" className="scroll-mt-4 px-2 pt-24 sm:px-3 lg:pt-32">
      <div className="px-3 text-center">
        <h2 className="lp-title text-[clamp(2.3rem,5vw,4.5rem)]"><Lines lines={[<span className="text-black/50">Para quien quiere</span>, "entrenar con un plan."]} /></h2>
        <div ref={list} role="tablist" aria-label="Partes de la app" onKeyDown={onKey} className="relative mx-auto mt-10 flex w-fit rounded-full bg-[#ededed] p-1.5">
          <span ref={pill} aria-hidden className="absolute inset-y-1.5 left-0 rounded-full bg-go" />
          {tabs.map(t => (
            <button key={t.id} id={`tab-${t.id}`} role="tab" type="button" aria-selected={t.id === tab} aria-controls="escena" tabIndex={t.id === tab ? 0 : -1} onClick={() => setTab(t.id)}
              className={`relative min-h-12 rounded-full px-5 font-semibold transition-colors sm:px-8 ${t.id === tab ? "" : "text-black/65 hover:text-black"}`}>{t.label}</button>
          ))}
        </div>
        <p className="mx-auto mt-6 min-h-14 max-w-[46ch] text-lg text-black/70">{tabs.find(t => t.id === tab)?.text}</p>
      </div>
      <div data-stage className="relative mx-auto mt-24 max-w-[1380px] sm:mt-6">
        {/* Fito se asoma por detrás de la app */}
        <div aria-hidden className="absolute right-[7%] bottom-full h-[81px] w-[168px] overflow-hidden sm:h-[131px] sm:w-[270px]">
          <div data-peek><Fito cheer={tabs.findIndex(t => t.id === tab)} className="w-full" /></div>
        </div>
        <div ref={stage} id="escena" role="tabpanel" aria-labelledby={`tab-${tab}`} className="lp-dark relative h-[600px] overflow-hidden rounded-[32px] bg-[#1c1c1c]! lg:h-[680px]">
          <Scene key={tab} tab={tab} />
        </div>
      </div>
    </section>
  )
}
