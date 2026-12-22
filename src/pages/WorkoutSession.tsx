import FitoPose, { FitoState } from "../components/FitoPose"
import { useState, useEffect, useRef } from "react"
import { Link, useParams, useNavigate } from "react-router-dom"
import { Play, Pause, Check, ChevronLeft, Minus, Plus } from "lucide-react"
import { toast } from "react-toastify"
import {
    getExerciseLogs, supabase,
    getExercisesByPlan,
    startWorkoutSession,
    getActiveWorkoutSession,
    logExerciseCompletion,
    completeWorkoutSession,
    cancelWorkoutSession
} from "../lib/supabaseClient"
import { Barbell, Confirm, Field, Level, Loading } from "../components/ui"
import { DoneMark } from "../components/SessionRow"
import { gsap, reducedMotion, useGSAP } from "../lib/motion"

/** Número grande con − y + para tocar entre series. */
function Stepper({ label, value, step, goal, disabled, onChange }: {
    label: string; value: number; step: number; goal: number; disabled?: boolean; onChange: (n: number) => void
}) {
    const input = useRef<HTMLInputElement>(null)
    const bump = (dir: 1 | -1) => {
        onChange(Math.max(0, value + dir * step))
        if (!reducedMotion()) gsap.fromTo(input.current, { y: -7 * dir }, { y: 0, duration: 0.3, ease: "back.out(3)", overwrite: true })
    }
    return (
        <div role="group" aria-label={label} className="rounded-[14px] bg-mat-2 p-3">
            <p className="flex justify-between gap-2 px-1 text-sm"><span className="font-semibold">{label}</span><span className="num text-dust">meta {goal}</span></p>
            <div className="mt-1 flex items-center">
                <button type="button" className="icon-btn hover:bg-line" disabled={disabled} onClick={() => bump(-1)} aria-label={`Restar ${label.toLowerCase()}`}><Minus /></button>
                <input ref={input} type="number" inputMode="decimal" min={0} step={step} aria-label={label} disabled={disabled} value={value || ""} placeholder="0"
                    onChange={e => onChange(parseFloat(e.target.value) || 0)}
                    className="stamp num w-full min-w-0 [appearance:textfield] rounded-lg bg-transparent py-1 text-center text-4xl [&::-webkit-inner-spin-button]:appearance-none" />
                <button type="button" className="icon-btn hover:bg-line" disabled={disabled} onClick={() => bump(1)} aria-label={`Sumar ${label.toLowerCase()}`}><Plus /></button>
            </div>
        </div>
    )
}

interface Exercise {
    id: string
    name: string
    description?: string
    muscle_group?: string
    difficulty?: string
    instructions?: string
}

interface PlanExercise {
    id: string
    exercise_id: string
    sets?: number
    reps?: number
    duration_minutes?: number
    distance_km?: number
    weight_kg?: number
    order_in_plan: number
    exercises: Exercise
}

interface ExerciseLog {
    exerciseId: string
    setsCompleted: number
    repsCompleted: number
    durationMinutes: number
    weightKg: number
    notes: string
    completed: boolean
}

