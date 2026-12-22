import { useEffect, useRef, useState } from "react"
import { Link, useLocation } from "react-router-dom"
import { Barbell } from "../components/ui"
import SiteFooter from "../components/SiteFooter"
import AppTabs from "../components/landing/AppTabs"
import Faq from "../components/landing/Faq"
import FeaturePanel from "../components/landing/FeaturePanel"
import FitoPose from "../components/FitoPose"
import Hero from "../components/landing/Hero"
import LandingNav from "../components/landing/LandingNav"
import { Arrow, Lines } from "../components/landing/shared"
import Zones from "../components/landing/Zones"
import { gsap, reducedMotion, ScrollTrigger, useGSAP } from "../lib/motion"

const steps = [
  ["Crea tu cuenta", "Nombre, correo, medidas y objetivo. Sin tarjeta."],
  ["Arma tu plan", "Elige los ejercicios, las sesiones y la hora del aviso."],
  ["Entrena", "Marca cada ejercicio y guarda peso, series y notas."],
]

export default function LandinPage() {
  const root = useRef<HTMLDivElement>(null)
  // La barra del final se carga al llegar a ella
  const [loaded, setLoaded] = useState(reducedMotion)
  const { hash, key } = useLocation()
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth" })
  }, [hash, key])

  useGSAP((_, contextSafe) => {
    const mm = gsap.matchMedia()
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const at = (trigger: gsap.DOMTarget, start = "top 85%") => ({ trigger, start, once: true })

      // Portada
      gsap.timeline()
        .from("[data-hero-photo]", { scale: 1.18, autoAlpha: 0, duration: 1.8, ease: "power2.out" })
        .from("[data-hero] [data-line]", { yPercent: 115, duration: 1, ease: "power4.out", stagger: 0.1 }, 0.2)
        .from("[data-hero] [data-fade]", { y: 20, autoAlpha: 0, stagger: 0.1 }, 0.75)
        .from("[data-card]", { y: 70, autoAlpha: 0, duration: 0.8, stagger: 0.1 }, 0.8)
      gsap.to("[data-hero-move]", { yPercent: 9, ease: "none", scrollTrigger: { trigger: "[data-hero]", start: "top top", end: "bottom top", scrub: true } })

      // Titulares por líneas
      gsap.utils.toArray<HTMLElement>("h2:has([data-line])").forEach(h =>
        gsap.from(h.querySelectorAll("[data-line]"), { yPercent: 115, duration: 0.9, ease: "power4.out", stagger: 0.1, scrollTrigger: at(h) }))

      // El texto se enciende palabra a palabra mientras se baja
      gsap.from("[data-word]", { opacity: 0.18, stagger: 0.1, ease: "none", scrollTrigger: { trigger: "[data-words]", start: "top 88%", end: "bottom 70%", scrub: true } })
      gsap.from("[data-zone]", { x: 160, autoAlpha: 0, duration: 0.9, stagger: 0.1, clearProps: "transform,opacity,visibility", scrollTrigger: at("[data-zone]") })

      // Panel de funciones: entran las tarjetas y luego se mueve cada icono
      const panel = at("#funciones", "top 65%")
      gsap.from("[data-tile]", { y: 50, scale: 0.94, autoAlpha: 0, duration: 0.7, stagger: 0.06, clearProps: "transform,opacity,visibility", scrollTrigger: panel })
      gsap.fromTo("[data-brand]", { clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0% 0 0 0)", duration: 1.2, ease: "power3.inOut", delay: 0.4, scrollTrigger: panel })
      gsap.fromTo("[data-brand-photo]", { scale: 1.25 }, { scale: 1.02, ease: "none", scrollTrigger: { trigger: "#funciones", start: "top bottom", end: "bottom top", scrub: true } })
      gsap.from("[data-bell]", { keyframes: { rotation: [0, 18, -15, 10, -6, 0] }, duration: 1, delay: 0.7, transformOrigin: "50% 0%", scrollTrigger: panel })
      gsap.from("[data-level]", { scaleY: 0, duration: 0.6, stagger: 0.12, ease: "back.out(2)", delay: 0.7, scrollTrigger: panel })
      gsap.fromTo("[data-spark]", { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.2, ease: "power2.inOut", delay: 0.8, scrollTrigger: panel })
      gsap.from("[data-count]", { textContent: 0, snap: { textContent: 1 }, duration: 0.9, ease: "none", delay: 0.6, scrollTrigger: panel })

      // La app crece hasta ocupar su sitio
      gsap.from("[data-stage]", { scale: 0.86, y: 60, ease: "none", scrollTrigger: { trigger: "[data-stage]", start: "top 100%", end: "top 35%", scrub: 0.4 } })
      gsap.from("[data-peek]", { yPercent: 75, duration: 0.9, ease: "back.out(1.5)", scrollTrigger: at("[data-stage]", "top 62%") })

      // Pasos
      gsap.from("[data-steps-line]", { scaleX: 0, transformOrigin: "left", ease: "none", scrollTrigger: { trigger: "[data-steps]", start: "top 80%", end: "top 30%", scrub: 0.4 } })
      gsap.from("[data-step]", { y: 60, autoAlpha: 0, duration: 0.8, stagger: 0.14, clearProps: "transform,opacity,visibility", scrollTrigger: at("[data-steps]") })

      ScrollTrigger.create({ trigger: "[data-final]", start: "top 65%", once: true, onEnter: () => setLoaded(true) })
    })

    // Los botones principales se acercan un poco al puntero
    mm.add("(prefers-reduced-motion: no-preference) and (hover: hover)", () => {
      const offs = gsap.utils.toArray<HTMLElement>("[data-magnet]").map(el => {
        const move = contextSafe!((e: PointerEvent) => {
          const r = el.getBoundingClientRect()
          gsap.to(el, { x: (e.clientX - r.left - r.width / 2) * 0.18, y: (e.clientY - r.top - r.height / 2) * 0.28, duration: 0.3 })
        })
        const leave = contextSafe!(() => { gsap.to(el, { x: 0, y: 0, duration: 0.6, ease: "elastic.out(1, 0.5)" }) })
        el.addEventListener("pointermove", move)
        el.addEventListener("pointerleave", leave)
        return () => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave) }
      })
      return () => offs.forEach(off => off())
    })
  }, { scope: root })

  return (
    <div ref={root} className="lp overflow-x-clip pb-px">
      <LandingNav />
      <main>
        <Hero />
        <Zones />
        <FeaturePanel />
        <AppTabs />

        <section id="empezar" className="mx-auto max-w-[1440px] scroll-mt-8 px-5 pt-24 sm:px-10 lg:pt-32">
          <h2 className="lp-title text-[clamp(2.3rem,4.6vw,4.2rem)]"><Lines lines={["Empiezas en tres pasos"]} /></h2>
          <div data-steps className="relative mt-12">
            <span aria-hidden className="absolute inset-x-0 top-0 hidden h-1 rounded-full bg-black/10 md:block"><span data-steps-line className="block h-full rounded-full bg-floor" /></span>
            <ol className="grid gap-4 md:grid-cols-3 md:pt-8">
              {steps.map(([t, d], i) => (
                <li key={t} data-step className={`group relative flex min-h-72 flex-col justify-between gap-10 overflow-hidden rounded-[26px] p-7 transition-colors duration-300 ${i === 2 ? "lp-dark bg-[#1c1c1c]!" : "bg-[#f1f1f1] hover:bg-go"}`}>
                  {i === 2 && <span className="absolute top-6 right-6"><FitoPose pose="barra" className="w-44 lg:w-52" /></span>}
                  <span className="lp-title num text-7xl transition-transform duration-500 ease-out group-hover:-translate-y-1">{i + 1}</span>
                  <div><h3 className="text-2xl font-semibold tracking-[-0.03em]">{t}</h3><p className="mt-2 max-w-[32ch] text-lg opacity-75">{d}</p></div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <Faq />

        <section data-final className="mx-2 overflow-hidden rounded-[32px] bg-go pt-14 pb-10 sm:mx-3 lg:pt-20">
          <div className="flex flex-wrap items-end justify-between gap-8 px-5 sm:px-10">
            <h2 className="lp-title text-[clamp(2.8rem,8.5vw,8rem)]"><Lines lines={["Pon el", "primer disco."]} /></h2>
            <Link to="/register" data-magnet className="pill pill-ink">Crear cuenta gratis <Arrow className="bg-go! text-floor!" /></Link>
          </div>
          <Barbell className="final-bar mt-8" height={230} label="Barra con tres discos"
            slots={["25", "20", "15"].map(kg => ({ id: kg, label: kg, on: loaded }))} />
        </section>
      </main>
      <div className="lp-dark m-2 overflow-hidden rounded-[32px] sm:m-3"><SiteFooter /></div>
    </div>
  )
}
