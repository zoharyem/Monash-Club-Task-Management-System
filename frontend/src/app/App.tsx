import { Routes, Route } from "react-router-dom"
import OverlayAuthGate from "@/features/auth/components/OverlayAuthGate"
import Dashboard from "@/features/dashboard/pages/Dashboard"
import NotFound from "@/shared/pages/NotFound"
import { Page } from "@/shared/pages/DefaultPage"

export default function App() {
  return (
    <Page content = {null}>
    </Page>
  )
}
