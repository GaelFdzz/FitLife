import { useRef, useState } from "react"
import { Eye, EyeOff } from "lucide-react"
import { signIn } from "../lib/supabaseClient"
import { Link, useNavigate } from "react-router-dom"
import { toast } from "react-toastify"
import { DemoAccess } from "../components/DemoButton"
import AuthShell from "../components/AuthShell"
import { Field } from "../components/ui"
import { gsap, reducedMotion } from "../lib/motion"

export default function LoginPage() {
  const [formData, setFormData] = useState({ email: "", password: "" })
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const form = useRef<HTMLFormElement>(null)
  const navigate = useNavigate()

  const fail = (message: string) => {
    setError(message)
    if (!reducedMotion()) gsap.fromTo(form.current, { x: 0 }, { keyframes: { x: [0, -9, 8, -5, 3, 0] }, duration: 0.4, clearProps: "transform" })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")
    try {
      const { data, error: supabaseError } = await signIn(formData.email, formData.password)
      if (supabaseError) {
        fail(supabaseError.message.includes("Invalid login")
          ? "El correo o la contraseña no coinciden. Revísalos e inténtalo de nuevo."
          : "No pudimos iniciar sesión. Comprueba tu conexión e inténtalo de nuevo.")
        console.error("Error de Supabase durante el inicio de sesión:", supabaseError)
      } else if (data.user) {
        toast.success("Sesión iniciada", { autoClose: 3500 })
        navigate("/dashboard")
      }
    } catch (err) {
      fail("No pudimos iniciar sesión. Comprueba tu conexión e inténtalo de nuevo.")
      console.error("Error general en el inicio de sesión:", err)
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) =>
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }))

  const slots = [
    { id: "email", label: "1", on: /\S+@\S+\.\S+/.test(formData.email) },
    { id: "password", label: "2", on: formData.password.length >= 6 },
  ]

  return (
    <AuthShell title="Vuelve a la barra" lead="Inicia sesión para seguir con tu plan." slots={slots}
      barLabel={`${slots.filter(s => s.on).length} de 2 datos completos`}>
      <form ref={form} className="space-y-5" onSubmit={handleSubmit}>
        {error && <p role="alert" className="rounded-[10px] bg-red/15 px-4 py-3 text-[#ffb3a8]">{error}</p>}
        <Field label="Correo electrónico">
          <input className="field" type="email" name="email" autoComplete="email" required value={formData.email} onChange={handleChange} placeholder="tu@correo.com" />
        </Field>
        <div className="relative">
          <Field label="Contraseña">
            <input className="field pr-14" type={showPassword ? "text" : "password"} name="password" autoComplete="current-password" required value={formData.password} onChange={handleChange} />
          </Field>
          <button type="button" className="icon-btn absolute right-0.5 bottom-0.5" onClick={() => setShowPassword(v => !v)} aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}>
            {showPassword ? <EyeOff /> : <Eye />}
          </button>
        </div>
        <button type="submit" disabled={loading} className="btn btn-go w-full">{loading ? "Iniciando sesión…" : "Iniciar sesión"}</button>
        <p className="text-dust">¿No tienes cuenta? <Link to="/register" className="link">Crea una gratis</Link></p>
      </form>
      <DemoAccess />
    </AuthShell>
  )
}
