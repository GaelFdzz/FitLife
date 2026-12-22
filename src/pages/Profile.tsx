import { useEffect, useRef, useState } from "react"
import { Pencil } from "lucide-react"
import { toast } from "react-toastify"
import { getCurrentUser, supabase } from "../lib/supabaseClient"
import { Count, Field, Loading, PageHeader, Segmented, Toggle, formatNumber } from "../components/ui"
import { gsap, reducedMotion, useGSAP } from "../lib/motion"

type Tab = "personal" | "fitness" | "preferences"
type Value = string | number

interface PersonalData { name: string; email: string; age: Value; location: string; phone: string; gender: string; avatar: string }
interface FitnessData { weight: Value; height: Value; goal: string; activityLevel: string; targetWeight: Value; bodyFat: Value }

type Input<T> = { key: keyof T & string; label: string; type?: string; step?: string; options?: [string, string][]; autoComplete?: string; locked?: boolean }

const goalOptions: [string, string][] = [["weight-loss", "Pérdida de peso"], ["muscle-gain", "Ganancia muscular"], ["maintenance", "Mantenimiento"], ["endurance", "Resistencia"]]
const activityOptions: [string, string][] = [["sedentary", "Sedentario"], ["light", "Ligero"], ["moderate", "Moderado"], ["active", "Activo"], ["very-active", "Muy activo"]]

const personalInputs: Input<PersonalData>[] = [
    { key: "name", label: "Nombre completo", autoComplete: "name" },
    { key: "email", label: "Correo electrónico", type: "email", autoComplete: "email", locked: true },
    { key: "phone", label: "Teléfono", type: "tel", autoComplete: "tel" },
    { key: "age", label: "Edad", type: "number" },
    { key: "location", label: "Ubicación" },
    { key: "gender", label: "Género", options: [["male", "Masculino"], ["female", "Femenino"], ["other", "Otro"]] },
]
const fitnessInputs: Input<FitnessData>[] = [
    { key: "weight", label: "Peso actual (kg)", type: "number", step: "0.1" },
    { key: "targetWeight", label: "Peso objetivo (kg)", type: "number", step: "0.1" },
    { key: "height", label: "Altura (cm)", type: "number", step: "any" },
    { key: "bodyFat", label: "Grasa corporal (%)", type: "number", step: "0.1" },
    { key: "goal", label: "Objetivo principal", options: goalOptions },
    { key: "activityLevel", label: "Nivel de actividad", options: activityOptions },
]

