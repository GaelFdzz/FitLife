import FitoPose from "./FitoPose"
import { useRef, useState } from "react"
import { Lock } from "lucide-react"
import { Count, Meter, Segmented, useFlipList } from "./ui"
import { gsap, reducedMotion, useGSAP } from "../lib/motion"

interface Achievement {
  id: string
  title: string
  description: string
  category: "workout" | "nutrition" | "streak" | "social"
  unlocked: boolean
  progress: number
  maxProgress: number
  points: number
  unlockedDate?: string
}

const ago = (days: number) => new Date(Date.now() - days * 864e5).toLocaleDateString("es-ES", { day: "numeric", month: "short", year: "numeric" })

const mockAchievements: Achievement[] = [
  {
    id: "1",
    title: "Primera Victoria",
    description: "Completa tu primer entrenamiento",
    category: "workout",
    unlocked: true,
    progress: 1,
    maxProgress: 1,
    points: 50,
    unlockedDate: ago(82),
  },
  {
    id: "2",
    title: "Guerrero de la Semana",
    description: "Entrena 7 días consecutivos",
    category: "streak",
    unlocked: true,
    progress: 7,
    maxProgress: 7,
    points: 200,
    unlockedDate: ago(30),
  },
  {
    id: "3",
    title: "Nutricionista Novato",
    description: "Registra tu alimentación por 5 días",
    category: "nutrition",
    unlocked: false,
    progress: 3,
    maxProgress: 5,
    points: 100,
  },
  {
    id: "4",
    title: "Maratonista",
    description: "Completa 50 entrenamientos",
    category: "workout",
    unlocked: false,
    progress: 23,
    maxProgress: 50,
    points: 500,
  },
  {
    id: "5",
    title: "Mentor Fitness",
    description: "Ayuda a 3 amigos a alcanzar sus metas",
    category: "social",
    unlocked: false,
    progress: 1,
    maxProgress: 3,
    points: 300,
  },
  {
    id: "6",
    title: "Disciplina de Hierro",
    description: "Mantén una racha de 30 días",
    category: "streak",
    unlocked: false,
    progress: 12,
    maxProgress: 30,
    points: 750,
  },
]

/** Medalla en forma de disco: los puntos son el peso estampado. Gira al pasar el cursor. */
function Disc({ a }: { a: Achievement }) {
  return (
    <span aria-hidden data-disc className={`relative grid size-[104px] flex-none place-items-center rounded-full ${a.unlocked ? "text-floor" : "text-dust"}`}
      style={{ background: a.unlocked ? "var(--color-go)" : "var(--color-mat-2)" }}>
      <span className="absolute inset-[8%] rounded-full border-2 border-current opacity-25" />
      <span className="absolute inset-[30%] rounded-full border-2 border-current opacity-25" />
      {a.unlocked ? <b className="stamp num text-2xl">{a.points}</b> : <Lock className="size-5" />}
    </span>
  )
}

function AchievementItem({ a }: { a: Achievement }) {
  const ref = useRef<HTMLLIElement>(null)
  const { contextSafe } = useGSAP({ scope: ref })
  const spin = contextSafe(() => {
    if (a.unlocked && !reducedMotion()) gsap.fromTo("[data-disc]", { rotation: 0 }, { rotation: 360, duration: 1.1, ease: "power3.out", overwrite: true })
  })
  return (
    <li ref={ref} data-flip-id={a.id} onPointerEnter={spin} className="flex items-center gap-5 rounded-[16px] bg-mat p-5">
      <Disc a={a} />
      <div className="min-w-0 flex-1">
        <h3 className="text-lg font-bold">{a.title}</h3>
        <p className="mt-0.5 text-dust">{a.description}</p>
        {a.unlocked
          ? <p className="mt-2.5 text-sm font-semibold">Conseguido el {a.unlockedDate}</p>
          : <div className="mt-3">
              <Meter value={(a.progress / a.maxProgress) * 100} label={a.title} />
              <p className="num mt-2 flex justify-between text-sm"><span>{a.progress} de {a.maxProgress}</span><span className="text-dust">{a.points} puntos</span></p>
            </div>}
      </div>
    </li>
  )
}

export default function AchievementsOverview() {
  const [filter, setFilter] = useState<"all" | "unlocked" | "locked">("all")
  const list = useFlipList(filter)

  const unlocked = mockAchievements.filter(a => a.unlocked)
  const points = unlocked.reduce((sum, a) => sum + a.points, 0)
  const total = mockAchievements.reduce((sum, a) => sum + a.points, 0)
  const shown = mockAchievements.filter(a => filter === "all" || a.unlocked === (filter === "unlocked"))

  return (
    <div className="space-y-8">
      <section className="flex flex-wrap-reverse items-center gap-x-10 gap-y-4 rounded-[20px] bg-mat p-6 sm:flex-nowrap sm:p-9">
        <div className="min-w-0 flex-[1_1_100%]">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-6">
          <p className="stamp text-[clamp(3.2rem,9vw,6.5rem)]"><Count value={points} /> <span className="text-[0.32em]">puntos</span></p>
          <p className="text-lg font-semibold">{unlocked.length} de {mockAchievements.length} logros conseguidos</p>
        </div>
        <Meter value={(points / total) * 100} label="Puntos conseguidos" />
        </div>
        <FitoPose pose="celebrando" className="w-32 sm:w-44" />
      </section>

      <Segmented label="Mostrar" value={filter} onChange={v => { list.capture(); setFilter(v) }}
        options={[
          { value: "all", label: "Todos" },
          { value: "unlocked", label: `Conseguidos (${unlocked.length})` },
          { value: "locked", label: `Por conseguir (${mockAchievements.length - unlocked.length})` },
        ]} />

      <div ref={list.ref}>
        <ul className="relative grid gap-4 xl:grid-cols-2">{shown.map(a => <AchievementItem key={a.id} a={a} />)}</ul>
      </div>
    </div>
  )
}
