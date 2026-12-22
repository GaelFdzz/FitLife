import { FitoState } from "../components/FitoPose"
import { useState } from "react"
import { Link } from "react-router-dom"
import { ArrowRight, Search } from "lucide-react"
import { Level, Modal, PageHeader, Segmented, useFlipList } from "../components/ui"

interface Exercise {
    id: string
    name: string
    description: string
    duration: number
    difficulty: "Principiante" | "Intermedio" | "Avanzado"
    category: string
    targetMuscles: string[]
    calories: number
    equipment: string
}

const exercises: Exercise[] = [
    {
        id: "1",
        name: "Flexiones de Pecho",
        description: "Ejercicio básico para fortalecer pecho, hombros y tríceps",
        duration: 15,
        difficulty: "Principiante",
        category: "Fuerza",
        targetMuscles: ["Pecho", "Tríceps", "Hombros"],
        calories: 120,
        equipment: "Sin equipo",
    },
    {
        id: "2",
        name: "Sentadillas",
        description: "Ejercicio fundamental para piernas y glúteos",
        duration: 20,
        difficulty: "Principiante",
        category: "Fuerza",
        targetMuscles: ["Piernas", "Glúteos"],
        calories: 150,
        equipment: "Sin equipo",
    },
    {
        id: "3",
        name: "Burpees",
        description: "Ejercicio de cuerpo completo de alta intensidad",
        duration: 10,
        difficulty: "Avanzado",
        category: "HIIT",
        targetMuscles: ["Core", "Piernas", "Pecho", "Hombros"],
        calories: 200,
        equipment: "Sin equipo",
    },
    {
        id: "4",
        name: "Plancha",
        description: "Fortalece el core y mejora la estabilidad",
        duration: 5,
        difficulty: "Intermedio",
        category: "Core",
        targetMuscles: ["Abdomen", "Core"],
        calories: 80,
        equipment: "Sin equipo",
    },
    {
        id: "5",
        name: "Press de Banca",
        description: "Ejercicio clásico para desarrollo del pecho",
        duration: 25,
        difficulty: "Intermedio",
        category: "Fuerza",
        targetMuscles: ["Pecho", "Tríceps", "Hombros"],
        calories: 180,
        equipment: "Barra",
    },
    {
        id: "6",
        name: "Yoga Flow Matutino",
        description: "Secuencia suave para comenzar el día",
        duration: 30,
        difficulty: "Principiante",
        category: "Yoga",
        targetMuscles: ["Flexibilidad", "Core"],
        calories: 100,
        equipment: "Sin equipo",
    },
    {
        id: "7",
        name: "Mountain Climbers",
        description: "Ejercicio cardiovascular de alta intensidad",
        duration: 8,
        difficulty: "Intermedio",
        category: "HIIT",
        targetMuscles: ["Core", "Piernas", "Hombros"],
        calories: 160,
        equipment: "Sin equipo",
    },
    {
        id: "8",
        name: "Peso Muerto",
        description: "Ejercicio compuesto para fortalecer la cadena posterior",
        duration: 20,
        difficulty: "Avanzado",
        category: "Fuerza",
        targetMuscles: ["Espalda", "Glúteos", "Piernas"],
        calories: 220,
        equipment: "Barra",
    },
]

const categories = ["", "Fuerza", "HIIT", "Core", "Yoga", "Cardio"].map(c => ({ value: c, label: c || "Todos" }))
const empty = { search: "", category: "", difficulty: "", equipment: "" }

function Disc({ minutes, className = "" }: { minutes: number; className?: string }) {
    return (
        <span className={`relative grid flex-none place-items-center rounded-full bg-steel text-floor ${className}`}>
            <span aria-hidden className="absolute inset-[9%] rounded-full border-2 border-current opacity-25" />
            <span className="text-center leading-none"><b className="stamp num block text-2xl">{minutes}</b><span className="text-xs font-semibold">min</span></span>
        </span>
    )
}

