import type { SupabaseClient } from "@supabase/supabase-js"

/**
 * Cuenta de demostración. Vive entera en el navegador de cada visitante: no toca Supabase,
 * así que nadie ve los cambios de otra persona y los datos vuelven a su estado inicial en cada acceso.
 */
export const DEMO_EMAIL = "demo@fitlife.com"
export const DEMO_PASSWORD = "password"

type Row = Record<string, unknown>
type Db = Record<string, Row[]>
type AuthCallback = (event: string, session: { user: typeof demoUser } | null) => void

const STORAGE_KEY = "fitlife-demo"
const USER_ID = "demo-user"
const demoUser = {
  id: USER_ID,
  email: DEMO_EMAIL,
  user_metadata: { full_name: "Alex Rivera", age: 29, weight: 75.2, height: 176, goal: "weight-loss" },
}

const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
const daysFromNow = (days: number, hour = 18) => {
  const d = new Date()
  d.setDate(d.getDate() + days)
  d.setHours(hour, 30, 0, 0)
  return d.toISOString()
}

// id, nombre, músculo, dificultad, descripción, cómo se hace
const exercises: [string, string, string, string, string, string][] = [
  ["sentadilla", "Sentadilla con barra", "Piernas", "Intermedio", "El básico para ganar fuerza en todo el tren inferior.", "Pies al ancho de los hombros. Baja con la espalda neutra hasta que el muslo quede paralelo al suelo y sube empujando con todo el pie."],
  ["prensa", "Prensa de piernas", "Piernas", "Principiante", "Trabaja cuádriceps y glúteos con la espalda apoyada.", "Baja la plataforma hasta formar 90 grados con las rodillas y empuja sin bloquearlas arriba."],
  ["rumano", "Peso muerto rumano", "Isquiotibiales", "Intermedio", "Fortalece la parte posterior de la pierna y la zona lumbar.", "Lleva la cadera hacia atrás con las rodillas casi rectas y la barra pegada a las piernas. Sube apretando los glúteos."],
  ["zancadas", "Zancadas con mancuernas", "Glúteos", "Principiante", "Mejora el equilibrio y corrige diferencias entre piernas.", "Da un paso largo, baja la rodilla de atrás hasta casi tocar el suelo y vuelve. Alterna las piernas."],
  ["talones", "Elevación de talones", "Pantorrillas", "Principiante", "Aísla los gemelos.", "Sube todo lo que puedas, aguanta un segundo arriba y baja despacio."],
  ["plancha", "Plancha", "Core", "Principiante", "Estabilidad para el abdomen y la espalda.", "Apoya los antebrazos y mantén el cuerpo en línea recta sin hundir la cadera."],
  ["banca", "Press de banca", "Pecho", "Intermedio", "El básico para el pecho, los hombros y el tríceps.", "Baja la barra al centro del pecho con los codos a 45 grados y empuja hasta estirar los brazos."],
  ["remo", "Remo con mancuerna", "Espalda", "Principiante", "Da grosor a la espalda y equilibra los empujes.", "Con una mano apoyada en el banco, lleva el codo hacia la cadera y baja controlando."],
  ["militar", "Press militar", "Hombros", "Intermedio", "Fuerza por encima de la cabeza.", "Aprieta el abdomen y empuja la barra desde los hombros hasta estirar los brazos."],
  ["dominadas", "Dominadas", "Espalda", "Avanzado", "Tu propio peso contra la gravedad.", "Cuelga con los brazos estirados y sube hasta pasar la barbilla sobre la barra, sin balancearte."],
  ["curl", "Curl de bíceps", "Bíceps", "Principiante", "Aísla el bíceps.", "Pega los codos al cuerpo y sube las mancuernas sin mover los hombros."],
  ["triceps", "Extensión de tríceps en polea", "Tríceps", "Principiante", "Aísla el tríceps con tensión constante.", "Con los codos fijos, baja la cuerda hasta estirar los brazos y ábrela al final."],
  ["cinta", "Carrera en cinta", "Cardio", "Principiante", "Resistencia a ritmo constante.", "Mantén un ritmo que te deje hablar en frases cortas."],
  ["burpees", "Burpees", "Cuerpo completo", "Avanzado", "Sube las pulsaciones con todo el cuerpo.", "Baja a plancha, haz una flexión, recoge las piernas y salta."],
  ["trineo", "Empuje de trineo", "Cuerpo completo", "Avanzado", "Potencia de piernas y capacidad de trabajo.", "Inclina el cuerpo, brazos firmes, y empuja con pasos cortos y rápidos."],
  ["escalador", "Escaladores", "Core", "Intermedio", "Abdomen y cardio a la vez.", "En posición de plancha, lleva las rodillas al pecho alternando a buen ritmo."],
]

