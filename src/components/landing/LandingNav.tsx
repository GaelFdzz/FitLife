import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { Logo } from "../ui"

const sections = [["Funciones", "/#funciones"], ["La app", "/#app"], ["Cómo empezar", "/#empezar"], ["Preguntas", "/#preguntas"]]

/** Menú que se esconde al bajar y vuelve al subir. */
export default function LandingNav() {
  const [state, setState] = useState({ solid: false, hidden: false })
  useEffect(() => {
    let last = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      if (Math.abs(y - last) < 6) return
      const next = { solid: y > 60, hidden: y > last && y > 400 }
      last = y
      setState(s => (s.solid === next.solid && s.hidden === next.hidden ? s : next))
    }
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  return (
    <header className="lp-nav" data-solid={state.solid || undefined} data-hidden={state.hidden || undefined}>
      <div className="flex items-center justify-between gap-4 py-3 pr-3 pl-5 sm:pl-8">
        <Link to="/" aria-label="FitLife, página principal" className="inline-flex min-h-11 items-center"><Logo /></Link>
        <nav aria-label="Secciones" className="hidden items-center gap-8 lg:flex">
          {sections.map(([label, to]) => <Link key={to} to={to} className="lp-link">{label}</Link>)}
        </nav>
        <nav aria-label="Cuenta" className="flex items-center gap-3 sm:gap-6">
          <Link to="/login" className="lp-link">Iniciar sesión</Link>
          <Link to="/register" className="pill hidden min-h-11 bg-chalk text-floor hover:bg-go sm:inline-flex">Crear cuenta</Link>
        </nav>
      </div>
    </header>
  )
}
