import { useState } from "react"
import { toast } from "react-toastify"
import { Field, PageHeader, Toggle } from "../components/ui"

const STORAGE_KEY = "fitlife-settings"

const defaults = {
  workoutReminders: true,
  achievementNotifications: true,
  nutritionReminders: true,
  weeklyReports: false,
  emailNotifications: true,
  pushNotifications: true,
  profileVisibility: "friends",
  shareProgress: true,
  shareWorkouts: false,
  theme: "dark",
  language: "es",
  units: "metric",
  startOfWeek: "monday",
}
type SettingsState = typeof defaults
type BoolKey = { [K in keyof SettingsState]: SettingsState[K] extends boolean ? K : never }[keyof SettingsState]
type TextKey = Exclude<keyof SettingsState, BoolKey>

const load = (): SettingsState => {
  try {
    return { ...defaults, ...JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}") }
  } catch {
    return defaults
  }
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-x-12 gap-y-3 border-t border-line pt-7 lg:grid-cols-[240px_minmax(0,620px)]">
      <h2 className="text-xl font-bold">{title}</h2>
      <div>{children}</div>
    </section>
  )
}

export default function Settings() {
  const [saved, setSaved] = useState(load)
  const [settings, setSettings] = useState(saved)
  const dirty = JSON.stringify(saved) !== JSON.stringify(settings)

  const handleSave = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
    setSaved(settings)
    toast.success("Configuración guardada en este dispositivo", { autoClose: 3000 })
  }

  const toggle = (key: BoolKey, label: string, hint: string) => (
    <Toggle label={label} hint={hint} checked={settings[key]} onChange={v => setSettings(p => ({ ...p, [key]: v }))} />
  )
  const select = (key: TextKey, label: string, options: [string, string][]) => (
    <Field label={label}>
      <select className="field" value={settings[key]} onChange={e => setSettings(p => ({ ...p, [key]: e.target.value }))}>
        {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </Field>
  )

  return (
    <div className="space-y-9">
      <PageHeader title="Configuración" />

      <Group title="Avisos">
        {toggle("workoutReminders", "Entrenamientos", "A la hora que pusiste en tu plan")}
        {toggle("achievementNotifications", "Logros", "Cuando consigas uno nuevo")}
        {toggle("nutritionReminders", "Comidas", "Para que no se te pase registrarlas")}
        {toggle("weeklyReports", "Resumen semanal", "Tu progreso de los últimos siete días")}
      </Group>

      <Group title="Privacidad">
        {toggle("shareProgress", "Compartir mi progreso", "Otros pueden ver tu peso y tus medidas")}
        {toggle("shareWorkouts", "Compartir mis entrenamientos", "Otros pueden ver tus rutinas")}
        <div className="pt-3 sm:max-w-[300px]">
          {select("profileVisibility", "Quién ve mi perfil", [["public", "Todos"], ["friends", "Solo amigos"], ["private", "Solo yo"]])}
        </div>
      </Group>

      <Group title="Preferencias">
        <div className="grid gap-4 sm:grid-cols-2">
          {select("theme", "Tema", [["dark", "Oscuro"], ["light", "Claro"], ["auto", "Automático"]])}
          {select("language", "Idioma", [["es", "Español"], ["en", "English"], ["fr", "Français"]])}
          {select("units", "Unidades", [["metric", "Métrico (kg, cm)"], ["imperial", "Imperial (lb, ft)"]])}
          {select("startOfWeek", "La semana empieza en", [["monday", "Lunes"], ["sunday", "Domingo"]])}
        </div>
      </Group>

      <div className="flex justify-end border-t border-line pt-6">
        <button onClick={handleSave} disabled={!dirty} className="btn btn-go">{dirty ? "Guardar cambios" : "Todo guardado"}</button>
      </div>
    </div>
  )
}
