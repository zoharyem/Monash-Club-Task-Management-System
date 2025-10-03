import { Routes, Route } from "react-router-dom"
import OverlayAuthGate from "@/features/auth/components/OverlayAuthGate"
import Dashboard from "@/features/dashboard/pages/Dashboard"
import NotFound from "@/shared/pages/NotFound"
import TaskPage from "@/features/taskviews/pages/TaskPage"
import ProjectsPage from "@/features/projects/pages/ProjectsPage"
import ProjectOverview from "@/features/projects/pages/ProjectOverview"
import { DefultPage } from "@/shared/pages/DefaultPage"
import Logout from "@/features/auth/pages/Logout"
import ManagementPage from "@/features/managementview/pages/ManagementPage"
import { ClubAdminPage } from "@/features/clubadmin/pages/ClubAdminPage"
import { ClubDashboard } from "@/features/clubadmin/components/ClubDashboard"


export default function App() {
  return (
    <Routes>
      <Route path="/" element={<OverlayAuthGate><DefultPage content={<Dashboard />} /></OverlayAuthGate>} />
      <Route path="/tasks" element={<DefultPage content={<TaskPage />} />} />
      <Route path="/projects" element={<DefultPage content={<ProjectsPage />} />} />
      <Route path="/projects/:projectId" element={<DefultPage content={<ProjectOverview />} />} />
      <Route path="/club-admin" element={<OverlayAuthGate><DefultPage content={<ClubAdminPage />} /></OverlayAuthGate>} />
      <Route path="/club-admin/:clubSlug" element={<OverlayAuthGate><DefultPage content={<ClubAdminPage />} /></OverlayAuthGate>} />
      <Route path="/logout" element={<DefultPage content={<Logout />} />} />
      <Route path="*" element={<DefultPage content={<NotFound />} />} />
    </Routes>
  )
}


