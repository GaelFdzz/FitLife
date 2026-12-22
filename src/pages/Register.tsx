import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { signUp } from "../lib/supabaseClient"
import { toast } from "react-toastify"
import { DemoAccess } from "../components/DemoButton"
import AuthShell from "../components/AuthShell"
import { Field } from "../components/ui"

export default function RegisterPage() {
    const [formData, setFormData] = useState({
        fullName: "",
        email: "",
        age: "",
        weight: "",
        height: "",
        goal: "",
        password: "",
        confirmPassword: "",
    })
    const [error, setError] = useState("")
    const [loading, setLoading] = useState(false)
    const navigate = useNavigate()

    const handleSubmit = async (e: any) => {
        e.preventDefault()
        setLoading(true)
        setError("")

        if (formData.password !== formData.confirmPassword) {
            setError("Las contraseñas no coinciden")
            setLoading(false)
            return
        }
        if (formData.password.length < 6) {
            setError("La contraseña debe tener al menos 6 caracteres")
            setLoading(false)
            return
        }
        if (!formData.fullName || !formData.email || !formData.age || !formData.weight || !formData.height || !formData.goal || !formData.password) {
            setError("Por favor completa todos los campos")
            setLoading(false)
            return
        }

        try {
            const { data, error: supabaseError } = await signUp(
                formData.email,
                formData.password,
                {
                    fullName: formData.fullName,
                    age: formData.age,
                    weight: formData.weight,
                    height: formData.height,
                    goal: formData.goal,
                }
            )

            if (supabaseError) {
                const msg = supabaseError.message.includes("already registered")
                    ? "Este correo ya está registrado. Usa otro o inicia sesión."
                    : supabaseError.message.includes("fetch")
                        ? "El registro no está disponible ahora mismo. Puedes entrar con la cuenta demo."
                        : supabaseError.message
                setError(msg)
                toast.error(msg, { autoClose: 7000 })
                setLoading(false)
                return
            }

            if (data?.user && Array.isArray(data.user.identities) && data.user.identities.length > 0) {
                toast.success("¡Registro exitoso! Revisa tu correo para confirmar tu cuenta.", {
                    autoClose: 7000
                })
                navigate("/login")
            } else {
                setError("Este correo ya está registrado o confirmado. Inicia sesión.")
                toast.error("Este correo ya está registrado o confirmado. Inicia sesión.", {
                    autoClose: 7000
                })
            }


        } catch (err: any) {
            setError("Error inesperado: " + err.message)
            console.error("Error general en el registro:", err)
        } finally {
            setLoading(false)
        }
    }

    const handleChange = (e: any) => {
        setFormData((prev) => ({
            ...prev,
            [e.target.name]: e.target.value,
        }))
    }

    const slots = [
        { id: "fullName", label: "1", on: formData.fullName.trim().length > 1 },
        { id: "email", label: "2", on: /\S+@\S+\.\S+/.test(formData.email) },
        { id: "age", label: "3", on: !!formData.age },
        { id: "weight", label: "4", on: !!formData.weight },
        { id: "height", label: "5", on: !!formData.height },
        { id: "goal", label: "6", on: !!formData.goal },
        { id: "password", label: "7", on: formData.password.length >= 6 },
        { id: "confirm", label: "8", on: formData.password.length >= 6 && formData.password === formData.confirmPassword },
    ]

    return (
        <AuthShell title="Crea tu cuenta" lead="Ocho datos y listo. Es gratis y no pedimos tarjeta." slots={slots}
            barLabel={`${slots.filter(s => s.on).length} de 8 datos completos`}>
            <form className="space-y-4" onSubmit={handleSubmit}>
                {error && <p role="alert" className="rounded-[10px] bg-red/15 px-4 py-3 text-[#ffb3a8]">{error}</p>}
                <Field label="Nombre completo">
                    <input className="field" type="text" name="fullName" autoComplete="name" required value={formData.fullName} onChange={handleChange} />
                </Field>
                <Field label="Correo electrónico">
                    <input className="field" type="email" name="email" autoComplete="email" required value={formData.email} onChange={handleChange} placeholder="tu@correo.com" />
                </Field>
                <div className="grid grid-cols-3 gap-3">
                    <Field label="Edad"><input className="field" type="number" min={1} name="age" required value={formData.age} onChange={handleChange} /></Field>
                    <Field label="Peso (kg)"><input className="field" type="number" min={1} step="any" name="weight" required value={formData.weight} onChange={handleChange} /></Field>
                    <Field label="Altura (cm)"><input className="field" type="number" min={1} step="any" name="height" required value={formData.height} onChange={handleChange} /></Field>
                </div>
                <Field label="Objetivo principal">
                    <select className="field" name="goal" required value={formData.goal} onChange={handleChange}>
                        <option value="">Elige uno</option>
                        <option value="weight-loss">Pérdida de peso</option>
                        <option value="muscle-gain">Ganancia muscular</option>
                        <option value="maintenance">Mantenimiento</option>
                        <option value="endurance">Resistencia</option>
                    </select>
                </Field>
                <div className="grid gap-4 sm:grid-cols-2 sm:gap-3">
                    <Field label="Contraseña" hint="Mínimo 6 caracteres"><input className="field" type="password" name="password" autoComplete="new-password" required value={formData.password} onChange={handleChange} /></Field>
                    <Field label="Repite la contraseña"><input className="field" type="password" name="confirmPassword" autoComplete="new-password" required value={formData.confirmPassword} onChange={handleChange} /></Field>
                </div>
                <button type="submit" disabled={loading} className="btn btn-go mt-2 w-full">{loading ? "Creando cuenta…" : "Crear cuenta"}</button>
                <p className="text-dust">¿Ya tienes cuenta? <Link to="/login" className="link">Inicia sesión</Link></p>
            </form>
            <DemoAccess />
        </AuthShell>
    )
}
