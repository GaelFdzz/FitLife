import { asset } from "./lib/asset"
import { Navigate, Route, Routes } from "react-router-dom"
import DashboardLayout from "./layout/DashboardLayout"
import Dashboard from "./pages/Dashboard"
import ExerciseLibrary from "./pages/ExerciseLibrary"
import ExercisePlan from "./pages/ExercisePlan"
import Notifications from "./pages/Notifications"
import Nutrition from "./pages/Nutrition"
import Progress from "./pages/Progress"
import Achievements from "./pages/Achievements"
import Settings from "./pages/Settings"
import Profile from "./pages/Profile"
import Register from "./pages/Register"
import { useAuth } from "./context/AuthContext"
import LoginPage from "./pages/Login"
import LandinPage from "./pages/LandinPage"
import { Privacy, Terms } from "./pages/Legal"
import { useEffect } from "react"
import { Loading } from "./components/ui"
import { installPressFeedback } from "./lib/motion"
import { Icons, ToastContainer } from "react-toastify"
import NotFound from "./pages/NotFound"
import WorkoutSession from "./pages/WorkoutSession"
import { useExerciseNotifications } from "./hooks/useExerciseNotifications"

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()
  if (loading) return <Loading label="Abriendo tu cuenta" />
  if (!user) return <Navigate to="/login" replace />
  return <>{children}</>
}

function App() {
  const { user } = useAuth()
  useExerciseNotifications(user?.id)
  useEffect(installPressFeedback, [])

  return (
    <>
      <ToastContainer
        position="bottom-center"
        autoClose={5000} // tiempo en ms
        hideProgressBar={false}
        newestOnTop={true}
        closeOnClick
        pauseOnHover
        draggable
        theme="dark"
        icon={p => p.type === "success" ? <img src={asset("img/fito-cabeza.webp")} alt="" className="w-7 max-w-none" /> : p.type === "default" ? null : Icons[p.type](p)}
      />
      <Routes>
        <Route path="/" element={<LandinPage />} />
        <Route path="/privacidad" element={<Privacy />} />
        <Route path="/terminos" element={<Terms />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/dashboard/*"
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="exercise-library" element={<ExerciseLibrary />} />
          <Route path="exercise-plans" element={<ExercisePlan />} />
          <Route path="nutrition" element={<Nutrition />} />
          <Route path="progress" element={<Progress />} />
          <Route path="profile" element={<Profile />} />
          <Route path="achievements" element={<Achievements />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="settings" element={<Settings />} />
          <Route path="workout-session/:planId" element={<WorkoutSession />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  )
}

export default App
