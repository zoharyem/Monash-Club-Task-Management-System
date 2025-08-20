import { Routes, Route } from "react-router-dom"
import OverlayAuthGate from "@/features/auth/components/OverlayAuthGate"
import Dashboard from "@/features/dashboard/pages/Dashboard"
import NotFound from "@/shared/pages/NotFound"
import { Page } from "@/shared/pages/DefaultPage"
import { TaskPage } from "@/features/auth/pages/TaskPage"

export default function App() {
  console.log("appload");
  return (
    <Page content = {<TaskPage></TaskPage>}>
    </Page>
  )
}
