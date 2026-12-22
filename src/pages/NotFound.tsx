import { Link } from "react-router-dom"
import { FitoState } from "../components/FitoPose"
import { Logo } from "../components/ui"

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="px-5 py-5 sm:px-8"><Link to="/" aria-label="FitLife, página principal" className="inline-flex min-h-11 items-center"><Logo /></Link></header>
      <main className="grid flex-1 place-items-center pb-20">
        <FitoState as="h1" pose="confundido" title="Fito no encuentra esta página" action={<Link to="/" className="btn btn-go">Volver al inicio</Link>}>
          Puede que el enlace esté mal escrito o que la página ya no exista.
        </FitoState>
      </main>
    </div>
  )
}
