import FitoPose from "../components/FitoPose"
import { useRef, useState } from "react"
import { Link } from "react-router-dom"
import { Minus, Plus, Search, Trash2, TrendingUp } from "lucide-react"
import { Count, Meter, PageHeader, formatNumber } from "../components/ui"
import { gsap, reducedMotion, useGSAP } from "../lib/motion"

interface Food {
  name: string
  serving: string
  calories: number
  protein: number
  carbs: number
  fat: number
}

interface FoodEntry extends Food {
  id: string
  quantity: number
  time: string
}

type MealKey = "breakfast" | "lunch" | "dinner" | "snacks"

const foods = [
  { name: "Pechuga de Pollo", serving: "100g", calories: 165, protein: 31, carbs: 0, fat: 3.6 },
  { name: "Arroz Integral", serving: "100g", calories: 111, protein: 2.6, carbs: 22, fat: 0.9 },
  { name: "Brócoli", serving: "100g", calories: 34, protein: 2.8, carbs: 7, fat: 0.4 },
  { name: "Salmón", serving: "100g", calories: 208, protein: 20, carbs: 0, fat: 13 },
  { name: "Quinoa", serving: "100g", calories: 120, protein: 4.4, carbs: 22, fat: 1.9 },
]

const mealTypes: { key: MealKey; label: string; to: string }[] = [
  { key: "breakfast", label: "Desayuno", to: "al desayuno" },
  { key: "lunch", label: "Almuerzo", to: "al almuerzo" },
  { key: "dinner", label: "Cena", to: "a la cena" },
  { key: "snacks", label: "Snacks", to: "a snacks" },
]

const goals = { calories: 2200, protein: 150, carbs: 275, fat: 73 }

const macros = [
  { key: "protein", label: "Proteína", color: "var(--color-go)", r: 118 },
  { key: "carbs", label: "Carbohidratos", color: "var(--color-chalk)", r: 98 },
  { key: "fat", label: "Grasas", color: "var(--color-iron)", r: 78 },
] as const

type Totals = Record<"calories" | "protein" | "carbs" | "fat", number>
const round = (x: number) => Math.round(x * 10) / 10
const grams = (x: number) => formatNumber(round(x), Number.isInteger(round(x)) ? 0 : 1)

/** El plato del día: un anillo por macro alrededor de las calorías. */
function Plate({ totals }: { totals: Totals }) {
  const ref = useRef<SVGSVGElement>(null)
  useGSAP(() => {
    macros.forEach(m => {
      gsap.to(`[data-ring=${m.key}]`, { strokeDashoffset: 1000 * (1 - Math.min(totals[m.key] / goals[m.key], 1)), duration: reducedMotion() ? 0 : 1, ease: "power3.out", overwrite: true })
    })
  }, { dependencies: [totals.protein, totals.carbs, totals.fat], scope: ref })
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[330px]">
      <svg ref={ref} viewBox="0 0 260 260" className="size-full -rotate-90" role="img"
        aria-label={macros.map(m => `${m.label}: ${grams(totals[m.key])} de ${goals[m.key]} gramos`).join(". ")}>
        {macros.map(m => (
          <g key={m.key} fill="none" strokeWidth="15" strokeLinecap="round">
            <circle cx="130" cy="130" r={m.r} stroke="var(--color-mat-2)" />
            <circle data-ring={m.key} cx="130" cy="130" r={m.r} stroke={m.color} pathLength={1000} strokeDasharray="1000 1200" strokeDashoffset={1000} />
          </g>
        ))}
      </svg>
      <div className="absolute inset-0 grid place-content-center text-center">
        <span className="stamp text-[2rem] sm:text-[2.2rem]"><Count value={totals.calories} /></span>
        <span className="num text-sm text-dust">de {formatNumber(goals.calories)} kcal</span>
      </div>
    </div>
  )
}