export default function ExerciseLibraryPage() {
    const [filters, setFilters] = useState(empty)
    const [selected, setSelected] = useState<Exercise | null>(null)
    const [open, setOpen] = useState(false)

    const shown = exercises.filter(e =>
        `${e.name} ${e.targetMuscles.join(" ")}`.toLowerCase().includes(filters.search.trim().toLowerCase()) &&
        (!filters.category || e.category === filters.category) &&
        (!filters.difficulty || e.difficulty === filters.difficulty) &&
        (!filters.equipment || e.equipment === filters.equipment))

    const list = useFlipList(shown.map(e => e.id).join())
    const update = (patch: Partial<typeof empty>) => {
        list.capture()
        setFilters(f => ({ ...f, ...patch }))
    }

    return (
        <div className="space-y-8">
            <PageHeader title="Ejercicios" lead="Busca por nombre o músculo y filtra por el equipo que tengas a mano." />

            <div className="space-y-4">
                <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_200px_200px]">
                    <div className="relative">
                        <Search className="pointer-events-none absolute top-1/2 left-3.5 size-[18px] -translate-y-1/2 text-dust" />
                        <input type="search" aria-label="Buscar ejercicio" className="field pl-10.5" placeholder="Sentadilla, pecho, core" value={filters.search} onChange={e => update({ search: e.target.value })} />
                    </div>
                    <select aria-label="Dificultad" className="field" value={filters.difficulty} onChange={e => update({ difficulty: e.target.value })}>
                        <option value="">Cualquier nivel</option>
                        {["Principiante", "Intermedio", "Avanzado"].map(d => <option key={d}>{d}</option>)}
                    </select>
                    <select aria-label="Equipo" className="field" value={filters.equipment} onChange={e => update({ equipment: e.target.value })}>
                        <option value="">Cualquier equipo</option>
                        {["Sin equipo", "Barra", "Mancuernas", "Máquina"].map(d => <option key={d}>{d}</option>)}
                    </select>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <Segmented label="Categoría" options={categories} value={filters.category} onChange={category => update({ category })} />
                    <p className="num text-dust" aria-live="polite">{shown.length} de {exercises.length} ejercicios</p>
                </div>
            </div>

            <div ref={list.ref} className="relative grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {shown.map(e => (
                    <button key={e.id} data-flip-id={e.id} data-press onClick={() => { setSelected(e); setOpen(true) }}
                        className="group flex flex-col rounded-[16px] bg-mat p-5 text-left transition-colors hover:bg-mat-2">
                        <span className="flex items-start justify-between gap-4">
                            <Disc minutes={e.duration} className="size-[84px] transition-transform duration-500 ease-out group-hover:rotate-[24deg]" />
                            <Level level={e.difficulty} />
                        </span>
                        <span className="mt-6 text-xl font-bold">{e.name}</span>
                        <span className="mt-1 text-dust">{e.targetMuscles.join(", ")}</span>
                        <span className="num mt-4 flex justify-between text-sm font-semibold"><span>{e.equipment}</span><span>{e.calories} kcal</span></span>
                    </button>
                ))}
            </div>

            {shown.length === 0 && (
                <FitoState pose="confundido" title="Ningún ejercicio coincide" action={<button className="btn btn-go" onClick={() => update(empty)}>Quitar filtros</button>}>
                    Quita algún filtro para ver más.
                </FitoState>
            )}

            <Modal open={open} onClose={() => setOpen(false)} title={selected?.name ?? ""} size="max-w-lg"
                footer={<Link to="/dashboard/exercise-plans?nuevo=1" className="btn btn-go">Crear un plan <ArrowRight /></Link>}>
                {selected && (
                    <div className="space-y-6">
                        <div className="flex items-center gap-5">
                            <Disc minutes={selected.duration} className="size-24" />
                            <p className="text-lg">{selected.description}</p>
                        </div>
                        <dl className="grid grid-cols-2 gap-x-6 gap-y-4">
                            {[["Músculos", selected.targetMuscles.join(", ")], ["Equipo", selected.equipment], ["Categoría", selected.category], ["Gasto aproximado", `${selected.calories} kcal`]].map(([k, v]) => (
                                <div key={k}><dt className="text-sm text-dust">{k}</dt><dd className="font-semibold">{v}</dd></div>
                            ))}
                        </dl>
                        <Level level={selected.difficulty} />
                    </div>
                )}
            </Modal>
        </div>
    )
}