/** Formulario que se lee hasta que pulsas Editar. */
function EditableForm<T extends { [K in keyof T]: Value }>({ title, data, inputs, onSave }: {
    title: string; data: T; inputs: Input<T>[]; onSave: (d: T) => Promise<boolean>
}) {
    const [form, setForm] = useState(data)
    const [editing, setEditing] = useState(false)
    const [saving, setSaving] = useState(false)
    const ref = useRef<HTMLFormElement>(null)
    useGSAP(() => {
        if (editing && !reducedMotion()) gsap.from("[data-actions]", { y: 14, autoAlpha: 0, duration: 0.3 })
    }, { dependencies: [editing], scope: ref })

    return (
        <form ref={ref} className="panel" onSubmit={async e => {
            e.preventDefault()
            setSaving(true)
            if (await onSave(form)) setEditing(false)
            setSaving(false)
        }}>
            <div className="mb-5 flex min-h-[46px] items-center justify-between gap-4">
                <h2 className="text-xl font-bold">{title}</h2>
                {!editing && <button type="button" className="btn btn-soft" onClick={() => setEditing(true)}><Pencil /> Editar</button>}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
                {inputs.map(i => (
                    <Field key={i.key} label={i.label}>
                        {i.options ? (
                            <select className="field" disabled={!editing} value={String(form[i.key])} onChange={e => setForm({ ...form, [i.key]: e.target.value })}>
                                <option value="">Sin definir</option>
                                {i.options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                            </select>
                        ) : (
                            <input className="field" type={i.type ?? "text"} step={i.step} autoComplete={i.autoComplete} disabled={!editing || i.locked} value={form[i.key]} placeholder={editing ? "" : "Sin definir"}
                                onChange={e => setForm({ ...form, [i.key]: i.type === "number" && e.target.value !== "" ? parseFloat(e.target.value) : e.target.value })} />
                        )}
                    </Field>
                ))}
            </div>
            {editing && (
                <div data-actions className="mt-6 flex flex-wrap gap-3">
                    <button type="submit" disabled={saving} className="btn btn-go">{saving ? "Guardando…" : "Guardar cambios"}</button>
                    <button type="button" className="btn btn-soft" onClick={() => { setForm(data); setEditing(false) }}>Cancelar</button>
                </div>
            )}
        </form>
    )
}

// Datos sin columna en la tabla profiles: se guardan en este dispositivo
const localKey = (userId: string) => `fitlife-profile-${userId}`
const readLocal = (userId: string) => {
    try {
        return JSON.parse(localStorage.getItem(localKey(userId)) ?? "{}")
    } catch {
        return {}
    }
}
const saveLocal = (userId: string, data: object) =>
    localStorage.setItem(localKey(userId), JSON.stringify({ ...readLocal(userId), ...data }))

const saveProfile = async (columns: object, local: object) => {
    const user = await getCurrentUser()
    if (!user) return false
    const { data, error } = await supabase.from("profiles").update(columns).eq("id", user.id).select()
    if (error || !data?.length) {
        console.error("Error guardando el perfil:", error)
        toast.error("No se pudo guardar. Inténtalo de nuevo.", { autoClose: 5000 })
        return false
    }
    saveLocal(user.id, local)
    return true
}
const orNull = (v: Value) => (v === "" ? null : v)

const BMI_MIN = 15
const BMI_MAX = 40
const bmiZones = [
    { to: 18.5, label: "Bajo peso", color: "var(--color-line)" },
    { to: 25, label: "Peso normal", color: "var(--color-go)" },
    { to: 30, label: "Sobrepeso", color: "var(--color-iron)" },
    { to: BMI_MAX, label: "Obesidad", color: "var(--color-steel)" },
]

function Bmi({ weight, height }: { weight: Value; height: Value }) {
    const marker = useRef<HTMLDivElement>(null)
    const bmi = Number(weight) > 0 && Number(height) > 0 ? Number(weight) / (Number(height) / 100) ** 2 : null
    const pos = bmi === null ? 0 : ((Math.min(Math.max(bmi, BMI_MIN), BMI_MAX) - BMI_MIN) / (BMI_MAX - BMI_MIN)) * 100
    useGSAP(() => {
        gsap.to(marker.current, { left: `${pos}%`, duration: reducedMotion() ? 0 : 1, ease: "back.out(1.4)" })
    }, { dependencies: [pos] })
    if (bmi === null) return <p className="text-dust">Añade tu peso y tu altura para calcular tu IMC.</p>
    const zone = bmiZones.find(z => bmi < z.to) ?? bmiZones[3]
    return (
        <section aria-label="Índice de masa corporal">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                <p className="stamp text-6xl"><Count value={bmi} decimals={1} /></p>
                <p className="text-right"><span className="block text-dust">Índice de masa corporal</span><b>{zone.label}</b></p>
            </div>
            <div className="relative pt-3">
                <div aria-hidden className="flex gap-1">
                    {bmiZones.map((z, i) => <span key={z.label} className="h-4 rounded" style={{ background: z.color, flexGrow: z.to - (i ? bmiZones[i - 1].to : BMI_MIN), flexBasis: 0 }} />)}
                </div>
                <div ref={marker} aria-hidden className="absolute top-0 h-10 w-1.5 -translate-x-1/2 rounded-full bg-chalk" style={{ left: 0 }} />
            </div>
        </section>
    )
}

interface PreferencesData {
    language: string
    timezone: string
    units: string
    theme: string
    notifications: Record<"workoutReminders" | "mealReminders" | "achievements" | "weeklyReports" | "marketing", boolean>
    privacy: { profileVisibility: string; dataSharing: boolean; analytics: boolean }
}

function Preferences({ preferences, onUpdate }: { preferences: PreferencesData; onUpdate: (data: PreferencesData) => void }) {
    const [form, setForm] = useState(preferences)
    const select = (key: "language" | "timezone" | "units" | "theme", label: string, options: [string, string][]) => (
        <Field label={label}>
            <select className="field" value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })}>
                {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
        </Field>
    )
    const notify = (key: keyof PreferencesData["notifications"], label: string, hint: string) => (
        <Toggle label={label} hint={hint} checked={form.notifications[key]} onChange={v => setForm({ ...form, notifications: { ...form.notifications, [key]: v } })} />
    )
    const privacy = (key: "dataSharing" | "analytics", label: string, hint: string) => (
        <Toggle label={label} hint={hint} checked={form.privacy[key]} onChange={v => setForm({ ...form, privacy: { ...form.privacy, [key]: v } })} />
    )
    return (
        <div className="panel space-y-9">
            <section>
                <h2 className="mb-4 text-xl font-bold">General</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                    {select("language", "Idioma", [["es", "Español"], ["en", "English"], ["pt", "Português"]])}
                    {select("timezone", "Zona horaria", [["America/Mexico_City", "Ciudad de México (GMT-6)"], ["America/New_York", "Nueva York (GMT-5)"], ["Europe/Madrid", "Madrid (GMT+1)"]])}
                    {select("units", "Unidades", [["metric", "Métrico (kg, cm)"], ["imperial", "Imperial (lb, in)"]])}
                    {select("theme", "Tema", [["dark", "Oscuro"], ["light", "Claro"], ["system", "Sistema"]])}
                </div>
            </section>
            <section>
                <h2 className="mb-1 text-xl font-bold">Avisos</h2>
                {notify("workoutReminders", "Entrenamientos", "Cuando sea hora de entrenar")}
                {notify("mealReminders", "Comidas", "Para registrar lo que comes")}
                {notify("achievements", "Logros", "Cuando consigas uno nuevo")}
                {notify("weeklyReports", "Resumen semanal", "Tu progreso de cada semana")}
                {notify("marketing", "Novedades de FitLife", "Funciones nuevas y promociones")}
            </section>
            <section>
                <h2 className="mb-1 text-xl font-bold">Privacidad</h2>
                {privacy("dataSharing", "Compartir con entrenadores", "Pueden ver tu progreso")}
                {privacy("analytics", "Datos de uso anónimos", "Nos ayudan a mejorar la app")}
                <div className="pt-3 sm:max-w-[300px]">
                    <Field label="Quién ve mi perfil">
                        <select className="field" value={form.privacy.profileVisibility} onChange={e => setForm({ ...form, privacy: { ...form.privacy, profileVisibility: e.target.value } })}>
                            <option value="public">Todos</option>
                            <option value="friends">Solo amigos</option>
                            <option value="private">Solo yo</option>
                        </select>
                    </Field>
                </div>
            </section>
            <button className="btn btn-go" onClick={() => onUpdate(form)}>Guardar preferencias</button>
        </div>
    )
}