function Entry({ food, onQuantity, onDelete }: { food: FoodEntry; onQuantity: (q: number) => void; onDelete: () => void }) {
  const row = useRef<HTMLLIElement>(null)
  useGSAP(() => {
    if (!reducedMotion()) gsap.from(row.current, { height: 0, autoAlpha: 0, duration: 0.35, clearProps: "all" })
  })
  const remove = () => {
    if (reducedMotion()) return onDelete()
    gsap.to(row.current, { height: 0, autoAlpha: 0, x: 40, duration: 0.28, ease: "power2.in", onComplete: onDelete })
  }
  return (
    <li ref={row} className="overflow-hidden">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 py-2.5">
        <div className="min-w-0 flex-[1_1_14rem]">
          <p className="font-semibold">{food.name}</p>
          <p className="num text-sm text-dust">{food.serving}, {food.time}. P {grams(food.protein * food.quantity)}, C {grams(food.carbs * food.quantity)}, G {grams(food.fat * food.quantity)}</p>
        </div>
        <div className="ml-auto flex items-center">
          <span className="num mr-2 font-bold whitespace-nowrap">{formatNumber(food.calories * food.quantity)} kcal</span>
          <button className="icon-btn" disabled={food.quantity <= 1} onClick={() => onQuantity(food.quantity - 1)} aria-label={`Una ración menos de ${food.name}`}><Minus className={food.quantity <= 1 ? "opacity-30" : ""} /></button>
          <span className="num w-5 text-center font-semibold" aria-label="Raciones">{food.quantity}</span>
          <button className="icon-btn" onClick={() => onQuantity(food.quantity + 1)} aria-label={`Una ración más de ${food.name}`}><Plus /></button>
          <button className="icon-btn hover:text-[#ff8576]!" onClick={remove} aria-label={`Eliminar ${food.name}`}><Trash2 /></button>
        </div>
      </div>
    </li>
  )
}

