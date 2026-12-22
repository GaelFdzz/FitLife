import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { toast } from "react-toastify"
import { signIn } from "../lib/supabaseClient"
import { DEMO_EMAIL, DEMO_PASSWORD } from "../lib/demo"

/** Entra con la cuenta demo en un clic. */
export default function DemoButton({ className, children, ...rest }: React.ComponentProps<"button">) {
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()
  const start = async () => {
    setBusy(true)
    const { error } = await signIn(DEMO_EMAIL, DEMO_PASSWORD)
    setBusy(false)
    if (error) return toast.error("No pudimos abrir la demo. Inténtalo de nuevo.")
    toast.success("Estás en la cuenta demo. Tus cambios solo se guardan en este navegador.")
    navigate("/dashboard")
  }
  return <button type="button" {...rest} className={className} disabled={busy} onClick={start}>{children}</button>
}

/** Bloque para las pantallas de acceso y registro. */
export function DemoAccess() {
  return (
    <div className="mt-8 border-t border-line pt-6">
      <DemoButton className="btn btn-soft w-full">Entrar con la cuenta demo</DemoButton>
      <p className="mt-3 text-sm text-dust">Sin registro y con datos de ejemplo. También puedes escribir <b className="text-chalk">{DEMO_EMAIL}</b> y la contraseña <b className="text-chalk">{DEMO_PASSWORD}</b>.</p>
    </div>
  )
}
