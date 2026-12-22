import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { Outlet, Link, useLocation } from "react-router-dom"
import { Home, Dumbbell, BookOpen, Apple, TrendingUp, User, Award, Bell, Settings, LogOut, Menu, X } from "lucide-react"
import { useAuth } from "../context/AuthContext"
import { Logo } from "../components/ui"
import { gsap, reducedMotion, useGSAP } from "../lib/motion"

const main = [
    { name: "Inicio", href: "/dashboard", icon: Home },
    { name: "Planes", href: "/dashboard/exercise-plans", icon: Dumbbell },
    { name: "Ejercicios", href: "/dashboard/exercise-library", icon: BookOpen },
    { name: "Nutrición", href: "/dashboard/nutrition", icon: Apple },
    { name: "Progreso", href: "/dashboard/progress", icon: TrendingUp },
    { name: "Logros", href: "/dashboard/achievements", icon: Award },
]
const account = [
    { name: "Notificaciones", href: "/dashboard/notifications", icon: Bell },
    { name: "Perfil", href: "/dashboard/profile", icon: User },
    { name: "Configuración", href: "/dashboard/settings", icon: Settings },
]
const tabs = [main[0], main[1], main[3], main[4]]

type Item = (typeof main)[number]

const isCurrent = (href: string, path: string) =>
    path === href || (href === "/dashboard/exercise-plans" && path.startsWith("/dashboard/workout-session"))

function NavList({ items, path }: { items: Item[]; path: string }) {
    return (
        <ul className="space-y-1">
            {items.map(({ name, href, icon: Icon }) => {
                const active = isCurrent(href, path)
                return (
                    <li key={href}>
                        <Link to={href} data-press aria-current={active ? "page" : undefined}
                            className={`relative flex min-h-11 items-center gap-3 rounded-[10px] px-3 font-semibold transition-colors ${active ? "text-floor" : "text-dust hover:text-chalk"}`}>
                            <Icon className="size-[19px] flex-none" />
                            {name}
                        </Link>
                    </li>
                )
            })}
        </ul>
    )
}

