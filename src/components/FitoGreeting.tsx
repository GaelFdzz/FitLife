import { useState } from "react"
import Fito from "./Fito"

/** Fito con globo: al tocarlo salta y dice otra frase. */
export default function FitoGreeting({ phrases, className = "", bubble = "" }: { phrases: string[]; className?: string; bubble?: string }) {
  const [n, setN] = useState(0)
  return (
    <div className={className}>
      <p aria-live="polite" className={`fito-says bg-mat-2! text-base! ${bubble}`}>{phrases[n % phrases.length]}</p>
      <button type="button" aria-label="Saludar a Fito" onClick={() => setN(n + 1)} className="mt-4 block w-[132px] rounded-[24px]"><Fito cheer={n} className="block w-full" /></button>
    </div>
  )
}
