import { Routes, Route } from "react-router-dom"
import OverlayAuthGate from "@/features/auth/components/OverlayAuthGate"
import Dashboard from "@/features/dashboard/pages/Dashboard"
import NotFound from "@/shared/Pages/NotFound"
import { DefaultPage } from "@/shared/Pages/DefaultPage"
import TaskPage from "@/features/taskviews/pages/TaskPage"
import Logout from "@/features/auth/pages/Logout"
import ProjectOverview from "@/features/projects/pages/ProjectOverview"
import ProjectsPage from "@/features/projects/pages/ProjectsPage"

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<OverlayAuthGate><DefaultPage content={<Dashboard />} /></OverlayAuthGate>} />
      <Route path="/tasks" element={<DefaultPage content={<TaskPage />} />} />
      <Route path="/projects" element={<DefaultPage content={<ProjectsPage />} />} />
      <Route path="/projects/:projectId" element={<DefaultPage content={<ProjectOverview />} />} />
      <Route path="/logout" element={<DefaultPage content={<Logout />} />} />
      <Route path="*" element={<DefaultPage content={<NotFound />} />} />
    </Routes>
  )
}