export default function DashboardLayout() {
    const { pathname } = useLocation()
    const { signOut } = useAuth()
    const [menuOpen, setMenuOpen] = useState(false)
    const rail = useRef<HTMLElement>(null)
    const pill = useRef<HTMLSpanElement>(null)
    const page = useRef<HTMLElement>(null)
    const sheet = useRef<HTMLDivElement>(null)
    const placed = useRef(false)

    // El disco verde viaja hasta la sección activa
    useLayoutEffect(() => {
        const place = (animate: boolean) => {
            const el = rail.current?.querySelector<HTMLElement>("[aria-current=page]")
            if (!el || !rail.current || !el.offsetHeight) return
            const y = el.getBoundingClientRect().top - rail.current.getBoundingClientRect().top + rail.current.scrollTop
            gsap.to(pill.current, { y, height: el.offsetHeight, autoAlpha: 1, duration: animate && !reducedMotion() ? 0.45 : 0, ease: "power4.out", overwrite: true })
        }
        place(placed.current)
        placed.current = true
        const onResize = () => place(false)
        window.addEventListener("resize", onResize)
        return () => window.removeEventListener("resize", onResize)
    }, [pathname])

    useEffect(() => {
        window.scrollTo(0, 0)
        setMenuOpen(false)
    }, [pathname])

    useGSAP(() => {
        if (reducedMotion()) return
        gsap.fromTo(page.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25, ease: "none", clearProps: "all" })
    }, { dependencies: [pathname] })

    useGSAP(() => {
        if (!menuOpen || reducedMotion()) return
        gsap.from(sheet.current, { yPercent: 100, duration: 0.4, ease: "power4.out", clearProps: "transform" })
    }, { dependencies: [menuOpen] })

    useEffect(() => {
        if (!menuOpen) return
        const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setMenuOpen(false) }
        document.addEventListener("keydown", onKey)
        return () => document.removeEventListener("keydown", onKey)
    }, [menuOpen])

    return (
        <div className="min-h-dvh lg:pl-60">
            <aside ref={rail} className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col overflow-y-auto bg-mat px-3 py-5 lg:flex">
                <span ref={pill} aria-hidden className="invisible absolute inset-x-3 top-0 rounded-[10px] bg-go" />
                <Link to="/dashboard" className="mb-8 self-start rounded-lg px-2" aria-label="FitLife, inicio"><Logo /></Link>
                <nav aria-label="Principal"><NavList items={main} path={pathname} /></nav>
                <nav aria-label="Cuenta" className="mt-auto pt-8">
                    <NavList items={account} path={pathname} />
                    <button onClick={signOut} data-press className="relative mt-1 flex min-h-11 w-full items-center gap-3 rounded-[10px] px-3 font-semibold text-dust transition-colors hover:text-[#ff8576]">
                        <LogOut className="size-[19px]" /> Salir
                    </button>
                </nav>
            </aside>

            <header className="flex items-center justify-between px-4 pt-4 lg:hidden">
                <Link to="/dashboard" aria-label="FitLife, inicio"><Logo /></Link>
                <Link to="/dashboard/notifications" className="icon-btn" aria-label="Notificaciones"><Bell /></Link>
            </header>

            <main ref={page} className="mx-auto max-w-[1240px] px-4 pt-6 pb-32 sm:px-6 lg:px-10 lg:pt-10 lg:pb-16">
                <Outlet />
            </main>

            {menuOpen && (
                <div className="fixed inset-0 z-40 flex items-end bg-black/70 lg:hidden" onClick={e => { if (e.target === e.currentTarget) setMenuOpen(false) }}>
                    <div ref={sheet} id="mas" className="w-full rounded-t-[20px] bg-mat px-4 pt-5 pb-28">
                        {[main[2], main[5], ...account].map(({ name, href, icon: Icon }) => (
                            <Link key={href} to={href} onClick={() => setMenuOpen(false)} aria-current={isCurrent(href, pathname) ? "page" : undefined}
                                className={`flex min-h-12 items-center gap-3 px-2 font-semibold ${isCurrent(href, pathname) ? "text-go-hi" : ""}`}>
                                <Icon className="size-5" />{name}
                            </Link>
                        ))}
                        <button onClick={signOut} className="flex min-h-12 w-full items-center gap-3 px-2 font-semibold text-[#ff8576]"><LogOut className="size-5" />Salir</button>
                    </div>
                </div>
            )}

            <nav aria-label="Principal" className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-line bg-mat px-1 pt-1.5 pb-[max(0.4rem,env(safe-area-inset-bottom))] lg:hidden">
                {tabs.map(({ name, href, icon: Icon }) => {
                    const active = isCurrent(href, pathname) && !menuOpen
                    return (
                        <Link key={href} to={href} data-press onClick={() => setMenuOpen(false)} aria-current={active ? "page" : undefined}
                            className={`flex flex-col items-center gap-1 py-1 text-xs font-semibold ${active ? "text-chalk" : "text-dust"}`}>
                            <span className={`grid h-7 w-14 place-items-center rounded-full transition-colors ${active ? "bg-go text-floor" : ""}`}><Icon className="size-[19px]" /></span>
                            {name}
                        </Link>
                    )
                })}
                <button data-press aria-expanded={menuOpen} aria-controls="mas" onClick={() => setMenuOpen(v => !v)} className={`flex flex-col items-center gap-1 py-1 text-xs font-semibold ${menuOpen ? "text-chalk" : "text-dust"}`}>
                    <span className="grid h-7 w-14 place-items-center">{menuOpen ? <X className="size-[19px]" /> : <Menu className="size-[19px]" />}</span>
                    Más
                </button>
            </nav>
        </div>
    )
}