export default function WorkoutSession() {
    const { planId } = useParams<{ planId: string }>()
    const navigate = useNavigate()

    const [exercises, setExercises] = useState<PlanExercise[]>([])
    const [sessionId, setSessionId] = useState<string>("")
    const [loading, setLoading] = useState(true)
    const [failed, setFailed] = useState(false)
    const [finished, setFinished] = useState(false)
    const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0)
    const [sessionStartTime, setSessionStartTime] = useState<Date>(new Date())
    const [elapsedTime, setElapsedTime] = useState(0)
    const [isTimerRunning, setIsTimerRunning] = useState(true)

    const [confirming, setConfirming] = useState<"finish" | "cancel" | null>(null)
    const card = useRef<HTMLDivElement>(null)
    const startedFor = useRef<string | null>(null)
    const [saving, setSaving] = useState(false)
    const busy = useRef(false)

    const [exerciseLogs, setExerciseLogs] = useState<Record<string, ExerciseLog>>({})

    useEffect(() => {
        // React monta dos veces en desarrollo: sin esto se crearían dos sesiones
        if (planId && startedFor.current !== planId) {
            startedFor.current = planId
            initializeSession()
        }
    }, [planId])

    useEffect(() => {
        let interval: NodeJS.Timeout | null = null

        if (isTimerRunning) {
            interval = setInterval(() => {
                setElapsedTime(Math.floor((new Date().getTime() - sessionStartTime.getTime()) / 1000))
            }, 1000)
        }

        return () => {
            if (interval) clearInterval(interval)
        }
    }, [isTimerRunning, sessionStartTime])

    const initializeSession = async () => {
        try {
            setLoading(true)
            setFailed(false)
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) {
                navigate('/login')
                return
            }

            // Verificar si hay una sesión activa
            const activeSession = await getActiveWorkoutSession(user.id, planId!)

            if (activeSession) {
                setSessionId(activeSession.id)
                setSessionStartTime(new Date(activeSession.date_started))
            } else {
                // Crear nueva sesión
                const newSession = await startWorkoutSession(user.id, planId!)
                setSessionId(newSession.id)
                setSessionStartTime(new Date(newSession.date_started))
            }

            // Cargar ejercicios del plan
            const planExercises = await getExercisesByPlan(planId!)
            setExercises(planExercises)

            // Al retomar una sesión, recupera lo que ya se había completado
            const previous = activeSession
                ? (await getExerciseLogs(user.id, undefined, planId!)).filter(l => new Date(l.date_completed) >= new Date(activeSession.date_started))
                : []

            // Inicializar logs de ejercicios
            const initialLogs: Record<string, ExerciseLog> = {}
            planExercises.forEach((ex) => {
                const done = previous.find(l => l.exercise_id === ex.exercise_id)
                initialLogs[ex.exercise_id] = {
                    exerciseId: ex.exercise_id,
                    setsCompleted: done?.sets_completed ?? ex.sets ?? 0,
                    repsCompleted: done?.reps_completed ?? ex.reps ?? 0,
                    durationMinutes: done?.duration_minutes_completed ?? ex.duration_minutes ?? 0,
                    weightKg: done?.weight_kg_used ?? ex.weight_kg ?? 0,
                    notes: done?.notes ?? "",
                    completed: !!done
                }
            })
            setExerciseLogs(initialLogs)
            setCurrentExerciseIndex(Math.max(0, planExercises.findIndex(ex => !initialLogs[ex.exercise_id].completed)))

        } catch (err) {
            console.error("Error inicializando sesión:", err)
            setFailed(true)
        } finally {
            setLoading(false)
        }
    }

    const formatTime = (seconds: number) => {
        const hrs = Math.floor(seconds / 3600)
        const mins = Math.floor((seconds % 3600) / 60)
        const secs = seconds % 60
        return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
    }

    const handleLogChange = (exerciseId: string, field: keyof ExerciseLog, value: number | string) => {
        setExerciseLogs(prev => ({
            ...prev,
            [exerciseId]: {
                ...prev[exerciseId],
                [field]: value
            }
        }))
    }

    const handleCompleteExercise = async (exerciseId: string) => {
        if (busy.current) return
        busy.current = true
        setSaving(true)
        try {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) return

            const log = exerciseLogs[exerciseId]

            await logExerciseCompletion({
                userId: user.id,
                exerciseId: exerciseId,
                planId: planId!,
                sessionId: sessionId,
                setsCompleted: log.setsCompleted,
                repsCompleted: log.repsCompleted,
                durationMinutes: log.durationMinutes,
                weightKg: log.weightKg,
                notes: log.notes
            })

            setExerciseLogs(prev => ({
                ...prev,
                [exerciseId]: {
                    ...prev[exerciseId],
                    completed: true
                }
            }))

            // Avanzar al siguiente ejercicio si existe
            if (currentExerciseIndex < exercises.length - 1) {
                setCurrentExerciseIndex(currentExerciseIndex + 1)
            }

        } catch (err) {
            console.error("Error completando ejercicio:", err)
            toast.error("No se pudo guardar el ejercicio. Inténtalo de nuevo.")
        } finally {
            busy.current = false
            setSaving(false)
        }
    }

    const toggleTimer = () => {
        // Al reanudar, el tiempo en pausa no cuenta
        if (!isTimerRunning) setSessionStartTime(new Date(Date.now() - elapsedTime * 1000))
        setIsTimerRunning(!isTimerRunning)
    }

    const askFinish = () => {
        if (!Object.values(exerciseLogs).some(log => log.completed)) {
            toast.info("Completa al menos un ejercicio antes de terminar la sesión.")
            return
        }
        setConfirming("finish")
    }

    const handleFinishSession = async () => {
        try {
            setIsTimerRunning(false)
            await completeWorkoutSession(sessionId, planId!)
            setFinished(true)
            window.scrollTo(0, 0)
        } catch (err) {
            console.error("Error finalizando sesión:", err)
            toast.error("No se pudo guardar la sesión. Inténtalo de nuevo.")
        }
    }

    const handleCancelSession = async () => {
        try {
            setIsTimerRunning(false)
            await cancelWorkoutSession(sessionId)
            navigate('/dashboard/exercise-plans')
        } catch (err) {
            console.error("Error cancelando sesión:", err)
            toast.error("No se pudo cancelar la sesión. Inténtalo de nuevo.")
        }
    }

    useGSAP(() => {
        if (reducedMotion() || !card.current) return
        gsap.fromTo(card.current, { x: 36, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.4, clearProps: "all" })
    }, { dependencies: [currentExerciseIndex, loading] })

    if (loading) return <Loading label="Preparando la sesión" />

    const toPlans = <button onClick={() => navigate("/dashboard/exercise-plans")} className="btn btn-soft"><ChevronLeft /> Volver a planes</button>

    if (failed) return (
        <FitoState as="h1" pose="confundido" title="No pudimos cargar la sesión" action={<>{toPlans}<button onClick={initializeSession} className="btn btn-go">Reintentar</button></>}>
            Comprueba tu conexión e inténtalo de nuevo.
        </FitoState>
    )

    if (exercises.length === 0) return (
        <FitoState as="h1" pose="senalando" title="Este plan no tiene ejercicios" action={toPlans}>
            Crea un plan nuevo y elige los ejercicios al armarlo.
        </FitoState>
    )

    const current = exercises[currentExerciseIndex]
    const log = exerciseLogs[current.exercise_id]
    const completedCount = Object.values(exerciseLogs).filter(l => l.completed).length
    const allDone = completedCount === exercises.length

    if (finished) return (
        <div role="status">
            <FitoState as="h1" pose="celebrando" title={allDone ? "¡Sesión completa!" : "¡Sesión guardada!"}
                action={<><Link to="/dashboard/progress" className="btn btn-soft">Ver mi progreso</Link><Link to="/dashboard/exercise-plans" className="btn btn-go">Volver a planes</Link></>}>
                <p>Un disco más en tu barra.</p>
                <dl className="mt-6 flex justify-center gap-8 whitespace-nowrap text-chalk sm:gap-10">
                    <div className="flex flex-col-reverse"><dt className="text-base text-dust">Tiempo</dt><dd className="stamp num text-3xl sm:text-4xl">{formatTime(elapsedTime)}</dd></div>
                    <div className="flex flex-col-reverse"><dt className="text-base text-dust">Ejercicios</dt><dd className="stamp num text-3xl sm:text-4xl">{completedCount} de {exercises.length}</dd></div>
                </dl>
            </FitoState>
        </div>
    )

    const set = (field: keyof ExerciseLog) => (value: number | string) => handleLogChange(current.exercise_id, field, value)

    return (
        <div className="space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <button onClick={() => navigate("/dashboard/exercise-plans")} className="btn btn-soft"><ChevronLeft /> Planes</button>
                <div className="flex items-center gap-2">
                    <button className="icon-btn" onClick={toggleTimer} aria-label={isTimerRunning ? "Pausar cronómetro" : "Reanudar cronómetro"}>
                        {isTimerRunning ? <Pause /> : <Play />}
                    </button>
                    <span className={`stamp num text-3xl transition-colors ${isTimerRunning ? "" : "text-dust"}`} role="timer">{formatTime(elapsedTime)}</span>
                </div>
            </div>

            <section className="-mx-4 sm:-mx-6 lg:mx-0">
                <Barbell height={180} label={`${completedCount} de ${exercises.length} ejercicios completados`}
                    slots={exercises.map((ex, i) => ({ id: ex.id, label: String(i + 1), on: !!exerciseLogs[ex.exercise_id]?.completed, title: ex.exercises.name }))} />
            </section>

            {!isTimerRunning && (
                <section aria-label="Sesión en pausa" className="panel flex flex-wrap items-center gap-x-8 gap-y-4">
                    <FitoPose pose="descansando" className="w-28 sm:w-36" />
                    <div className="min-w-48 flex-1"><h2 className="stamp text-3xl">En pausa</h2><p className="mt-2 text-lg text-dust">Toma agua y respira. El cronómetro te espera.</p></div>
                    <button onClick={toggleTimer} className="btn btn-go"><Play /> Reanudar</button>
                </section>
            )}

            <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
                <div ref={card} className="panel">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                        <p className="num text-dust">Ejercicio {currentExerciseIndex + 1} de {exercises.length}</p>
                        <Level level={current.exercises.difficulty} />
                    </div>
                    <h1 className="stamp mt-2 text-[clamp(1.9rem,4.4vw,3.2rem)]">{current.exercises.name}</h1>
                    {current.exercises.muscle_group && <p className="mt-2 font-semibold text-go-hi">{current.exercises.muscle_group}</p>}
                    {current.exercises.description && <p className="mt-3 max-w-prose text-dust">{current.exercises.description}</p>}
                    {current.exercises.instructions && (
                        <details className="mt-4 max-w-prose"><summary className="font-semibold">Cómo se hace</summary><p className="mt-2 text-dust">{current.exercises.instructions}</p></details>
                    )}

                    <div className="mt-6 grid gap-3 sm:grid-cols-2">
                        {!!current.sets && <Stepper label="Series" step={1} goal={current.sets} value={log?.setsCompleted ?? 0} disabled={log?.completed} onChange={set("setsCompleted")} />}
                        {!!current.reps && <Stepper label="Repeticiones" step={1} goal={current.reps} value={log?.repsCompleted ?? 0} disabled={log?.completed} onChange={set("repsCompleted")} />}
                        {!!current.duration_minutes && <Stepper label="Minutos" step={1} goal={current.duration_minutes} value={log?.durationMinutes ?? 0} disabled={log?.completed} onChange={set("durationMinutes")} />}
                        {!!current.weight_kg && <Stepper label="Peso (kg)" step={0.5} goal={current.weight_kg} value={log?.weightKg ?? 0} disabled={log?.completed} onChange={set("weightKg")} />}
                    </div>

                    <div className="mt-5">
                        <Field label="Notas (opcional)">
                            <textarea className="field" rows={2} value={log?.notes || ""} onChange={e => set("notes")(e.target.value)} placeholder="Cómo te sentiste, qué cambiar la próxima vez" disabled={log?.completed} />
                        </Field>
                    </div>

                    {log?.completed
                        ? <p className="mt-6 flex min-h-14 items-center gap-2 text-lg font-bold text-go-hi"><Check /> Ejercicio completado</p>
                        : <button disabled={saving} onClick={() => handleCompleteExercise(current.exercise_id)} className="btn btn-go mt-6 min-h-14 w-full text-lg"><Check /> Completar ejercicio</button>}
                </div>

                <div>
                    <ol>
                        {exercises.map((ex, i) => {
                            const isDone = !!exerciseLogs[ex.exercise_id]?.completed
                            const isCurrent = i === currentExerciseIndex
                            return (
                                <li key={ex.id}>
                                    <button data-press onClick={() => setCurrentExerciseIndex(i)} aria-current={isCurrent ? "step" : undefined}
                                        className={`flex min-h-14 w-full items-center gap-3 rounded-[12px] px-3 py-2 text-left transition-colors ${isCurrent ? "bg-mat-2" : "hover:bg-mat"}`}>
                                        <DoneMark done={isDone} />
                                        <span className={`flex-1 font-semibold ${isDone ? "text-dust" : ""}`}>{ex.exercises.name}{isDone && <span className="sr-only"> (completado)</span>}</span>
                                        {!!ex.sets && !!ex.reps && <span className="num text-sm text-dust">{ex.sets} × {ex.reps}</span>}
                                    </button>
                                </li>
                            )
                        })}
                    </ol>
                    <div className="mt-5 grid gap-2">
                        <button onClick={askFinish} className={`btn ${allDone ? "btn-go" : "btn-soft"}`}>Terminar sesión</button>
                        <button onClick={() => setConfirming("cancel")} className="btn btn-danger">Cancelar sesión</button>
                    </div>
                </div>
            </div>

            <Confirm open={confirming === "finish"} onClose={() => setConfirming(null)} title="Terminar sesión" action="Guardar sesión"
                body={`Completaste ${completedCount} de ${exercises.length} ejercicios.`} onConfirm={handleFinishSession} />
            <Confirm open={confirming === "cancel"} onClose={() => setConfirming(null)} danger title="Cancelar sesión" action="Cancelar sesión"
                body="Esta sesión no contará en tu plan." onConfirm={handleCancelSession} />
        </div>
    )
}
