import { useRef, useState } from "react"
import { Download } from "lucide-react"
import { LineChart } from "@mui/x-charts/LineChart"
import { BarChart } from "@mui/x-charts/BarChart"
import { ChartsReferenceLine } from "@mui/x-charts/ChartsReferenceLine"
import { Count, PageHeader, Segmented, formatNumber } from "../components/ui"
import { gsap, reducedMotion, useGSAP } from "../lib/motion"

interface WeightData {
    date: string
    weight: number
    target: number
}

interface WorkoutData {
    week: string
    workouts: number
    duration: number
    calories: number
}

interface MacroData {
    id: number
    value: number
    label: string
    color: string
}

interface CalorieData {
    date: string
    calories: number
    target: number
}

interface BodyMeasurement {
    date: string
    chest: number
    waist: number
    hips: number
    arms: number
    thighs: number
}

/** Fecha corta de hace tantos días, para que los datos de ejemplo no envejezcan. */
const ago = (days: number) => {
    const d = new Date()
    d.setDate(d.getDate() - days)
    return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`
}

const weightData: WeightData[] = [
    { date: ago(49), weight: 78, target: 75 },
    { date: ago(42), weight: 77.5, target: 75 },
    { date: ago(35), weight: 77, target: 75 },
    { date: ago(28), weight: 76.5, target: 75 },
    { date: ago(21), weight: 76, target: 75 },
    { date: ago(14), weight: 75.8, target: 75 },
    { date: ago(7), weight: 75.5, target: 75 },
    { date: ago(0), weight: 75.2, target: 75 },
]

const workoutData: WorkoutData[] = [
    { week: "Sem 1", workouts: 4, duration: 240, calories: 1200 },
    { week: "Sem 2", workouts: 5, duration: 300, calories: 1500 },
    { week: "Sem 3", workouts: 3, duration: 180, calories: 900 },
    { week: "Sem 4", workouts: 6, duration: 360, calories: 1800 },
    { week: "Sem 5", workouts: 4, duration: 240, calories: 1200 },
    { week: "Sem 6", workouts: 5, duration: 300, calories: 1500 },
]

const macroData: MacroData[] = [
    { id: 0, label: "Proteínas", value: 120, color: "var(--color-go)" },
    { id: 1, label: "Carbohidratos", value: 200, color: "var(--color-chalk)" },
    { id: 2, label: "Grasas", value: 70, color: "var(--color-iron)" },
]

const calorieData: CalorieData[] = [
    { date: "Lun", calories: 2100, target: 2200 },
    { date: "Mar", calories: 2250, target: 2200 },
    { date: "Mié", calories: 2180, target: 2200 },
    { date: "Jue", calories: 2300, target: 2200 },
    { date: "Vie", calories: 2150, target: 2200 },
    { date: "Sáb", calories: 2400, target: 2200 },
    { date: "Dom", calories: 2050, target: 2200 },
]

const bodyMeasurements: BodyMeasurement[] = [
    { date: ago(45), chest: 100, waist: 85, hips: 95, arms: 35, thighs: 60 },
    { date: ago(30), chest: 101, waist: 84, hips: 95, arms: 35.5, thighs: 60.5 },
    { date: ago(15), chest: 102, waist: 83, hips: 94, arms: 36, thighs: 61 },
    { date: ago(0), chest: 103, waist: 82, hips: 94, arms: 36.5, thighs: 61.5 },
]

const measures = [
    { value: "chest", label: "Pecho" },
    { value: "waist", label: "Cintura" },
    { value: "hips", label: "Caderas" },
    { value: "arms", label: "Brazos" },
    { value: "thighs", label: "Muslos" },
] as const
type MeasureKey = (typeof measures)[number]["value"]

const LIME = "#c4ff03" // --color-go; MUI necesita el valor
const tick = { fill: "#a8a8a8", fontSize: 13, fontFamily: "Archivo Variable" }
const chartSx = {
    "& .MuiChartsAxis-line, & .MuiChartsAxis-tick": { stroke: "transparent" },
    "& .MuiChartsGrid-line": { stroke: "#2c2c2c" },
    "& .MuiLineElement-root": { strokeWidth: 4, strokeLinecap: "round" },
    "& .MuiMarkElement-root": { strokeWidth: 3, fill: "#1a1a1a" },
}
const margin = { left: 0, right: 30, top: 16, bottom: 4 }

function ChartPanel({ title, aside, children, className = "" }: { title: string; aside?: React.ReactNode; children: React.ReactNode; className?: string }) {
    const ref = useRef<HTMLElement>(null)
    // La gráfica se descubre de izquierda a derecha, en el sentido del tiempo
    useGSAP(() => {
        if (reducedMotion()) return
        gsap.fromTo("[data-chart]", { clipPath: "inset(0 100% 0 0)" }, {
            clipPath: "inset(0 0% 0 0)", duration: 1.1, ease: "power2.inOut", clearProps: "clipPath",
            scrollTrigger: { trigger: ref.current, start: "top 85%", once: true },
        })
    }, { scope: ref })
    return (
        <section ref={ref} className={`panel min-w-0 ${className}`}>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-bold">{title}</h2>{aside}</div>
            {children}
        </section>
    )
}

const kg = (v: number | null) => (v === null ? "" : `${formatNumber(v, 1)} kg`)

export default function Progress() {
    const [range, setRange] = useState<"30" | "90">("90")
    const [activity, setActivity] = useState<"workouts" | "duration">("workouts")
    const [measure, setMeasure] = useState<MeasureKey>("waist")

    const weights = range === "30" ? weightData.slice(-5) : weightData
    const lost = weights[0].weight - weights[weights.length - 1].weight
    const macroTotal = macroData.reduce((t, m) => t + m.value, 0)
    const avgCalories = calorieData.reduce((t, d) => t + d.calories, 0) / calorieData.length
    const selected = measures.find(m => m.value === measure)!

    const exportCsv = () => {
        const rows = [["fecha", "peso_kg", "meta_kg"], ...weightData.map(d => [d.date, d.weight, d.target])]
        const url = URL.createObjectURL(new Blob([rows.map(r => r.join(",")).join("\n")], { type: "text/csv" }))
        const a = document.createElement("a")
        a.href = url
        a.download = "fitlife-peso.csv"
        a.click()
        URL.revokeObjectURL(url)
    }

    return (
        <div className="space-y-10">
            <PageHeader title="Progreso" lead="Peso, entrenamientos, comida y medidas en el tiempo.">
                <button className="btn btn-soft" onClick={exportCsv}><Download /> Exportar peso</button>
            </PageHeader>

            <section className="rounded-[20px] bg-mat p-6 sm:p-9">
                <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
                    <div>
                        <h2 className="font-semibold">Peso actual</h2>
                        <p className="stamp text-[clamp(3.2rem,9vw,6.5rem)]"><Count value={75.2} decimals={1} /> <span className="text-[0.4em]">kg</span></p>
                    </div>
                    <dl className="flex flex-wrap gap-x-10 gap-y-4">
                        {[["Meta", "75 kg"], [range === "30" ? "Últimos 30 días" : "Últimos 90 días", `−${formatNumber(lost, 1)} kg`], ["Entrenamientos", "23"], ["Racha", "12 días"]].map(([k, v]) => (
                            <div key={k}><dt className="font-medium text-dust">{k}</dt><dd className="stamp num text-2xl">{v}</dd></div>
                        ))}
                    </dl>
                </div>
            </section>

            <ChartPanel title="Peso frente a la meta" aside={<Segmented label="Periodo" value={range} onChange={setRange} options={[{ value: "30", label: "30 días" }, { value: "90", label: "90 días" }]} />}>
                <div data-chart>
                    <LineChart height={300} hideLegend margin={margin} sx={chartSx} grid={{ horizontal: true }}
                        series={[{ data: weights.map(d => d.weight), label: "Peso", color: LIME, curve: "monotoneX", showMark: true, valueFormatter: kg }]}
                        xAxis={[{ height: 34, scaleType: "point", data: weights.map(d => d.date), tickLabelStyle: tick }]}
                        yAxis={[{ min: 74, max: 79, tickLabelStyle: tick, tickNumber: 5, width: 36 }]}>
                        <ChartsReferenceLine y={75} label="Meta" labelAlign="start" lineStyle={{ stroke: "#a8a8a8", strokeWidth: 2, strokeDasharray: "2 7", strokeLinecap: "round" }} labelStyle={{ ...tick, fill: "#ffffff", fontWeight: 600 }} />
                    </LineChart>
                </div>
            </ChartPanel>

            <div className="grid gap-4 xl:grid-cols-2">
                <ChartPanel title="Entrenamientos" aside={<Segmented label="Medida" value={activity} onChange={setActivity} options={[{ value: "workouts", label: "Sesiones" }, { value: "duration", label: "Minutos" }]} />}>
                    <div data-chart>
                        <BarChart height={260} hideLegend margin={margin} sx={chartSx} grid={{ horizontal: true }} borderRadius={7}
                            series={[{ data: workoutData.map(d => d[activity]), label: activity === "workouts" ? "Sesiones" : "Minutos", color: LIME }]}
                            xAxis={[{ height: 34, scaleType: "band", data: workoutData.map(d => d.week), tickLabelStyle: tick, categoryGapRatio: 0.45 }]}
                            yAxis={[{ tickLabelStyle: tick, tickNumber: 4, width: 36 }]} />
                    </div>
                </ChartPanel>
                <ChartPanel title="Calorías por día" aside={<p className="num text-dust">media {formatNumber(Math.round(avgCalories))} kcal</p>}>
                    <div data-chart>
                        <BarChart height={260} hideLegend margin={margin} sx={chartSx} grid={{ horizontal: true }} borderRadius={7}
                            series={[{ data: calorieData.map(d => d.calories), label: "Calorías", color: LIME, valueFormatter: v => (v === null ? "" : `${formatNumber(v)} kcal`) }]}
                            xAxis={[{ height: 34, scaleType: "band", data: calorieData.map(d => d.date), tickLabelStyle: tick, categoryGapRatio: 0.45 }]}
                            yAxis={[{ tickLabelStyle: tick, tickNumber: 4, width: 48, valueFormatter: (v: number) => formatNumber(v) }]}>
                            <ChartsReferenceLine y={calorieData[0].target} lineStyle={{ stroke: "#ffffff", strokeWidth: 2, strokeDasharray: "2 7", strokeLinecap: "round" }} />
                        </BarChart>
                    </div>
                    <p className="num mt-2 text-sm text-dust">Línea de puntos: objetivo de {formatNumber(calorieData[0].target)} kcal</p>
                </ChartPanel>
            </div>

            <section>
                <h2 className="mb-4 text-xl font-bold">Macros, media semanal</h2>
                <div className="flex gap-1.5">
                    {macroData.map(m => (
                        <div key={m.id} className="min-w-0" style={{ flexGrow: m.value, flexBasis: 0 }}>
                            <div className="h-14 rounded-[9px]" style={{ background: m.color }} />
                            <p className="mt-2.5 truncate font-semibold">{m.label}</p>
                            <p className="num text-dust">{m.value} g, {Math.round((m.value / macroTotal) * 100)} %</p>
                        </div>
                    ))}
                </div>
            </section>

            <ChartPanel title="Medidas corporales" aside={<Segmented label="Parte del cuerpo" value={measure} onChange={setMeasure} options={measures.map(m => ({ ...m }))} />}>
                <div className="grid items-center gap-6 lg:grid-cols-[minmax(0,1fr)_200px]">
                    <div data-chart className="min-w-0">
                        <LineChart height={260} hideLegend margin={margin} sx={chartSx} grid={{ horizontal: true }}
                            series={[{ data: bodyMeasurements.map(d => d[measure]), label: selected.label, color: LIME, curve: "monotoneX", showMark: true, valueFormatter: v => (v === null ? "" : `${formatNumber(v, 1)} cm`) }]}
                            xAxis={[{ height: 34, scaleType: "point", data: bodyMeasurements.map(d => d.date), tickLabelStyle: tick }]}
                            yAxis={[{ tickLabelStyle: tick, tickNumber: 4, width: 44, domainLimit: "nice" }]} />
                    </div>
                    <div>
                        <p className="text-dust">{selected.label}</p>
                        <p className="stamp text-5xl"><Count value={bodyMeasurements[bodyMeasurements.length - 1][measure]} decimals={1} /></p>
                        <p className="num mt-1 text-dust">cm, {(() => {
                            const diff = bodyMeasurements[bodyMeasurements.length - 1][measure] - bodyMeasurements[0][measure]
                            return `${diff > 0 ? "+" : diff < 0 ? "−" : ""}${formatNumber(Math.abs(diff), 1)} desde el inicio`
                        })()}</p>
                    </div>
                </div>
            </ChartPanel>
        </div>
    )
}