// ejercicio, series, repeticiones, minutos, kilos
type Work = [string, number | null, number | null, number | null, number | null]
const plans: { row: Row; work: Work[]; history: number[] }[] = [
  {
    row: { id: "demo-plan-piernas", plan_name: "Piernas fuertes", goal: "Ganar fuerza", difficulty: "Intermedio", is_active: true, start_date: -44, end_date: 40, total_sessions: 24, estimated_calories: 450, notification_time: "18:30:00" },
    work: [["sentadilla", 4, 8, null, 80], ["prensa", 3, 12, null, 140], ["rumano", 3, 10, null, 60], ["zancadas", 3, 10, null, 16], ["talones", 4, 15, null, 40], ["plancha", 3, null, 1, null]],
    history: [2, 5, 8, 11, 14, 17, 20, 23, 27, 30, 33, 37, 40, 43],
  },
  {
    row: { id: "demo-plan-cardio", plan_name: "Cardio de 20 minutos", goal: "Mejorar resistencia", difficulty: "Avanzado", is_active: false, start_date: 6, end_date: 48, total_sessions: 12, estimated_calories: 280, notification_time: "07:00:00" },
    work: [["cinta", null, null, 10, null], ["burpees", 3, 12, null, null], ["escalador", 3, 20, null, null], ["trineo", 4, 6, null, 60]],
    history: [],
  },
  {
    row: { id: "demo-plan-torso", plan_name: "Torso para empezar", goal: "Tonificar", difficulty: "Principiante", is_active: false, start_date: -85, end_date: -47, total_sessions: 9, estimated_calories: 320, notification_time: null },
    work: [["banca", 4, 8, null, 70], ["remo", 3, 12, null, 24], ["militar", 3, 10, null, 35], ["curl", 3, 12, null, 12], ["triceps", 3, 12, null, 20]],
    history: [48, 52, 56, 60, 64, 68, 72, 77, 82],
  },
]

function seed(): Db {
  const db: Db = {
    profiles: [{ id: USER_ID, full_name: "Alex Rivera", age: 29, weight_kg: 75.2, height_cm: 176, goal: "weight-loss", avatar_url: null, created_at: daysFromNow(-90) }],
    exercises: exercises.map(([id, name, muscle_group, difficulty, description, instructions]) => ({ id, name, muscle_group, difficulty, description, instructions })),
    exercise_plans: [], plan_exercises: [], workout_sessions: [], user_exercise_logs: [], notifications: [],
  }
  for (const { row, work, history } of plans) {
    const start = row.start_date as number
    db.exercise_plans.push({
      ...row, user_id: USER_ID, completed_sessions: history.length, created_at: daysFromNow(Math.min(start, -1)),
      start_date: daysFromNow(start).slice(0, 10), end_date: daysFromNow(row.end_date as number).slice(0, 10),
    })
    work.forEach(([exercise_id, sets, reps, duration_minutes, weight_kg], i) =>
      db.plan_exercises.push({ id: `${row.id}-${i}`, plan_id: row.id, exercise_id, sets, reps, duration_minutes, weight_kg, order_in_plan: i + 1 }))
    history.forEach((ago, i) => {
      const n = history.length - i
      db.workout_sessions.push({
        id: `${row.id}-s${n}`, user_id: USER_ID, plan_id: row.id, session_number: n, status: "completed",
        total_exercises: work.length, exercises_completed: work.length,
        created_at: daysFromNow(-ago), date_started: daysFromNow(-ago), date_completed: daysFromNow(-ago, 19),
      })
      // El peso sube 2,5 kg cada tres sesiones hasta llegar al actual
      work.forEach(([exercise_id, sets, reps, minutes, kg], k) => db.user_exercise_logs.push({
        id: `${row.id}-l${n}-${k}`, user_id: USER_ID, exercise_id, plan_id: row.id, date_completed: daysFromNow(-ago, 19),
        sets_completed: sets, reps_completed: reps, duration_minutes_completed: minutes,
        weight_kg_used: kg && Math.max(kg / 2, kg - Math.floor(i / 3) * 2.5), notes: "",
      }))
    })
  }
  return db
}

const load = (): Db | null => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null")
  } catch {
    return null
  }
}
let db = load()
const store = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Sin almacenamiento, la demo sigue en memoria hasta recargar
  }
}

const listeners = new Set<AuthCallback>()

function enter() {
  db = seed()
  store(STORAGE_KEY, db)
  // Los datos del perfil que la app guarda en el dispositivo
  store(`fitlife-profile-${USER_ID}`, { location: "Ciudad de México", phone: "+52 55 0000 0000", gender: "male", activityLevel: "active", targetWeight: 75, bodyFat: 17.5 })
  listeners.forEach(cb => cb("SIGNED_IN", { user: demoUser }))
}

function leave() {
  db = null
  localStorage.removeItem(STORAGE_KEY)
  localStorage.removeItem(`fitlife-profile-${USER_ID}`)
}

/** Lo que la app usa de las consultas de Supabase, sobre los datos de la demo. */
class Query {
  private action: "select" | "insert" | "update" | "delete" = "select"
  private values: Row[] = []
  private filters: ((r: Row) => boolean)[] = []
  private columns = ""
  private sort?: { by: string; asc: boolean }
  private max = Infinity
  private one: "single" | "maybe" | null = null
  private db: Db
  private table: string

