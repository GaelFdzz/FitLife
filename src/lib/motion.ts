import gsap from "gsap"
import { useGSAP } from "@gsap/react"
import { Flip } from "gsap/Flip"
import { ScrollTrigger } from "gsap/ScrollTrigger"

gsap.registerPlugin(useGSAP, Flip, ScrollTrigger)
gsap.defaults({ ease: "power3.out", duration: 0.5 })

export const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches

// Respuesta al pulsar: todo elemento .btn, .icon-btn o [data-press] se hunde y vuelve.
export function installPressFeedback() {
  const find = (e: Event) =>
    (e.target as Element | null)?.closest<HTMLElement>(".btn:not(:disabled), .icon-btn:not(:disabled), [data-press]")
  let pressed: HTMLElement | null = null

  const down = (e: Event) => {
    pressed = find(e) ?? null
    if (pressed && !reducedMotion()) gsap.to(pressed, { scale: 0.95, duration: 0.1, overwrite: "auto" })
  }
  const up = () => {
    if (pressed) gsap.to(pressed, { scale: 1, duration: 0.45, ease: "back.out(3)", overwrite: "auto", clearProps: "scale" })
    pressed = null
  }
  document.addEventListener("pointerdown", down)
  document.addEventListener("pointerup", up)
  document.addEventListener("pointercancel", up)
  return () => {
    document.removeEventListener("pointerdown", down)
    document.removeEventListener("pointerup", up)
    document.removeEventListener("pointercancel", up)
  }
}

export { gsap, useGSAP, Flip, ScrollTrigger }
