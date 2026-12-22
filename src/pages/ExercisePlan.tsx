import { FitoState } from "../components/FitoPose"
import { useState, useEffect } from "react"
import { Plus, Play, Trash2, List, Search } from "lucide-react"
import {
  deleteExercisePlan, supabase,
  getUserExercisePlans,
  updateExercisePlanStatus,
  getExercisesByPlan
} from "../lib/supabaseClient"
import { useNavigate, useSearchParams } from "react-router-dom"
import { toast } from "react-toastify"
import { Barbell, Confirm, Field, Level, Loading, Modal, PageHeader, formatNumber, useFlipList } from "../components/ui"

interface ExercisePlan {
  id: string
  plan_name: string
  goal: string
  start_date: string
  end_date?: string
  is_active?: boolean
  exercises?: number
  completedSessions?: number
  totalSessions?: number
  description?: string
  difficulty?: "Principiante" | "Intermedio" | "Avanzado"
  estimatedCalories?: number
  completed_sessions?: number
  total_sessions?: number
  estimated_calories?: number
}

interface Exercise {
  id: string
  name: string
  description?: string
  muscle_group?: string
  difficulty?: string
}

interface PlanExercise {
  id: string
  sets?: number
  reps?: number
  duration_minutes?: number
  exercises: Exercise
}

const formatDate = (d?: string) =>
  d ? new Date(d.slice(0, 10) + "T12:00:00").toLocaleDateString("es-ES", { day: "numeric", month: "short", year: "numeric" }) : ""

const planMeta = (plan: ExercisePlan) => {
  const kcal = plan.estimated_calories ?? plan.estimatedCalories ?? 0
  const n = plan.exercises ?? 0
  return [
    plan.goal,
    `${n} ${n === 1 ? "ejercicio" : "ejercicios"}`,
    kcal > 0 && `${formatNumber(kcal)} kcal`,
    plan.end_date ? `${formatDate(plan.start_date)} a ${formatDate(plan.end_date)}` : `desde ${formatDate(plan.start_date)}`,
  ].filter(Boolean).join(", ")
}

/** Las sesiones del plan repartidas en 10 discos como máximo. */
function sessionSlots(completed: number, total: number) {
  const n = Math.min(total, 12)
  return Array.from({ length: n }, (_, i) => {
    const at = Math.ceil(((i + 1) * total) / n)
    return { id: String(i), label: String(at), on: completed >= at }
  })
}

interface PlanActions {
  onStart: () => void
  onContinue: () => void
  onViewDetails: () => void
  onDelete: () => void
}

function ActivePlan({ plan, onContinue, onViewDetails, onDelete }: { plan: ExercisePlan } & PlanActions) {
  const completed = plan.completed_sessions ?? plan.completedSessions ?? 0
  const total = plan.total_sessions ?? plan.totalSessions ?? 0
  return (
    <section data-flip-id={plan.id} className="overflow-hidden rounded-[16px] bg-mat">
      <div className="flex flex-wrap items-start justify-between gap-x-8 gap-y-5 p-6 sm:p-8">
        <div className="min-w-0">
          <p className="mb-2 font-semibold text-go-hi">Plan activo</p>
          <h2 className="stamp text-[clamp(1.7rem,3.4vw,2.6rem)] break-words">{plan.plan_name}</h2>
          <p className="mt-3 text-dust">{planMeta(plan)}</p>
          <div className="mt-3"><Level level={plan.difficulty} /></div>
        </div>
        <div className="flex items-center gap-1">
          <button onClick={onContinue} className="btn btn-go mr-2"><Play /> Entrenar</button>
          <button onClick={onViewDetails} className="icon-btn" aria-label="Ver ejercicios" title="Ver ejercicios"><List /></button>
          <button onClick={onDelete} className="icon-btn hover:text-[#ff8576]!" aria-label="Eliminar plan" title="Eliminar plan"><Trash2 /></button>
        </div>
      </div>
      {total > 0 && (
        <div className="pb-7">
          <Barbell slots={sessionSlots(completed, total)} height={170} label={`${completed} de ${total} sesiones completadas`} />
          <p className="num mt-4 px-6 text-dust sm:px-8"><b className="text-chalk">{completed}</b> de {total} sesiones completadas</p>
        </div>
      )}
    </section>
  )
}