  constructor(db: Db, table: string) {
    this.db = db
    this.table = table
  }

  select(columns = "*") { this.columns = columns; return this }
  insert(rows: Row | Row[]) { this.action = "insert"; this.values = [rows].flat(); return this }
  update(row: Row) { this.action = "update"; this.values = [row]; return this }
  delete() { this.action = "delete"; return this }
  eq(key: string, value: unknown) { this.filters.push(r => r[key] === value); return this }
  gte(key: string, value: string) { this.filters.push(r => String(r[key]) >= value); return this }
  lte(key: string, value: string) { this.filters.push(r => String(r[key]) <= value); return this }
  order(by: string, { ascending = true } = {}) { this.sort = { by, asc: ascending }; return this }
  limit(n: number) { this.max = n; return this }
  single() { this.one = "single"; return this }
  maybeSingle() { this.one = "maybe"; return this }

  private join(row: Row): Row {
    const out = { ...row }
    if (/\bexercises\s*\(/.test(this.columns)) out.exercises = this.db.exercises.find(e => e.id === row.exercise_id) ?? null
    if (/\bexercise_plans\s*\(/.test(this.columns)) out.exercise_plans = this.db.exercise_plans.find(p => p.id === row.plan_id) ?? null
    return out
  }

  private run() {
    const all = (this.db[this.table] ??= [])
    let rows: Row[]
    if (this.action === "insert") {
      rows = this.values.map(v => ({ id: newId(), created_at: new Date().toISOString(), ...v }))
      all.push(...rows)
    } else {
      rows = all.filter(r => this.filters.every(f => f(r)))
      if (this.action === "update") rows.forEach(r => Object.assign(r, this.values[0]))
      if (this.action === "delete") this.db[this.table] = all.filter(r => !rows.includes(r))
    }
    if (this.action !== "select") store(STORAGE_KEY, this.db)

    const count = rows.length
    if (this.sort) {
      const { by, asc } = this.sort
      rows = [...rows].sort((a, b) => {
        const [x, y] = [a[by], b[by]] as (string | number)[]
        return (x < y ? -1 : x > y ? 1 : 0) * (asc ? 1 : -1)
      })
    }
    const data = rows.slice(0, this.max).map(r => this.join(r))
    if (!this.one) return { data, count, error: null }
    const missing = !data.length && this.one === "single"
    return { data: data[0] ?? null, count, error: missing ? { code: "PGRST116", message: "No rows found" } : null }
  }

  then<T>(done: (result: ReturnType<Query["run"]>) => T, fail?: (e: unknown) => T) {
    return Promise.resolve().then(() => this.run()).then(done, fail)
  }
}

/** Devuelve el cliente de Supabase con la cuenta demo resuelta en el navegador. */
export function withDemo(real: SupabaseClient): SupabaseClient {
  const auth = {
    getUser: () => db ? Promise.resolve({ data: { user: demoUser }, error: null }) : real.auth.getUser(),
    signInWithPassword: async (credentials: { email: string; password: string }) => {
      if (credentials.email.trim().toLowerCase() !== DEMO_EMAIL) {
        if (db) leave()
        return real.auth.signInWithPassword(credentials)
      }
      if (credentials.password !== DEMO_PASSWORD) return { data: { user: null, session: null }, error: { message: "Invalid login credentials" } }
      enter()
      return { data: { user: demoUser, session: null }, error: null }
    },
    signUp: async (credentials: Parameters<typeof real.auth.signUp>[0]) =>
      "email" in credentials && credentials.email?.trim().toLowerCase() === DEMO_EMAIL
        ? { data: { user: null, session: null }, error: { message: "User already registered" } }
        : real.auth.signUp(credentials),
    signOut: async () => {
      if (!db) return real.auth.signOut()
      leave()
      return { error: null }
    },
    onAuthStateChange: (callback: AuthCallback) => {
      // Mientras la demo está abierta, los avisos de la sesión real no la cierran
      const { data } = real.auth.onAuthStateChange((event, session) => {
        if (!db) callback(event, session as Parameters<AuthCallback>[1])
      })
      listeners.add(callback)
      return { data: { subscription: { unsubscribe: () => { listeners.delete(callback); data.subscription.unsubscribe() } } } }
    },
  }
  return {
    auth,
    from: (table: string) => db ? new Query(db, table) : real.from(table),
    rpc: async (name: string, args: Row) => {
      if (!db) return real.rpc(name, args)
      const session = db.workout_sessions.find(s => s.id === args.session_id)
      if (name === "increment_session_exercises" && session) {
        session.exercises_completed = Number(session.exercises_completed ?? 0) + 1
        store(STORAGE_KEY, db)
      }
      return { data: null, error: null }
    },
  } as unknown as SupabaseClient
}
