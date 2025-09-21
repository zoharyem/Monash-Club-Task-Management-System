import { Routes, Route } from "react-router-dom"
import OverlayAuthGate from "@/features/auth/components/OverlayAuthGate"
import Dashboard from "@/features/dashboard/pages/Dashboard"
import NotFound from "@/shared/Pages/NotFound"
import TaskPage from "@/features/taskviews/pages/TaskPage"
import { DefultPage } from "@/shared/Pages/DefaultPage"
import Logout from "@/features/auth/pages/Logout"
import { ManagementPage } from "@/features/managementview/pages/ManagementPage"


export default function App() {
  return (
    <Routes>
      <Route path="/" element={<OverlayAuthGate><DefultPage content= {<Dashboard />}/></OverlayAuthGate>} />
      <Route path= "/tasks" element = {<DefultPage content= {<TaskPage />}/>}/>
      <Route path= "/logout" element = {<DefultPage content= {<Logout />}/>}/>
      <Route path= "/management" element = {<DefultPage content= {<ManagementPage />}/>}/>
      <Route path="*" element={<DefultPage content= {<NotFound/>}/>} />
    </Routes>
  )
}


// import { Routes, Route } from "react-router-dom"
// import OverlayAuthGate from "@/features/auth/components/OverlayAuthGate"
// import Dashboard from "@/features/dashboard/pages/Dashboard"
// import NotFound from "@/shared/pages/NotFound"
// import { Page } from "@/shared/pages/DefaultPage"
// import { TaskPage } from "@/features/auth/pages/TaskPage"

// export default function App() {
//   console.log("appload");
//   return (
//     <Page content = {<TaskPage></TaskPage>}>
//     </Page>
//   )
// }
