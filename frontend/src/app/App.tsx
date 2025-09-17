import { Routes, Route } from "react-router-dom"
import OverlayAuthGate from "@/features/auth/components/OverlayAuthGate"
import Dashboard from "@/features/dashboard/pages/Dashboard"
import NotFound from "@/shared/Pages/NotFound"
import { Page } from "@/shared/Pages/DefaultPage"
import { TaskPage } from "@/features/auth/pages/TaskPage"

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<OverlayAuthGate><DefultPage content={<Dashboard />} /></OverlayAuthGate>} />
      <Route path="/tasks" element={<DefultPage content={<TaskPage />} />} />
      <Route path="/projects" element={<DefultPage content={<ProjectsPage />} />} />
      <Route path="/projects/:projectId" element={<DefultPage content={<ProjectOverview />} />} />
      <Route path="/logout" element={<DefultPage content={<Logout />} />} />
      <Route path="*" element={<DefultPage content={<NotFound />} />} />
    </Routes>
  )
}


