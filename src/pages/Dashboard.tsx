import { Link } from "react-router-dom"
import { ArrowRight, Apple, BookOpen, Plus, TrendingUp } from "lucide-react"
import FitoGreeting from "../components/FitoGreeting"
import { useAuth } from "../context/AuthContext"
import { Barbell, Count, Meter, PageHeader, formatNumber } from "../components/ui"

const stats = [
    { title: "Calorías quemadas", value: 2869, target: 3000, unit: "kcal", decimals: 0 },
    { title: "Ejercicios completados", value: 24, target: 30, unit: "", decimals: 0 },
    { title: "Tiempo activo", value: 4.2, target: 5, unit: "h", decimals: 1 },
    { title: "Logros", value: 2, target: 6, unit: "", decimals: 0 },
]

const quickActions = [
    { title: "Registrar comida", href: "/dashboard/nutrition", icon: Apple },
    { title: "Crear un plan", href: "/dashboard/exercise-plans?nuevo=1", icon: Plus },
    { title: "Buscar ejercicios", href: "/dashboard/exercise-library", icon: BookOpen },
    { title: "Ver mi progreso", href: "/dashboard/progress", icon: TrendingUp },
]

// Semana de ejemplo: nunca marca un día que aún no ha llegado
const today = (new Date().getDay() + 6) % 7
const week = [
    { day: "Lunes", short: "L", rest: false },
    { day: "Martes", short: "M", rest: false },
    { day: "Miércoles", short: "X", rest: false },
    { day: "Jueves", short: "J", rest: true },
    { day: "Viernes", short: "V", rest: false },
    { day: "Sábado", short: "S", rest: false },
    { day: "Domingo", short: "D", rest: true },
].map((d, i) => ({ ...d, completed: !d.rest && i < Math.max(today, 1) }))

export default function Dashboard() {
    const { user } = useAuth()
    const firstName = String(user?.user_metadata?.full_name ?? "").trim().split(/\s+/)[0]
    const done = week.filter(d => d.completed).length
    const phrases = [`Vas ${done} de ${week.length}. ¡A por otro disco!`, "Hoy no hace falta récord, solo ir.", "¿Ya bebiste agua?"]

    return (
        <div className="space-y-10">
            <PageHeader title={firstName ? `Hola, ${firstName}` : "Hola de nuevo"} lead={`Llevas ${done} de 7 días esta semana. Cada día que entrenas pone un disco.`}>
                <FitoGreeting phrases={phrases} className="flex flex-row-reverse items-center gap-5 xl:hidden" bubble="fito-side" />
            </PageHeader>

            <section aria-label="Tu semana" className="relative -mx-4 sm:-mx-6 lg:mx-0">
                {/* Fito, de pie en la punta de la barra */}
                <FitoGreeting phrases={phrases} className="absolute right-[1%] bottom-[calc(50%+5px)] z-10 hidden flex-col items-end xl:flex" bubble="fito-end" />
                <Barbell height={230} label={`${done} de 7 días completados esta semana`}
                    slots={week.map(d => ({ id: d.day, label: d.short, on: d.completed, title: d.day }))} />
            </section>

            <div className="grid gap-4 lg:grid-cols-12">
                <Link to="/dashboard/exercise-plans" data-press className="group flex min-h-56 flex-col justify-between rounded-[16px] bg-go p-6 text-floor transition-colors hover:bg-go-hi sm:p-8 lg:col-span-5">
                    <span className="font-semibold">Tu rutina de hoy te espera</span>
                    <span className="flex items-end justify-between gap-4">
                        <span className="stamp text-[clamp(2.2rem,4vw,3.25rem)]">Empezar a entrenar</span>
                        <ArrowRight className="mb-1 size-9 flex-none transition-transform duration-300 group-hover:translate-x-1.5" />
                    </span>
                </Link>
                <ul className="panel grid content-center py-3! sm:grid-cols-2 sm:gap-x-6 lg:col-span-7">
                    {quickActions.map(({ title, href, icon: Icon }) => (
                        <li key={title}>
                            <Link to={href} data-press className="group flex min-h-20 items-center gap-4 rounded-[12px] font-semibold">
                                <span className="grid size-11 flex-none place-items-center rounded-full bg-mat-2 transition-colors group-hover:bg-chalk group-hover:text-floor"><Icon className="size-5" /></span>
                                {title}
                            </Link>
                        </li>
                    ))}
                </ul>
            </div>

            <section>
                <h2 className="mb-6 text-xl font-bold">Tus números</h2>
                <dl className="grid gap-x-10 gap-y-9 sm:grid-cols-2 xl:grid-cols-4">
                    {stats.map(s => (
                        <div key={s.title} className="flex flex-col">
                            <dt className="order-2 mt-1 mb-4 text-dust">{s.title}</dt>
                            <dd className="order-1 flex items-baseline gap-2">
                                <span className="stamp text-[2.6rem]"><Count value={s.value} decimals={s.decimals} /></span>
                                <span className="num text-dust">/ {formatNumber(s.target)} {s.unit}</span>
                            </dd>
                            <dd className="order-3"><Meter value={(s.value / s.target) * 100} label={s.title} /></dd>
                        </div>
                    ))}
                </dl>
            </section>
        </div>
    )
}
