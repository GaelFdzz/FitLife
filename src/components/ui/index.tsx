import { asset } from "../../lib/asset"
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { X } from "lucide-react"
import FitoPose from "../FitoPose"
import { Flip, gsap, reducedMotion, useGSAP } from "../../lib/motion"

export { default as Barbell } from "./Barbell"

export const formatNumber = (n: number, decimals = 0) =>
  n.toLocaleString("es-ES", { minimumFractionDigits: decimals, maximumFractionDigits: decimals, useGrouping: "always" } as unknown as Intl.NumberFormatOptions)

export function PageHeader({ title, lead, children }: { title: string; lead?: string; children?: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  useGSAP(() => {
    if (reducedMotion()) return
    gsap.from("[data-line]", { yPercent: 105, duration: 0.7, ease: "power4.out" })
  }, { scope: ref })
  return (
    <header ref={ref} className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
      <div className="max-w-2xl">
        <h1 className="stamp overflow-hidden pb-1 text-[clamp(1.9rem,4.4vw,3.4rem)]">
          <span data-line className="block">{title}</span>
        </h1>
        {lead && <p className="mt-2 text-dust">{lead}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-3">{children}</div>}
    </header>
  )
}

/** Número que sube hasta su valor. El valor final siempre está en el DOM. */
export function Count({ value, decimals = 0, suffix = "" }: { value: number; decimals?: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const from = useRef(0)
  const format = (n: number) => formatNumber(n, decimals) + suffix
  useGSAP(() => {
    const el = ref.current
    const start = from.current
    from.current = value
    if (!el || reducedMotion() || start === value) return
    const state = { n: start }
    gsap.to(state, { n: value, duration: 0.9, ease: "power2.out", onUpdate: () => { el.textContent = format(state.n) } })
    return () => { from.current = 0; el.textContent = format(value) }
  }, { dependencies: [value] })
  return <span ref={ref} className="num">{format(value)}</span>
}

/** Barra de avance fina. */
export function Meter({ value, color = "var(--color-go)", label, track = "var(--color-mat-2)" }: {
  value: number; color?: string; label: string; track?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const pct = Math.max(0, Math.min(100, value || 0))
  useGSAP(() => {
    gsap.to(ref.current, { scaleX: pct / 100, duration: reducedMotion() ? 0 : 0.9 })
  }, { dependencies: [pct] })
  return (
    <div role="progressbar" aria-label={label} aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100}
      className="h-2 overflow-hidden rounded-full" style={{ background: track }}>
      <div ref={ref} className="h-full origin-left rounded-full" style={{ background: color, transform: "scaleX(0)" }} />
    </div>
  )
}

export function Toggle({ checked, onChange, label, hint }: {
  checked: boolean; onChange: (v: boolean) => void; label: string; hint?: string
}) {
  const id = useId()
  const knob = useRef<HTMLSpanElement>(null)
  const first = useRef(true)
  useGSAP(() => {
    const quick = first.current || reducedMotion()
    first.current = false
    const tl = gsap.timeline()
    if (!quick) tl.to(knob.current, { scaleX: 1.35, duration: 0.1 })
    tl.to(knob.current, { x: checked ? 22 : 0, scaleX: 1, duration: quick ? 0 : 0.32, ease: "back.out(2)" }, quick ? 0 : 0.06)
  }, { dependencies: [checked] })
  return (
    <div className="flex items-center justify-between gap-6 py-3.5">
      <label htmlFor={id} className="min-w-0">
        <span className="block font-semibold">{label}</span>
        {hint && <span id={`${id}-h`} className="mt-0.5 block text-sm text-dust">{hint}</span>}
      </label>
      <button id={id} type="button" role="switch" aria-checked={checked} aria-describedby={hint ? `${id}-h` : undefined}
        onClick={() => onChange(!checked)}
        className={`relative h-8 w-[54px] flex-none rounded-full p-1 transition-colors duration-200 ${checked ? "bg-go" : "bg-line"}`}>
        <span ref={knob} className={`block size-6 rounded-full transition-colors ${checked ? "bg-floor" : "bg-chalk"}`} />
      </button>
    </div>
  )
}

/** Selector segmentado: la pastilla se desliza a la opción elegida. */
export function Segmented<T extends string>({ options, value, onChange, label }: {
  options: { value: T; label: string }[]; value: T; onChange: (v: T) => void; label: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const pill = useRef<HTMLSpanElement>(null)
  const first = useRef(true)
  useLayoutEffect(() => {
    const root = ref.current
    if (!root) return
    const place = (animate: boolean) => {
      const el = root.querySelector<HTMLElement>("[aria-pressed=true]")
      if (el) gsap.to(pill.current, { x: el.offsetLeft, width: el.offsetWidth, duration: animate && !reducedMotion() ? 0.4 : 0, ease: "power3.out", overwrite: true })
    }
    place(!first.current)
    first.current = false
    const ro = new ResizeObserver(() => place(false))
    ro.observe(root)
    document.fonts?.ready.then(() => place(false))
    return () => ro.disconnect()
  }, [value])
  return (
    <div className="w-fit max-w-full overflow-x-auto rounded-[12px] bg-mat p-1">
      <div ref={ref} role="group" aria-label={label} className="relative flex w-max">
        <span ref={pill} aria-hidden className="absolute inset-y-0 left-0 rounded-[9px] bg-chalk" />
        {options.map(o => (
          <button key={o.value} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)}
            className={`relative min-h-10 rounded-[9px] px-4 text-sm font-semibold whitespace-nowrap transition-colors ${o.value === value ? "text-floor" : "text-dust hover:text-chalk"}`}>
            {o.label}
          </button>
        ))}
      </div>
    </div>
  )
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold">{label}</span>
      {children}
      {hint && <span className="mt-1.5 block text-sm text-dust">{hint}</span>}
    </label>
  )
}

export function Modal({ open, onClose, title, children, footer, size = "max-w-2xl" }: {
  open: boolean; onClose: () => void; title: string; children: React.ReactNode; footer?: React.ReactNode; size?: string
}) {
  const [mounted, setMounted] = useState(open)
  const root = useRef<HTMLDivElement>(null)
  const box = useRef<HTMLDivElement>(null)
  const close = useRef(onClose)
  close.current = onClose
  if (open && !mounted) setMounted(true)

  useGSAP(() => {
    if (!mounted) return
    const d = reducedMotion() ? 0 : 1
    if (open) {
      gsap.fromTo(root.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2 * d })
      gsap.fromTo(box.current, { y: 48, scale: 0.97 }, { y: 0, scale: 1, duration: 0.45 * d, ease: "power4.out", clearProps: "transform" })
    } else {
      gsap.to(box.current, { y: 24, duration: 0.18 * d, ease: "power2.in" })
      gsap.to(root.current, { autoAlpha: 0, duration: 0.18 * d, onComplete: () => setMounted(false) })
    }
  }, { dependencies: [open, mounted] })

  useEffect(() => {
    if (!open) return
    const before = document.activeElement as HTMLElement | null
    box.current?.focus()
    document.body.style.overflow = "hidden"
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close.current()
      if (e.key !== "Tab" || !box.current) return
      const f = [...box.current.querySelectorAll<HTMLElement>("button, a[href], input, select, textarea")].filter(x => !x.hasAttribute("disabled"))
      if (!f.length) return
      const last = f[f.length - 1]
      if (e.shiftKey && (document.activeElement === f[0] || document.activeElement === box.current)) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); f[0].focus() }
    }
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("keydown", onKey)
      document.body.style.overflow = ""
      before?.focus()
    }
  }, [open])

  if (!mounted) return null
  return createPortal(
    <div ref={root} className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 sm:items-center sm:p-6"
      onMouseDown={e => { if (e.target === e.currentTarget) onClose() }}>
      <div ref={box} role="dialog" aria-modal="true" aria-label={title} tabIndex={-1}
        className={`flex max-h-[92dvh] w-full ${size} flex-col rounded-t-[20px] bg-mat outline-none sm:rounded-[20px]`}>
        <div className="flex items-center justify-between gap-4 px-6 pt-5 pb-3">
          <h2 className="stamp text-2xl">{title}</h2>
          <button className="icon-btn -mr-2" onClick={onClose} aria-label="Cerrar"><X /></button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-6 pt-1 pb-6">{children}</div>
        {footer && <div className="flex flex-wrap justify-end gap-3 border-t border-line px-6 py-4">{footer}</div>}
      </div>
    </div>,
    document.body,
  )
}