function PlanRow({ plan, onStart, onViewDetails, onDelete }: { plan: ExercisePlan } & PlanActions) {
  return (
    <li data-flip-id={plan.id} className="flex flex-wrap items-center gap-x-6 gap-y-4 border-b border-line py-5 last:border-0">
      <div className="min-w-0 flex-[1_1_18rem]">
        <h3 className="text-lg font-bold break-words">{plan.plan_name}</h3>
        <p className="mt-0.5 text-dust">{planMeta(plan)}</p>
      </div>
      <div className="w-32"><Level level={plan.difficulty} /></div>
      <div className="flex items-center gap-1">
        <button onClick={onStart} className="btn btn-soft mr-1">Activar</button>
        <button onClick={onViewDetails} className="icon-btn" aria-label={`Ver ejercicios de ${plan.plan_name}`} title="Ver ejercicios"><List /></button>
        <button onClick={onDelete} className="icon-btn hover:text-[#ff8576]!" aria-label={`Eliminar ${plan.plan_name}`} title="Eliminar plan"><Trash2 /></button>
      </div>
    </li>
  )
}

export default function ExercisePlan() {
  const navigate = useNavigate()
  const [plans, setPlans] = useState<ExercisePlan[]>([])
  const [availableExercises, setAvailableExercises] = useState<Exercise[]>([])
  const [loading, setLoading] = useState(true)
  const [params, setParams] = useSearchParams()
  const [showModal, setShowModal] = useState(params.get("nuevo") === "1")
  const [planToDelete, setPlanToDelete] = useState<ExercisePlan | null>(null)
  const [showDetailsModal, setShowDetailsModal] = useState(false)
  const [selectedPlanExercises, setSelectedPlanExercises] = useState<PlanExercise[]>([])
  const [selectedPlanName, setSelectedPlanName] = useState("")
  const [newPlan, setNewPlan] = useState({
    plan_name: "",
    goal: "",
    difficulty: "Principiante" as "Principiante" | "Intermedio" | "Avanzado",
    start_date: "",
    end_date: "",
    totalSessions: 0,
    estimatedCalories: 0,
    notification_time: "",
    exercises: [] as string[],
  })

  useEffect(() => {
    fetchPlans()
  }, [])

  useEffect(() => {
    fetchExercises()
  }, [])

  const fetchPlans = async () => {
    setLoading(true)
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const plansData = await getUserExercisePlans(user.id)

      const plansWithExerciseCount = await Promise.all(
        plansData.map(async (plan) => {
          const { count } = await supabase
            .from('plan_exercises')
            .select('*', { count: 'exact', head: true })
            .eq('plan_id', plan.id)

          return {
            ...plan,
            exercises: count ?? 0
          }
        })
      )

      setPlans(plansWithExerciseCount)
    } catch (err) {
      console.error("Error cargando planes:", err)
    } finally {
      setLoading(false)
    }
  }

  const fetchExercises = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data, error } = await supabase
      .from('exercises')
      .select('*')

    if (error) {
      console.error("Error cargando ejercicios:", error)
      return
    }

    setAvailableExercises(data ?? [])
  }

  const handleDeletePlan = async (planId: string) => {
    try {
      // Borra también sesiones y registros: si no, la base de datos rechaza borrar un plan ya entrenado
      await deleteExercisePlan(planId)

      setPlans(prevPlans => prevPlans.filter(plan => plan.id !== planId))

      toast.success("Plan eliminado")
    } catch (err) {
      console.error("Error eliminando plan:", err)
      toast.error("No se pudo eliminar el plan. Inténtalo de nuevo.")
    }
  }

  const handleStartPlan = async (planId: string) => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      await updateExercisePlanStatus(user.id, planId)

      setPlans(prevPlans =>
        prevPlans.map(plan => ({
          ...plan,
          is_active: plan.id === planId
        }))
      )

      toast.success("Plan activado")
    } catch (err) {
      console.error("Error activando plan:", err)
      toast.error("No se pudo activar el plan. Inténtalo de nuevo.")
    }
  }

  const handleContinuePlan = (planId: string) => {
    navigate(`/dashboard/workout-session/${planId}`)
  }

  const handleViewDetails = async (planId: string) => {
    try {
      const plan = plans.find(p => p.id === planId)
      setSelectedPlanName(plan?.plan_name ?? "Plan")

      const exercisesData = await getExercisesByPlan(planId)

      setSelectedPlanExercises(exercisesData ?? [])
      setShowDetailsModal(true)
    } catch {
      toast.error("No se pudieron cargar los ejercicios del plan.")
    }
  }

  const handleCreatePlanClick = () => setShowModal(true)
  const handleCloseModal = () => {
    setShowModal(false)
    if (params.has("nuevo")) setParams({}, { replace: true })
  }
  const handleCloseDetailsModal = () => setShowDetailsModal(false)

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setNewPlan(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmitPlan = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return toast.error("Usuario no autenticado")

      if (!newPlan.plan_name || !newPlan.goal || !newPlan.start_date) {
        return toast.error("Faltan datos: escribe el nombre, el objetivo y la fecha de inicio")
      }

      const notificationTime =
        newPlan.notification_time && newPlan.notification_time.length === 5
          ? newPlan.notification_time + ":00"
          : newPlan.notification_time || null;

      const { data: planData, error: planError } = await supabase
        .from('exercise_plans')
        .insert([{
          user_id: user.id,
          plan_name: newPlan.plan_name,
          goal: newPlan.goal,
          start_date: newPlan.start_date,
          end_date: newPlan.end_date || null,
          is_active: false,
          difficulty: newPlan.difficulty,
          estimated_calories: newPlan.estimatedCalories || 0,
          notification_time: notificationTime,
          total_sessions: newPlan.totalSessions || 0,
          completed_sessions: 0
        }])
        .select()

      if (planError) throw planError
      const createdPlan = planData![0]

      if (newPlan.exercises.length > 0) {
        const inserts = newPlan.exercises.map((exId, index) => ({
          plan_id: createdPlan.id,
          exercise_id: exId,
          order_in_plan: index + 1
        }))

        const { error: exercisesError } = await supabase
          .from('plan_exercises')
          .insert(inserts)

        if (exercisesError) throw exercisesError
      }

      await fetchPlans()

      setNewPlan({
        plan_name: "",
        goal: "",
            difficulty: "Principiante",
        start_date: "",
        end_date: "",
        totalSessions: 0,
        estimatedCalories: 0,
        notification_time: "",
        exercises: [],
      })
      handleCloseModal()
      toast.success("Plan creado")
    } catch (err) {
      console.error("Error creando plan:", err)
      toast.error("No se pudo crear el plan. Inténtalo de nuevo.")
    }
  }

  const [exerciseSearch, setExerciseSearch] = useState("")
  const activePlan = plans.find((plan) => plan.is_active)
  const otherPlans = plans.filter((plan) => !plan.is_active)
  const list = useFlipList(plans.map(p => p.id + (p.is_active ? "*" : "")).join())

  if (loading) return <Loading label="Cargando tus planes" />

  const actions = (plan: ExercisePlan): PlanActions => ({
    onStart: () => { list.capture(); handleStartPlan(plan.id) },
    onContinue: () => handleContinuePlan(plan.id),
    onViewDetails: () => handleViewDetails(plan.id),
    onDelete: () => setPlanToDelete(plan),
  })
  const toggleExercise = (id: string) =>
    setNewPlan(prev => ({
      ...prev,
      exercises: prev.exercises.includes(id) ? prev.exercises.filter(x => x !== id) : [...prev.exercises, id],
    }))
  const matches = availableExercises.filter(ex =>
    `${ex.name} ${ex.muscle_group ?? ""}`.toLowerCase().includes(exerciseSearch.toLowerCase()))

  return (
    <div className="space-y-10">
      <PageHeader title="Tus planes" lead="Un plan activo a la vez. Cada sesión que terminas pone un disco.">
        <button onClick={handleCreatePlanClick} className="btn btn-go"><Plus /> Crear plan</button>
      </PageHeader>

      <div ref={list.ref} className="space-y-10">
        {activePlan && <ActivePlan plan={activePlan} {...actions(activePlan)} />}
        {otherPlans.length > 0 && (
          <section>
            <h2 className="mb-1 text-xl font-bold">{activePlan ? "Otros planes" : "Elige uno para empezar"}</h2>
            <ul>{otherPlans.map(plan => <PlanRow key={plan.id} plan={plan} {...actions(plan)} />)}</ul>
          </section>
        )}
      </div>

      {plans.length === 0 && (
        <section className="rounded-[16px] bg-mat">
          <FitoState pose="senalando" title="Aún no tienes un plan" action={<button onClick={handleCreatePlanClick} className="btn btn-go"><Plus /> Crear plan</button>}>
            Crea el primero y elige los ejercicios que quieres hacer.
          </FitoState>
        </section>
      )}

      <Confirm open={!!planToDelete} onClose={() => setPlanToDelete(null)} danger title="Eliminar plan" action="Eliminar plan"
        body={`Vas a eliminar «${planToDelete?.plan_name ?? ""}» con sus ejercicios y el historial de sus sesiones. No se puede deshacer.`}
        onConfirm={() => { if (planToDelete) { list.capture(); handleDeletePlan(planToDelete.id) } }} />

      <Modal open={showDetailsModal} onClose={handleCloseDetailsModal} title={selectedPlanName}>
        {selectedPlanExercises.length === 0 ? (
          <p className="py-8 text-dust">Este plan todavía no tiene ejercicios.</p>
        ) : (
          <ol>
            {selectedPlanExercises.map((pe, i) => (
              <li key={pe.id} className="flex gap-4 border-b border-line py-4 last:border-0">
                <span className="num w-6 flex-none font-bold text-dust">{i + 1}</span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                    <h3 className="font-bold">{pe.exercises.name}</h3>
                    <span className="num font-semibold">
                      {[pe.sets && pe.reps ? `${pe.sets} × ${pe.reps}` : pe.sets ? `${pe.sets} series` : pe.reps ? `${pe.reps} reps` : "", pe.duration_minutes ? `${pe.duration_minutes} min` : ""].filter(Boolean).join(", ")}
                    </span>
                  </div>
                  {pe.exercises.description && <p className="mt-1 text-sm text-dust">{pe.exercises.description}</p>}
                  <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm">
                    {pe.exercises.muscle_group && <span>{pe.exercises.muscle_group}</span>}
                    <Level level={pe.exercises.difficulty} />
                  </div>
                </div>
              </li>
            ))}
          </ol>
        )}
      </Modal>

      <Modal open={showModal} onClose={handleCloseModal} title="Nuevo plan"
        footer={<>
          <button onClick={handleCloseModal} className="btn btn-soft">Cancelar</button>
          <button onClick={handleSubmitPlan} className="btn btn-go">Crear plan</button>
        </>}>
        <div className="space-y-5">
          <Field label="Nombre del plan"><input className="field" name="plan_name" placeholder="Fuerza, tren inferior" value={newPlan.plan_name} onChange={handleInputChange} /></Field>
          <Field label="Objetivo"><input className="field" name="goal" placeholder="Ganar fuerza en sentadilla" value={newPlan.goal} onChange={handleInputChange} /></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Fecha de inicio"><input className="field" type="date" name="start_date" value={newPlan.start_date} onChange={handleInputChange} /></Field>
            <Field label="Fecha de fin (opcional)"><input className="field" type="date" name="end_date" value={newPlan.end_date} onChange={handleInputChange} /></Field>
            <Field label="Dificultad">
              <select className="field" name="difficulty" value={newPlan.difficulty} onChange={handleInputChange}>
                <option value="Principiante">Principiante</option>
                <option value="Intermedio">Intermedio</option>
                <option value="Avanzado">Avanzado</option>
              </select>
            </Field>
            <Field label="Aviso para entrenar (opcional)"><input className="field" type="time" name="notification_time" value={newPlan.notification_time || ""} onChange={handleInputChange} /></Field>
            <Field label="Número de sesiones"><input className="field" type="number" min={0} name="totalSessions" placeholder="0" value={newPlan.totalSessions || ""} onChange={handleInputChange} /></Field>
            <Field label="Calorías estimadas"><input className="field" type="number" min={0} name="estimatedCalories" placeholder="0" value={newPlan.estimatedCalories || ""} onChange={handleInputChange} /></Field>
          </div>

          <fieldset>
            <legend className="mb-1.5 flex w-full justify-between text-sm font-semibold">
              Ejercicios <span className="num font-normal text-dust" aria-live="polite">{newPlan.exercises.length} elegidos</span>
            </legend>
            {availableExercises.length === 0 ? (
              <p className="text-dust">No hay ejercicios disponibles por ahora. Puedes crear el plan sin ellos.</p>
            ) : (
              <>
                <div className="relative mb-2">
                  <Search className="pointer-events-none absolute top-1/2 left-3.5 size-[18px] -translate-y-1/2 text-dust" />
                  <input className="field pl-10.5" type="search" aria-label="Buscar ejercicio" placeholder="Buscar por nombre o músculo" value={exerciseSearch} onChange={e => setExerciseSearch(e.target.value)} />
                </div>
                <div className="max-h-60 overflow-y-auto">
                  {matches.map(ex => (
                    <label key={ex.id} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-2 hover:bg-mat-2">
                      <input type="checkbox" className="size-[18px]" checked={newPlan.exercises.includes(ex.id)} onChange={() => toggleExercise(ex.id)} />
                      <span className="flex-1">{ex.name}</span>
                      <span className="text-sm text-dust">{ex.muscle_group}</span>
                    </label>
                  ))}
                  {matches.length === 0 && <p className="px-2 py-3 text-dust">Ningún ejercicio coincide con «{exerciseSearch}».</p>}
                </div>
              </>
            )}
          </fieldset>
        </div>
      </Modal>
    </div>
  )
}
