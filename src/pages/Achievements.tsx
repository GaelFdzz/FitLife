import AchievementsOverview from "../components/AchievementsOverview"
import { PageHeader } from "../components/ui"

export default function Achievements() {
  return (
    <div className="space-y-8">
      <PageHeader title="Logros" lead="Se consiguen entrenando y registrando lo que comes." />
      <AchievementsOverview />
    </div>
  )
}
