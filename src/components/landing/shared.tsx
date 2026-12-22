import { ArrowUpRight } from "lucide-react"

/** Flecha en círculo; el movimiento al pasar el puntero está en globlal.css (.arrow). */
export function Arrow({ className = "" }: { className?: string }) {
  return <span aria-hidden className={`arrow ${className}`}><ArrowUpRight /><ArrowUpRight /></span>
}

/** Titular cuyas líneas suben al aparecer. */
export function Lines({ lines }: { lines: React.ReactNode[] }) {
  return lines.map((l, i) => (
    <span key={i} className="-mb-[0.12em] block overflow-hidden pb-[0.14em]"><span data-line className="block">{l}</span></span>
  ))
}
