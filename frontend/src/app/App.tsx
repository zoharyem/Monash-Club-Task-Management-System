import { Routes, Route } from "react-router-dom"
import OverlayAuthGate from "@/features/auth/components/OverlayAuthGate"
import Dashboard from "@/features/dashboard/pages/Dashboard"
import NotFound from "@/shared/pages/NotFound"

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<OverlayAuthGate><Dashboard /></OverlayAuthGate>} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
