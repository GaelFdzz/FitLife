import { asset } from "../../lib/asset"
import { Bell, Globe, Timer, Trophy, Utensils } from "lucide-react"

const small = "glow flex min-h-40 flex-col justify-between gap-5 p-5"
const wide = "glow col-span-2 flex min-h-40 items-center gap-6 p-6 sm:p-7"
const text = "text-xl leading-snug font-medium tracking-[-0.02em]"

/** Panel negro con las funciones alrededor de la marca. */
export default function FeaturePanel() {
  return (
    <section id="funciones" className="lp-dark mx-2 scroll-mt-4 rounded-[32px] p-3 sm:mx-3 sm:p-5"
      onPointerMove={e => {
        const card = (e.target as Element).closest<HTMLElement>(".glow")
        if (!card) return
        const r = card.getBoundingClientRect()
        card.style.setProperty("--mx", `${e.clientX - r.left}px`)
        card.style.setProperty("--my", `${e.clientY - r.top}px`)
      }}>
      <h2 className="sr-only">Funciones de FitLife</h2>
      <div className="grid gap-3 sm:gap-5 lg:grid-cols-[1fr_1fr_1fr]">
        <div className="grid grid-cols-2 gap-3 sm:gap-5">
          <div data-tile className={wide}><Bell data-bell className="ico size-16 flex-none" strokeWidth={1.6} /><p className={text}>Un aviso a la hora que elijas para entrenar</p></div>
          <div data-tile className={wide}>
            <span aria-hidden className="ico flex h-16 w-16 flex-none items-end justify-between">{[36, 66, 100].map(h => <i key={h} data-level className="w-4 origin-bottom rounded-[4px] bg-current" style={{ height: `${h}%` }} />)}</span>
            <p className={text}>Ejercicios para principiante, intermedio y avanzado</p>
          </div>
          <div data-tile className={small}><span data-count="5" className="lp-title num text-7xl">5</span><p className={text}>tipos de entrenamiento</p></div>
          <div data-tile className={small}><Timer className="ico size-12" strokeWidth={1.6} /><p className={text}>Cronómetro en cada sesión</p></div>
        </div>

        <div data-tile className="relative order-first min-h-[420px] overflow-hidden rounded-[22px] lg:order-none">
          <img data-brand-photo src={asset("img/sala.webp")} width={1200} height={800} loading="lazy" alt="Sala de pesas con discos y jaulas de sentadilla" className="absolute inset-0 size-full object-cover object-[20%_50%] brightness-125" />
          <span data-brand role="img" aria-label="FitLife" className="brand-mask absolute inset-[17%_22%]" />
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-5">
          <div data-tile className={small}><Globe className="ico size-12" strokeWidth={1.6} /><p className={text}>Se abre en el navegador</p></div>
          <div data-tile className={small}><Trophy className="ico size-12" strokeWidth={1.6} /><p className={text}>Logros con puntos</p></div>
          <div data-tile className={wide}>
            <svg viewBox="0 0 64 64" aria-hidden className="ico size-16 flex-none" fill="none" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round"><path data-spark pathLength={1} strokeDasharray="1" d="M4 14 18 26l12-6 12 18 18 12" /></svg>
            <p className={text}>Gráficas de tu peso y tus medidas</p>
          </div>
          <div data-tile className={small}><Utensils className="ico size-12" strokeWidth={1.6} /><p className={text}>Macros de cada comida</p></div>
          <div data-tile className={small}><span className="lp-title num text-7xl">0</span><p className={text}>anuncios</p></div>
        </div>
      </div>
    </section>
  )
}
