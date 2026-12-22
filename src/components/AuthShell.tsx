import { asset } from "../lib/asset"
import { useRef } from "react"
import { Link } from "react-router-dom"
import Fito from "./Fito"
import { Barbell, Logo } from "./ui"
import type { BarSlot } from "./ui/Barbell"
import { gsap, reducedMotion, useGSAP } from "../lib/motion"

/** Acceso y registro: el formulario a un lado y, al otro, la barra que se carga con cada dato. */
export default function AuthShell({ title, lead, slots, barLabel, children }: {
  title: string; lead: string; slots: BarSlot[]; barLabel: string; children: React.ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)
  useGSAP(() => {
    if (reducedMotion()) return
    gsap.from("[data-photo]", { scale: 1.08, duration: 1.6, ease: "power2.out" })
    gsap.from("[data-line]", { yPercent: 105, duration: 0.8, ease: "power4.out" })
  }, { scope: ref })

  return (
    <div ref={ref} className="grid min-h-dvh lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <div className="flex flex-col px-5 py-6 sm:px-10 lg:px-14">
        <Link to="/" className="self-start" aria-label="FitLife, página principal"><Logo /></Link>
        <main className="mx-auto my-auto w-full max-w-[520px] py-10">
          <h1 className="stamp overflow-hidden pb-1 text-[clamp(2.1rem,5vw,3.25rem)]"><span data-line className="block">{title}</span></h1>
          <p className="mt-3 mb-8 text-dust">{lead}</p>
          {children}
        </main>
      </div>
      <aside className="relative hidden overflow-hidden bg-mat lg:block">
        <img data-photo src={asset("img/mancuernas.jpg")} alt="" className="absolute inset-0 size-full object-cover opacity-45 grayscale" />
        <div className="absolute inset-x-0 bottom-0 bg-floor py-8">
          {/* Fito celebra cada dato completo */}
          <Fito cheer={slots.filter(s => s.on).length} className="absolute right-[8%] bottom-full w-[min(46%,300px)]" />
          <Barbell slots={slots} height={220} label={barLabel} />
        </div>
      </aside>
    </div>
  )
}