export default function Profile() {
    const [activeTab, setActiveTab] = useState<Tab>("personal")
    const [userData, setUserData] = useState<PersonalData | null>(null)
    const [fitnessData, setFitnessData] = useState<FitnessData | null>(null)
    const [preferencesData, setPreferencesData] = useState({
        language: "es",
        timezone: "America/Mexico_City",
        units: "metric",
        theme: "dark",
        notifications: {
            workoutReminders: true,
            mealReminders: true,
            achievements: true,
            weeklyReports: true,
            marketing: false,
        },
        privacy: {
            profileVisibility: "friends",
            dataSharing: true,
            analytics: true,
        },
    })
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        async function fetchProfile() {
            setLoading(true)
            const user = await getCurrentUser()
            if (!user) {
                toast.error("No se encontró el usuario autenticado.", { autoClose: 4000 })
                setLoading(false)
                return
            }
            const { data, error } = await supabase
                .from("profiles")
                .select("*")
                .eq("id", user.id)
                .single()
            if (error || !data) {
                toast.error("No se pudo cargar el perfil.", { autoClose: 4000 })
                setLoading(false)
                return
            }
            const local = readLocal(user.id)
            if (local.preferences) setPreferencesData(local.preferences)
            setUserData({
                name: data.full_name || "",
                email: user.email || "",
                age: data.age || "",
                location: local.location ?? "",
                phone: local.phone ?? "",
                gender: local.gender ?? "",
                avatar: data.avatar_url || "",
            })
            setFitnessData({
                weight: data.weight_kg || "",
                height: data.height_cm || "",
                goal: data.goal || "",
                activityLevel: local.activityLevel ?? "",
                targetWeight: local.targetWeight ?? "",
                bodyFat: local.bodyFat ?? "",
            })
            setLoading(false)
        }
        fetchProfile()
    }, [])

    const handleUpdatePersonalInfo = async (data: PersonalData) => {
        const { location, phone, gender } = data
        if (!(await saveProfile({ full_name: data.name, age: orNull(data.age) }, { location, phone, gender }))) return false
        setUserData(data)
        toast.success("Datos personales guardados", { autoClose: 3000 })
        return true
    }

    const handleUpdateFitnessMetrics = async (data: FitnessData) => {
        const { activityLevel, targetWeight, bodyFat } = data
        const columns = { weight_kg: orNull(data.weight), height_cm: orNull(data.height), goal: data.goal || null }
        if (!(await saveProfile(columns, { activityLevel, targetWeight, bodyFat }))) return false
        setFitnessData(data)
        toast.success("Medidas guardadas", { autoClose: 3000 })
        return true
    }

    const handleUpdatePreferences = async (data: typeof preferencesData) => {
        const user = await getCurrentUser()
        if (!user) return
        saveLocal(user.id, { preferences: data })
        setPreferencesData(data)
        toast.success("Preferencias guardadas en este dispositivo", { autoClose: 3000 })
    }

    if (loading) return <Loading label="Cargando tu perfil" />

    const goal = goalOptions.find(([v]) => v === fitnessData?.goal)?.[1] ?? fitnessData?.goal
    const summary = [
        ["Objetivo", goal || "Sin definir"],
        ["Peso", fitnessData?.weight ? `${formatNumber(Number(fitnessData.weight), 1)} kg` : "Sin definir"],
        ["Altura", fitnessData?.height ? `${formatNumber(Number(fitnessData.height))} cm` : "Sin definir"],
    ]

    return (
        <div className="space-y-9">
            <div className="flex flex-wrap items-center gap-x-7 gap-y-5">
                <span aria-hidden className="stamp relative grid size-28 flex-none place-items-center rounded-full bg-go text-5xl text-floor">
                    <span className="absolute inset-[7%] rounded-full border-2 border-current opacity-25" />
                    {userData?.name?.charAt(0).toUpperCase() || "?"}
                </span>
                <div className="min-w-0 flex-1"><PageHeader title={userData?.name || "Mi perfil"} lead={userData?.email} /></div>
            </div>

            <dl className="flex flex-wrap gap-x-12 gap-y-5">
                {summary.map(([k, v]) => <div key={k}><dt className="text-dust">{k}</dt><dd className="num text-xl font-bold">{v}</dd></div>)}
            </dl>

            <Segmented label="Sección del perfil" value={activeTab} onChange={setActiveTab}
                options={[{ value: "personal", label: "Personal" }, { value: "fitness", label: "Medidas" }, { value: "preferences", label: "Preferencias" }]} />

            {activeTab !== "preferences" && !userData && <p className="text-dust">No pudimos cargar tus datos. Recarga la página para intentarlo de nuevo.</p>}
            {activeTab === "personal" && userData && <EditableForm title="Datos personales" data={userData} inputs={personalInputs} onSave={handleUpdatePersonalInfo} />}
            {activeTab === "fitness" && fitnessData && (
                <div className="grid items-start gap-8 xl:grid-cols-[minmax(0,1fr)_340px]">
                    <EditableForm title="Medidas y objetivo" data={fitnessData} inputs={fitnessInputs} onSave={handleUpdateFitnessMetrics} />
                    <Bmi weight={fitnessData.weight} height={fitnessData.height} />
                </div>
            )}
            {activeTab === "preferences" && <Preferences preferences={preferencesData} onUpdate={handleUpdatePreferences} />}
        </div>
    )
}
