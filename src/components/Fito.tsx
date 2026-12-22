import { asset } from "../lib/asset"
import { useId, useRef } from "react"
import { gsap, reducedMotion, useGSAP } from "../lib/motion"

// Coordenadas de la ilustración original (2000 × 2000), recortada a la figura.
const FRAME = { x: 320, y: 360, width: 1360, height: 1250 }
const eyes = [
  { cx: 848, pupil: 885, brow: "M700 803 L990 838 V1020 H700Z" },
  { cx: 1217, pupil: 1179, brow: "M1076 838 L1366 803 V1020 H1076Z" },
]

/**
 * Fito, la mascota. Mira al puntero, parpadea y saca músculo.
 * Cada vez que cambia `cheer`, salta y flexiona el brazo.
 */
export default function Fito({ className = "", cheer = 0, label }: { className?: string; cheer?: number; label?: string }) {
  const root = useRef<SVGSVGElement>(null)
  const id = useId()
  const lastCheer = useRef(cheer)

  useGSAP(() => {
    const svg = root.current
    if (!svg || reducedMotion()) return
    const life = gsap.timeline({ paused: true })
      .add(gsap.to("[data-body]", { scaleY: 1.018, svgOrigin: "1000 1600", duration: 1.6, ease: "sine.inOut", repeat: -1, yoyo: true }), 0)
      .add(gsap.to("[data-eye]", { keyframes: { scaleY: [1, 0.06, 1] }, svgOrigin: "1000 930", duration: 0.24, ease: "power1.inOut", repeat: -1, repeatDelay: 3.4 }), 2)

    const x = gsap.quickTo("[data-pupil]", "x", { duration: 0.5 })
    const y = gsap.quickTo("[data-pupil]", "y", { duration: 0.5 })
    const look = (e: PointerEvent) => {
      const r = svg.getBoundingClientRect()
      const dx = e.clientX - (r.left + r.width / 2)
      const dy = e.clientY - (r.top + r.height * 0.42)
      x(gsap.utils.clamp(-24, 24, dx / 10))
      y(gsap.utils.clamp(-10, 18, dy / 9))
    }
    // Solo se mueve mientras se ve
    const io = new IntersectionObserver(([e]) => {
      life.paused(!e.isIntersecting)
      window.removeEventListener("pointermove", look)
      if (e.isIntersecting) window.addEventListener("pointermove", look, { passive: true })
    })
    io.observe(svg)
    return () => { io.disconnect(); window.removeEventListener("pointermove", look) }
  }, { scope: root })

  useGSAP(() => {
    if (lastCheer.current === cheer) return
    lastCheer.current = cheer
    if (reducedMotion()) return
    gsap.timeline({ defaults: { overwrite: "auto" } })
      .to("[data-jump]", { keyframes: { y: [0, 25, -85, 0], scaleY: [1, 0.93, 1.04, 1] }, svgOrigin: "1000 1600", duration: 0.7, ease: "power1.inOut" })
      .to("[data-arm]", { keyframes: { rotation: [0, -7, 9, -4, 7, 0] }, svgOrigin: "655 1075", duration: 0.95, ease: "sine.inOut" }, 0.1)
  }, { dependencies: [cheer], scope: root })

  return (
    <svg ref={root} viewBox={`${FRAME.x} ${FRAME.y} ${FRAME.width} ${FRAME.height}`} className={`overflow-visible ${className}`}
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}>
      <defs>{eyes.map((e, i) => <clipPath key={i} id={`${id}-${i}`}><path d={e.brow} /></clipPath>)}
        {eyes.map((e, i) => <clipPath key={i} id={`${id}-w${i}`}><circle cx={e.cx} cy="878" r="129" /></clipPath>)}</defs>
      <g data-jump>
        <g data-body>
          <image href={asset("img/fito-cuerpo.webp")} {...FRAME} />
          <image data-arm href={asset("img/fito-brazo.webp")} {...FRAME} />
          {eyes.map((e, i) => (
            <g key={i} data-eye>
              <g clipPath={`url(#${id}-${i})`}>
                <g clipPath={`url(#${id}-w${i})`}>
                  <rect x={e.cx - 130} y="740" width="260" height="270" fill="#fff" />
                  <g data-pupil>
                    <ellipse cx={e.pupil} cy="880" rx="64" ry="76" fill="#0d120d" />
                    <ellipse cx={e.pupil + 28} cy="861" rx="15" ry="17.5" fill="#fff" />
                  </g>
                </g>
              </g>
            </g>
          ))}
        </g>
      </g>
    </svg>
  )
}
