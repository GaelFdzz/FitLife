import { Link } from "react-router-dom"
import { Settings } from "lucide-react"
import NotificationCenter from "../components/NotificationCenter"
import { PageHeader } from "../components/ui"

export default function Notifications() {
  return (
    <div className="space-y-8">
      <PageHeader title="Notificaciones">
        <Link to="/dashboard/settings" className="btn btn-soft"><Settings /> Elegir qué avisos recibo</Link>
      </PageHeader>
      <NotificationCenter />
    </div>
  )
}
