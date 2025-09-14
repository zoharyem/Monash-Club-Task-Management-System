import TaskPage from "@/features/taskviews/pages/TaskPage";

export default function Dashboard() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 to-slate-200 text-slate-900 p-10">
      <div className="max-w-3xl">
        <h1 className="text-3xl font-semibold">Dashboard</h1>
        <p className="mt-2 text-slate-600">This will be your task overview.</p>
        <TaskPage></TaskPage>
      </div>
    </div>
  )
}
