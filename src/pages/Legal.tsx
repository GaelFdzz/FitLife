import { useEffect } from "react"
import { Link } from "react-router-dom"
import { ArrowLeft } from "lucide-react"
import SiteFooter from "../components/SiteFooter"
import { Logo } from "../components/ui"

type Section = [title: string, text: string]

const privacy: Section[] = [
  ["Qué datos guardamos", "Al crear la cuenta pedimos nombre, correo, edad, peso, altura y objetivo. Mientras usas la app guardamos también tus planes, tus sesiones y los ejercicios que registras."],
  ["Para qué los usamos", "Para abrir tu cuenta, mostrarte tus planes y calcular tu avance. FitLife no tiene anuncios."],
  ["Dónde se guardan", "En Supabase, el servicio de base de datos e inicio de sesión que usa la app. Tus ajustes y algunos datos del perfil se quedan en el navegador en el que los escribes."],
  ["Cómo cambiarlos o borrarlos", "Puedes editar tus datos desde tu perfil y borrar tus planes desde la página de planes. La app todavía no tiene un botón para eliminar la cuenta; pídelo desde la página de avisos de GitHub, sin escribir ahí datos personales, porque es pública."],
]

const terms: Section[] = [
  ["Uso de la app", "FitLife es gratis. Eres responsable de lo que registras y de mantener tu contraseña en privado."],
  ["Tu salud", "Los planes, las calorías y los macros son una ayuda para organizarte y no sustituyen a un médico, un nutriólogo o un entrenador. Si tienes una lesión o una enfermedad, consulta antes de empezar. Si sientes dolor, detente."],
  ["Disponibilidad", "FitLife es un proyecto en desarrollo. Puede cambiar, fallar o dejar de estar disponible, así que guarda aparte lo que no quieras perder."],
  ["Cambios", "Si estos términos cambian, la versión nueva aparecerá en esta página."],
]

function LegalPage({ title, sections }: { title: string; sections: Section[] }) {
  useEffect(() => { window.scrollTo(0, 0) }, [title])
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="mx-auto flex w-full max-w-[1320px] items-center justify-between gap-4 px-5 py-5 sm:px-8">
        <Link to="/" aria-label="FitLife, página principal"><Logo /></Link>
        <Link to="/" className="btn px-3 text-dust hover:text-chalk"><ArrowLeft /> Volver al inicio</Link>
      </header>
      <main className="mx-auto w-full max-w-[1320px] flex-1 px-5 pt-12 pb-24 sm:px-8">
        <h1 className="stamp text-[clamp(2.4rem,6vw,4.6rem)]">{title}</h1>
        <div className="mt-14 divide-y divide-line border-y border-line">
          {sections.map(([t, d]) => (
            <section key={t} className="grid gap-x-10 gap-y-3 py-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
              <h2 className="text-xl font-bold">{t}</h2>
              <p className="max-w-[65ch] text-lg text-dust">{d}</p>
            </section>
          ))}
        </div>
      </main>
      <div className="border-t border-line"><SiteFooter /></div>
    </div>
  )
}

export const Privacy = () => <LegalPage title="Privacidad" sections={privacy} />
export const Terms = () => <LegalPage title="Términos de uso" sections={terms} />
