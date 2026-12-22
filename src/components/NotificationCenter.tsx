import { FitoState } from "./FitoPose"
import { useRef, useState } from "react"
import { Check, X, Trophy, Target, Calendar, User } from "lucide-react"
import { gsap, reducedMotion } from "../lib/motion"

interface Notification {
  id: string
  type: "achievement" | "reminder" | "goal" | "social"
  title: string
  message: string
  time: string
  read: boolean
}

const initial: Notification[] = [
  {
    id: "1",
    type: "achievement",
    title: "Nuevo logro",
    message: "Has completado 7 días consecutivos de ejercicio",
    time: "2 min",
    read: false,
  },
  {
    id: "2",
    type: "reminder",
    title: "Hora de entrenar",
    message: "Tu rutina de piernas está programada para ahora",
    time: "15 min",
    read: false,
  },
  {
    id: "3",
    type: "goal",
    title: "Meta alcanzada",
    message: "Has quemado 500 calorías hoy",
    time: "1 hora",
    read: true,
  },
  {
    id: "4",
    type: "reminder",
    title: "Registra tu cena",
    message: "Aún no has anotado lo que cenaste",
    time: "2 horas",
    read: true,
  },
  {
    id: "5",
    type: "social",
    title: "Nuevo seguidor",
    message: "María González ha comenzado a seguirte",
    time: "3 horas",
    read: false,
  },
  {
    id: "6",
    type: "achievement",
    title: "Récord personal",
    message: "Has establecido un nuevo récord en press de banca: 80 kg",
    time: "1 día",
    read: true,
  },
]

const types = {
  achievement: { icon: Trophy },
  reminder: { icon: Calendar },
  goal: { icon: Target },
  social: { icon: User },
}

function Row({ n, onRead, onRemove }: { n: Notification; onRead: () => void; onRemove: () => void }) {
  const ref = useRef<HTMLLIElement>(null)
  const { icon: Icon } = types[n.type]
  const remove = () => {
    if (reducedMotion()) return onRemove()
    gsap.timeline({ onComplete: onRemove })
      .to(ref.current, { x: 90, autoAlpha: 0, duration: 0.22, ease: "power2.in" })
      .to(ref.current, { height: 0, duration: 0.22, ease: "power2.out" })
  }
  return (
    <li ref={ref} className="overflow-hidden">
      <div className="flex items-start gap-4 border-b border-line py-4">
        <span aria-hidden className="grid size-11 flex-none place-items-center rounded-full transition-colors duration-300"
          style={n.read ? { background: "var(--color-mat-2)" } : { background: "var(--color-go)", color: "var(--color-floor)" }}>
          <Icon className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className={n.read ? "font-medium text-dust" : "font-bold"}>{n.title}{!n.read && <span className="sr-only"> (sin leer)</span>}</h3>
          <p className={n.read ? "text-dust" : ""}>{n.message}</p>
          <p className="mt-1 text-sm text-dust">Hace {n.time}</p>
        </div>
        <div className="flex">
          {!n.read && <button className="icon-btn" onClick={onRead} aria-label={`Marcar «${n.title}» como leída`} title="Marcar como leída"><Check /></button>}
          <button className="icon-btn" onClick={remove} aria-label={`Eliminar «${n.title}»`} title="Eliminar"><X /></button>
        </div>
      </div>
    </li>
  )
}

export default function NotificationCenter() {
  const [notifications, setNotifications] = useState(initial)
  const [showAll, setShowAll] = useState(false)
  const unread = notifications.filter(n => !n.read).length
  const shown = showAll ? notifications : notifications.slice(0, 4)

  return (
    <section>
      <div className="flex min-h-12 flex-wrap items-center justify-between gap-3">
        <p className="text-lg font-bold" aria-live="polite">{unread > 0 ? `${unread} sin leer` : notifications.length > 0 ? "Todo leído" : ""}</p>
        {unread > 0 && <button className="btn btn-soft" onClick={() => setNotifications(prev => prev.map(n => ({ ...n, read: true })))}><Check /> Marcar todas como leídas</button>}
      </div>
      {shown.length > 0 ? (
        <ul className="mt-2">
          {shown.map(n => (
            <Row key={n.id} n={n}
              onRead={() => setNotifications(prev => prev.map(x => (x.id === n.id ? { ...x, read: true } : x)))}
              onRemove={() => setNotifications(prev => prev.filter(x => x.id !== n.id))} />
          ))}
        </ul>
      ) : (
        <FitoState pose="dormido" title="Todo tranquilo por aquí">Aquí verás tus avisos de entrenamiento y tus logros.</FitoState>
      )}
      {notifications.length > 4 && (
        <button className="btn btn-soft mt-5" onClick={() => setShowAll(!showAll)}>{showAll ? "Ver menos" : `Ver las ${notifications.length}`}</button>
      )}
    </section>
  )
}
