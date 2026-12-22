import { Link } from "react-router-dom"
import { ArrowUp } from "lucide-react"
import { Logo } from "./ui"
import { reducedMotion } from "../lib/motion"

const REPO = "https://github.com/GaelFdzz/FitLife"

const columns = [
  { title: "La app", links: [["Funciones", "/#funciones"], ["Cómo es por dentro", "/#app"], ["Cómo empezar", "/#empezar"], ["Preguntas", "/#preguntas"]] },
  { title: "Tu cuenta", links: [["Crear cuenta", "/register"], ["Iniciar sesión", "/login"], ["Entrar a mi panel", "/dashboard"]] },
  { title: "Ayuda", links: [["Avisar de un problema", `${REPO}/issues`], ["Código en GitHub", REPO]] },
  { title: "Legal", links: [["Privacidad", "/privacidad"], ["Términos de uso", "/terminos"]] },
]

const linkClass = "inline-flex min-h-11 items-center text-dust underline-offset-4 transition-colors hover:text-chalk hover:underline"

/** Pie de las páginas públicas. */
export default function SiteFooter() {
  return (
    <footer className="bg-floor">
      <div className="mx-auto max-w-[1320px] px-5 pt-16 pb-8 sm:px-8 lg:pt-20">
        <div className="grid gap-x-8 gap-y-12 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,3fr)]">
          <div>
            <Link to="/" aria-label="FitLife, página principal" className="inline-block"><Logo /></Link>
            <p className="mt-5 max-w-[32ch] text-dust">Arma tu rutina, registra lo que levantas y lleva la cuenta de lo que comes. Gratis.</p>
          </div>
          <nav aria-label="Pie de página" className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-4">
            {columns.map(c => (
              <div key={c.title}>
                <h2 className="mb-2 font-bold">{c.title}</h2>
                <ul>
                  {c.links.map(([label, to]) => (
                    <li key={label}>
                      {to.startsWith("http")
                        ? <a href={to} target="_blank" rel="noreferrer" className={linkClass}>{label}</a>
                        : <Link to={to} className={linkClass}>{label}</Link>}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="mt-14 flex flex-wrap items-center justify-between gap-x-8 gap-y-4 border-t border-line pt-6 text-sm text-dust">
          <span>© 2026 FitLife</span>
          <span className="[&_a]:underline [&_a]:underline-offset-2 [&_a:hover]:text-chalk">
            Fotos: Unsplash y <a href="https://commons.wikimedia.org/wiki/File:Dumbbells_on_rack_20180112.jpg">Santeri Viinamäki</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0">CC BY-SA 4.0</a>
          </span>
          <button className="btn btn-soft" onClick={() => window.scrollTo({ top: 0, behavior: reducedMotion() ? "auto" : "smooth" })}>Volver arriba <ArrowUp /></button>
        </div>
      </div>
    </footer>
  )
}
