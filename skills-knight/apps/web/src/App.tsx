import { Routes, Route, Navigate } from 'react-router-dom'
import { useUserStore } from './stores/userStore'
import { useRealtime } from './hooks/useRealtime'
import { BottomNav } from './components/layout/BottomNav'
import { PointsToast } from './components/ui/PointsToast'
import { Home } from './pages/Home'
import { LogActivity } from './pages/LogActivity'
import { SkillsDashboard } from './pages/SkillsDashboard'
import { Wardrobe } from './pages/Wardrobe'
import { Coach } from './pages/Coach'
import { Quests } from './pages/Quests'
import { Profile } from './pages/Profile'
import { Onboarding } from './pages/Onboarding'
import { Auth } from './pages/Auth'

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user } = useUserStore()
  if (!user) return <Navigate to="/auth" replace />
  if (!user.onboardingDone) return <Navigate to="/onboarding" replace />
  return <>{children}</>
}

function AppShell({ children }: { children: React.ReactNode }) {
  useRealtime()
  return (
    <div className="max-w-md mx-auto relative min-h-screen">
      {children}
      <BottomNav />
      <PointsToast />
    </div>
  )
}

export default function App() {
  const { user } = useUserStore()

  return (
    <Routes>
      <Route path="/auth" element={<Auth />} />
      <Route path="/onboarding" element={<Onboarding />} />
      <Route
        path="/*"
        element={
          <ProtectedRoute>
            <AppShell>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/log" element={<LogActivity />} />
                <Route path="/skills" element={<SkillsDashboard />} />
                <Route path="/wardrobe" element={<Wardrobe />} />
                <Route path="/coach" element={<Coach />} />
                <Route path="/quests" element={<Quests />} />
                <Route path="/profile" element={<Profile />} />
              </Routes>
            </AppShell>
          </ProtectedRoute>
        }
      />
    </Routes>
  )
}