export function Confirm({ open, title, body, action, danger, onConfirm, onClose }: {
  open: boolean; title: string; body: string; action: string; danger?: boolean; onConfirm: () => void; onClose: () => void
}) {
  return (
    <Modal open={open} onClose={onClose} title={title} size="max-w-md"
      footer={<>
        <button className="btn btn-soft" onClick={onClose}>Volver</button>
        <button className={`btn ${danger ? "bg-red text-floor hover:brightness-110" : "btn-go"}`} onClick={() => { onClose(); onConfirm() }}>{action}</button>
      </>}>
      <p className="text-dust">{body}</p>
    </Modal>
  )
}

/** Tres barras que suben según el nivel. */
export function Level({ level }: { level?: string }) {
  if (!level) return null
  const n = level === "Avanzado" ? 3 : level === "Intermedio" ? 2 : 1
  return (
    <span className="inline-flex items-center gap-2 text-sm font-semibold">
      <span aria-hidden className="flex items-end gap-[3px]">
        {[1, 2, 3].map(i => <i key={i} className="w-[5px] rounded-[2px]" style={{ height: 4 + i * 4, background: i <= n ? "var(--color-chalk)" : "var(--color-line)" }} />)}
      </span>
      {level}
    </span>
  )
}

export function Loading({ label = "Cargando" }: { label?: string }) {
  return (
    <div role="status" className="grid min-h-[60vh] place-items-center">
      <div className="flex flex-col items-center gap-6 text-lg text-dust"><FitoPose pose="barra" className="w-52" />{label}</div>
    </div>
  )
}

/** Reordena una lista con Flip cada vez que cambia `key`. Llama a `capture` antes de cambiar el estado. */
export function useFlipList(key: string) {
  const ref = useRef<HTMLDivElement>(null)
  const state = useRef<Flip.FlipState | null>(null)
  const capture = () => {
    if (ref.current && !reducedMotion()) state.current = Flip.getState(ref.current.querySelectorAll("[data-flip-id]"))
  }
  useLayoutEffect(() => {
    if (!state.current || !ref.current) return
    Flip.from(state.current, {
      targets: ref.current.querySelectorAll("[data-flip-id]"),
      duration: 0.45, ease: "power3.out", scale: false,
      onEnter: els => gsap.fromTo(els, { autoAlpha: 0, scale: 0.94 }, { autoAlpha: 1, scale: 1, duration: 0.35, clearProps: "all" }),
    })
    state.current = null
  }, [key])
  return { ref, capture }
}

export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 ${className}`}>
      <span aria-hidden className="block h-8 w-6 bg-current" style={{ mask: `url(${asset("logofit.png")}) center / 74px no-repeat`, WebkitMask: `url(${asset("logofit.png")}) center / 74px no-repeat` }} />
      <span className="stamp text-xl">FitLife</span>
    </span>
  )
}
