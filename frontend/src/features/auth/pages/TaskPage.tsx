import { getUserTasks } from "../api/tasksAPI";
import { KanBanList, KanBanTaskComponent } from "../components/KanBanList";
import { User } from "../types";

export function TaskPage() {
    const u: User = {id :1, name: "name", email: "email"}
    return (
        <div className ="flex flex-col flex-1">
            <h1 className="text-3xl font-bold text-center p-3">My Tasks</h1>
            <div className="flex flex-1 justify-evenly gap-4"> 
                <KanBanList status="todo" /> 
                <KanBanList status="in-progress" />
                <KanBanList status="done" /> 
            </div>
            <button onClick = {() => getUserTasks(u)}>
                button
            </button>
        </div>
    )
}