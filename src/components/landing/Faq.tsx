import { useState } from "react"
import { Plus } from "lucide-react"
import Fito from "../Fito"
import { Lines } from "./shared"

const questions = [
  ["¿Cuánto cuesta?", "Nada. Creas la cuenta y usas la app sin pagar y sin poner una tarjeta."],
  ["¿Necesito ir a un gimnasio?", "No. La biblioteca se filtra por equipo y puedes ver solo los ejercicios que se hacen sin nada."],
  ["¿Funciona en el teléfono?", "Sí. Se abre en el navegador del teléfono o de la computadora, sin instalar nada."],
  ["¿Qué datos me piden?", "Nombre, correo, edad, peso, altura y objetivo. Puedes cambiarlos después en tu perfil."],
]

const phrases = ["Soy Fito. ¿Qué quieres saber?", "¿Otra serie? Venga, te cuento.", "Hoy toca pierna. Mañana, también.", "El primer disco es el que más cuesta."]

export default function Faq() {
  const [open, setOpen] = useState<number | null>(0)
  const [cheer, setCheer] = useState(0)
  const [phrase, setPhrase] = useState(0)
  return (
    <section id="preguntas" className="mx-auto grid max-w-[1440px] scroll-mt-8 gap-x-14 gap-y-10 px-5 py-24 sm:px-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] lg:py-32">
      <div>
        <h2 className="lp-title text-[clamp(2.3rem,4.6vw,4.2rem)]"><Lines lines={["Antes de", "empezar"]} /></h2>
        <div className="mt-8 flex max-w-[470px] flex-col items-start">
          <p aria-live="polite" className="fito-says">{phrases[phrase]}</p>
          <button type="button" aria-label="Saludar a Fito" onClick={() => { setCheer(c => c + 1); setPhrase(p => (p + 1) % phrases.length) }} className="mt-8 w-[min(62vw,250px)] rounded-[32px] lg:w-[min(27vw,360px)]">
            <Fito cheer={cheer} className="w-full" />
          </button>
        </div>
      </div>
      <div className="space-y-3">
        {questions.map(([q, a], i) => {
          const on = open === i
          return (
            <div key={q} className={`rounded-[22px] transition-colors duration-300 ${on ? "bg-floor text-white" : "bg-[#f1f1f1] hover:bg-[#e6e6e6]"}`}>
              <h3>
                <button type="button" aria-expanded={on} aria-controls={`r-${i}`} onClick={() => { setOpen(on ? null : i); if (!on) setCheer(c => c + 1) }} className="flex min-h-18 w-full items-center justify-between gap-6 px-6 py-3 text-left text-xl font-semibold tracking-[-0.02em]">
                  {q}
                  <span aria-hidden className={`grid size-10 flex-none place-items-center rounded-full transition-[background-color,color,rotate] duration-300 ${on ? "rotate-45 bg-go text-floor" : "bg-white"}`}><Plus className="size-5" /></span>
                </button>
              </h3>
              <div id={`r-${i}`} className="fold" data-open={on || undefined}><div><p className="max-w-[56ch] px-6 pb-6 text-lg text-white/80">{a}</p></div></div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
