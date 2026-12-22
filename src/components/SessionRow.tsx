import { useRef } from "react"
import { Check } from "lucide-react"
import { gsap, reducedMotion, useGSAP } from "../lib/motion"

/** Círculo de "hecho": se llena de verde y dibuja la marca. */
export function DoneMark({ done }: { done: boolean }) {
  const fill = useRef<HTMLSpanElement>(null)
  const first = useRef(true)
  useGSAP(() => {
    const quick = first.current || reducedMotion()
    first.current = false
    gsap.to(fill.current, { scale: done ? 1 : 0, duration: quick ? 0 : done ? 0.45 : 0.18, ease: done ? "back.out(2.2)" : "power2.in", overwrite: true })
  }, { dependencies: [done] })
  return (
    <span aria-hidden className="relative grid size-7 flex-none place-items-center rounded-full border-2 border-line">
      <span ref={fill} className="absolute -inset-0.5 grid place-items-center rounded-full bg-go text-floor" style={{ transform: "scale(0)" }}>
        <Check className="size-4" strokeWidth={3.5} />
      </span>
    </span>
  )
}