export default function Nutrition() {
  const [query, setQuery] = useState("")
  const [target, setTarget] = useState<MealKey>("dinner")
  const search = useRef<HTMLInputElement>(null)

  const [meals, setMeals] = useState<Record<MealKey, FoodEntry[]>>({
    breakfast: [
      {
        id: "1",
        name: "Avena con Plátano",
        quantity: 1,
        serving: "tazón",
        calories: 320,
        protein: 12,
        carbs: 58,
        fat: 6,
        time: "08:30",
      },
      {
        id: "2",
        name: "Café con Leche",
        quantity: 1,
        serving: "taza",
        calories: 80,
        protein: 4,
        carbs: 8,
        fat: 3,
        time: "08:35",
      },
    ],
    lunch: [
      {
        id: "3",
        name: "Ensalada César con Pollo",
        quantity: 1,
        serving: "plato",
        calories: 420,
        protein: 35,
        carbs: 15,
        fat: 25,
        time: "13:15",
      },
    ],
    dinner: [],
    snacks: [
      {
        id: "4",
        name: "Almendras",
        quantity: 1,
        serving: "puñado (30g)",
        calories: 170,
        protein: 6,
        carbs: 6,
        fat: 15,
        time: "16:00",
      },
    ],
  })

  const all = Object.values(meals).flat()
  const totals = all.reduce<Totals>((t, f) => ({
    calories: t.calories + f.calories * f.quantity,
    protein: t.protein + f.protein * f.quantity,
    carbs: t.carbs + f.carbs * f.quantity,
    fat: t.fat + f.fat * f.quantity,
  }), { calories: 0, protein: 0, carbs: 0, fat: 0 })

  const results = foods.filter(f => f.name.toLowerCase().includes(query.trim().toLowerCase()))
  const targetMeal = mealTypes.find(m => m.key === target)!

  const addFood = (food: Food) => {
    const entry: FoodEntry = {
      ...food,
      id: Date.now().toString(),
      quantity: 1,
      time: new Date().toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" }),
    }
    setMeals(prev => ({ ...prev, [target]: [...prev[target], entry] }))
  }

  const setQuantity = (meal: MealKey, id: string, quantity: number) =>
    setMeals(prev => ({ ...prev, [meal]: prev[meal].map(f => (f.id === id ? { ...f, quantity } : f)) }))

  const deleteFood = (meal: MealKey, id: string) =>
    setMeals(prev => ({ ...prev, [meal]: prev[meal].filter(f => f.id !== id) }))

  // Fito acompaña solo a la primera comida sin registrar
  const firstEmpty = mealTypes.find(m => meals[m.key].length === 0)?.key

  const pickMeal = (key: MealKey) => {
    setTarget(key)
    search.current?.focus()
  }

  const today = new Date().toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" })

  return (
    <div className="space-y-10">
      <PageHeader title="Nutrición" lead={`${today[0].toUpperCase()}${today.slice(1)}. Racha de 7 días registrando, con 2.150 kcal de media.`}>
        <Link to="/dashboard/progress" className="btn btn-soft"><TrendingUp /> Ver progreso</Link>
      </PageHeader>

      <div className="grid items-start gap-10 lg:grid-cols-[360px_minmax(0,1fr)]">
        <aside className="space-y-8 lg:sticky lg:top-8">
          <Plate totals={totals} />
          <dl className="space-y-4">
            {macros.map(m => (
              <div key={m.key}>
                <div className="mb-1.5 flex justify-between"><dt className="font-semibold">{m.label}</dt><dd className="num text-dust"><b className="text-chalk">{grams(totals[m.key])}</b> / {goals[m.key]} g</dd></div>
                <Meter value={(totals[m.key] / goals[m.key]) * 100} color={m.color} label={m.label} />
              </div>
            ))}
          </dl>
        </aside>

        <div className="space-y-10">
          <section className="panel">
            <h2 className="mb-4 text-xl font-bold">Añadir {targetMeal.to}</h2>
            <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_160px]">
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 size-[18px] -translate-y-1/2 text-dust" />
                <input ref={search} type="search" aria-label="Buscar alimento" placeholder="Arroz, pollo, salmón" className="field pl-10.5" value={query} onChange={e => setQuery(e.target.value)} />
              </div>
              <select aria-label="Comida" className="field" value={target} onChange={e => setTarget(e.target.value as MealKey)}>
                {mealTypes.map(m => <option key={m.key} value={m.key}>{m.label}</option>)}
              </select>
            </div>
            <ul className="mt-3">
              {results.map(f => (
                <li key={f.name} className="flex items-center gap-4 py-1.5">
                  <span className="min-w-0 flex-1"><span className="font-semibold">{f.name}</span> <span className="num text-sm whitespace-nowrap text-dust">{f.calories} kcal / {f.serving}</span></span>
                  <button className="icon-btn bg-mat-2 text-go-hi hover:bg-go! hover:text-floor!" onClick={() => addFood(f)} aria-label={`Añadir ${f.name} ${targetMeal.to}`}><Plus /></button>
                </li>
              ))}
              {results.length === 0 && <li className="flex items-center gap-5 py-3 text-dust"><FitoPose pose="confundido" className="w-24" /><span>No encontramos «{query}». Prueba con otro nombre.</span></li>}
            </ul>
          </section>

          {mealTypes.map(m => {
            const items = meals[m.key]
            const kcal = items.reduce((t, f) => t + f.calories * f.quantity, 0)
            return (
              <section key={m.key} aria-label={m.label}>
                <div className="flex items-center justify-between border-b border-line pb-2">
                  <h2 className="text-xl font-bold">{m.label}</h2>
                  <span className="flex items-center gap-2">
                    <span className="num text-dust">{kcal > 0 && <>{formatNumber(kcal)} kcal</>}</span>
                    <button className="icon-btn" onClick={() => pickMeal(m.key)} aria-label={`Añadir alimento ${m.to}`}><Plus /></button>
                  </span>
                </div>
                {items.length > 0
                  ? <ul>{items.map(f => <Entry key={f.id} food={f} onQuantity={q => setQuantity(m.key, f.id, q)} onDelete={() => deleteFood(m.key, f.id)} />)}</ul>
                  : <div className="flex items-center gap-5 py-4 text-dust">
                      {m.key === firstEmpty && <FitoPose pose="comiendo" className="w-28" />}
                      <p>Sin registrar. <button className="link" onClick={() => pickMeal(m.key)}>Añade el primer alimento</button></p>
                    </div>}
              </section>
            )
          })}
        </div>
      </div>
    </div>
  )
}
