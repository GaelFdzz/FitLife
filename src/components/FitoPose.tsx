import { asset } from "../lib/asset"
import { useRef } from "react"
import { gsap, reducedMotion, useGSAP } from "../lib/motion"

const poses = {
  barra: { height: 608, move: { y: [0, 10, -8, 0] }, duration: 1.1, repeat: -1 },
  celebrando: { height: 700, move: { y: [0, -34, 0, -16, 0] }, duration: 1.1, repeat: 2 },
  comiendo: { height: 720, move: { rotation: [0, -3, 3, 0] }, duration: 1.4, repeat: 2 },
  confundido: { height: 607, move: { rotation: [0, -5, 4, 0] }, duration: 1.8, repeat: 1 },
  descansando: { height: 731, move: { scaleY: [1, 1.025, 1] }, duration: 2.2, repeat: -1 },
  dormido: { height: 816, move: { scaleY: [1, 1.03, 1] }, duration: 3.4, repeat: -1 },
  senalando: { height: 612, move: { x: [0, 14, 0, 8, 0] }, duration: 1.2, repeat: 1 },
} as const

/** Pose fija de Fito: entra con un salto y hace el gesto que le corresponde. Acompaña a un texto, por eso es decorativa. */
export default function FitoPose({ pose, className = "w-44" }: { pose: keyof typeof poses; className?: string }) {
  const ref = useRef<HTMLImageElement>(null)
  const { height, move, duration, repeat } = poses[pose]
  useGSAP(() => {
    if (reducedMotion()) return
    gsap.timeline()
      .from(ref.current, { scale: 0.6, autoAlpha: 0, transformOrigin: "50% 100%", duration: 0.5, ease: "back.out(1.9)" })
      .to(ref.current, { keyframes: move, transformOrigin: "50% 100%", duration, repeat, repeatDelay: 0.25, ease: "sine.inOut" })
  }, { dependencies: [pose] })
  return <img ref={ref} src={asset(`img/fito-${pose}.webp`)} width={720} height={height} alt="" className={`h-auto flex-none ${className}`} />
}

/** Pantalla vacía, de error o de éxito: Fito, qué pasa y qué hacer. */
export function FitoState({ pose, title, children, action, as: Title = "h2" }: {
  pose: keyof typeof poses; title: string; children: React.ReactNode; action?: React.ReactNode; as?: "h1" | "h2"
}) {
  return (
    <div className="flex flex-col items-center px-6 py-10 text-center">
      <FitoPose pose={pose} className="w-48 sm:w-56" />
      <Title className="stamp mt-7 text-3xl sm:text-4xl">{title}</Title>
      <div className="mt-3 max-w-[44ch] text-lg text-dust">{children}</div>
      {action && <div className="mt-6 flex flex-wrap justify-center gap-3">{action}</div>}
    </div>
  )
}
